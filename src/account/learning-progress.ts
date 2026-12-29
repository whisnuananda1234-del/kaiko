import type { ModuleSummary } from "@/content/catalog";
import { restaurantHref, restaurantPartFor, restaurantParts, sections, type SectionId } from "@/content/sections";
import { canEnterModule } from "@/learning/progress-data";
import type { SummaryProgress } from "@/learning/progress";

export function summarizeLearning(modules: readonly ModuleSummary[], records: readonly SummaryProgress[]) {
  const topics = new Map<SectionId, { finished: number; total: number }>();
  let completed = 0;
  let xp = 0;
  let restoStages = 0;
  let started = false;
  let resume: { title: string; href: string } | undefined;

  modules.forEach((module, index) => {
    const record = records[index];
    const finished = record?.completed ? module.activityCount : record?.finished ?? 0;
    const touched = Boolean(record?.completed || finished > 0 || (record?.cursor ?? 0) > 0);
    started ||= touched;
    if (record?.completed) {
      completed++;
      xp += module.xp;
    }
    if (module.id === "restaurant") {
      restoStages = restaurantParts.filter((part) => finished >= part.end).length;
    }
    if (!resume && touched && !record?.completed && canEnterModule(modules, records, index)) {
      const part = module.id === "restaurant" ? restaurantPartFor(finished) : undefined;
      resume = part
        ? { title: part.title, href: restaurantHref(part) }
        : { title: module.shortTitle, href: "/learn/" + module.id };
    }
    // Exclude lessons the learner cannot enter so locked content does not dilute progress.
    if (!canEnterModule(modules, records, index)) return;
    const topic = topics.get(module.section) ?? { finished: 0, total: 0 };
    topic.finished += finished;
    topic.total += module.activityCount;
    topics.set(module.section, topic);
  });

  return {
    completed, xp, restoStages, started, resume,
    topics: Array.from(topics, ([id, { finished, total }]) => ({
      id, title: sections[id].title, finished, total,
    })),
  };
}
