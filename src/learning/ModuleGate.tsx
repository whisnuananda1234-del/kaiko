"use client";

import Link from "next/link";
import { Pengyou } from "@/components/Pengyou";
import { profileFor } from "@/pengyou/profiles";
import type { ModuleSummary } from "@/content/catalog";
import { restaurantPartAvailable, sectionHref, type RestaurantPart } from "@/content/sections";
import type { Lesson } from "./model";
import { canEnterModule, useCurriculumProgress } from "./progress";
import { useCloudProgress } from "./CloudProgress";
import { Player } from "./Player";

export function ModuleGate({ lesson, modules, part, review }: {
  lesson: Lesson;
  modules: ModuleSummary[];
  part?: RestaurantPart;
  review?: boolean;
}) {
  const { cloud, state } = useCloudProgress();
  const index = modules.findIndex((entry) => entry.id === lesson.id);
  const { ready, records } = useCurriculumProgress(modules);
  const entry = modules[index];
  const record = records[index];
  const allowedPart = !part || restaurantPartAvailable(part, record.finished);
  const unlocked = allowedPart && canEnterModule(modules, records, index);
  const section = sectionHref(entry.section);

  if ((ready && unlocked) || (!ready && !cloud && !entry.prerequisite && entry.access !== "premium" && allowedPart && !review)) {
    return <Player
      lesson={lesson}
      stageId={entry.stageId}
      part={part}
      section={section}
      reviewPart={review && !!part && record.finished >= part.end}
    />;
  }
  const prerequisite = modules.find((module) => module.id === entry.prerequisite);
  return (
    <div className="player" data-stage={entry.stageId}>
      <main className="module-gate">
        <Pengyou profile={profileFor(entry.assignment.guide)} pose={ready || state.failure ? "encouraging" : "thinking"} sizes="132px" decorative />
        <h1>{part?.title ?? entry.title}</h1>
        <p>{ready ? part?.goal ?? entry.objective : state.failure ? "Progres tersimpan belum bisa dimuat." : "Memuat progres…"}</p>
        {ready && !allowedPart && <p>Selesaikan stage sebelumnya di Resto untuk lanjut.</p>}
        {ready && allowedPart && entry.access === "premium" && <p>Akses premium untuk pelajaran ini belum dibuka.</p>}
        {ready && entry.access !== "premium" && prerequisite && <p>Selesaikan {prerequisite.title} untuk lanjut.</p>}
        <Link href={section} className="lesson-primary">Kembali ke section</Link>
      </main>
    </div>
  );
}
