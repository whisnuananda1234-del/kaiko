"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Clock3,
  Lightbulb,
  RotateCcw,
  X,
  Zap,
} from "lucide-react";
import { Pengyou } from "@/components/Pengyou";
import { scenarioPartner } from "@/pengyou/casting";
import type { StageId } from "@/theme/stages";
import {
  emptyResult,
  evaluate,
  fresh,
  percent,
  resolveTask,
  selectedItems,
  type Exercise,
  type ExerciseResult,
  type Lesson,
  type Stage,
  type Task,
  type Vocabulary,
} from "./model";
import { useLessonProgress } from "./progress";
import { Food } from "./Food";
import { AudioButton } from "./AudioButton";
import { VoicePractice } from "./VoicePractice";
import {
  companion,
  Guide,
  ListenLine,
  Mandarin,
  Situation,
  useAssistance,
} from "./Situation";
import { LessonSession, useLive } from "./Live";
import { TutorHint, Feedback } from "./Feedback";
import type { Reply } from "./interaction";
import { restaurantHref, restaurantParts, type RestaurantPart } from "@/content/sections";
import type { LessonProgress } from "./model";
import "./player.css";

function Next({
  onClick,
  disabled,
  children = "Continue",
}: {
  onClick: () => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <button className="lesson-primary" disabled={disabled} onClick={onClick}>
      {children}
      <ArrowRight size={19} strokeWidth={3} />
    </button>
  );
}
function Layout({
  setting,
  children,
  action,
  hints = true,
}: {
  setting: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  hints?: boolean;
}) {
  return (
    <div className="visit-layout">
      {setting}
      <div className="visit-task">
        {children}
        {hints && <TutorHint />}
      </div>
      {action && <footer>{action}</footer>}
    </div>
  );
}
type StepProps = {
  stage: Stage;
  lesson: Lesson;
  items: Record<string, Vocabulary>;
  next: (value?: number) => void;
};

function Browse({
  task,
  previous,
  review,
  ...props
}: StepProps & {
  task: Extract<Task, { type: "explore" | "select" }>;
  previous?: number;
  review: boolean;
}) {
  const { stage, lesson, next } = props;
  const [focus, pick] = useState(previous ?? -1);
  const [seen, mark] = useState<number[]>([]);
  const item = task.items[focus];
  const explore = task.type === "explore";
  const unlocked = review || seen.length === task.items.length;
  const help = useAssistance(stage);
  const wide = task.items.some((d) => d.zh.length > 4);
  return (
    <Layout
      setting={<Situation {...props} assistance={help} guidePose={explore ? "reading" : "explaining"} />}
      action={
        <Next
          disabled={explore ? !unlocked : !item}
          onClick={() => next(explore ? undefined : focus)}
        >
          {explore ? "Continue" : task.confirm}
        </Next>
      }
    >
      <h1>{task.prompt}</h1>
      {explore && (
        <p className="instruction">
          Tap each item to learn its name ·{" "}
          {review ? task.items.length : seen.length}/{task.items.length}
        </p>
      )}
      <div className={"illustrated-options" + (wide ? " horizontal" : "")}>
        {task.items.map((food, i) => (
          <button
            key={food.zh}
            aria-pressed={focus === i}
            onClick={() => {
              pick(i);
              if (!seen.includes(i)) mark([...seen, i]);
            }}
          >
            <Food item={food.image} />
            {wide ? (
              <Mandarin
                phrase={food}
                reading={help.reading}
                meaning={help.meaning}
              />
            ) : (
              <b lang="zh-Hans">{food.zh}</b>
            )}
            {explore && food.price && <small>¥{food.price}</small>}
            {(focus === i || (explore && (review || seen.includes(i)))) && (
              <Check size={16} />
            )}
          </button>
        ))}
      </div>

      {item && (
        <div className="discovery">
          {wide && help.controls}
          {!wide && <Mandarin phrase={item} />}
          <AudioButton key={focus} phrase={item} />
        </div>
      )}
      {wide && !item && help.controls}
      {(item || stage.tip) && (
        <Guide id={lesson.assignment.guide}>{item?.tip ?? stage.tip}</Guide>
      )}
      {review && !explore && focus !== previous && (
        <small>Changing this choice restarts the rest of the visit.</small>
      )}
    </Layout>
  );
}
function Speaking({
  task,
  review,
  last,
  ...props
}: StepProps & { task: Extract<Task, { type: "speak" }>; review: boolean; last: boolean }) {
  const [done, finish] = useState(false);
  const [busy, lock] = useState(false);
  const help = useAssistance(props.stage);
  const guide = props.lesson.assignment[props.stage.companion ?? "guide"];
  return (
    <Layout
      setting={<Situation {...props} assistance={help} guidePose={done ? "celebrating" : busy ? "listening" : "speaking"} mute={busy} />}
      action={
        (done || review) && !busy ? (
          <Next onClick={() => props.next()}>{last ? "See results" : "Continue"}</Next>
        ) : null
      }
    >
      <h1>{task.prompt}</h1>
      <div className="say-target">
        <Mandarin
          phrase={task.target}
          reading={help.reading}
          meaning={help.meaning}
        />
        <AudioButton
          key={String(busy)}
          phrase={task.target}
          label="Listen first"
          disabled={busy}
        />
      </div>
      {help.controls}
      {!done && (
        <VoicePractice
          profile={companion(guide)}
          tip={task.tip}
          target={task.target}
          alternatives={task.alternatives}
          onDone={() => finish(true)}
          onBusy={lock}
        />
      )}
      {done && (
        <div role="status" className="positive">
          <Guide id={guide} pose="celebrating">Latihan selesai. Lanjutkan percakapanmu.</Guide>
        </div>
      )}
    </Layout>
  );
}

