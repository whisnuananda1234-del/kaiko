import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";

// Run the same server modules as the Next route, with no build or provider network.
const root = new URL("../src/", import.meta.url);
registerHooks({
  resolve(id, ctx, next) {
    if (id.startsWith("@/"))
      return {
        url: new URL(id.slice(2) + ".ts", root).href,
        shortCircuit: true,
      };
    if (ctx.parentURL?.startsWith(root.href) && id.startsWith("."))
      return {
        url: new URL(id + ".ts", ctx.parentURL).href,
        shortCircuit: true,
      };
    return next(id, ctx);
  },
  load(url, ctx, next) {
    if (!url.startsWith(root.href) || !url.endsWith(".ts"))
      return next(url, ctx);
    const source = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText;
    return { source, format: "module", shortCircuit: true };
  },
});
for (const key of Object.keys(process.env))
  if (/^(AI_|AZURE_|OPENAI_)/.test(key)) delete process.env[key];
const token = "t".repeat(48);
Object.assign(process.env, {
  OPENAI_API_KEY: "fake",
  AI_ENABLED: "true",
  AI_PROTOTYPE_TOKEN: token,
  AZURE_SPEECH_REGION: "eastasia",
  AZURE_SPEECH_KEY: "fake",
  AI_HISTORY_TURNS: "2",
  AI_REQUEST_LIMIT: "40",
});
const origin = "http://127.0.0.1:3000";
const waiter = {
  zh: "好的，请坐。",
  py: "Hǎo de, qǐng zuò.",
  id: "Baik, silakan duduk.",
};
const good = {
  understood: true,
  goalMet: true,
  waiter,
  tutor: "Bagus!",
  grammar: null,
  vocabulary: null,
  appropriateness: null,
  suggestion: null,
};
let transcript = "我想吃饺子。",
  providerError = false,
  assessError = false,
  malformed = false;
const calls = [];
globalThis.fetch = async (url, init) => {
  const path = new URL(url).pathname;
  calls.push({ path, body: init.body, headers: init.headers });
  if (providerError)
    return new Response("PRIVATE upstream details", { status: 500 });
  if (path === "/v1/audio/transcriptions")
    return Response.json({ text: transcript });
  if (path === "/v1/responses") {
    const hint = JSON.parse(JSON.parse(init.body).input).mode === "hint";
    const reply = hint
      ? { ...good, goalMet: false, understood: false, waiter: null }
      : good;
    const text = JSON.stringify(
      malformed ? { ...reply, toneScore: 99 } : reply,
    );
    return Response.json({
      object: "response",
      status: "completed",
      output: [
        {
          type: "message",
          role: "assistant",
          content: [{ type: "output_text", text, annotations: [] }],
        },
      ],
      usage: { input_tokens: 100, output_tokens: 50 },
    });
  }
  if (path === "/cognitiveservices/v1")
    return new Response("mock audio", {
      headers: { "Content-Type": "audio/mpeg" },
    });
  if (path.startsWith("/speech/"))
    return assessError
      ? new Response("", { status: 503 })
      : Response.json({
          RecognitionStatus: "Success",
          NBest: [
            {
              AccuracyScore: 85,
              CompletenessScore: 90,
              FluencyScore: 77,
              ToneScore: 98,
              Words: [
                {
                  Word: "饺子",
                  AccuracyScore: 68,
                  ErrorType: "Mispronunciation",
                },
              ],
            },
          ],
        });
  throw Error("Unexpected network call");
};
const { GET, POST } = await import("../src/app/api/restaurant/route.ts");
const { meter } = await import("../src/server/ai/usage/meter.ts");
const { configuration } = await import("../src/server/ai/config.ts");
const { context } = await import("../src/server/ai/context/restaurant.ts");
const post = (body, headers = {}) =>
  POST(
    new Request(origin + "/api/restaurant", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: "Bearer " + token,
        "x-request-id": crypto.randomUUID(),
        origin,
        ...headers,
      },
      body: JSON.stringify(body),
    }),
  );
