"use client";

import Link from "next/link";
import { Pengyou } from "@/components/Pengyou";
import { profileFor } from "@/pengyou/profiles";
import type { ModuleSummary } from "@/content/catalog";
import type { Lesson } from "./model";
import { canEnterModule, useCurriculumProgress } from "./progress";
import { Player } from "./Player";

export function ModuleGate({ lesson, modules }: {
  lesson: Lesson;
  modules: ModuleSummary[];
}) {
  const index = modules.findIndex((entry) => entry.id === lesson.id);
  const { ready, records } = useCurriculumProgress(modules);
  const entry = modules[index];
  const unlocked = canEnterModule(modules, records, index);
  const nextModule = records.slice(0, index).every((record) => record.completed)
    ? modules[index + 1]?.id
    : undefined;
  if (index === 0 || (ready && unlocked)) {
    return (
      <Player
        lesson={lesson}
        stageId={entry.stageId}
        nextModule={nextModule}
        endsStage={modules[index + 1]?.stageId !== entry.stageId}
      />
    );
  }
  const prerequisite = modules.find((_, earlier) => earlier < index && !records[earlier].completed);
  return (
    <div className="player" data-stage={entry.stageId}>
      <main className="module-gate">
        <Pengyou profile={profileFor(entry.assignment.guide)} pose={ready ? "encouraging" : "thinking"} sizes="132px" decorative />
        <h1>{entry.title}</h1>
        <p>{ready ? entry.objective : "Checking course progress…"}</p>
        {ready && prerequisite && <p>Complete {prerequisite.title} to continue.</p>}
        <Link href="/#journey" className="lesson-primary">Back to journey</Link>
      </main>
    </div>
  );
}
