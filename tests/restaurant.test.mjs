import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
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
const { restaurantApi } = await import("../src/server/ai/restaurant.ts");
const { currentMeter, meter } = await import("../src/server/ai/usage/meter.ts");
const { GET, POST } = restaurantApi(async (request, config) => {
  if (request.headers.get("authorization") !== "Bearer " + token) return null;
  const active = currentMeter(config);
  return {
    scope: "test-account",
    usage: async () => active.stats,
    reserve: async ({ id, raw }) => {
      const complete = active.begin(id, raw);
      return { meter: active, finish: async () => { complete(); return active.stats; } };
    },
  };
}, () => true);
const get = () => GET(new Request("http://127.0.0.1:3000/api/restaurant", { headers: { authorization: "Bearer " + token } }));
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
test("disabled or missing credentials, denied access and cross-origin requests cost nothing", async () => {
  delete process.env.OPENAI_API_KEY;
  assert.deepEqual(await (await get()).json(), { available: false });
  assert.equal((await post(turn)).status, 503);
  process.env.OPENAI_API_KEY = "fake";
  process.env.AI_ENABLED = "false";
  assert.equal((await post(turn)).status, 503);
  process.env.AI_ENABLED = "true";
  assert.deepEqual(await (await get()).json(), { available: true });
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
const { stages } = await import("../src/content/catalog.ts");
const { briefModules, sections, restaurantParts, restaurantPartAvailable, restaurantPartFor } = await import("../src/content/sections.ts");
const { loadCurriculumCatalog, loadModule, loadModuleSummaries } = await import("../src/content/lessons.ts");
const { matchesText } = await import("../src/learning/speech.ts");
const { evaluate, emptyResult, resolveTask, validate } = await import("../src/learning/model.ts");
const { canEnterModule } = await import("../src/learning/progress-data.ts");

test("BAMA catalog has 24 modules with the planned free, tester and premium split", () => {
  assert.equal(briefModules.length, 24);
  assert.deepEqual([1, 2, 3, 4].map(phase => briefModules.filter(entry => entry.phase === phase).length), [6, 6, 6, 6]);
  assert.deepEqual(["free", "tester", "premium"].map(access => briefModules.filter(entry => entry.access === access).length), [6, 3, 15]);
  const ids = briefModules.flatMap(entry => entry.lessons);
  assert.equal(new Set(ids).size, ids.length);
  for (const entry of briefModules) assert.ok(Object.hasOwn(sections, entry.section));
  for (const id of ids) assert.ok(loadModule(id), id);
});

test("the section entry points and preserved lesson records work independently", () => {
  const modules = loadModuleSummaries();
  const records = modules.map(() => ({ cursor: 0, finished: 0, completed: false }));
  const index = id => modules.findIndex(module => module.id === id);
  const open = id => canEnterModule(modules, records, index(id));
  for (const id of ["greetings", "restaurant", "numbers-prices", "directions"]) assert.equal(open(id), true, id);
  for (const id of ["customer-orders", "transportation", "hotel-check-in", "shopping"]) assert.equal(open(id), false, id);
  records[index("directions")].completed = true;
  assert.equal(open("transportation"), true);
  assert.equal(open("customer-orders"), false);
  records[index("shopping")].cursor = 4;
  assert.equal(open("shopping"), true);
  records[index("restaurant")].completed = true;
  assert.equal(open("customer-orders"), true);
});

test("five Resto stage ranges cover every original activity and unlock on completion", () => {
  const { lesson } = loadModule("restaurant");
  assert.equal(restaurantParts.length, 5);
  let previous = 0;
  for (const part of restaurantParts) {
    assert.equal(part.start, previous + 1);
    assert.equal(restaurantPartAvailable(part, part.start - 2), false);
    assert.equal(restaurantPartAvailable(part, previous), true);
    assert.equal(restaurantPartFor(previous), part);
    previous = part.end;
  }
  assert.equal(previous, lesson.activities.length);
});

const workbookFollowUps = new Set(["first-meet-background", "morning-bites-hot", "grocery-run-aisles"]);

for (const entry of loadCurriculumCatalog().filter(({ id }) => !id.startsWith("mandarin-101-") && !id.startsWith("morning-bites-") && !/-[12]$/.test(id) && !workbookFollowUps.has(id))) {
  test(`Module ${entry.number} ${entry.title} has valid activities and a bounded mocked AI turn`, async () => {
    const { lesson } = loadModule(entry.id);
    assert.equal(lesson.review, "Pending teacher validation");
    assert.ok(lesson.objective.trim());
    assert.equal(lesson.activities.length, entry.id === "restaurant" ? 16 : 9);
    const picks = {};
    let liveExchange;
    let flexible = 0;
    for (const [index, beat] of lesson.activities.entries()) {
      const task = resolveTask(beat, picks);
      assert.ok(task.prompt.trim());
      if (beat.type === "branch") assert.ok(beat.variants.length > 1);
      if (task.type === "dialogue" || task.type === "speak") {
        flexible++;
        if (task.type === "speak") {
          assert.ok(matchesText(task.target.py, task.target));
          for (const variant of task.alternatives ?? []) {
            assert.ok(matchesText(variant.zh + "，谢谢！", variant));
            if (!/^(请问|不好意思|您好)/u.test(variant.zh))
              assert.ok(matchesText("请问，" + variant.zh, variant));
          }
        }
        liveExchange = { action: "turn", module: entry.id, stage: index + 1, selections: { ...picks }, history: [],
          text: task.type === "speak" ? (task.alternatives?.[0] ?? task.target).zh : task.choices[task.answer].zh };
      }
      if (task.type === "match") {
        assert.deepEqual([...task.order].sort(), task.pairs.map((_, i) => i));
        const result = task.pairs.reduce((score, _, i) => evaluate(task, score, [i, i]), emptyResult);
        assert.equal(result.solved, true);
        assert.equal(validate(task, [0, 1]), false);
      } else if (task.type === "arrange") {
        assert.equal(validate(task, task.order), true);
        assert.equal(validate(task, []), false);
      } else if ("choices" in task) {
        assert.ok(task.choices[task.answer]);
        assert.equal(validate(task, [task.answer]), true);
        assert.equal(validate(task, [(task.answer + 1) % task.choices.length]), false);
      }
      if (task.type === "select") picks[task.slot] = 0;
      assert.ok(context({ module: entry.id, stage: index + 1, selections: Object.fromEntries(
        Object.entries(picks).filter(([key]) => task.type !== "select" || key !== task.slot)
      ), history: [] }, 2).objective);
    }
    assert.ok(flexible / lesson.activities.length >= 0.30 && flexible / lesson.activities.length <= 0.34);
    const assets = (item) => {
      if (item === null || typeof item !== "object") return;
      if (typeof item.zh === "string") {
        assert.ok(item.py.trim() && item.id.trim());
        if (item.audio) assert.ok(existsSync("public" + decodeURIComponent(item.audio)), item.audio);
      }
      Object.values(item).forEach(assets);
    };
    assets(lesson);
    assert.ok(liveExchange);
    const result = await post(liveExchange);
    assert.equal(result.status, 200);
    const { reply } = await result.json();
    assert.equal(reply.said, liveExchange.text);
    assert.equal(reply.assessment, undefined);
    const { scene } = JSON.parse(JSON.parse(calls.at(-1).body).input);
    assert.equal(scene.module.id, entry.id);
    assert.equal(scene.curriculumStage, stages[entry.stageId - 1].title);
    assert.equal(scene.partnerRole, lesson.partner);
    assert.ok(scene.expectedOutcome);
  });
}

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

const { summarizeLearning } = await import("../src/account/learning-progress.ts");

test("profile progress counts saved activities and resumes the next Resto stage", () => {
  const modules = loadModuleSummaries();
  const empty = modules.map(() => ({ cursor: 0, finished: 0, completed: false }));
  const baseline = summarizeLearning(modules, empty);
  assert.equal(baseline.started, false);
  assert.equal(baseline.xp, 0);
  assert.equal(baseline.resume, undefined);
  assert.equal(baseline.topics.some(({ id }) => id === "hotel"), false);

  const index = modules.findIndex(({ id }) => id === "restaurant");
  const current = [...empty];
  current[index] = { cursor: 3, finished: 2, completed: false };
  const progress = summarizeLearning(modules, current);
  assert.equal(progress.started, true);
  assert.equal(progress.completed, 0);
  assert.equal(progress.restoStages, 1);
  assert.equal(progress.resume.href, "/learn/restaurant?part=2");

  current[index] = { cursor: 0, finished: 0, completed: true };
  const complete = summarizeLearning(modules, current);
  assert.equal(complete.completed, 1);
  assert.equal(complete.xp, modules[index].xp);
  assert.equal(complete.restoStages, 5);
  assert.equal(complete.resume, undefined);
  assert.equal(complete.topics.find(({ id }) => id === "restaurant").finished, modules[index].activityCount);
});

test("Mandarin 101 is independently available, with ordered stages and written-mark practice", () => {
  const entry = briefModules.find(({ title }) => title === "Mandarin 101");
  assert.equal(entry.access, "free");
  assert.deepEqual(entry.lessons, ["mandarin-101-pinyin", "mandarin-101-tones", "mandarin-101-numbers"]);

  const modules = loadModuleSummaries();
  const records = modules.map(() => ({ cursor: 0, finished: 0, completed: false }));
  const indices = entry.lessons.map(id => modules.findIndex(module => module.id === id));
  const accessible = () => indices.map(index => canEnterModule(modules, records, index));
  assert.deepEqual(accessible(), [true, false, false]);
  records[indices[0]].completed = true;
  assert.deepEqual(accessible(), [true, true, false]);
  records[indices[1]].completed = true;
  assert.deepEqual(accessible(), [true, true, true]);

  for (const id of entry.lessons) {
    const { lesson } = loadModule(id);
    assert.equal(lesson.review, "Pending teacher validation");
    assert.ok(lesson.activities.some(activity => activity.type === "explore"));
    for (const activity of lesson.activities) {
      assert.ok(activity.type === "explore" || activity.type === "choice");
      if (activity.type === "choice") {
        assert.ok(activity.choices[activity.answer]);
        assert.equal(validate(activity, [activity.answer]), true);
        assert.equal(validate(activity, [(activity.answer + 1) % activity.choices.length]), false);
      }
    }
  }
  assert.ok(loadModule("mandarin-101-numbers").lesson.scenario.vocabulary.some(word => word.zh === "一百"));
});

test("Morning Bites starts independently of Eating Out and unlocks flavor practice in order", () => {
  const modules = loadModuleSummaries();
  const records = modules.map(() => ({ cursor: 0, finished: 0, completed: false }));
  const menu = modules.findIndex(({ id }) => id === "morning-bites-menu");
  const flavors = modules.findIndex(({ id }) => id === "morning-bites-flavors");
  assert.equal(modules[menu].access, "free");
  assert.equal(canEnterModule(modules, records, menu), true);
  assert.equal(canEnterModule(modules, records, flavors), false);
  records[menu].completed = true;
  assert.equal(canEnterModule(modules, records, flavors), true);
  for (const index of [menu, flavors]) {
    const { lesson } = loadModule(modules[index].id);
    assert.equal(lesson.review, "Pending teacher validation");
    assert.equal(lesson.activities.length, 5);
    for (const activity of lesson.activities) {
      if (activity.type === "explore") assert.ok(activity.items.length > 1);
      if (activity.type === "choice") {
        assert.equal(validate(activity, [activity.answer]), true);
        assert.equal(validate(activity, [(activity.answer + 1) % activity.choices.length]), false);
      }
    }
  }
});

test("all workbook modules are connected and the 32 new drafts preserve access and stage order", () => {
  const modules = loadModuleSummaries();
  const empty = { cursor: 0, finished: 0, completed: false };
  const newEntries = briefModules.filter(entry => entry.lessons[0]?.endsWith("-1"));
  assert.ok(briefModules.every(entry => entry.lessons.length > 0));
  assert.equal(newEntries.length, 16);
  assert.deepEqual(["free", "tester", "premium"].map(access =>
    newEntries.filter(entry => entry.access === access).length), [1, 2, 13]);
  for (const entry of newEntries) {
    const [first, second] = entry.lessons.map(id => modules.findIndex(module => module.id === id));
    const records = modules.map(() => ({ ...empty }));
    assert.equal(entry.lessons.length, 2);
    assert.equal(canEnterModule(modules, records, first), entry.access !== "premium", entry.title);
    assert.equal(canEnterModule(modules, records, second), false, entry.title);
    records[first].completed = true;
    assert.equal(canEnterModule(modules, records, second), entry.access !== "premium", entry.title);
    for (const index of [first, second]) {
      const { lesson } = loadModule(modules[index].id);
      assert.equal(lesson.review, "Pending teacher validation");
      assert.equal(lesson.activities.length, 4);
      for (const task of lesson.activities) {
        if (task.type === "explore") assert.equal(task.items.length, 3);
        else {
          assert.equal(task.type, "choice");
          assert.equal(validate(task, [task.answer]), true);
          assert.equal(validate(task, [(task.answer + 1) % 3]), false);
          assert.ok(task.choices.every(phrase => [phrase.zh, phrase.py, phrase.id].every(value => value.trim())));
        }
      }
    }
  }
});

test("workbook follow-ups unlock from existing free lesson completion", () => {
  const modules = loadModuleSummaries();
  const records = modules.map(() => ({ cursor: 0, finished: 0, completed: false }));
  const expected = {
    "first-meet-background": "greetings",
    "morning-bites-hot": "morning-bites-flavors",
    "grocery-run-aisles": "numbers-prices",
  };
  for (const [id, prerequisite] of Object.entries(expected)) {
    const index = modules.findIndex(module => module.id === id);
    const previous = modules.findIndex(module => module.id === prerequisite);
    assert.equal(modules[index].prerequisite, prerequisite);
    assert.equal(canEnterModule(modules, records, index), false);
    records[previous].completed = true;
    assert.equal(canEnterModule(modules, records, index), true);
    const { lesson } = loadModule(id);
    assert.equal(lesson.review, "Pending teacher validation");
    for (const activity of lesson.activities) {
      if (activity.type === "explore") assert.ok(activity.items.length >= 2);
      else {
        assert.equal(activity.type, "choice");
        assert.equal(validate(activity, [activity.answer]), true);
        assert.equal(validate(activity, [(activity.answer + 1) % activity.choices.length]), false);
      }
    }
  }
});
