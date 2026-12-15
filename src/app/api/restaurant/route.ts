import OpenAI from "openai";
import { allowed, check, configuration, Problem } from "@/server/ai/config";
import {
  context,
  speechSource,
  remember,
  requestedModule,
  line,
  object,
} from "@/server/ai/context/restaurant";
import { currentMeter } from "@/server/ai/usage/meter";
import { validateAudio } from "@/server/ai/audio";
import { synthesize } from "@/server/ai/providers/synthesis";
import { assess } from "@/server/ai/providers/pronunciation";
import { converse } from "@/server/ai/providers/conversation";
import { transcribe } from "@/server/ai/providers/transcription";
import type { Reply } from "@/learning/interaction";

const headers = { "Cache-Control": "private, no-store" };
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers });
export function GET() {
  return json({ available: configuration().ready });
}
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
export async function POST(req: Request) {
  const c = configuration();
  if (!c.ready)
    return json({ error: "Live mode is unavailable. Use mock mode." }, 503);
  // Next may normalize the internal loopback hostname to localhost.
  const url = new URL(req.url);
  const host = req.headers.get("host") ?? url.host;
  if (
    req.headers.get("origin") !== url.protocol + "//" + host ||
    !allowed(req.headers.get("authorization"), c.access)
  )
    return json({ error: "Prototype access denied." }, 403);
  const meter = currentMeter(c);
  let finish: (() => void) | undefined;
  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(c.timeout)]);
  try {
    const { data, raw } = await body(req);
    const keys = (fields: string[]) => {
      const list = Object.hasOwn(data, "module") ? [...fields, "module"] : fields;
      check(
        Object.keys(data).length === list.length &&
          list.every((k) => Object.hasOwn(data, k)),
      );
    };
    const { action } = data;
    if (action === "unlock") {
      keys(["action"]);
      requestedModule(data);
      return json({ usage: meter.stats });
    }
    const id = req.headers.get("x-request-id");
    check(id && /^[\da-f-]{36}$/i.test(id));
    if (action === "audio") {
      keys(["action", "text", "role"]);
      check(
        line(data.text, 90) &&
          (data.role === "study" || data.role === "waiter"),
      );
      const source = speechSource(requestedModule(data).lesson, data.text);
      check(source);
      finish = meter.begin(id, raw);
      const bytes = await synthesize(c, meter, data.text, data.role, source === "fixed", signal);
      return new Response(bytes, {
        headers: {
          ...headers,
          "Content-Type": "audio/mpeg",
          "X-Kaiko-Usage": JSON.stringify(meter.stats),
        },
      });
    }
    const hint = action === "hint";
    check(action === "turn" || hint);
    const voice = data.wav !== undefined;
    keys([
      "action",
      "stage",
      "selections",
      "history",
      ...(hint ? [] : [voice ? "wav" : "text"]),
    ]);
    const scene = context(data, c.history);
    check(hint || scene.task === "speak" || scene.task === "dialogue");
    const wav = voice ? validateAudio(data.wav) : null;
    check(hint || !!wav || line(data.text));
    finish = meter.begin(id, raw);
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
      wav && scene.reference
        ? assess(c, meter, wav, scene.reference, signal)
        : undefined,
    ]);
    if (feedback.status === "rejected") throw feedback.reason;
    const result = feedback.value;
    const pronunciation =
      assessment.status === "fulfilled" ? assessment.value : undefined;
    if (result.waiter) remember(scene.module.id, result.waiter.zh);
    if (result.suggestion) remember(scene.module.id, result.suggestion.zh);
    const reply: Reply = {
      ...result,
      said,
      source: hint ? "hint" : wav ? "audio" : "text",
      assessment: pronunciation,
      assessmentUnavailable: !!(wav && scene.reference && !pronunciation),
    };
    return json({ reply, usage: meter.stats });
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    if (signal.aborted)
      return json(
        { error: "Request timed out. Retry or use the guided option." },
        504,
      );
    return json(
      {
        error:
          "The live service couldn’t complete this turn. Retry or use mock mode.",
      },
      502,
    );
  } finally {
    finish?.();
  }
}
