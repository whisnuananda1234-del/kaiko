"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Flame, ListChecks, Zap } from "lucide-react";
import type { ModuleSummary } from "@/content/catalog";
import { restaurantParts, sectionHref } from "@/content/sections";
import { useCloudProgress } from "@/learning/CloudProgress";
import { useCurriculumProgress } from "@/learning/progress";
import { summarizeLearning } from "./learning-progress";
import type { streakFor } from "./streak";

const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function LearningProgress({ modules, accountStreak, vocabulary, insightsUnavailable }: {
  modules: ModuleSummary[];
  accountStreak?: ReturnType<typeof streakFor>;
  vocabulary?: number;
  insightsUnavailable?: boolean;
}) {
  const { records, ready } = useCurriculumProgress(modules);
  const { cloud, state } = useCloudProgress();
  if (!ready) return <p className="account-message" lang="id" role="status">
    {state.failure ? <>Progres belum bisa dimuat. <button onClick={() => cloud?.retry()}>Coba lagi</button></> : "Memuat progres belajar…"}
  </p>;

  const progress = summarizeLearning(modules, records);
  return <div className="learning-progress" lang="id">
    {state.failure && <p className="account-message" role="status">
      Sinkronisasi belum berhasil. <button onClick={() => cloud?.retry()}>Coba lagi</button>
    </p>}
    <dl className="learning-progress-stats">
      <div><dt><BookOpen size={17} aria-hidden="true" /> Pelajaran selesai</dt><dd>{progress.completed}</dd></div>
      <div><dt><ListChecks size={17} aria-hidden="true" /> Stage Resto selesai</dt><dd>{progress.restoStages}/{restaurantParts.length}</dd></div>
      <div><dt><Zap size={17} aria-hidden="true" /> XP dari pelajaran</dt><dd>{progress.xp.toLocaleString("id-ID")}</dd></div>
      {vocabulary !== undefined && <div><dt><BookOpen size={17} aria-hidden="true" /> Kosakata dilatih</dt><dd>{vocabulary}</dd></div>}
    </dl>
    {!progress.started && <p className="learning-progress-empty">Kamu belum mulai belajar. Pilih satu topik untuk memulai.</p>}
    {progress.resume && <p className="learning-progress-resume">{progress.resume.title}</p>}
    <Link className="account-button" href={progress.resume?.href ?? "/#journey"}>
      {progress.resume ? "Lanjut belajar" : "Jelajahi topik"} <ArrowRight size={17} aria-hidden="true" />
    </Link>
    <section aria-labelledby="topic-progress">
      <h2 id="topic-progress">Progres per topik</h2>
      <p className="learning-progress-note">Dihitung dari aktivitas di pelajaran yang bisa kamu buka.</p>
      <ul className="learning-progress-topics">
        {progress.topics.map(({ id, title, finished, total }) => (
          <li key={id}>
            <Link href={sectionHref(id)}>{title}</Link>
            <span>{finished}/{total} aktivitas</span>
            <progress aria-label={title} value={finished} max={total} />
          </li>
        ))}
      </ul>
    </section>
    {accountStreak && <section aria-labelledby="learning-week">
      <h2 id="learning-week">Aktivitas minggu ini</h2>
      <p className="learning-progress-note"><Flame size={17} aria-hidden="true" /> {accountStreak.count} hari beruntun · UTC</p>
      <ul className="learning-progress-week">
        {days.map((day, index) => <li key={day} data-practiced={accountStreak.practiced[index]} aria-current={index === accountStreak.weekday ? "date" : undefined}>
          {day}<span aria-hidden="true">{accountStreak.practiced[index] ? "✓" : "·"}</span>
          <span className="sr-only">{accountStreak.practiced[index] ? " sudah latihan" : " belum latihan"}</span>
        </li>)}
      </ul>
    </section>}
    {insightsUnavailable && <p className="learning-progress-note" role="status">Sebagian statistik akun belum bisa dimuat.</p>}
    {!cloud && <p className="learning-progress-note">Progres tamu tersimpan di browser ini.</p>}
  </div>;
}
