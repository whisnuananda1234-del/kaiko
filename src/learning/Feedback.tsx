import { useEffect, useRef, useState } from "react";
import { Lightbulb } from "lucide-react";
import { useLive } from "./Live";
import { companion, Guide, Mandarin } from "./Situation";
import { AudioButton } from "./AudioButton";
import type { Reply } from "./interaction";

export function Feedback({ reply }: { reply: Reply }) {
  const session = useLive();
  if (!session?.tutor) return null;
  const { assessment, grammar, vocabulary, appropriateness, suggestion } =
    reply;
  return (
    <div className="turn-response" role="status">
      {reply.source !== "hint" && (
        <p>
          <b>{reply.source === "audio" ? "Transcript" : "You said"}</b>{" "}
          <span lang="zh-Hans">{reply.said}</span>
          <br />
          {reply.understood ? "Meaning understood" : "Meaning unclear"} ·{" "}
          {reply.goalMet ? "Goal reached" : "Keep practicing"}
        </p>
      )}
      <Guide id={session.tutor} pose={reply.goalMet ? "happy" : "thinking"}>
        {reply.tutor}
      </Guide>
      {grammar && (
        <p>
          <b>Grammar</b> <span lang="id">{grammar}</span>
        </p>
      )}
      {vocabulary && (
        <p>
          <b>Vocabulary</b> <span lang="id">{vocabulary}</span>
        </p>
      )}
      {appropriateness && (
        <p>
          <b>In this situation</b> <span lang="id">{appropriateness}</span>
        </p>
      )}
      {suggestion && (
        <div className="say-target">
          <b>Try saying</b>
          <Mandarin phrase={suggestion} />
          <AudioButton phrase={suggestion} />
        </div>
      )}
      {reply.assessmentUnavailable && (
        <p>Pronunciation feedback unavailable for this recording.</p>
      )}
      {assessment && (
        <div className="assessment">
          <b>Pronunciation · out of 100</b>
          <p>
            Accuracy {assessment.accuracy}
            {assessment.fluency !== undefined &&
              " · Fluency " + assessment.fluency}
            {assessment.completeness !== undefined &&
              " · Completeness " + assessment.completeness}
          </p>
          {assessment.words.length > 0 && (
            <p>
              {assessment.words.map((w, i) => (
                <span key={i}>
                  <b lang="zh-Hans">{w.word}</b> {w.accuracy} {w.error}
                </span>
              ))}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
export function TutorHint() {
  const live = useLive();
  const pending = useRef<AbortController | null>(null);
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  const [hint, set] = useState<Reply>();
  const [open, toggle] = useState(false);
  useEffect(() => () => pending.current?.abort(), []);
  if (!live?.tutor) return null;
  async function ask() {
    if (!live || pending.current) return;
    if (hint) {
      toggle(!open);
      return;
    }
    const c = new AbortController();
    pending.current = c;
    wait(true);
    report("");
    try {
      set(await live.turn(null, c.signal));
      toggle(true);
    } catch (e) {
      if (!c.signal.aborted) report((e as Error).message);
    } finally {
      pending.current = null;
      wait(false);
    }
  }
  return (
    <div className="tutor-help">
      <button
        className="ask"
        disabled={busy}
        aria-expanded={open}
        onClick={ask}
      >
        <Lightbulb size={17} />
        {busy
          ? "Thinking…"
          : open
            ? "Hide AI hint"
            : "Ask " + companion(live.tutor).name}
      </button>
      {error && <p role="alert">{error}</p>}
      {hint && open && <Feedback reply={hint} />}
    </div>
  );
}