function Challenge({
  ex,
  result,
  record,
  last,
  ...props
}: StepProps & {
  ex: Exercise;
  result: ExerciseResult;
  record: (result: ExerciseResult) => void;
  last: boolean;
}) {
  const { stage, lesson, next } = props;
  const [selected, pick] = useState<number[]>([]);
  const [wrong, miss] = useState(false);
  const [hint, reveal] = useState(false);
  const [heard, hear] = useState(false);
  const [justPaired, setPaired] = useState(false);
  const { solved, matches } = result;
  const frozen = wrong || solved;
  const help = useAssistance(stage);
  const note = useRef<HTMLDivElement>(null);
  const isMatch = ex.type === "match";
  const answer = solved
    ? ex.type === "arrange"
      ? ex.order
      : isMatch
        ? []
        : [ex.answer]
    : selected;
  function submit(ids: number[]) {
    const score = evaluate(ex, result, ids);
    const error = score.errors > result.errors;
    miss(error);
    record(score);
    reveal(false);
    if (isMatch) {
      setPaired(!error);
      if (!error) pick([]);
    }
  }
  function retry() {
    miss(false);
    pick([]);
    reveal(false);
    window.scrollTo(0, 0);
  }
  const explanation = solved
    ? lesson.messages.correct + " " + ex.feedback
    : wrong
      ? lesson.messages.retry + " " + ex.hint
      : hint
        ? ex.hint
        : justPaired
          ? lesson.messages.matched
          : stage.tip;
  useEffect(() => {
    if (frozen || hint) note.current?.scrollIntoView({ block: "nearest" });
  }, [frozen, hint]);
  const canCheck =
    ex.type === "arrange"
      ? selected.length === ex.order.length
      : selected.length === 1;
  const action = solved ? (
    <Next onClick={() => next()}>{last ? "See results" : "Continue"}</Next>
  ) : wrong ? (
    <button className="lesson-primary again" onClick={retry}>
      <RotateCcw size={18} />
      Try again
    </button>
  ) : isMatch ? (
    <p className="match-count">
      {matches.length} / {ex.pairs.length} pairs matched
    </p>
  ) : (
    <Next disabled={!canCheck} onClick={() => submit(selected)}>
      Check answer
    </Next>
  );
  const state = wrong ? "wrong" : solved ? "solved" : undefined;
  const illustrated = ex.type === "listen" || ex.type === "object";
  return (
    <Layout
      setting={
        <Situation
          {...props}
          assistance={help}
          listening={ex.type === "listen"}
          guidePose={solved ? "celebrating" : wrong ? "encouraging" : hint ? "explaining" : ex.type === "listen" ? "listening" : undefined}
        >
          {ex.type === "listen" && (
            <ListenLine
              name={
                lesson.venue
                  ? lesson.partner + " · " + scenarioPartner(lesson.assignment).name
                  : companion(lesson.assignment.coach).name
              }
              line={ex.sound}
              onPlay={() => hear(true)}
              show={solved}
            />
          )}
        </Situation>
      }
      action={action}
    >
      <h1>{ex.prompt}</h1>
      {ex.type === "blank" && (
        <Mandarin
          phrase={solved ? ex.solution : ex.sentence}
          reading={help.reading}
          meaning={help.meaning}
        />
      )}
      {ex.type === "arrange" ? (
        <>
          <p lang="id" className="target">
            {ex.solution.id}
          </p>
          <div className="sentence-tray" data-state={state}>
            {solved ? (
              <Mandarin phrase={ex.solution} />
            ) : answer.length ? (
              answer.map((id, i) => (
                <button
                  disabled={frozen}
                  key={id}
                  onClick={() => pick(answer.filter((_, j) => j !== i))}
                >
                  <Mandarin
                    phrase={ex.pieces[id]}
                    reading={help.reading}
                    meaning={false}
                  />
                </button>
              ))
            ) : (
              <span>Tap the words in order</span>
            )}
          </div>
          {!solved && (
            <div className="pieces">
              {ex.pieces.map((piece, i) => (
                <button
                  key={i}
                  disabled={frozen || answer.includes(i)}
                  onClick={() => pick([...answer, i])}
                >
                  <Mandarin
                    phrase={piece}
                    reading={help.reading}
                    meaning={help.meaning}
                  />
                </button>
              ))}
            </div>
          )}
          {solved && <AudioButton phrase={ex.solution} />}
        </>
      ) : ex.type === "match" ? (
        <>
          <p className="instruction">Tap a picture, then its Mandarin name.</p>
          <div className="pair-grid" data-state={state}>
            <div>
              {ex.pairs.map((item, i) => (
                <button
                  key={i}
                  aria-label={item.id}
                  disabled={frozen || matches.includes(i)}
                  className={matches.includes(i) ? "matched" : ""}
                  aria-pressed={answer[0] === i}
                  onClick={() => {
                    setPaired(false);
                    pick([i]);
                  }}
                >
                  <Food item={item.image} />
                  {matches.includes(i) && <Check size={16} />}
                </button>
              ))}
            </div>
            <div>
              {ex.order.map((i) => (
                <button
                  key={i}
                  className={matches.includes(i) ? "matched" : ""}
                  disabled={frozen || matches.includes(i) || !selected.length}
                  aria-pressed={answer[1] === i}
                  onClick={() => {
                    const ids = [selected[0], i];
                    pick(ids);
                    submit(ids);
                  }}
                >
                  <Mandarin
                    phrase={ex.pairs[i]}
                    reading={help.reading}
                    meaning={help.meaning || matches.includes(i)}
                  />
                  {matches.includes(i) && <Check size={16} />}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div
          className={illustrated ? "illustrated-options" : ex.type === "map" ? "pick-set street-map" : "pick-set"}
          data-state={state}
        >
          {ex.type === "map" && <MapRoads />}
          {ex.choices.map((choice, i) => (
            <button
              key={i}
              disabled={frozen || (ex.type === "listen" && !heard)}
              aria-pressed={answer[0] === i}
              onClick={() => pick([i])}
            >
              {illustrated && "image" in choice ? (
                <>
                  <Food item={choice.image} />
                  <b lang="id">{choice.id}</b>
                </>
              ) : (
                <Mandarin
                  phrase={choice}
                  reading={solved || help.reading}
                  meaning={solved || help.meaning}
                />
              )}
              <i>
                {answer[0] === i &&
                  (wrong ? <X size={16} /> : <Check size={16} />)}
              </i>
            </button>
          ))}
        </div>
      )}
      {solved &&
        ex.type !== "arrange" &&
        ex.type !== "match" &&
        ex.type !== "listen" && (
          <AudioButton
            phrase={ex.type === "blank" ? ex.solution : ex.choices[ex.answer]}
            label="Hear the reply"
          />
        )}
      {!frozen && (
        <div className="help-bar">
          {ex.type !== "listen" && help.controls}
          <button
            className="ask"
            aria-expanded={hint}
            onClick={() => reveal(!hint)}
          >
            <Lightbulb size={18} />
            {hint ? "Hide hint" : "Hint"}
          </button>
        </div>
      )}
      <div
        role="status"
        ref={note}
        className={
          solved
            ? "response positive"
            : wrong
              ? "response negative"
              : "response"
        }
      >
        {explanation && (
          <Guide
            id={lesson.assignment.guide}
            pose={solved ? "celebrating" : wrong ? "encouraging" : hint ? "explaining" : "thinking"}
          >
            {explanation}
          </Guide>
        )}
      </div>
    </Layout>
  );
}

export function Player(props: PlayerProps) {
  const [stored, save] = useLessonProgress(props.lesson, props.preview);
  if (props.reviewPart && props.part)
    return <RestaurantReview {...props} stored={stored} part={props.part} />;
  return <LessonPlayer {...props} stored={stored} save={save} />;
}

type PlayerProps = {
  lesson: Lesson;
  stageId: StageId;
  preview?: boolean;
  section?: string;
  part?: RestaurantPart;
  reviewPart?: boolean;
};

function RestaurantReview({ stored, part, ...props }: PlayerProps & { stored: LessonProgress; part: RestaurantPart }) {
  const [practice, save] = useState(() => ({
    ...stored,
    cursor: part.start === 1 ? 0 : part.start,
    finished: part.start - 1,
    results: Object.fromEntries(Object.entries(stored.results).filter(([key]) =>
      props.lesson.activities.slice(0, part.start - 1).some(step => {
        const task = resolveTask(step, stored.selections);
        return "key" in task && task.key === key;
      }),
    )),
  }));
  return <LessonPlayer {...props} part={part} stored={practice} save={save} />;
}

function LessonPlayer({
  lesson,
  stageId,
  preview,
  section,
  part,
  reviewPart,
  stored,
  save,
}: PlayerProps & { stored: LessonProgress; save: (next: LessonProgress) => void }) {
  const start = part && part.start > 1 ? part.start : 0;
  const cursor = Math.max(start, stored.cursor);
  const progress = { ...stored, cursor };
  const { results, selections, finished } = progress;
  const count = lesson.activities.length;
  const step = lesson.activities[cursor - 1];
  const task = step && resolveTask(step, selections);
  const items = selectedItems(lesson, progress);
  const boundary = part?.end ?? count;
  const end = cursor > boundary;
  const stageSize = part ? part.end - part.start + 1 : count;
  const shown = part ? Math.min(stageSize, Math.max(0, cursor - part.start + 1)) : Math.min(cursor, count);
  const stageProgress = part ? Math.round(100 * Math.max(0, Math.min(stageSize, finished - part.start + 1)) / stageSize) : percent(lesson, progress);
  const nextPart = part && restaurantParts.find((item) => item.number === part.number + 1);
  const back = preview ? "/dev/curriculum" : section ?? "/";
  const checkpoint = end && !!nextPart;
  const title = end ? "Hasil" : (step?.title ?? lesson.intro.title);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [cursor]);
  function next(value?: number) {
    const slot = task?.type === "select" ? task.slot : null;
    const change =
      slot &&
      value !== undefined &&
      cursor <= finished &&
      selections[slot] !== value;
    const updated = { ...selections };
    const scores = { ...results };
    if (change) {
      for (const later of lesson.activities.slice(cursor)) {
        const activity = resolveTask(later, selections);
        if ("key" in activity) delete scores[activity.key];
        if (activity.type === "select") delete updated[activity.slot];
      }
    }
    if (slot && value !== undefined) updated[slot] = value;
    save({
      ...progress,
      selections: updated,
      results: scores,
      cursor: cursor + 1,
      finished: change ? cursor : Math.max(cursor, finished),
      completed: progress.completed || cursor === count,
    });
  }
  const scores = Object.values(results).filter((r) => r.solved);
  const perfect = scores.filter((r) => !r.errors).length;
  const props = {
    lesson,
    stage: step,
    items,
    next,
    review: finished >= cursor,
  };
  return (
    <LessonSession lesson={lesson} progress={progress} preview={preview || reviewPart}>
      {(mode, enabled) => (
        <div className="player" data-stage={stageId}>
          <header>
            <Link href={back} aria-label={preview ? "Exit to curriculum preview" : section ? "Kembali ke section" : "Exit to dashboard"}>
              <X size={24} />
            </Link>
            <progress
              aria-label="Lesson progress"
              max={100}
              value={stageProgress}
            />
            <b>
              {shown} / {stageSize}
            </b>
            {mode}
          </header>
          <main tabIndex={-1} ref={main} aria-label={title}>
            <div className="step-bar">
              {cursor > start && !end && (
                <button
                  aria-label="Previous activity"
                  onClick={() => save({ ...progress, cursor: cursor - 1 })}
                >
                  <ChevronLeft size={20} />
                </button>
              )}
              <strong>{part && "Stage " + part.number + " · "}{title}</strong>
              <small>{lesson.review}</small>
            </div>
            <div key={cursor + String(enabled)} className="step-frame">
              {cursor === 0 ? (
                <Layout
                  setting={
                    <Situation
                      stage={lesson.intro}
                      lesson={lesson}
                      items={{}}
                      guidePose="greeting"
                    />
                  }
                  action={<Next onClick={() => next()}>{lesson.venue ? "Start scenario" : "Enter restaurant"}</Next>}
                >
                  <h1 className="visit-title">{lesson.title}</h1>
                  <div className="study-meta">
                    <Clock3 size={17} /> {lesson.minutes} min{" "}
                    <Zap size={17} fill="currentColor" />{" "}
                    {lesson.xp} XP
                  </div>
                  <Guide id={lesson.assignment.guide} pose="greeting">
                    {lesson.objective}
                  </Guide>
                </Layout>
              ) : checkpoint ? (
                <Layout
                  setting={<div className="setting finish"><Pengyou profile={companion(lesson.assignment.celebration)} pose="celebrating" /></div>}
                  action={reviewPart || !nextPart
                    ? <Link className="lesson-primary" href={back}>Kembali ke section <ArrowRight size={20} /></Link>
                    : <Link className="lesson-primary" href={restaurantHref(nextPart)}>Lanjut ke Stage {nextPart.number} <ArrowRight size={20} /></Link>}
                >
                  <h1 className="visit-title">Stage {part?.number} selesai!</h1>
                  <p lang="id">{part?.goal}</p>
                  {!reviewPart && <Link className="ask" href={back}>Lihat semua stage</Link>}
                </Layout>
              ) : end ? (
                <Layout
                  setting={
                    <div className="setting finish">
                      <Pengyou
                        profile={companion(lesson.assignment.celebration)}
                        pose="celebrating"
                      />
                    </div>
                  }
                  action={
                    <Link className="lesson-primary" href={back}>
                      {preview ? "Back to preview" : section ? "Kembali ke section" : "Back to dashboard"} <ArrowRight size={20} />
                    </Link>
                  }
                >
                  <h1 className="visit-title">Lesson complete!</h1>
                  {part && <p className="stage-finish"><Check size={18} /> Stage {part.number} selesai</p>}
                  <p lang="id">{lesson.messages.complete}</p>
                  <div className="result-grid">
                    <span>
                      <b>
                        {perfect}/{scores.length}
                      </b>
                      First try
                    </span>
                    <span>
                      <b>{scores.reduce((n, r) => n + r.errors, 0)}</b>Retries
                    </span>
                    <span>
                      <b>{lesson.xp}</b>Lesson XP
                    </span>
                  </div>
                  <p>
                    {scores.length} challenges solved · Pronunciation excluded
                  </p>
                  {!preview && lesson.id === "directions" && (
                    <Link className="ask" href="/journey/shopping">
                      Lihat Shop &amp; Bargain · Premium <ArrowRight size={18} />
                    </Link>
                  )}
                  {!part && <button
                    className="ask"
                    onClick={() => save({ ...fresh, completed: true })}
                  >
                    <RotateCcw size={16} />
                    Practice again
                  </button>}
                </Layout>
              ) : task.type === "select" || task.type === "explore" ? (
                <Browse
                  {...props}
                  task={task}
                  previous={
                    task.type === "select" ? selections[task.slot] : undefined
                  }
                />
              ) : enabled &&
                (task.type === "speak" || task.type === "dialogue") ? (
                <Exchange
                  {...props}
                  task={task}
                  last={cursor === boundary}
                  review={
                    props.review ||
                    (task.type === "dialogue" && !!results[task.key]?.solved)
                  }
                  onResult={(met) => {
                    if (task.type !== "dialogue") return;
                    const prior = results[task.key] ?? emptyResult;
                    if (!prior.solved)
                      save({
                        ...progress,
                        results: {
                          ...results,
                          [task.key]: {
                            ...prior,
                            solved: met,
                            errors: prior.errors + Number(!met),
                          },
                        },
                      });
                  }}
                />
              ) : task.type === "speak" ? (
                <Speaking {...props} task={task} last={cursor === boundary} />
              ) : (
                <Challenge
                  {...props}
                  ex={task}
                  last={cursor === boundary}
                  result={results[task.key] ?? emptyResult}
                  record={(score) =>
                    save({
                      ...progress,
                      finished: score.solved
                        ? Math.max(cursor, finished)
                        : finished,
                      completed:
                        progress.completed ||
                        (cursor === count && score.solved),
                      results: { ...results, [task.key]: score },
                    })
                  }
                />
              )}
            </div>
          </main>
        </div>
      )}
    </LessonSession>
  );
}

function Exchange({
  task,
  review,
  last,
  onResult,
  ...props
}: StepProps & {
  task: Extract<Task, { type: "dialogue" | "speak" }>;
  review: boolean;
  last: boolean;
  onResult: (met: boolean) => void;
}) {
  const live = useLive()!;
  const [reply, show] = useState<Reply>();
  const [busy, lock] = useState(false);
  const [composing, compose] = useState(true);
  const [met, complete] = useState(review);
  const help = useAssistance(props.stage);
  const target = task.type === "speak" ? task.target : undefined;
  const stage = reply?.waiter
    ? { ...props.stage, line: reply.waiter }
    : props.stage;
  return (
    <Layout
      hints={composing && !busy}
      setting={
        <Situation
          {...props}
          stage={stage}
          assistance={reply ? undefined : help}
          mute={busy}
          guidePose={busy ? "listening" : reply ? reply.goalMet ? "celebrating" : "encouraging" : "speaking"}
          autoPlay={!!reply && !composing}
        />
      }
      action={
        met &&
        !busy && (
          <Next onClick={() => props.next()}>
            {last ? "See results" : "Continue"}
          </Next>
        )
      }
    >
      <h1>{task.prompt}</h1>
      {target && composing && (
        <div className="say-target">
          <Mandarin
            phrase={target}
            reading={help.reading}
            meaning={help.meaning}
          />
          <AudioButton phrase={target} label="Listen first" disabled={busy} />
        </div>
      )}
      {composing && (target || !reply) && help.controls}
      {composing ? (
        <VoicePractice
          profile={companion(live.tutor ?? props.lesson.assignment.guide)}
          onBusy={lock}
          onDone={() => compose(false)}
          send={async (input, signal) => {
            const response = await live.turn(input, signal);
            show(response);
            onResult(response.goalMet);
            if (response.goalMet) complete(true);
            window.scrollTo(0, 0);
          }}
        />
      ) : (
        reply && (
          <>
            <Feedback reply={reply} />
            <button className="ask" onClick={() => compose(true)}>
              <RotateCcw size={16} />
              {reply.goalMet ? "Practice again" : "Reply again"}
            </button>
          </>
        )
      )}
    </Layout>
  );
}

function MapRoads() {
  return (
    <svg viewBox="0 0 420 216" preserveAspectRatio="none" aria-hidden="true">
      <rect width="420" height="216" fill="#e7e4cc" />
      <path d="M21 37h103v44H21zm273 0h106v44H294zM22 153h100v43H22zm273 0h105v43H295z" fill="#bccea1" />
      <path d="M0 112h420M210 0v216" fill="none" stroke="#fff9ec" strokeWidth="49" />
      <path d="M0 112h420M210 0v216" fill="none" stroke="#ad9d9a" strokeDasharray="11 8" strokeWidth="2" />
      <path d="M210 159v15m0-15-7 7m7-7 7 7" stroke="#694658" strokeWidth="3" fill="none" />
      <text x="210" y="195" textAnchor="middle" fill="#524452" fontSize="15">START</text>
    </svg>
  );
}
