"use client";

import Link from "next/link";
import type { streakFor } from "@/account/streak";
import type { ModuleSummary } from "@/content/catalog";
import { canEnterModule, useCurriculumProgress } from "@/learning/progress";
import { profileFor } from "@/pengyou/profiles";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  House,
  Map,
  Dumbbell,
  Headphones,
  Mic,
  MessagesSquare,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Check,
  LockKeyhole,
  Play,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import { Bolt, Flame, Flight, Reception, SkillArt } from "./art";
import {
  learner,
  lessons,
  skills,
  week,
  type Panel,
  type Activity,
} from "./demo";
import { ActivityPanel, Chat, Dialog, Profile } from "./activities";
import { BrandName, brandName } from "@/components/BrandName";
import { SectionCatalog } from "./SectionCatalog";
import { sections, sectionHref } from "@/content/sections";
import "./dashboard.css";

const practiceMotifs = { vocabulary: BookOpen, listening: Headphones, speaking: Mic, chat: MessagesSquare };

const pages = [
  ["home", "Home", House],
  ["journey", "Journey", Map],
  ["practice", "Practice", Dumbbell],
  ["chat", "AI Chat", MessagesSquare],
] as const;
function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
function route() {
  return pages.find(([id]) => location.hash === "#" + id)?.[0] ?? "home";
}
function initial() {
  return "home" as const;
}

export function Week({ streak }: { streak?: ReturnType<typeof streakFor> }) {
  return (
    <ol className="activity-week" aria-label="This week">
      {week.map((day, i) => (
        <li
          key={day}
          aria-current={i === (streak?.weekday ?? learner.streak - 1) ? "date" : undefined}
        >
          <span>{day}</span>
          <b>
            {(streak?.practiced[i] ?? i < learner.streak) && (
              <Check size={16} strokeWidth={4} aria-label="Practiced" />
            )}
          </b>
        </li>
      ))}
    </ol>
  );
}

