import { useEffect, useRef, useState } from "react";
import { Mic, Square, RotateCcw, Keyboard, Check } from "lucide-react";
import { Pengyou } from "@/components/Pengyou";
import type { Pose } from "@/pengyou/assets";
import type { PengyouProfile } from "@/pengyou/profiles";
import type { Phrase } from "./model";
import { matchesText } from "./speech";

type Phase =
  "ready" | "request" | "recording" | "processing" | "review" | "text" | "done";
const limit = 25;
const voicePoses: Record<Phase, Pose> = {
  ready: "speaking",
  request: "thinking",
  recording: "listening",
  processing: "thinking",
  review: "listening",
  text: "explaining",
  done: "celebrating",
};

export function VoicePractice({
  profile,
  tip,
  target,
  alternatives,
  onDone,
  send,
  onBusy,
}: {
  profile: PengyouProfile;
  tip?: string;
  target?: Phrase;
  alternatives?: Phrase[];
  send?: (input: Blob | string, signal: AbortSignal) => Promise<void>;
  onDone: () => void;
  onBusy: (value: boolean) => void;
}) {
  const [phase, set] = useState<Phase>("ready");
  const [error, message] = useState("");
  const [text, type] = useState("");
  const [seconds, tick] = useState(0);
  const [url, show] = useState("");
  const recording = useRef<Blob | null>(null);
  const pending = useRef<AbortController | null>(null);
  const current = useRef<MediaRecorder | null>(null);
  const request = useRef(0);
  const audio = useRef<HTMLAudioElement>(null);
  function release() {
    request.current++;
    pending.current?.abort();
    pending.current = null;
    recording.current = null;
    const recorder = current.current;
    current.current = null;
    if (recorder?.state === "recording") recorder.stop();
    recorder?.stream.getTracks().forEach((t) => t.stop());
  }
  useEffect(() => {
    const pause = () => audio.current?.pause();
    window.addEventListener("kaiko-play", pause);
    return () => {
      window.removeEventListener("kaiko-play", pause);
      release();
    };
  }, []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  useEffect(() => {
    if (phase !== "recording") return;
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      tick(elapsed);
      if (elapsed >= limit && current.current?.state === "recording")
        current.current.stop();
    }, 200);
    return () => clearInterval(timer);
  }, [phase]);
  function reset(to: Phase, reason = "") {
    release();
    onBusy(false);
    message(reason);
    show("");
    set(to);
  }
  async function start() {
    window.dispatchEvent(new Event("kaiko-review"));
    reset("request");
    onBusy(true);
    tick(0);
    const id = request.current;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      reset("text", "Recording is unavailable here. Type your line instead.");
      return;
    }
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== request.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      current.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onerror = () => {
        if (request.current === id)
          reset("text", "Recording stopped unexpectedly. Try again or type.");
      };
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach((t) => t.stop());
        if (request.current !== id) return;
        current.current = null;
        const clip = new Blob(chunks, {
          type: recorder.mimeType || chunks[0]?.type,
        });
        if (!clip.size) {
          reset("ready", "No audio recorded. Try again.");
          return;
        }
        onBusy(false);
        recording.current = clip;
        show(URL.createObjectURL(clip));
        set("review");
      };
      recorder.start();
      set("recording");
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      if (request.current === id)
        reset(
          "text",
          e instanceof DOMException && e.name === "NotAllowedError"
            ? "Microphone access denied. Allow it in browser settings or type your line."
            : "No microphone available. Try another device or type your line.",
        );
    }
  }
  async function submit() {
    if (pending.current) return;
    const id = request.current;
    audio.current?.pause();
    message("");
    onBusy(true);
    set("processing");
    try {
      if (send) {
        const controller = new AbortController();
        pending.current = controller;
        try {
          await send(
            phase === "text" ? text : recording.current!,
            controller.signal,
          );
          if (id === request.current) {
            reset("done");
            onDone();
          }
        } catch (e) {
          if (id === request.current) {
            pending.current = null;
            onBusy(false);
            set(phase);
            message((e as Error).message);
          }
        }
        return;
      }
      // Check that the temporary recording can be decoded locally. No upload or scoring.
      const preview = new Audio();
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(reject, 5000);
        preview.onloadeddata = () => {
          clearTimeout(timer);
          resolve();
        };
        preview.onerror = () => {
          clearTimeout(timer);
          reject();
        };
        preview.src = url;
        preview.load();
      });
      preview.removeAttribute("src");
      if (id === request.current) {
        reset("done");
        onDone();
      }
    } catch {
      if (id === request.current)
        reset("ready", "Couldn’t read the recording. Please retry or type.");
    }
  }
  return (
    <section className="speak-lab" aria-label="Speaking practice" data-phase={phase}>
      <div className="voice-companion">
        <Pengyou
          profile={profile}
          pose={error ? "encouraging" : voicePoses[phase]}
          sizes="80px"
          decorative
        />
        <div>
          <b>{profile.name}</b>
          {tip && <p lang="id">{tip}</p>}
          {!tip && phase === "ready" && <p>Say your reply when you’re ready.</p>}
          {phase === "request" && <p role="status">Waiting for microphone permission…</p>}
          {phase === "processing" && (
            <p role="status">{send ? "Processing your reply…" : "Checking playback on this device…"}</p>
          )}
        </div>
      </div>
      {phase === "ready" && (
        <>
          <button className="mic-start" onClick={start}>
            <Mic size={24} />
            Record my voice
          </button>
          <small>
            {send
              ? "Live AI · Submit to share up to 25 seconds"
              : "On this device · Up to 25 seconds"}
          </small>
        </>
      )}
      {phase === "recording" && (
        <div className="recording-console">
          <div className="recording-clock">
            <span><i aria-hidden="true" />Recording</span>
            <span>0:{String(Math.min(seconds, limit)).padStart(2, "0")} / 0:{limit}</span>
          </div>
          <progress aria-label="Recording time" max={limit} value={Math.min(seconds, limit)} />
          <button
            className="mic-stop"
            onClick={() => {
              if (current.current?.state === "recording") current.current.stop();
            }}
          >
            <Square size={16} fill="currentColor" />
            Stop recording
          </button>
        </div>
      )}
      {["request", "recording", "processing"].includes(phase) && (
        <button onClick={() => reset("ready")}>Cancel</button>
      )}
      {phase === "review" && (
        <>
          <audio
            onPlay={() => window.dispatchEvent(new Event("kaiko-review"))}
            controls
            ref={audio}
            src={url}
            aria-label="Your recording"
            onError={() =>
              reset("ready", "Playback unavailable. Record again or type.")
            }
          />
          <div className="recording-actions">
            <button onClick={() => reset("ready")}>
              <RotateCcw size={17} />
              Retry
            </button>
            <button className="mic-start" onClick={submit}>
              <Check size={18} />
              Submit recording
            </button>
          </div>
        </>
      )}
      {phase === "text" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (send) {
              void submit();
              return;
            }
            if (target && [target, ...(alternatives ?? [])].some((phrase) => matchesText(text, phrase))) {
              reset("done");
              onDone();
            } else message("Try again. Use the key details from the example or hint.");
          }}
        >
          <label>
            Type the line in Hanzi or pinyin
            <input
              autoComplete="off"
              maxLength={120}
              value={text}
              onChange={(e) => {
                type(e.target.value);
                message("");
              }}
              placeholder="Tone marks optional"
            />
          </label>
          <button className="mic-start" disabled={!text.trim()}>
            {send ? "Send reply" : "Check text"}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {phase === "text" ? (
        <button onClick={() => reset("ready")}>
          <Mic size={17} />
          Use microphone
        </button>
      ) : (
        phase !== "done" &&
        phase !== "processing" && (
          <button onClick={() => reset("text")}>
            <Keyboard size={18} />
            Type instead
          </button>
        )
      )}
    </section>
  );
}
