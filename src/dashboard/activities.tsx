"use client";
import Link from "next/link";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Mic,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { Pengyou } from "@/components/Pengyou";
import type { StageId } from "@/theme/stages";
import {
  learner,
  lessons,
  words,
  phrases,
  conversation,
  ming,
  ping,
  qing,
  type Activity,
  type Phrase,
} from "./demo";

export function Dialog({
  children,
  close,
  stageId,
}: {
  children: ReactNode;
  close: () => void;
  stageId?: StageId;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      data-stage={stageId}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="sheet">
        <button className="dismiss" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}

export function Profile({
  xp,
  completed,
  total,
  streak,
  week,
  learnerName,
  signedIn,
  streakCount,
  close,
  onTour,
}: {
  close: () => void;
  onTour: () => void;
  xp: number;
  completed: number;
  total: number;
  streak: boolean;
  learnerName: string;
  signedIn: boolean;
  streakCount?: number;
  week: ReactNode;
}) {
  return (
    <>
      <Pengyou profile={streak ? ping : qing} pose={streak ? "celebrating" : "greeting"} />
      <h2 id="dialog-title">
        {streak
          ? (streakCount ?? learner.streak) + " days in a row"
          : learnerName + "’s progress"}
      </h2>
      <p>
        {streak
          ? signedIn ? "Complete a lesson activity to record a practice day." : "You practiced every day from Monday to Friday. Come back tomorrow to keep your streak going."
          : learner.stage +
            " · Level " +
            learner.level +
            " · " +
            xp.toLocaleString("en-US") +
            " XP"}
      </p>
      <div className="week-detail">{week}</div>
      <p>
        {streak
          ? signedIn ? "Practice days use UTC" : "Sample week · Friday"
          : `${completed} of ${total} modules complete`}
      </p>
      <a
        className="solid"
        href={streak ? "#practice" : "#journey"}
        onClick={close}
      >
        {streak ? "Choose a practice" : "View journey"}
        <ChevronRight size={18} />
      </a>
      {!streak && <>
        <div><Link className="text-link" href="/account/progress">Progres Belajar</Link></div>
        <div><button className="text-link" onClick={onTour} type="button">Ulangi panduan</button></div>
      </>}
      {signedIn && <div><Link className="text-link" href="/account">Manage account</Link></div>}
      <Link className="text-link" href="/characters">
        Meet the Pengyou
      </Link>
    </>
  );
}

function Recorder() {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [audio, setAudio] = useState("");
  const [note, setNote] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(
    () => () => {
      if (audio) URL.revokeObjectURL(audio);
    },
    [audio],
  );
  async function record() {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    setBusy(true);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = new MediaRecorder(stream);
      recorder.current = rec;
      rec.ondataavailable = (e) => {
        if (active.current && e.data.size)
          setAudio(URL.createObjectURL(e.data));
      };
      const timeout = window.setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 12000);
      rec.onstop = () => {
        clearTimeout(timeout);
        rec.stream.getTracks().forEach((t) => t.stop());
        if (active.current) setRecording(false);
      };
      rec.start();
      setRecording(true);
      setNote("");
      setAudio("");
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      setNote("Microphone unavailable. You can still practice aloud.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Pengyou
        profile={ming}
        pose={note ? "encouraging" : busy ? "thinking" : recording ? "listening" : audio ? "explaining" : "speaking"}
        sizes="96px"
        decorative
      />
      <button
        className="record"
        data-recording={recording}
        onClick={record}
        disabled={busy}
      >
        {recording ? <Square /> : <Mic />}
        {recording
          ? "Stop recording"
          : busy
            ? "Waiting for microphone"
            : audio
              ? "Record again"
              : "Record yourself"}
      </button>
      {audio && <audio controls src={audio} aria-label="Your recording" />}
      <small>
        {note ||
          "Optional · Up to 12 seconds. Audio stays on this device for playback only."}
      </small>
    </>
  );
}

function Sound({ index }: { index: number }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [error, setError] = useState(false);
  return (
    <>
      <audio ref={ref} src={"/audio/" + index + ".mp3"} />
      <button
        className="sound"
        onClick={() => {
          const sample = ref.current!;
          sample.currentTime = 0;
          sample.play().catch(() => setError(true));
        }}
      >
        <Volume2 /> Play audio
      </button>
      {error && <p role="alert">Audio unavailable. Please try again.</p>}
    </>
  );
}

type PanelProps = {
  id: Activity;
  start: number;
  review: boolean;
  onStep: (step: number) => void;
  onComplete: () => void;
  close: () => void;
};
export function ActivityPanel({
  id,
  start,
  review,
  onStep,
  onComplete,
  close,
}: PanelProps) {
  const lesson = typeof id === "number";
  const [isReview] = useState(review);
  const [intro, introduce] = useState(lesson);
  const [index, setIndex] = useState(start);
  const [guess, choose] = useState("");
  const set = lesson ? phrases[id] : id === "vocabulary" ? words : phrases[2];
  const title = lesson
    ? lessons[id].title
    : id === "vocabulary"
      ? "Vocabulary"
      : id === "listening"
        ? "Listening"
        : "Speaking";
  if (index === set.length)
    return (
      <>
        <Pengyou profile={ping} pose="celebrating" />
        <h2 id="dialog-title">
          {lesson ? "Lesson complete" : "Practice complete"}
        </h2>
        <p>
          {isReview ? "Great review!" : "Great work! +10 XP"} You finished all
          five {id === "speaking" ? "phrases" : "questions"}.
        </p>
        <button className="solid" onClick={close}>
          Done
        </button>
      </>
    );
  if (intro && lesson)
    return (
      <>
        <Pengyou profile={qing} pose="greeting" />
        <small>Unit 2 · Lesson {id + 1} with Qing Qing</small>
        <h2 id="dialog-title">{title}</h2>
        <p>{lessons[id].hint}</p>
        <button className="solid" onClick={() => introduce(false)}>
          {start
            ? "Continue lesson"
            : isReview
              ? "Review lesson"
              : "Start lesson"}
        </button>
      </>
    );
  const [hanzi, pinyin, meaning] = set[index];
  const correct = guess === meaning;
  const talking = id === "speaking";
  const choices: Phrase[] = [
    set[(index + 1) % set.length],
    set[(index + 2) % set.length],
  ];
  choices.splice((index * 2 + 1) % 3, 0, set[index]);
  function next() {
    choose("");
    setIndex(index + 1);
    if (index + 1 === set.length) onComplete();
    else onStep(index + 1);
  }
  return (
    <div key={index}>
      <h2 id="dialog-title">{title}</h2>
      <small>
        {index + 1} of {set.length} ·{" "}
        {talking
          ? "Listen and repeat"
          : id === "listening"
            ? "What did you hear?"
            : "Choose the meaning"}
      </small>
      {(id !== "listening" || correct) && (
        <div className="prompt">
          <strong lang="zh-Hans">{hanzi}</strong>
          <p lang="zh-Latn">{pinyin}</p>
          {talking && <p>{meaning}</p>}
        </div>
      )}
      {(id === "listening" || talking) && <Sound index={index} />}
      {talking ? (
        <Recorder />
      ) : (
        <div className="answers">
          {choices.map(([, , label]) => (
            <button
              key={label}
              disabled={correct}
              aria-pressed={guess === label}
              className={guess === label ? (correct ? "yes" : "no") : ""}
              onClick={() => choose(label)}
            >
              {label}
              {correct && label === guess && <Check size={18} />}
            </button>
          ))}
        </div>
      )}
      {guess && (
        <div className="coach" role="status">
          <Pengyou
            compact
            profile={qing}
            pose={correct ? "celebrating" : "encouraging"}
          />
          {correct
            ? "That’s right!"
            : "Try again. " +
              (id === "listening"
                ? "Listen once more."
                : "Take another look at the phrase.")}
        </div>
      )}
      {(talking || correct) && (
        <button className="solid" onClick={next}>
          {index + 1 === set.length
            ? "Finish"
            : talking
              ? "I practiced this"
              : "Next"}
        </button>
      )}
    </div>
  );
}

export function Chat({
  finished,
  onComplete,
}: {
  finished: boolean;
  onComplete: () => void;
}) {
  const [turns, setTurns] = useState<number[]>([]);
  const [review, setReview] = useState(finished);
  const done = turns.length === conversation.length;
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (turns.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [turns]);
  return (
    <section className="chat-view" data-stage={learner.stageId}>
      <a href="#home">
        <ArrowLeft size={18} /> Home
      </a>
      <div className="chat-title">
        <Pengyou profile={ming} pose={done ? "celebrating" : "listening"} />
        <div>
          <h1>At the café</h1>
          <p>Ming Ming · Scripted AI chat preview</p>
        </div>
      </div>
      <div aria-live="polite">
        {conversation.slice(0, turns.length + 1).map(({ ask, answers }, i) => (
          <div key={i}>
            <div className="line">
              <span lang="zh-Hans">{ask[0]}</span>
              <small>{ask[1]}</small>
            </div>
            {i < turns.length && (
              <div className="line reply">
                <span lang="zh-Hans">{answers[turns[i]][0]}</span>
                <small>{answers[turns[i]][1]}</small>
              </div>
            )}
          </div>
        ))}
      </div>
      {done ? (
        <>
          <div className="line">
            <span lang="zh-Hans">好的，请稍等。</span>
            <small>Okay, one moment please.</small>
          </div>
          <p>Conversation complete{!review && " · +10 XP"}</p>
          <button
            className="solid"
            onClick={() => {
              setReview(true);
              setTurns([]);
              window.scrollTo(0, 0);
            }}
          >
            Practice again
          </button>
        </>
      ) : (
        <>
          <p>Choose your reply</p>
          <div className="answers">
            {conversation[turns.length].answers.map(([zh, en], i) => (
              <button
                key={zh}
                onClick={() => {
                  setTurns([...turns, i]);
                  if (turns.length + 1 === conversation.length) onComplete();
                }}
              >
                <span lang="zh-Hans">{zh}</span>
                <small>{en}</small>
              </button>
            ))}
          </div>
        </>
      )}
      <div ref={end} />
    </section>
  );
}
