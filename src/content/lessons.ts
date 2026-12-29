import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Activity, Assignment, Illustration, Lesson, Phrase, Venue, Vocabulary } from "@/learning/model";
import { stages, type CurriculumModule, type ModuleSummary } from "./catalog";
import { modulePlacement } from "./sections";
import { restaurant } from "./restaurant";

type PhraseRow = [hanzi: string, pinyin: string, indonesian: string];
type CardRow = [phrase: string, illustration: Illustration, note: string];
type Base = {
  key: string;
  title: string;
  prompt: string;
  line?: string;
  detail?: string;
  support?: Activity["support"];
  hint?: string;
  tutor?: keyof Assignment;
};
type SourceActivity = Base & (
  | { type: "explore"; cards: string[] }
  | { type: "select"; cards: string[]; slot: string; confirm: string }
  | { type: "match"; cards: string[]; order: number[]; feedback: string }
  | { type: "listen"; listen: string; cards: string[]; answer: number; feedback: string }
  | { type: "object"; cards: string[]; answer: number; feedback: string }
  | { type: "choice" | "dialogue" | "map"; options: string[]; answer: number; feedback: string }
  | { type: "arrange"; words: string[]; order: number[]; model: string; feedback: string }
  | { type: "speak"; model: string; alternatives: string[]; practice?: "scripted" | "flexible" }
);

type SourceLesson = {
  shortTitle: string;
  objective: string;
  outcome: string;
  venue: Venue;
  role: string;
  partner: string;
  scenario: string;
  intro: string;
  guide: Assignment["guide"];
  coach: Assignment["coach"];
  phrases: Record<string, PhraseRow>;
  cards: Record<string, CardRow>;
  activities: SourceActivity[];
};

function compile(source: SourceLesson, id: string, title: string): Lesson {
  function required(value: string | undefined, field: string) {
    if (!value?.trim()) throw Error(`${id} is missing ${field}`);
    return value;
  }
  function phrase(key: string): Phrase {
    const row = source.phrases[key];
    if (!row || row.length !== 3) throw Error(`${id} has no phrase ${key}`);
    const [zh, py, translation] = row;
    const clip = createHash("sha256").update(zh).digest("hex").slice(0, 16);
    const audio = "/audio/curriculum/" + clip + ".m4a";
    const bundled = existsSync(join(process.cwd(), "public", audio));
    return {
      zh: required(zh, key), py: required(py, key), id: required(translation, key),
      ...(bundled ? { audio, preferAudio: true } : {}),
    };
  }
  function card(key: string): Vocabulary {
    const row = source.cards[key];
    if (!row || row.length !== 3) throw Error(`${id} has no card ${key}`);
    const [text, image, tip] = row;
    return { ...phrase(text), image, tip: required(tip, key) };
  }
  const keys = new Set<string>();
  const activities = source.activities.map((item): Activity => {
    const { type, key, title, prompt, line, detail, tutor } = item;
    if (!key || keys.has(key)) throw Error(`${id} has a duplicate or missing activity key`);
    keys.add(key);
    const base = {
      key,
      title: required(title, key),
      prompt: required(prompt, key),
      scene: "entrance" as const,
      line: line ? phrase(line) : undefined,
      detail,
      tutor,
      companion: type === "listen" || type === "speak" ? "coach" as const : "guide" as const,
      support: item.support ?? "full",
      tip: item.hint,
    };
    if (type === "explore") return { ...base, type, items: item.cards.map(card) };
    if (type === "select")
      return { ...base, type, items: item.cards.map(card), slot: item.slot, confirm: item.confirm };
    if (type === "speak")
      return {
        ...base, type, target: phrase(item.model), alternatives: item.alternatives.map(phrase),
        tip: required(item.hint, key),
        assess: item.practice === "scripted",
      };
    const scored = { ...base, hint: required(item.hint, key), feedback: required(item.feedback, key) };
    if (type === "match") return { ...scored, type, pairs: item.cards.map(card), order: item.order };
    if (type === "arrange")
      return { ...scored, type, pieces: item.words.map(phrase), order: item.order, solution: phrase(item.model) };
    if (type === "listen")
      return { ...scored, type, sound: phrase(item.listen), choices: item.cards.map(card), answer: item.answer };
    if (type === "object")
      return { ...scored, type, choices: item.cards.map(card), answer: item.answer };
    if (type === "choice" || type === "dialogue" || type === "map")
      return { ...scored, type, choices: item.options.map(phrase), answer: item.answer };
    throw Error(`${id} has an unknown activity type`);
  });
  return {
    id, title, shortTitle: source.shortTitle, objective: source.objective,
    review: "Pending teacher validation", xp: 10, minutes: 6, venue: source.venue,
    scenario: {
      role: source.role,
      description: source.scenario,
      vocabulary: Object.keys(source.cards).map(card),
    },
    partner: source.partner,
    assignment: { guide: source.guide, coach: source.coach, celebration: "pingping" },
    intro: { title: source.intro, scene: "entrance", companion: "guide" },
    sharedOrder: [],
    activities,
    messages: { correct: "Tepat!", retry: "Coba lagi.", matched: "Cocok! Cari pasangan berikutnya.", complete: source.outcome },
  };
}

const contentRoot = () => join(process.cwd(), "data", "curriculum");

export function loadCurriculumCatalog(): CurriculumModule[] {
  const entries: Pick<CurriculumModule, "id" | "stageId" | "title">[] =
    JSON.parse(readFileSync(join(contentRoot(), "index.json"), "utf8"));
  const ids = new Set<string>();
  return entries.map((entry, index) => {
    const prior = entries[index - 1];
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(entry.id) || ids.has(entry.id) ||
      !entry.title.trim() || !stages.some(({ id }) => id === entry.stageId) ||
      (prior && prior.stageId > entry.stageId)
    ) throw Error("Invalid curriculum entry: " + entry.id);
    ids.add(entry.id);
    const placement = modulePlacement(entry.id);
    if (!placement && entry.id !== "everyday-conversations")
      throw Error("No BAMA catalog placement for " + entry.id);
    const slot = placement?.lessons.indexOf(entry.id) ?? 0;
    return {
      ...entry, number: index + 1,
      section: placement?.section ?? "social", access: placement?.access ?? "free",
      prerequisite: slot > 0 ? placement?.lessons[slot - 1] : undefined,
    };
  });
}

function loadLesson({ id, title }: CurriculumModule) {
  return id === restaurant.id ? restaurant :
    compile(JSON.parse(readFileSync(join(contentRoot(), id + ".json"), "utf8")), id, title);
}

export function loadModule(id: string) {
  const metadata = loadCurriculumCatalog().find((module) => module.id === id);
  if (!metadata) return undefined;
  return { ...metadata, lesson: loadLesson(metadata) };
}

export function loadModuleSummaries(): ModuleSummary[] {
  return loadCurriculumCatalog().map((module) => {
    const lesson = loadLesson(module);
    return {
      ...module,
      shortTitle: lesson.shortTitle,
      objective: lesson.objective,
      assignment: { guide: lesson.assignment.guide },
      activityCount: lesson.activities.length,
      xp: lesson.xp,
      venue: lesson.venue,
    };
  });
}
