"use client";

import { useMemo, useSyncExternalStore } from "react";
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
export function useLessonProgress(lesson: Lesson) {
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
  return [state, save] as const;
}
