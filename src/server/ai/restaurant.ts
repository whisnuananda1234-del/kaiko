import OpenAI from "openai";
import { check, configuration, Problem, type Config } from "@/server/ai/config";
import {
  context,
  speechSource,
  remember,
  requestedModule,
  line,
  object,
} from "@/server/ai/context/restaurant";
import type { Meter } from "@/server/ai/usage/meter";
import { validateAudio } from "@/server/ai/audio";
import { synthesize } from "@/server/ai/providers/synthesis";
import { assess } from "@/server/ai/providers/pronunciation";
import { converse } from "@/server/ai/providers/conversation";
import { transcribe } from "@/server/ai/providers/transcription";
import type { Assessment, Reply, Usage } from "@/learning/interaction";

const headers = { "Cache-Control": "private, no-store" };
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers });
export type Charge = {
  id: string;
  raw: string;
  module: string;
  action: "audio" | "turn" | "hint";
  transcription: number;
  assessment: number;
  synthesis: number;
};
export type Budget = {
  scope: string;
  usage: () => Promise<Usage>;
  reserve: (charge: Charge) => Promise<{
    meter: Meter;
    finish: (assessment?: { activity: number; result: Assessment }) => Promise<Usage>;
  }>;
};
type Access = (req: Request, config: Config) => Promise<Budget | null>;
async function body(req: Request) {
  const max = 1080000;
  check(
    req.headers.get("content-type")?.split(";")[0] === "application/json" &&
      req.body &&
      Number(req.headers.get("content-length")) <= max,
  );
  const stream = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await stream.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await stream.cancel();
      throw new Problem(413, "Recording too large.");
    }
    chunks.push(value);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Problem(400, "Invalid JSON.");
  }
  check(object(data));
  return { data, raw };
}
export function restaurantApi(access: Access, configured: () => boolean) {
  async function GET(req: Request) {
    if (!configuration().ready || !configured()) return json({ available: false });
    try {
      return json({ available: !!await access(req, configuration()) });
    } catch {
      return json({ available: false });
    }
  }
  async function POST(req: Request) {
    const c = configuration();
    if (!c.ready || !configured())
      return json({ error: "Live mode is unavailable. Use mock mode." }, 503);
    const url = new URL(req.url);
    const host = req.headers.get("host") ?? url.host;
    if (req.headers.get("origin") !== url.protocol + "//" + host)
      return json({ error: "Invalid origin." }, 403);
    try {
      const budget = await access(req, c);
      if (!budget) return json({ error: "Sign in to use Live AI." }, 403);
      return await execute(req, c, budget);
    } catch (e) {
      if (e instanceof Problem) return json({ error: e.message }, e.status);
      return json({ error: "Live practice is temporarily unavailable. Use mock mode." }, 503);
    }
  }
  return { GET, POST };
}

async function execute(req: Request, c: Config, budget: Budget) {
  let reservation: Awaited<ReturnType<Budget["reserve"]>> | undefined;
  let recorded: Parameters<NonNullable<typeof reservation>["finish"]>[0];
  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(c.timeout)]);
  try {
    const { data, raw } = await body(req);
    const keys = (fields: string[]) => {
      const list = Object.hasOwn(data, "module") ? [...fields, "module"] : fields;
      check(Object.keys(data).length === list.length && list.every((key) => Object.hasOwn(data, key)));
    };
    const { action } = data;
    if (action === "unlock") {
      keys(["action"]);
      requestedModule(data);
      return json({ usage: await budget.usage() });
    }
    const id = req.headers.get("x-request-id");
    check(id && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id));
    if (action === "audio") {
      keys(["action", "text", "role"]);
      check(line(data.text, 90) && (data.role === "study" || data.role === "waiter"));
      const entry = requestedModule(data);
      const source = speechSource(entry.lesson, data.text, budget.scope);
      check(source);
      reservation = await budget.reserve({
        id, raw, module: entry.id, action, transcription: 0, assessment: 0, synthesis: Array.from(data.text).length,
      });
      const bytes = await synthesize(c, reservation.meter, data.text, data.role, source === "fixed", signal);
      const usage = await reservation.finish();
      reservation = undefined;
      return new Response(bytes, {
        headers: { ...headers, "Content-Type": "audio/mpeg", "X-Kaiko-Usage": JSON.stringify(usage) },
      });
    }
    const hint = action === "hint";
    check(action === "turn" || hint);
    const voice = data.wav !== undefined;
    keys(["action", "stage", "selections", "history", ...(hint ? [] : [voice ? "wav" : "text"])]);
    const scene = context(data, c.history);
    check(hint || scene.task === "speak" || scene.task === "dialogue");
    const wav = voice ? validateAudio(data.wav) : null;
    check(hint || !!wav || line(data.text));
    const duration = wav ? Math.ceil((wav.length - 44) / 32) : 0;
    reservation = await budget.reserve({
      id, raw, module: scene.module.id, action, transcription: duration, assessment: scene.reference ? duration : 0, synthesis: 0,
    });
    const meter = reservation.meter;
    const client = new OpenAI({
      apiKey: c.openai,
      baseURL: "https://api.openai.com/v1",
      timeout: c.timeout,
      maxRetries: 0,
      logLevel: "off",
    });
    const reconcile = meter.reserve();
    const said = hint
      ? ""
      : wav
        ? await transcribe(client, c, meter, wav, signal).catch((e) => {
            reconcile({ input_tokens: 0, output_tokens: 0 });
            throw e;
          })
        : String(data.text);
    const [feedback, assessment] = await Promise.allSettled([
      converse(client, c, reconcile, scene, said, hint, signal),
      wav && scene.reference ? assess(c, meter, wav, scene.reference, signal) : undefined,
    ]);
    const pronunciation = assessment.status === "fulfilled" ? assessment.value : undefined;
    if (pronunciation) recorded = { activity: Number(data.stage), result: pronunciation };
    if (feedback.status === "rejected") throw feedback.reason;
    const result = feedback.value;
    if (result.waiter) remember(scene.module.id, result.waiter.zh, budget.scope);
    if (result.suggestion) remember(scene.module.id, result.suggestion.zh, budget.scope);
    const reply: Reply = {
      ...result, said, source: hint ? "hint" : wav ? "audio" : "text", assessment: pronunciation,
      assessmentUnavailable: !!(wav && scene.reference && !pronunciation),
    };
    const usage = await reservation.finish(recorded);
    reservation = undefined;
    return json({ reply, usage });
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    if (signal.aborted) return json({ error: "Request timed out. Retry or use the guided option." }, 504);
    return json({ error: "The live service couldn’t complete this turn. Retry or use mock mode." }, 502);
  } finally {
    // If provider delivery fails, record whatever was already dispatched. If the database
    // also fails, the durable reservation still counts against the user's limit.
    await reservation?.finish(recorded).catch(() => {});
  }
}
