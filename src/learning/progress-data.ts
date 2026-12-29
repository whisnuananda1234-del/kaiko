import { fresh, resolveTask, type Lesson, type LessonProgress, type Vocabulary } from "./model";

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

export function validateProgress(lesson: Lesson, input: unknown): LessonProgress | null {
  if (!object(input)) return null;
  const { cursor, finished, completed, selections, results } = input;
  const count = lesson.activities.length;
  if (!integer(cursor, 0, count + 1) || !integer(finished, Math.max(0, cursor - 1), count)
    || typeof completed !== "boolean" || !object(selections) || !object(results)) return null;
  const allowedSelections = new Map(lesson.activities.flatMap((step) =>
    step.type === "select" ? [[step.slot, step.items.length] as const] : []));
  const picks: Record<string, number> = {};
  for (const [key, index] of Object.entries(selections)) {
    if (!integer(index, 0, (allowedSelections.get(key) ?? 0) - 1)) return null;
    picks[key] = index;
  }
  if (lesson.activities.slice(0, finished).some((step) => step.type === "select" && picks[step.slot] === undefined))
    return null;
  const tasks = new Map(lesson.activities.map((step) => resolveTask(step, picks))
    .flatMap((task) => "key" in task ? [[task.key, task] as const] : []));
  const scores: LessonProgress["results"] = {};
  for (const [key, score] of Object.entries(results)) {
    const task = tasks.get(key);
    if (!task || !object(score) || typeof score.solved !== "boolean" || !integer(score.errors, 0, 100000)
      || !Array.isArray(score.matches) || score.matches.length > 32) return null;
    const pairs = task.type === "match" ? task.pairs.length : 0;
    if (new Set(score.matches).size !== score.matches.length || !score.matches.every((item) => integer(item, 0, pairs - 1)))
      return null;
    scores[key] = { errors: score.errors, solved: score.solved, matches: score.matches };
  }
  return { ...fresh, cursor, finished, completed, selections: picks, results: scores };
}

export function progressDetails(lesson: Lesson, state: LessonProgress) {
  const vocabulary = new Map<string, { zh: string; py: string; meaning: string }>();
  function remember(item: Vocabulary) {
    if (item.zh.length <= 90 && item.py.length <= 160 && item.id.length <= 240)
      vocabulary.set(item.zh, { zh: item.zh, py: item.py, meaning: item.id });
  }
  const activities = lesson.activities.slice(0, state.finished).map((step, index) => {
    const task = resolveTask(step, state.selections);
    if (task.type === "explore") task.items.forEach(remember);
    if (task.type === "select") remember(task.items[state.selections[task.slot]]);
    if (task.type === "match") task.pairs.forEach(remember);
    if (task.type === "listen" || task.type === "object") remember(task.choices[task.answer]);
    return "key" in step ? step.key : "step-" + (index + 1);
  });
  return { activities, vocabulary: Array.from(vocabulary.values()).slice(0, 100) };
}

type SummaryProgress = Pick<LessonProgress, "cursor" | "finished" | "completed">;

export function canEnterModule(
  modules: readonly { id: string; access?: "free" | "tester" | "premium"; prerequisite?: string }[],
  records: readonly SummaryProgress[],
  index: number,
) {
  const entry = modules[index];
  if (!entry) return false;
  const progress = records[index];
  if (progress?.completed || (progress?.cursor ?? 0) > 0 || (progress?.finished ?? 0) > 0)
    return true;
  if (entry.access === "premium") return false;
  if (!entry.prerequisite) return true;
  return records[modules.findIndex((candidate) => candidate.id === entry.prerequisite)]?.completed === true;
}
