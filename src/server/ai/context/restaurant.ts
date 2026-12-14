import { createHash } from "node:crypto";
import { restaurant } from "@/content/restaurant";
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
  check(
    typeof stage === "number" &&
      Number.isInteger(stage) &&
      stage >= 1 &&
      stage <= restaurant.activities.length,
  );
  check(object(selections) && Array.isArray(history) && history.length <= 6);
  const picks: Record<string, number> = {};
  const order: Record<string, string> = {};
  const vocab = new Set<string>();
  const patterns: string[] = [];
  for (const s of restaurant.activities.slice(0, stage - 1)) {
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
  const s = restaurant.activities[stage - 1],
    task = resolveTask(s, picks);
  const id = restaurant.assignment[s.tutor ?? s.companion ?? "guide"];
  const companion = profiles.find((p) => p.id === id)!;
  const reference = task.type === "speak" ? task.target.zh : null;
  const goal =
    task.type === "dialogue" ? task.choices[task.answer].zh : reference;
  return {
    reference,
    goal,
    stage,
    task: task.type,
    scenario:
      "Mainland Chinese noodle restaurant. Two guests. Ming Ming orders dumplings and iced water.",
    proficiency: "absolute beginner",
    role: "guest",
    lesson: restaurant.objective,
    objective: task.prompt,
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
export type RestaurantContext = ReturnType<typeof context>;

// Synthesis is restricted to lesson text and short, validated server-generated phrases.
export const fixedLines = new Set<string>();
function collect(value: unknown) {
  if (Array.isArray(value)) value.forEach(collect);
  else if (object(value)) {
    if (typeof value.zh === "string" && !value.zh.includes("_"))
      fixedLines.add(value.zh);
    Object.values(value).forEach(collect);
  }
}
collect(restaurant);
const digest = (zh: string) => createHash("sha256").update(zh).digest("hex");
const generated = new Map<string, number>();
export function remember(zh: string) {
  if (generated.size >= 128) generated.delete(generated.keys().next().value!);
  generated.set(digest(zh), Date.now() + 600000);
}
export function canSpeak(zh: string) {
  return fixedLines.has(zh) || (generated.get(digest(zh)) ?? 0) > Date.now();
}
