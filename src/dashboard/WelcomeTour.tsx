"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import { Pengyou } from "@/components/Pengyou";
import { qing } from "./demo";
import "./welcome-tour.css";

const welcomeKey = "kaiko.welcome.1";
const stops = [
  { id: "home", title: "Home", description: "Lihat pelajaran yang bisa kamu lanjutkan dan latihan singkat." },
  { id: "journey", title: "Journey", description: "Cari topik, pilih stage, dan belajar dari yang mudah ke yang lebih menantang." },
  { id: "practice", title: "Practice", description: "Latih kosakata, menyimak, dan berbicara kapan saja." },
  { id: "profile", title: "Profil", description: "Buka avatar untuk melihat Progres Belajar atau mengulang panduan ini." },
] as const;

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

function needsWelcome() {
  try { return localStorage.getItem(welcomeKey) === null; }
  catch { return true; }
}

export function WelcomeTour({ root, page, replay, busy }: {
  root: RefObject<HTMLDivElement | null>;
  page: string;
  replay: number;
  busy: boolean;
}) {
  const fresh = useSyncExternalStore(subscribe, needsWelcome, () => false);
  const [finishedReplay, markReplay] = useState(0);
  const [dismissed, dismiss] = useState(false);
  const autoOpen = fresh && !dismissed && page === "home";
  const manualOpen = replay > finishedReplay;
  if (busy || (!autoOpen && !manualOpen)) return null;
  return <TourDialog root={root} replay={manualOpen} finish={() => {
    dismiss(true);
    markReplay(replay);
  }} />;
}

const levels = [
  { value: "new", label: "Baru mulai" },
  { value: "some", label: "Pernah belajar sedikit" },
];
const goals = [
  { value: "daily", label: "Sehari-hari" },
  { value: "travel", label: "Perjalanan" },
  { value: "work", label: "Kerja & hospitality" },
];

function savedAnswers(): { level?: string; goal?: string } {
  try { return JSON.parse(localStorage.getItem(welcomeKey) ?? "null") ?? {}; }
  catch { return {}; }
}

function WelcomeChoices({ title, name, value, options, onChange }: {
  title: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="welcome-question">
      <legend>{title}</legend>
      <div className="welcome-options">
        {options.map((option) => (
          <label key={option.value} className="welcome-option">
            <input type="radio" name={name} value={option.value}
              checked={value === option.value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TourDialog({ root, replay, finish }: {
  root: RefObject<HTMLDivElement | null>;
  replay: boolean;
  finish: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [index, setIndex] = useState(-1);
  const [level, setLevel] = useState(() => savedAnswers().level ?? "");
  const [goal, setGoal] = useState(() => savedAnswers().goal ?? "");
  const [spot, setSpot] = useState<DOMRect | null>(null);
  const stop = stops[index];

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    if (!stop) return;
    const target = root.current?.querySelector<HTMLElement>('[data-tour="' + stop.id + '"]');
    if (!target) return;
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
    const update = () => setSpot(target.getBoundingClientRect());
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [root, stop]);

  function complete() {
    try { localStorage.setItem(welcomeKey, JSON.stringify({ level, goal })); }
    catch { /* The welcome stays dismissed for this session. */ }
    finish();
    if (replay) requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[data-tour="profile"]')?.focus());
  }

  const spotStyle: CSSProperties | undefined = stop && spot ? {
    left: Math.max(2, spot.left - 5),
    top: Math.max(2, spot.top - 5),
    width: Math.min(spot.width + 10, document.documentElement.clientWidth - Math.max(2, spot.left - 5) - 2),
    height: Math.min(spot.height + 10, window.innerHeight - Math.max(2, spot.top - 5) - 2),
  } : undefined;
  const targetNearBottom = !!spotStyle && !!spot && spot.top > window.innerHeight / 2;

  return <dialog ref={dialog} className="welcome-tour" lang="id" aria-labelledby="welcome-title"
    onCancel={(event) => { event.preventDefault(); complete(); }}>
    {spotStyle && <div className="welcome-spotlight" style={spotStyle} aria-hidden="true" />}
    <div className="welcome-panel" data-position={!stop ? "center" : targetNearBottom ? "top" : "bottom"}>
      {stop ? <>
        <h2 ref={title} tabIndex={-1} id="welcome-title">{stop.title}</h2>
        <p>{stop.description}</p>
        <span className="tour-count">{index + 1} / {stops.length}</span>
      </> : <>
        <div className="welcome-intro-heading">
          <div>
            <h2 ref={title} tabIndex={-1} id="welcome-title">Selamat datang</h2>
            <p>Dua pertanyaan opsional sebelum panduan menu.</p>
          </div>
          <Pengyou profile={qing} pose="greeting" decorative sizes="68px" />
        </div>
        <WelcomeChoices title="Sudah pernah belajar Mandarin?" name="welcome-level"
          value={level} options={levels} onChange={setLevel} />
        <WelcomeChoices title="Mau belajar untuk apa?" name="welcome-goal"
          value={goal} options={goals} onChange={setGoal} />
      </>}
      <div className="welcome-actions">
        <button type="button" className="tour-text" onClick={complete}>Lewati</button>
        {index > 0 && <button type="button" className="tour-text" onClick={() => setIndex(index - 1)}>Kembali</button>}
        <button type="button" className="tour-primary" onClick={() => index + 1 === stops.length ? complete() : setIndex(index + 1)}>
          {stop ? index + 1 === stops.length ? "Selesai" : "Berikutnya" : "Lihat panduan"}
        </button>
      </div>
    </div>
  </dialog>;
}