const turn = {
  action: "turn",
  history: [],
  selections: {},
  stage: 1,
  text: "两位。",
};
const unlock = { action: "unlock" };
function clip(sample = 500, seconds = 1) {
  const b = Buffer.alloc(44 + 32000 * seconds);
  b.write("RIFF");
  b.writeUInt32LE(b.length - 8, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(16000, 24);
  b.writeUInt32LE(32000, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(b.length - 44, 40);
  for (let i = 44; i < b.length; i += 2)
    b.writeInt16LE(i % 4 ? sample : -sample, i);
  return b.toString("base64");
}
const spoken = {
  action: "turn",
  stage: 8,
  history: [],
  selections: { main: 1 },
  wav: clip(),
};
test("disabled or missing credentials, denied token and cross-origin requests cost nothing", async () => {
  delete process.env.OPENAI_API_KEY;
  assert.deepEqual(await GET().json(), { available: false });
  assert.equal((await post(turn)).status, 503);
  process.env.OPENAI_API_KEY = "fake";
  process.env.AI_ENABLED = "false";
  assert.equal((await post(turn)).status, 503);
  process.env.AI_ENABLED = "true";
  assert.deepEqual(await GET().json(), { available: true });
  assert.equal((await post(turn, { authorization: "" })).status, 403);
  assert.equal(
    (await post(turn, { origin: "https://other.example" })).status,
    403,
  );
  assert.equal((await post(unlock)).status, 200);
  assert.equal(calls.length, 0);
});
test("invalid stages, raw TTS, malformed, silent and too long audio never reach a provider", async () => {
  for (const bad of [
    { ...turn, stage: 2 },
    { ...turn, text: " " },
    { ...turn, role: "admin" },
    { ...turn, selections: { main: 0 } },
    { ...spoken, wav: "xyz" },
    { ...spoken, wav: clip(0) },
    { ...spoken, wav: clip(500, 26) },
    { action: "audio", text: "随便", role: "study" },
  ])
    assert.ok([400, 413, 422].includes((await post(bad)).status));
  assert.equal(calls.length, 0);
});
test("Responses SDK builds bounded lesson context, strict output and separate tutor hints for all three profiles", async () => {
  for (let stage = 1; stage <= 16; stage++) {
    const selections = {
      ...(stage > 6 && { main: 0 }),
      ...(stage > 9 && { spice: 1 }),
      ...(stage > 12 && { drink: 1 }),
    };
    const history = Array.from({ length: 4 }, () => ({
      stage: 1,
      guest: "两位",
      waiter: "请进",
    }));
    const r = await post({ action: "hint", stage, selections, history });
    assert.equal(r.status, 200, "stage " + stage);
    const result = await r.json();
    assert.equal(result.reply.waiter, null);
    const req = JSON.parse(calls.at(-1).body);
    assert.equal(req.model, "gpt-6.2-sol");
    assert.equal(req.store, false);
    assert.ok(req.text.format.strict);
    assert.equal(req.max_output_tokens, 1200);
    const { scene } = JSON.parse(req.input);
    assert.equal(
      scene.pengyou.id,
      stage === 16
        ? "pingping"
        : [5, 11].includes(stage)
          ? "mingming"
          : "qingqing",
    );
    assert.equal(scene.role, "guest");
    assert.equal(scene.history.length, 2);
    if (stage === 8) {
      assert.equal(scene.order.main, "牛肉面");
      assert.ok(scene.priorVocabulary.includes("米饭"));
      assert.ok(scene.patterns.includes("我要一碗牛肉面。"));
    }
  }
  assert.equal(context(turn, 0).reference, null);
});
test("typed turn, replay protection, usage and fixed audio cache", async () => {
  const prior = (await (await post(unlock)).json()).usage.tokens;
  const headers = { "x-request-id": crypto.randomUUID() };
  const { reply, usage } = await (await post(turn, headers)).json();
  assert.equal(reply.said, turn.text);
  assert.equal(reply.assessment, undefined);
  assert.equal(usage.tokens, prior + 150);
  assert.ok(usage.estimatedUsd > 0);
  assert.equal((await post(turn, headers)).status, 409);
  const n = calls.length;
  for (const text of ["米饭", "米饭", waiter.zh]) {
    const r = await post({ action: "audio", text, role: "waiter" });
    assert.equal(r.status, 200);
    assert.equal(await r.text(), "mock audio");
  }
  assert.equal(calls.length, n + 2);
  assert.match(calls.at(-1).body, /zh-CN-XiaoxiaoNeural/);
});
test("Mandarin transcription receives no answer prompt, raw transcript retained, Azure assessment only for scripted audio", async () => {
  const n = calls.length;
  const { reply } = await (await post(spoken)).json();
  const transcribe = calls[n].body;
  assert.equal(transcribe.get("model"), "gpt-transcribe");
  assert.equal(transcribe.get("prompt"), null);
  assert.equal(transcribe.get("languages[]"), "zh");
  assert.equal(reply.said, transcript);
  assert.deepEqual(reply.assessment, {
    accuracy: 85,
    fluency: 77,
    completeness: 90,
    words: [{ word: "饺子", accuracy: 68, error: "Mispronunciation" }],
  });
  const azure = calls.slice(n).find((c) => c.path.startsWith("/speech/"));
  assert.equal(
    JSON.parse(Buffer.from(azure.headers["Pronunciation-Assessment"], "base64"))
      .ReferenceText,
    "来一份饺子。",
  );
  const free = await (
    await post({ ...spoken, stage: 1, selections: {} })
  ).json();
  assert.equal(free.reply.assessment, undefined);
  assert.equal(calls.length, n + 5);
});
test("assessment outage, unclear speech, invalid schema, provider failure and no SDK auto-retry", async () => {
  assessError = true;
  assert.equal(
    (await (await post(spoken)).json()).reply.assessmentUnavailable,
    true,
  );
  transcript = "...";
  assert.equal((await post(spoken)).status, 422);
  malformed = true;
  assert.equal((await post(turn)).status, 502);
  providerError = true;
  const n = calls.length;
  const r = await post(turn);
  assert.equal(r.status, 502);
  assert.doesNotMatch(await r.text(), /PRIVATE/);
  assert.equal(calls.length, n + 1);
});
test("concurrent duplicate, request quota and token reservations are enforced before dispatch", async () => {
  const m = meter({ ...configuration(), requests: 1, budget: 7200 });
  const end = m.begin("a", "turn");
  assert.throws(() => m.begin("b", "turn"), { status: 409 });
  end();
  assert.throws(() => m.begin("c", "turn"), { status: 429 });
  const close = m.reserve();
  assert.throws(() => m.reserve(), { status: 429 });
  close(null);
  assert.equal(m.stats.incompleteEstimate, true);
  assert.throws(() => m.reserve(), { status: 429 });
});

test("route quota rejects a recording before any additional speech charge", async () => {
  const remaining = (await (await post(unlock)).json()).usage.remaining;
  for (let i = 0; i < remaining; i++)
    await post({ action: "audio", text: "米饭", role: "waiter" });
  const n = calls.length;
  assert.equal((await post(spoken)).status, 429);
  assert.equal(calls.length, n);
});
