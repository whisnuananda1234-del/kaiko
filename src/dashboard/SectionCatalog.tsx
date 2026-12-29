"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import type { ModuleSummary } from "@/content/catalog";
import { discoverSections, journeyCategories, type JourneyCategory } from "@/content/journey-discovery";
import { restaurantParts, sections, sectionHref, type SectionId } from "@/content/sections";
import { canEnterModule, type SummaryProgress } from "@/learning/progress";
import { JourneyArt } from "./JourneyArt";
import "./sections.css";

type Props = { modules: ModuleSummary[]; records: SummaryProgress[]; compact?: boolean };
const pageSize = 12;
const previewSize = 8;
const featured: SectionId[] = ["basics", "restaurant", "shopping"];

function tileProgress(id: SectionId, modules: ModuleSummary[], records: SummaryProgress[]) {
  const lessons = modules.flatMap((lesson, index) => {
    const record = records[index];
    return lesson.section === id && record && canEnterModule(modules, records, index) ? [{ lesson, record }] : [];
  });
  const active = lessons.find(({ record }) => !record.completed && (record.cursor > 0 || record.finished > 0));
  const completed = lessons.find(({ record }) => record.completed);
  const current = active ?? completed;
  if (!current) return {
    label: lessons.length ? lessons.length + " pelajaran" : "Lihat materi",
    percent: 0,
  };

  const { lesson, record } = current;
  if (lesson.id === "restaurant") {
    const total = restaurantParts.length;
    const finished = record.completed ? total : restaurantParts.filter((part) => record.finished >= part.end).length;
    return { label: finished + " dari " + total + " stage selesai", percent: Math.round(finished * 100 / total) };
  }
  const finished = record.completed ? lesson.activityCount : record.finished;
  return {
    label: lesson.shortTitle + " · " + finished + "/" + lesson.activityCount + " aktivitas",
    percent: Math.round(finished * 100 / lesson.activityCount),
  };
}

type Layout = "grid" | "stack" | "compact";

function SectionList({ ids, modules, records, layout = "grid" }: Props & { ids: SectionId[]; layout?: Layout }) {
  return (
    <ul className="section-catalog" data-layout={layout}>
      {ids.map((id) => {
        const section = sections[id];
        const progress = tileProgress(id, modules, records);
        return (
          <li key={id}>
            <Link href={sectionHref(id)} className={layout === "stack" ? "section-tile folder-sheet" : "section-tile"} data-topic={id}>
              <JourneyArt section={id} />
              <div className="section-tile-copy">
                <h3>{section.title}</h3>
                <p>{progress.label}</p>
              </div>
              <div className="journey-progress">
                <progress aria-label={"Progres " + section.title} value={progress.percent} max={100} />
                <span>{progress.percent}%</span>
              </div>
              <ArrowRight className="tile-chevron" size={18} aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SectionCatalog({ modules, records, compact }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<JourneyCategory | "">("");
  const [page, setPage] = useState<number | null>(null);
  const heading = useRef<HTMLDivElement>(null);
  const inProgress = [...new Set(modules.flatMap(({ section }, index) => {
    const record = records[index];
    return record && !record.completed && (record.cursor > 0 || record.finished > 0) ? [section] : [];
  }))].slice(0, 3);
  const props = { modules, records };
  if (compact) return <SectionList layout="compact" ids={inProgress.length ? inProgress : featured} {...props} />;

  const searching = !!query.trim() || !!category;
  const matches = discoverSections(query, category || undefined);
  const overview = page === null && !searching;
  const topics = overview ? matches.filter((id) => !inProgress.includes(id)) : matches;
  const start = (page ?? 0) * pageSize;
  const visible = topics.slice(start, start + (overview ? previewSize : pageSize));
  const pages = Math.ceil(matches.length / pageSize);

  function reset() {
    setQuery("");
    setCategory("");
    setPage(null);
  }

  function changePage(next: number) {
    setPage(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="journey-browser" lang="id">
      <div className="journey-controls" role="search" aria-label="Cari section Journey">
        <label className="journey-input">
          <Search size={19} aria-hidden="true" />
          <input type="search" aria-label="Cari topik" value={query} placeholder="Cari materi"
            onChange={(event) => { setQuery(event.target.value); setPage(null); }} />
        </label>
        <label className="journey-category">
          <SlidersHorizontal size={17} aria-hidden="true" />
          <span>{category ? journeyCategories[category].label : "Kategori"}</span>
          <ChevronDown size={16} aria-hidden="true" />
          <select value={category} aria-label="Kategori"
            onChange={(event) => { setCategory(event.target.value as JourneyCategory | ""); setPage(null); }}>
            <option value="">Semua kategori</option>
            {Object.entries(journeyCategories).map(([id, value]) => <option value={id} key={id}>{value.label}</option>)}
          </select>
        </label>
      </div>
      {overview && inProgress.length > 0 && (
        <section aria-labelledby="journey-resume">
          <h2 id="journey-resume">Lanjut belajar</h2>
          <SectionList layout="stack" ids={inProgress} {...props} />
        </section>
      )}
      <section className="topic-discovery" aria-labelledby="journey-discover">
        <div className="journey-result-head" ref={heading} tabIndex={-1}>
          <h2 id="journey-discover" aria-live="polite">
            {searching ? matches.length + " section ditemukan" : overview ? "Jelajahi topik" : "Semua topik"}
          </h2>
          {overview ? matches.length > visible.length && (
            <button type="button" onClick={() => setPage(0)}>Lihat semua <ChevronRight size={16} /></button>
          ) : (
            <button type="button" onClick={reset}>
              <X size={16} /> {searching ? "Reset filter" : "Tutup"}
            </button>
          )}
        </div>
        {visible.length ? <SectionList ids={visible} {...props} /> :
          <p className="journey-empty">Coba kata kunci lain atau pilih kategori yang berbeda.</p>}
        {!overview && pages > 1 && (
          <div className="journey-pages">
            <button type="button" disabled={!start} onClick={() => changePage((page ?? 0) - 1)}>Sebelumnya</button>
            <span aria-live="polite">{(page ?? 0) + 1} / {pages}</span>
            <button type="button" disabled={start + pageSize >= matches.length}
              onClick={() => changePage((page ?? 0) + 1)}>Berikutnya</button>
          </div>
        )}
      </section>
    </div>
  );
}
