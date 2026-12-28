"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useCloudProgress } from "./CloudProgress";
import { validateProgress } from "./progress-data";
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
  const { cloud } = useCloudProgress();
  const state = useMemo(() => {
    try {
      if (raw) return validateProgress(lesson, JSON.parse(raw)) ?? fresh;
      const old = JSON.parse(prior ?? "null");
      if (old?.completed === true) return { ...fresh, completed: true };
    } catch {
      // Old or malformed progress leaves the lesson playable.
    }
    return fresh;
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
  if (preview) return [previewProgress, setPreviewProgress] as const;
  if (cloud) {
    const record = validateProgress(lesson, cloud.progress(lesson.id)) ?? fresh;
    return [record, (next: LessonProgress) => cloud.save(lesson.id, next)] as const;
  }
  return [state, save] as const;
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
  const { cloud, state } = useCloudProgress();
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(modules.map(overview)),
    () => "",
  );
  return useMemo(() => {
    if (cloud) return {
      ready: state.ready,
      records: modules.map((module) => cloud.progress(module.id) ?? fresh),
    };
    const records: SummaryProgress[] = snapshot ? JSON.parse(snapshot) : [];
    return {
      ready: !!snapshot,
      records: modules.map((_, index) => records[index] ?? fresh),
    };
  }, [cloud, modules, snapshot, state]);
}

export { canEnterModule } from "./progress-data";
