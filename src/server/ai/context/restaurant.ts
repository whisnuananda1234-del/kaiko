import { createHash } from "node:crypto";
import { restaurant } from "@/content/restaurant";
import { stages } from "@/content/catalog";
import { loadModule } from "@/content/lessons";
import { profiles } from "@/pengyou/profiles";
import { resolveTask } from "@/learning/model";
import type { Turn } from "@/learning/interaction";
import { check } from "../config";

export function object(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
export function line(v: unknown, max = 180): v is string {
  return (
    typeof v === "string" &&
    v.length <= max &&
    v.trim().length > 0 &&
    !/[\p{Cc}<>]/u.test(v)
  );
}
export function context(data: Record<string, unknown>, limit: number) {
  const { stage, selections, history } = data;
  const entry = requestedModule(data);
  const { lesson } = entry;
  check(
    typeof stage === "number" &&
      Number.isInteger(stage) &&
      stage >= 1 &&
      stage <= lesson.activities.length,
  );
  check(object(selections) && Array.isArray(history) && history.length <= 6);
  const picks: Record<string, number> = {};
  const order: Record<string, string> = {};
  const vocab = new Set<string>();
  const patterns: string[] = [];
  for (const s of lesson.activities.slice(0, stage - 1)) {
    const t = resolveTask(s, picks);
    if (t.type === "select") {
      const i = selections[t.slot];
      check(typeof i === "number" && Number.isInteger(i) && t.items[i]);
      picks[t.slot] = i;
      order[t.slot] = t.items[i].zh;
    }
    if (t.type === "explore" || t.type === "select")
      t.items.forEach((p) => vocab.add(p.zh));
    if (t.type === "arrange" || t.type === "blank")
      patterns.push(t.solution.zh);
    if (t.type === "dialogue") patterns.push(t.choices[t.answer].zh);
    if (s.line) vocab.add(s.line.zh);
  }
  check(Object.keys(selections).length === Object.keys(picks).length);
  const turns: Turn[] = history.map((t) => {
    check(
      object(t) &&
        Object.keys(t).length === 3 &&
        typeof t.stage === "number" &&
        Number.isInteger(t.stage) &&
        t.stage > 0 &&
        t.stage <= stage &&
        line(t.guest) &&
        line(t.waiter, 90),
    );
    return { stage: t.stage, guest: t.guest, waiter: t.waiter };
  });
  const s = lesson.activities[stage - 1],
    task = resolveTask(s, picks);
  const id = lesson.assignment[s.tutor ?? s.companion ?? "guide"];
  const companion = profiles.find((p) => p.id === id)!;
  const reference = task.type === "speak" && (task.assess ?? lesson.id === restaurant.id)
    ? task.target.zh : null;
  const goal =
    task.type === "dialogue" ? task.choices[task.answer].zh :
    task.type === "speak" ? task.target.zh : null;
  return {
    reference,
    goal,
    stage,
    task: task.type,
    module: { id: entry.id, number: entry.number, title: entry.title },
    curriculumStage: stages.find((item) => item.id === entry.stageId)?.title,
    scenario: lesson.scenario?.description ??
      "Mainland Chinese noodle restaurant. Two guests. Ming Ming orders dumplings and iced water.",
    proficiency: "absolute beginner",
    role: lesson.scenario?.role ?? "guest",
    partnerRole: lesson.partner,
    lesson: lesson.objective,
    objective: task.prompt,
    expectedOutcome: goal,
    naturalAlternatives: task.type === "speak" ? task.alternatives?.map((phrase) => phrase.zh) : undefined,
    vocabulary: lesson.scenario?.vocabulary.map((phrase) => phrase.zh),
    scenarioDetail: s.detail,
    currentVocabulary:
      task.type === "explore" || task.type === "select"
        ? task.items.map((p) => p.zh)
        : undefined,
    listeningLine: task.type === "listen" ? task.sound.zh : undefined,
    scene: s.title,
    waiter: s.line?.zh,
    availableHint:
      "hint" in task
        ? task.hint
        : (s.tip ?? ("tip" in task ? task.tip : undefined)),
    pengyou: {
      id,
      name: companion.name,
      identity: companion.identity,
      personality: companion.personality,
    },
    order,
    priorVocabulary: [...vocab],
    patterns,
    history: limit ? turns.slice(-limit) : [],
  };
}
export type LessonContext = ReturnType<typeof context>;

export function requestedModule(data: Record<string, unknown>) {
  const id = Object.hasOwn(data, "module") ? data.module : restaurant.id;
  check(typeof id === "string");
  const entry = loadModule(id);
  check(entry);
  return entry;
}

// Synthesis is restricted to lesson text and short, validated server-generated phrases.
function collect(value: unknown, lines: Set<string>) {
  if (Array.isArray(value)) value.forEach((item) => collect(item, lines));
  else if (object(value)) {
    if (typeof value.zh === "string" && !value.zh.includes("_"))
      lines.add(value.zh);
    Object.values(value).forEach((item) => collect(item, lines));
  }
}
const digest = (id: string, zh: string) => createHash("sha256").update(id + ":" + zh).digest("hex");
const generated = new Map<string, number>();
export function remember(id: string, zh: string, account: string) {
  if (generated.size >= 128) generated.delete(generated.keys().next().value!);
  generated.set(digest(account + ":" + id, zh), Date.now() + 600000);
}
export function speechSource(lesson: typeof restaurant, zh: string, account: string) {
  const lines = new Set<string>();
  collect(lesson, lines);
  if (lines.has(zh)) return "fixed";
  return (generated.get(digest(account + ":" + lesson.id, zh)) ?? 0) > Date.now() ? "generated" : null;
}
