"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleCheck, LockKeyhole, RotateCcw } from "lucide-react";
import { Food } from "@/learning/Food";
import type { ModuleSummary } from "@/content/catalog";
import { briefModules, phases, restaurantHref, restaurantPartAvailable, restaurantParts, sections, type RestaurantPart, type SectionId } from "@/content/sections";
import { canEnterModule, useCurriculumProgress } from "@/learning/progress";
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
    <li className="stage-folder folder-sheet" data-state={state} aria-current={state === "active" ? "step" : undefined}>
      <span className="folder-tab">
        {complete && <CircleCheck size={16} aria-hidden="true" />}
        Stage {part.number}{complete && " · Selesai"}{state === "active" && " · Aktif"}
      </span>
      <div className="folder-body">
        <div className="folder-copy">
          <h3>{part.title}</h3>
          <p>{part.goal}</p>
        </div>
        {artwork && <Food item={artwork} />}
        {available ? (
          <Link className="folder-action" href={restaurantHref(part) + (complete ? "&review=1" : "")}
            aria-label={label + " stage " + part.number}>
            {label}
            {complete ? <RotateCcw size={16} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
          </Link>
        ) : (
          <span className="folder-lock">
            <LockKeyhole size={15} aria-hidden="true" />
            {ready ? "Terkunci" : "Memuat…"}
            {ready && <span className="sr-only">. Selesaikan stage sebelumnya.</span>}
          </span>
        )}
      </div>
    </li>
  );
}

export function SectionJourney({ section, modules }: { section: SectionId; modules: ModuleSummary[] }) {
  const { records, ready } = useCurriculumProgress(modules);
  const topic = sections[section];
  const entries = briefModules.filter((entry) => entry.section === section)
    .sort((a, b) => Number(b.lessons.length > 0) - Number(a.lessons.length > 0));
  const extra = section === "social" ? modules.find((entry) => entry.id === "everyday-conversations") : undefined;
  const isResto = section === "restaurant";
  return <main className="section-page" data-section={section} lang="id" data-stage={topic.theme}>
    <Link className="section-link" href="/#journey"><ArrowLeft size={18} /> Semua section</Link>
    <h1>{topic.title}</h1>
    {!isResto && <p>Pilih materi di section ini. Mulai dari dasar atau lanjutkan progresmu.</p>}
    <ol className="section-modules">
      {entries.map((entry) => <li className="section-module" key={entry.title}>
        <div className="module-heading">
          <div className="section-meta"><span>{phases[entry.phase - 1]}</span><span>{entry.access === "premium" ? "Premium" : entry.access === "tester" ? "Tester gratis" : "Gratis"}</span></div>
          <h2>{entry.title}</h2>
          <p>{entry.goal}</p>
          {entry.lessons.includes("restaurant") && <Food item="noodles" />}
        </div>
        {!entry.lessons.length && <p className="section-soon">Materi belum tersedia.</p>}
        {!!entry.lessons.length && <ol className="section-stages" aria-label={"Stage " + entry.title}>
          {entry.lessons.flatMap((id, indexInModule) => {
            const index = modules.findIndex((module) => module.id === id);
            const lesson = modules[index];
            const record = records[index];
            if (!lesson || !record) return [];
            if (id === "restaurant") return restaurantParts.map((part) => (
              <RestaurantStage key={part.number} part={part} ready={ready} finished={record.finished} />
            ));
            const restaurantExtra = id === "customer-orders";
            const label = record.completed ? "Ulangi" : record.cursor > 0 ? "Lanjutkan" : "Mulai";
            return [<li className="section-stage" key={id}>
              <div><h3>{restaurantExtra ? "Latihan tambahan" : "Stage " + (indexInModule + 1)} · {lesson.title}</h3><p>{lesson.objective}</p></div>
              {ready && canEnterModule(modules, records, index)
                ? <Link className="section-link section-action" href={"/learn/" + id}>{label}</Link>
                : <span className="section-locked">{ready ? entry.access === "premium" ? "Akses premium belum dibuka" : "Selesaikan latihan sebelumnya" : "Memuat progres…"}</span>}
            </li>];
          })}
        </ol>}
      </li>)}
    </ol>
    {extra && <aside><h2>Latihan tambahan</h2><Link className="section-link" href={"/learn/" + extra.id}>{extra.title}</Link></aside>}
  </main>;
}
