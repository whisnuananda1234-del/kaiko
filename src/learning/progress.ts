"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { ModuleSummary } from "@/content/catalog";
import { fresh, type Lesson, type LessonProgress } from "./model";

const memory = new Map<string, string>();
const changed = "kaiko-progress";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(changed, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(changed, refresh);
  };
}
function read(key: string) {
  if (memory.has(key)) return memory.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function useLessonProgress(lesson: Lesson, preview = false) {
  const [previewProgress, setPreviewProgress] = useState(fresh);
  const key = "kaiko.lesson.2." + lesson.id;
  const prior = useSyncExternalStore(
    subscribe,
    () => read("kaiko.lesson.1." + lesson.id),
    () => null,
  );
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const state = useMemo(() => {
    if (!raw) {
      try {
        const old = JSON.parse(prior ?? "null");
        return old?.completed === true ? { ...fresh, completed: true } : fresh;
      } catch {
        return fresh;
      }
    }
    try {
      const value: LessonProgress = JSON.parse(raw);
      if (
        !Number.isInteger(value.cursor) ||
        value.cursor < 0 ||
        value.cursor > lesson.activities.length + 1 ||
        !Number.isInteger(value.finished) ||
        value.finished < Math.max(0, value.cursor - 1) ||
        value.finished > lesson.activities.length ||
        typeof value.completed !== "boolean" ||
        !value.selections ||
        typeof value.selections !== "object" ||
        !value.results ||
        typeof value.results !== "object" ||
        Array.isArray(value.results)
      )
        return fresh;
      for (const step of lesson.activities.slice(0, value.finished)) {
        if (step.type === "select" && !step.items[value.selections[step.slot]])
          return fresh;
      }
      for (const result of Object.values(value.results)) {
        if (
          typeof result.solved !== "boolean" ||
          !Number.isInteger(result.errors) ||
          result.errors < 0 ||
          !Array.isArray(result.matches)
        )
          return fresh;
      }
      return value;
    } catch {
      return fresh;
    }
  }, [prior, raw, lesson]);
  function save(next: LessonProgress) {
    const text = JSON.stringify(next);
    try {
      localStorage.setItem(key, text);
      memory.delete(key);
    } catch {
      memory.set(key, text);
    }
    window.dispatchEvent(new Event(changed));
  }
  return preview ? [previewProgress, setPreviewProgress] as const : [state, save] as const;
}

type SummaryInput = Pick<ModuleSummary, "id" | "activityCount">;
export type SummaryProgress = Pick<LessonProgress, "cursor" | "finished" | "completed">;

function overview(module: SummaryInput): SummaryProgress {
  try {
    const text = read("kaiko.lesson.2." + module.id);
    const data = JSON.parse(text ?? "null");
    if (
      data &&
      Number.isInteger(data.cursor) && data.cursor >= 0 && data.cursor <= module.activityCount + 1 &&
      Number.isInteger(data.finished) && data.finished >= Math.max(0, data.cursor - 1) &&
      data.finished <= module.activityCount && typeof data.completed === "boolean"
    ) return { cursor: data.cursor, finished: data.finished, completed: data.completed };
    const prior = JSON.parse(read("kaiko.lesson.1." + module.id) ?? "null");
    if (!text && module.id === "restaurant" && prior?.completed === true)
      return { cursor: 0, finished: 0, completed: true };
  } catch {
    // The overview remains available when storage or a saved record is invalid.
  }
  return { cursor: 0, finished: 0, completed: false };
}

export function useCurriculumProgress(modules: readonly SummaryInput[]) {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(modules.map(overview)),
    () => "",
  );
  return useMemo(() => {
    const records: SummaryProgress[] = snapshot ? JSON.parse(snapshot) : [];
    return {
      ready: !!snapshot,
      records: modules.map((_, index) => records[index] ?? fresh),
    };
  }, [modules, snapshot]);
}

export function canEnterModule(
  modules: readonly SummaryInput[],
  records: readonly SummaryProgress[],
  index: number,
) {
  const progress = records[index];
  return (
    records.slice(0, index).every((entry) => entry.completed) ||
    progress?.completed === true ||
    (modules[index]?.id === "restaurant" && (progress?.cursor ?? 0) > 0)
  );
}
