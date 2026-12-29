"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleCheck, LockKeyhole, RotateCcw } from "lucide-react";
import { Food } from "@/learning/Food";
import type { ModuleSummary } from "@/content/catalog";
import { briefModules, phases, restaurantHref, restaurantPartAvailable, restaurantParts, sections, type RestaurantPart, type SectionId } from "@/content/sections";
import { canEnterModule, useCurriculumProgress } from "@/learning/progress";
import { JourneyArt } from "./JourneyArt";
import "./sections.css";

const stageArt = ["menu", "dumplings", "noodles", "tea", "bill"] as const;

function RestaurantStage({ part, ready, finished }: {
  part: RestaurantPart;
  ready: boolean;
  finished: number;
}) {
  const available = ready && restaurantPartAvailable(part, finished);
  const complete = ready && finished >= part.end;
  const state = !ready ? "loading" : complete ? "done" : available ? "active" : "locked";
  const label = complete ? "Ulangi" : finished >= part.start ? "Lanjutkan" : "Mulai";
  const artwork = stageArt[part.number - 1];

  return (
    <StageFolder
      tab={"Stage " + part.number}
      title={part.title}
      objective={part.goal}
      state={state}
      art={artwork && <Food item={artwork} />}
      action={available ? {
        label,
        href: restaurantHref(part) + (complete ? "&review=1" : ""),
        accessibleLabel: label + " stage " + part.number,
      } : undefined}
      lockedLabel="Selesaikan stage sebelumnya"
      compactLock
    />
  );
}

type StageState = "loading" | "done" | "active" | "locked";

function StageFolder({ tab, title, objective, state, art, action, lockedLabel, compactLock }: {
  tab: string;
  title: string;
  objective: string;
  state: StageState;
  art?: ReactNode;
  action?: { label: string; href: string; accessibleLabel?: string };
  lockedLabel: string;
  compactLock?: boolean;
}) {
  return (
    <li className="stage-folder folder-sheet" data-state={state} aria-current={state === "active" ? "step" : undefined}>
      <span className="folder-tab">
        {state === "done" && <CircleCheck size={16} aria-hidden="true" />}
        {tab}{state === "done" && " · Selesai"}{state === "active" && " · Aktif"}
      </span>
      <div className="folder-body">
        <div className="folder-copy">
          <h3>{title}</h3>
          <p>{objective}</p>
        </div>
        {art}
        {action ? (
          <Link className="folder-action" href={action.href} aria-label={action.accessibleLabel}>
            {action.label}
            {state === "done" ? <RotateCcw size={16} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
          </Link>
        ) : (
          <span className="folder-lock">
            <LockKeyhole size={15} aria-hidden="true" />
            {state === "loading" ? "Memuat…" : compactLock ? "Terkunci" : lockedLabel}
            {state === "locked" && compactLock && <span className="sr-only">. {lockedLabel}.</span>}
          </span>
        )}
      </div>
    </li>
  );
}

function LessonStage({ lesson, record, ready, available, tab }: {
  lesson: ModuleSummary;
  record: { cursor: number; completed: boolean };
  ready: boolean;
  available: boolean;
  tab: string;
}) {
  const state = !ready ? "loading" : record.completed ? "done" : available ? "active" : "locked";
  return (
    <StageFolder
      tab={tab}
      title={lesson.title}
      objective={lesson.objective}
      state={state}
      action={ready && available ? {
        label: record.completed ? "Ulangi" : record.cursor > 0 ? "Lanjutkan" : "Mulai",
        href: "/learn/" + lesson.id,
      } : undefined}
      lockedLabel={lesson.access === "premium" ? "Akses premium belum dibuka" : "Selesaikan latihan sebelumnya"}
    />
  );
}

export function SectionJourney({ section, modules }: { section: SectionId; modules: ModuleSummary[] }) {
  const { records, ready } = useCurriculumProgress(modules);
  const topic = sections[section];
  const entries = briefModules.filter((entry) => entry.section === section)
    .sort((a, b) => Number(b.lessons.length > 0) - Number(a.lessons.length > 0));
  const extraIndex = section === "social" ? modules.findIndex((entry) => entry.id === "everyday-conversations") : -1;
  const extra = modules[extraIndex];
  const extraRecord = records[extraIndex];

  return (
    <main className="section-page" data-section={section} lang="id" data-stage={topic.theme}>
      <Link className="section-link" href="/#journey"><ArrowLeft size={18} aria-hidden="true" /> Semua section</Link>
      <h1>{topic.title}</h1>
      <ol className="section-modules">
        {entries.map((entry) => (
          <li className="section-module" data-availability={entry.lessons.length ? "available" : "planned"} data-access={entry.access} key={entry.title}>
            <div className="module-heading">
              {entry.lessons.includes("restaurant") ? <Food item="noodles" /> : <JourneyArt section={section} />}
              <div className="section-meta">
                <span>{phases[entry.phase - 1]}</span>
                {entry.access === "premium" ? (
                  <span className="module-premium-badge"><LockKeyhole size={14} aria-hidden="true" /> Premium</span>
                ) : <span>{entry.access === "tester" ? "Tester gratis" : "Gratis"}</span>}
              </div>
              <h2>{entry.title}</h2>
              <p>{entry.goal}</p>
              {!entry.lessons.length && <p className="section-soon">Materi belum tersedia.</p>}
            </div>
            {entry.access === "premium" && entry.lessons.length > 0 && <p className="module-preview-label">Isi materi</p>}
            {!!entry.lessons.length && (
              <ol className="section-stages" aria-label={"Stage " + entry.title}>
                {entry.lessons.flatMap((id, indexInModule) => {
                  const index = modules.findIndex((module) => module.id === id);
                  const lesson = modules[index];
                  const record = records[index];
                  if (!lesson || !record) return [];
                  if (id === "restaurant") return restaurantParts.map((part) => (
                    <RestaurantStage key={part.number} part={part} ready={ready}
                      finished={record.finished} />
                  ));
                  return [<LessonStage key={id} lesson={lesson} record={record} ready={ready}
                    available={canEnterModule(modules, records, index)}
                    tab={id === "customer-orders" ? "Latihan tambahan" : "Stage " + (indexInModule + 1)} />];
                })}
              </ol>
            )}
          </li>
        ))}
      </ol>
      {extra && extraRecord && (
        <ol className="section-stages" aria-label="Latihan tambahan">
          <LessonStage tab="Latihan tambahan" lesson={extra} record={extraRecord} ready={ready}
            available={canEnterModule(modules, records, extraIndex)} />
        </ol>
      )}
    </main>
  );
}
