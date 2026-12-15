"use client";
import { Volume2, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Phrase } from "./model";
import { useLive } from "./Live";

type AudioProps = {
  phrase: Phrase;
  label?: string;
  onPlay?: () => void;
  disabled?: boolean;
  voiceRole?: "study" | "waiter";
  autoPlay?: boolean;
};
export function AudioButton(props: AudioProps) {
  const live = useLive();
  return (
    <Playback
      key={[props.phrase.zh, !!live, props.voiceRole].join(":")}
      {...props}
    />
  );
}
function Playback({
  phrase,
  label = "Listen",
  onPlay,
  disabled = false,
  voiceRole = "study",
  autoPlay = false,
}: AudioProps) {
  const live = useLive();
  const [playing, setPlaying] = useState(false);
  const [slow, change] = useState(false);
  const [note, notify] = useState("");
  const cached = useRef("");
  const button = useRef<HTMLButtonElement>(null);
  const stop = useRef(() => {});
  useEffect(() => {
    const interrupt = () => stop.current();
    window.addEventListener("kaiko-play", interrupt);
    window.addEventListener("kaiko-review", interrupt);
    const timer = autoPlay
      ? window.setTimeout(() => button.current?.click(), 0)
      : undefined;
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("kaiko-play", interrupt);
      window.removeEventListener("kaiko-review", interrupt);
      stop.current();
      if (cached.current) URL.revokeObjectURL(cached.current);
      cached.current = "";
    };
  }, [autoPlay]);
  useEffect(() => {
    if (disabled) stop.current();
  }, [disabled]);

  async function play() {
    window.dispatchEvent(new Event("kaiko-play"));
    if (playing) return;
    const controller = new AbortController();
    const { signal } = controller;
    const synth = window.speechSynthesis;
    let audio: HTMLAudioElement | undefined;
    let timer: number | undefined;
    let speaking = false;
    function end() {
      if (signal.aborted) return;
      controller.abort();
      window.clearTimeout(timer);
      audio?.pause();
      if (speaking) synth.cancel();
      setPlaying(false);
    }
    stop.current = end;
    setPlaying(true);
    notify("");
    function started() {
      window.clearTimeout(timer);
      if (!signal.aborted) onPlay?.();
    }
    function failed() {
      if (signal.aborted) return;
      end();
      notify("Audio unavailable · " + phrase.zh + " " + phrase.py);
      onPlay?.(); // Text alternative keeps listening exercises accessible.
    }
    function playFile(url: string) {
      audio = new Audio(url);
      audio.playbackRate = slow ? 0.75 : 1;
      audio.onplaying = started;
      audio.onended = end;
      audio.onerror = failed;
      timer = window.setTimeout(failed, 9000);
      audio.play().catch((e) => {
        if (signal.aborted) return;
        if (e.name === "NotAllowedError") {
          end();
          notify("Tap to play");
          return;
        }
        failed();
      });
    }
    if (live) {
      try {
        if (!cached.current) {
          const blob = await live.audio(phrase.zh, voiceRole, signal);
          if (signal.aborted) return;
          cached.current = URL.createObjectURL(blob);
        }
        playFile(cached.current);
        return;
      } catch {
        if (signal.aborted) return;
        notify("Using device audio");
      }
    }
    if (phrase.preferAudio && phrase.audio) {
      playFile(phrase.audio);
      return;
    }
    function localFile() {
      if (signal.aborted || audio) return;
      window.clearTimeout(timer);
      if (speaking) {
        speaking = false;
        synth.cancel();
      }
      if (phrase.audio) playFile(phrase.audio);
      else failed();
    }
    try {
      const voice = synth
        ?.getVoices()
        .find((v) => v.localService && /^(zh[-_](CN|Hans)|cmn)/i.test(v.lang));
      if (!voice) return localFile();
      const speech = new SpeechSynthesisUtterance(phrase.zh);
      speech.lang = "zh-CN";
      speech.voice = voice;
      speech.rate = slow ? 0.75 : 1;
      speaking = true;
      speech.onstart = () => {
        if (speaking) started();
      };
      speech.onend = () => {
        if (speaking) end();
      };
      speech.onerror = localFile;
      timer = window.setTimeout(localFile, 2000);
      synth.speak(speech);
    } catch {
      localFile();
    }
  }
  return (
    <div className="audio-pair">
      <button
        ref={button}
        type="button"
        className="voice"
        disabled={disabled}
        onClick={play}
        aria-label={playing ? "Stop audio" : label}
      >
        {playing ? (
          <Square size={18} fill="currentColor" />
        ) : (
          <Volume2 size={21} />
        )}{" "}
        {playing ? "Stop" : label}
      </button>
      <button
        type="button"
        className="speed"
        aria-label="Slow playback"
        aria-pressed={slow}
        disabled={playing || disabled}
        onClick={() => change(!slow)}
      >
        {slow ? "0.75×" : "1×"}
      </button>
      {note && <small role="status">{note}</small>}
    </div>
  );
}
