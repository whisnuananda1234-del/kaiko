import type { PengyouId } from "@/pengyou/profiles";
import type { StageId } from "@/theme/stages";

export type Course = { id: string; title: string; units: Unit[] };
export type Unit = {
  id: string;
  title: string;
  stageId: StageId;
  lessons: Lesson[];
};
export type Assignment = {
  guide: PengyouId;
  coach: PengyouId;
  celebration: PengyouId;
};
export type Phrase = {
  zh: string; py: string; id: string; audio?: string; preferAudio?: boolean;
};
export type FoodIllustration =
  | "rice"
  | "noodles"
  | "water"
  | "tea"
  | "menu"
  | "dumplings"
  | "chili"
  | "mild"
  | "plain"
  | "bill";
export type ObjectIllustration =
  | "person" | "name-card" | "clock" | "phone" | "calendar"
  | "coin" | "apple" | "book" | "bag" | "shirt"
  | "station" | "library" | "shop" | "bus" | "ticket"
  | "key" | "passport" | "towel" | "luggage" | "lift";
export type Illustration = FoodIllustration | ObjectIllustration;
export type Venue =
  | "courtyard" | "produce-stall" | "park" | "street"
  | "cafe-counter" | "hotel-desk" | "guest-corridor"
  | "clothing-stall" | "transit";
export type Vocabulary = Phrase & {
  image: Illustration;
  tip: string;
  price?: number;
  label?: string;
};
export type SceneName =
  "entrance" | "welcome" | "dining" | "menu" | "kitchen" | "served" | "bill";
export type SentencePattern = {
  pieces: Phrase[];
  order: number[];
  solution: Phrase;
};
type Prompt = { key: string; prompt: string; hint: string; feedback: string };
type Options = { choices: Phrase[]; answer: number };
export type Exercise = Prompt &
  (
    | ((
        | { type: "choice" }
        | { type: "map" }
        | { type: "blank"; sentence: Phrase; solution: Phrase }
        | { type: "dialogue" }
      ) &
        Options)
    | { type: "listen"; sound: Phrase; choices: Vocabulary[]; answer: number }
    | { type: "object"; choices: Vocabulary[]; answer: number }
    | { type: "match"; pairs: Vocabulary[]; order: number[] }
    | ({ type: "arrange" } & SentencePattern)
  );
export type Task =
  | Exercise
  | { type: "explore"; prompt: string; items: Vocabulary[] }
  | {
      type: "select";
      prompt: string;
      slot: string;
      items: Vocabulary[];
      confirm: string;
    }
  | { type: "speak"; prompt: string; target: Phrase; alternatives?: Phrase[]; assess?: boolean; tip: string };
export type Stage = {
  title: string;
  scene: SceneName;
  line?: Phrase;
  tip?: string;
  support?: "full" | "pinyin" | "optional";
  companion?: keyof Assignment;
  tutor?: keyof Assignment;
  detail?: string;
};
export type Activity = Stage &
  (Task | { type: "branch"; slot: string; variants: Task[] });
export type Lesson = {
  id: string;
  title: string;
  shortTitle: string;
  objective: string;
  review: "Pending teacher validation" | "Reviewed";
  xp: number;
  minutes: number;
  assignment: Assignment;
  activities: Activity[];
  intro: Stage;
  partner: string;
  sharedOrder: Vocabulary[];
  venue?: Venue;
  scenario?: { description: string; role: string; vocabulary: Vocabulary[] };
  messages: {
    correct: string;
    retry: string;
    complete: string;
    matched: string;
  };
};
export type ExerciseResult = {
  errors: number;
  solved: boolean;
  matches: number[];
};
export type LessonProgress = {
  cursor: number;
  finished: number;
  results: Record<string, ExerciseResult>;
  completed: boolean;
  selections: Record<string, number>;
};
export const fresh: LessonProgress = {
  cursor: 0,
  finished: 0,
  results: {},
  completed: false,
  selections: {},
};
export const emptyResult: ExerciseResult = {
  errors: 0,
  solved: false,
  matches: [],
};

export function resolveTask(
  step: Activity,
  selections: LessonProgress["selections"],
): Task {
  return step.type === "branch"
    ? step.variants[selections[step.slot] ?? 0]
    : step;
}
export function selectedItems(lesson: Lesson, progress: LessonProgress) {
  const items: Record<string, Vocabulary> = {};
  for (const step of lesson.activities.slice(0, progress.cursor - 1)) {
    if (step.type === "select")
      items[step.slot] = step.items[progress.selections[step.slot]];
  }
  return items;
}
export function validate(ex: Exercise, selection: number[]) {
  if (ex.type === "match")
    return (
      selection.length === 2 &&
      !!ex.pairs[selection[0]] &&
      selection[0] === selection[1]
    );
  if (ex.type === "arrange")
    return (
      selection.length === ex.order.length &&
      selection.every((token, i) => token === ex.order[i])
    );
  return selection.length === 1 && selection[0] === ex.answer;
}
export function evaluate(
  ex: Exercise,
  prior: ExerciseResult,
  selection: number[],
): ExerciseResult {
  if (prior.solved) return prior;
  if (!validate(ex, selection)) return { ...prior, errors: prior.errors + 1 };
  if (ex.type !== "match") return { ...prior, solved: true };
  const matches = Array.from(new Set([...prior.matches, selection[0]]));
  return { ...prior, matches, solved: matches.length === ex.pairs.length };
}
export function percent(lesson: Lesson, progress: LessonProgress) {
  return Math.round((100 * progress.finished) / lesson.activities.length);
}