type ProgressState = {
  completed: number;
  step: number;
  xp: number;
  finished: string[];
};
const baseline: ProgressState = {
  completed: learner.completed,
  step: learner.step,
  xp: learner.xp,
  finished: [],
};
const storageKey = "kaiko.dashboard.demo.1";
export function Dashboard({ modules, learnerName, accountState, streakData }: {
  modules: ModuleSummary[];
  learnerName?: string;
  accountState: "guest" | "signed-in" | "unavailable";
  streakData?: ReturnType<typeof streakFor>;
}) {
  const name = learnerName ?? learner.name;
  const signedIn = accountState === "signed-in";
  const streak = streakData ?? (signedIn ? { count: 0, weekday: -1, practiced: week.map(() => false) } : undefined);
  const page = useSyncExternalStore(subscribe, route, initial);
  const [panel, open] = useState<Panel | null>(null);
  const [stats, update] = useState(baseline);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (
        saved &&
        Number.isInteger(saved.completed) &&
        saved.completed >= 0 &&
        saved.completed <= lessons.length &&
        Array.isArray(saved.finished) &&
        Number.isInteger(saved.xp) &&
        Number.isInteger(saved.step) &&
        saved.step >= 0 &&
        saved.step < 5
      ) {
        queueMicrotask(() => update(saved));
      }
    } catch {
      /* Storage is optional in private browsing. */
    }
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  function save(next: ProgressState) {
    update(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Keep session state. */
    }
  }
  function finish(id: Activity | "chat") {
    const isLesson = typeof id === "number";
    if (isLesson ? id !== stats.completed : stats.finished.includes(id)) return;
    save({
      ...stats,
      xp: stats.xp + 10,
      completed: stats.completed + Number(isLesson),
      step: isLesson ? 0 : stats.step,
      finished: isLesson ? stats.finished : [...stats.finished, id],
    });
  }
  const done = stats.completed === lessons.length;
  const { records } = useCurriculumProgress(modules);
  const available = (index:number) => canEnterModule(modules, records, index);
  const resumed = records.findIndex((entry, index) => !entry.completed && entry.cursor > 0 && available(index));
  const activeIndex = resumed >= 0 ? resumed : records.findIndex((entry, index) => !entry.completed && available(index));
  const courseComplete = activeIndex < 0;
  const featuredIndex = courseComplete ? Math.max(0, records.findLastIndex((entry) => entry.completed)) : activeIndex;
  const featured = modules[featuredIndex];
  const sample = records[featuredIndex];
  const progressInLesson = courseComplete ? 100 : Math.round((100 * sample.finished) / featured.activityCount);
  const guide = profileFor(featured.assignment.guide);
  const xp = (signedIn ? 0 : stats.xp) + modules.reduce((total, module, index) => total + (records[index].completed ? module.xp : 0), 0);
  const href = sectionHref(featured.section);
  const progress = done ? 100 : stats.step * 20;
  const level = (
    <button className="level" onClick={() => open("profile")}>
      <i aria-hidden="true">
        <i />
        <i />
        <i />
      </i>
      {signedIn ? sections[featured.section].title : learner.stage + " · Level " + learner.level}
      <ChevronDown size={16} strokeWidth={3} />
    </button>
  );
  return (
    <div className="dash" data-page={page}>
      <header className="bar">
        <div className="bound">
          <a className="wordmark" href="#home" aria-label={brandName + " home"}>
            <BrandName />
          </a>
          <nav aria-label="Learning">
            {pages.map(([id, label, Icon]) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={page === id ? "page" : undefined}
              >
                <Icon strokeWidth={2.5} size={22} />
                {label}
              </a>
            ))}
          </nav>
          <button
            className="account"
            onClick={() => open("profile")}
            aria-label={"View " + name + "'s progress, " + xp + " XP"}
          >
            <Bolt />
            {xp.toLocaleString("en-US")} XP
            <span className="account-avatar" aria-hidden="true">{name.slice(0, 1)}</span>
          </button>
        </div>
      </header>
      <main className="bound">
        {page === "home" && (
          <>
            <div className="greeting">
              <h1>
                <span lang="zh-Hans">你好</span>, {name}
              </h1>
              <div className="dashboard-identity">
                {level}
                {accountState === "guest" && <Link href="/auth" className="dashboard-signin">Sign in</Link>}
                {accountState === "unavailable" && <Link href="/account" className="dashboard-signin">Account</Link>}
              </div>
            </div>
            <div className="today">
              <section className="resume" aria-label="Continue learning">
                <Reception guide={guide} venue={featured.venue} />
                <div className="resume-text">
                  <div className="eyeline">
                    <BookOpen size={18} strokeWidth={2.6} />
                    {sections[featured.section].title}
                  </div>
                  <h2>{featured.shortTitle}</h2>
                  <p>{courseComplete ? "Latihan tersedia untuk review" : "with " + guide.name}</p>
                  <div className="track">
                    <progress
                      max="100"
                      value={progressInLesson}
                      aria-label="Current lesson progress"
                    />
                    {progressInLesson}%{sample.finished > 0 && " aktivitas"}
                  </div>
                  <Link className="resume-action" href={href}>
                    {courseComplete
                      ? "Lihat section"
                      : sample.cursor
                        ? "Continue"
                        : "Pilih stage"}
                    <ArrowRight size={19} strokeWidth={3} />
                  </Link>
                </div>
              </section>
              <section className="streak" aria-label="Activity">
                <Flight />
                <h2>
                  <Flame />
                  {streak?.count ?? learner.streak}-day streak
                </h2>
                <p>Keep it up, {name}!</p>
                <Week streak={streak} />
                <button
                  type="button"
                  className="cover"
                  onClick={() => open("streak")}
                  aria-label="View streak details"
                />
              </section>
            </div>
          </>
        )}
        {(page === "home" || page === "practice") && (
          <section className="dash-block">
            {page === "home" ? (
              <h2>Quick practice</h2>
            ) : (
              <div className="section-head">
                <h1>Practice</h1>
                <span>{stats.finished.length} of 4 complete</span>
              </div>
            )}
            <div className="drills">
              {skills.map(({ name, id, detail }) => {
                const Motif = practiceMotifs[id];
                return (
                  <button
                    key={id}
                    className={"drill " + id}
                    onClick={() => {
                      if (id === "chat") location.hash = "chat";
                      else open(id);
                    }}
                  >
                    {page === "practice" && <Motif className="practice-motif" strokeWidth={1.5} aria-hidden="true" />}
                    <SkillArt id={id} />
                    <strong>{name}</strong>
                    <span>
                      {stats.finished.includes(id) ? "Completed" : detail}
                    </span>
                    <i>
                      {stats.finished.includes(id) ? (
                        <RotateCcw size={16} />
                      ) : (
                        <ArrowRight size={18} strokeWidth={3} />
                      )}
                    </i>
                  </button>
                );
              })}
            </div>
          </section>
        )}
        {(page === "journey" || page === "home") && (
          <section className="dash-block journey">
            <div className="section-head">
              {page === "home" ? (
                <>
                  <h2>Learning journey</h2>
                  <a href="#journey">
                    View all <ChevronRight size={17} strokeWidth={3} />
                  </a>
                </>
              ) : (
                <>
                  <h1>Learning journey</h1>
                  {level}
                </>
              )}
            </div>
            <SectionCatalog modules={modules} records={records} compact={page === "home"} />
            {page === "journey" && (
              <details className="unit legacy-practice">
                <summary>Hotel vocabulary review</summary>
                <div data-stage={learner.stageId}>
                  <div className="unit-title">
                    <h3>Unit 2 · At the hotel</h3>
                    <span>
                      {stats.completed} / {lessons.length} lessons
                    </span>
                  </div>
                  <ol className="trail expanded">
                    {lessons.map(({ title, hint }, i) => {
                      const locked = i > stats.completed,
                        complete = i < stats.completed;
                      const Icon = locked ? LockKeyhole : complete ? Check : Play;
                      return (
                        <li
                          key={title}
                          className={
                            locked ? "locked" : complete ? "complete" : "now"
                          }
                        >
                          <button
                            disabled={locked}
                            onClick={() => open(i)}
                            aria-label={
                              title +
                              (locked
                                ? ", locked"
                                : complete
                                  ? ", review"
                                  : ", continue")
                            }
                          >
                            <i>
                              <Icon
                                size={19}
                                strokeWidth={complete ? 3.7 : 2.6}
                                fill={
                                  !complete && !locked ? "currentColor" : "none"
                                }
                              />
                            </i>
                            <span>
                              {title}
                              <small>{hint}</small>
                            </span>
                              <b>
                                {locked
                                  ? "Locked"
                                  : complete
                                    ? "Review"
                                    : progress + "%"}
                              </b>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
                  <p className="unit-note">
                    {done
                      ? "Unit complete. Review any lesson to keep practicing."
                      : "Finish the current lesson to unlock the next one."}
                  </p>
              </details>
            )}
          </section>
        )}
        {page === "chat" && (
          <Chat
            finished={stats.finished.includes("chat")}
            onComplete={() => finish("chat")}
          />
        )}
      </main>
      {panel !== null && (
        <Dialog
          close={() => open(null)}
          stageId={
            panel === "profile" || panel === "streak"
              ? undefined
              : learner.stageId
          }
        >
          {panel === "profile" || panel === "streak" ? (
            <Profile
              close={() => open(null)}
              streak={panel === "streak"}
              learnerName={name}
              signedIn={signedIn}
              streakCount={streak?.count}
              xp={xp}
              completed={records.filter((record) => record.completed).length}
              total={modules.length}
              week={<Week streak={streak} />}
            />
          ) : (
            <ActivityPanel
              id={panel}
              start={panel === stats.completed ? stats.step : 0}
              review={
                typeof panel === "number"
                  ? panel < stats.completed
                  : stats.finished.includes(panel)
              }
              onStep={(step) => {
                if (panel === stats.completed) save({ ...stats, step });
              }}
              onComplete={() => finish(panel)}
              close={() => open(null)}
            />
          )}
        </Dialog>
      )}
    </div>
  );
}
