import { currentAccount } from "@/server/supabase/server";
import { loadModule } from "@/content/lessons";
import { progressDetails, validateProgress } from "@/learning/progress-data";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const unavailable = () => json({ error: "Cloud progress is temporarily unavailable." }, 503);

export async function GET() {
  const account = await currentAccount();
  if (account.state === "unavailable") return unavailable();
  if (account.state !== "signed-in") return json({ error: "Sign in to sync progress." }, 401);
  const { data, error } = await account.db.from("module_progress").select("module_id, revision, snapshot");
  return error ? unavailable() : json({ accountId: account.user.id, records: data });
}

async function readProgress(req: Request) {
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json" || !req.body) return null;
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let length = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    length += part.value.length;
    if (length > 28000) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(part.value, { stream: true });
  }
  return JSON.parse(text + decoder.decode()) as Record<string, unknown> | null;
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  if (req.headers.get("origin") !== url.protocol + "//" + (req.headers.get("host") ?? url.host))
    return json({ error: "Invalid origin." }, 403);
  const account = await currentAccount();
  if (account.state === "unavailable") return unavailable();
  if (account.state !== "signed-in") return json({ error: "Sign in to sync progress." }, 401);
  const body = await readProgress(req).catch(() => null);
  if (body?.accountId !== account.user.id || typeof body?.module !== "string" ||
      (body.expected !== null && (!Number.isSafeInteger(body.expected) || Number(body.expected) < 0 || Number(body.expected) > 2147483646)))
    return json({ error: "Invalid progress update." }, 400);
  const entry = loadModule(body.module);
  const snapshot = entry && validateProgress(entry.lesson, body.snapshot);
  if (!entry || !snapshot) return json({ error: "Invalid saved lesson." }, 400);
  const { activities, vocabulary } = progressDetails(entry.lesson, snapshot);
  const { data, error } = await account.db.rpc("save_kaiko_progress", {
    p_module: entry.id, p_expected: body.expected, p_snapshot: snapshot, p_activities: activities, p_vocabulary: vocabulary,
  });
  if (error) return unavailable();
  return json(data, data.conflict ? 409 : 200);
}
