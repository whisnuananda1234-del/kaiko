"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Lesson, LessonProgress } from "./model";
import type { Reply, Turn, Usage } from "./interaction";
import { encodeVoice } from "./speech";

const endpoint = "/api/restaurant";
async function request(token: string, body: object, signal?: AbortSignal) {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
        "X-Request-ID": crypto.randomUUID(),
      },
      body: JSON.stringify(body),
      signal,
    });
    if (response.ok) return response;
    const problem = await response.json();
    if (typeof problem.error === "string") throw new LessonError(problem.error);
  } catch (e) {
    if (e instanceof LessonError) throw e;
  }
  throw new LessonError(
    "Can’t reach the lesson service. Retry or switch to mock mode.",
  );
}
class LessonError extends Error {}
type Session = {
  tutor?: Lesson["assignment"]["guide"];
  turn: (input: string | Blob | null, signal: AbortSignal) => Promise<Reply>;
  audio: (
    text: string,
    role: "study" | "waiter",
    signal: AbortSignal,
  ) => Promise<Blob>;
};
const SessionContext = createContext<Session | null>(null);
export function useLive() {
  return useContext(SessionContext);
}

export function LessonSession({
  lesson,
  progress,
  preview,
  children,
}: {
  lesson: Lesson;
  progress: LessonProgress;
  preview?: boolean;
  children: (mode: ReactNode, enabled: boolean) => ReactNode;
}) {
  const [token, setToken] = useState("");
  const [available, offer] = useState(false);
  const [usage, report] = useState<Usage>();
  const history = useRef<Turn[]>([]);
  const stage = progress.cursor;
  useEffect(() => {
    if (preview) return;
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((info) => offer(info.available === true))
      .catch(() => {});
    return () => controller.abort();
  }, [preview]);
  useEffect(() => {
    history.current = history.current.filter((t) => t.stage <= stage);
  }, [stage]);
  const live: Session | null = token
    ? {
        tutor: lesson.activities[stage - 1]
          ? lesson.assignment[
              lesson.activities[stage - 1].tutor ??
                lesson.activities[stage - 1].companion ??
                "guide"
            ]
          : undefined,
        async turn(input, signal) {
          const selections: Record<string, number> = {};
          for (const s of lesson.activities.slice(0, stage - 1))
            if (s.type === "select")
              selections[s.slot] = progress.selections[s.slot];
          const data =
            input === null
              ? { action: "hint" }
              : typeof input === "string"
                ? { action: "turn", text: input }
                : { action: "turn", wav: await encodeVoice(input) };
          const r = await request(
            token,
            { ...data, module: lesson.id, stage, selections, history: history.current },
            signal,
          );
          const { reply, usage }: { reply: Reply; usage: Usage } =
            await r.json();
          signal.throwIfAborted();
          report(usage);
          if (reply.waiter)
            history.current = [
              ...history.current,
              { stage, guest: reply.said, waiter: reply.waiter.zh },
            ].slice(-6);
          return reply;
        },
        async audio(text, role, signal) {
          const r = await request(
            token,
            { action: "audio", module: lesson.id, text, role },
            signal,
          );
          const data = r.headers.get("X-Kaiko-Usage");
          if (data) report(JSON.parse(data));
          return r.blob();
        },
      }
    : null;
  return (
    <SessionContext.Provider value={live}>
      {children(
        <Mode
          available={available}
          usage={token ? usage : undefined}
          unlock={async (value) => {
            const r = await request(value, { action: "unlock", module: lesson.id });
            report((await r.json()).usage);
            setToken(value);
          }}
          leave={() => {
            setToken("");
            history.current = [];
          }}
        />,
        !!token,
      )}
    </SessionContext.Provider>
  );
}
function Mode({
  available,
  usage,
  unlock,
  leave,
}: {
  available: boolean;
  usage?: Usage;
  unlock: (value: string) => Promise<void>;
  leave: () => void;
}) {
  const [open, toggle] = useState(false);
  const [pending, wait] = useState(false);
  const [error, show] = useState("");
  return (
    <div className="session-mode">
      {available ? (
        <button
          aria-expanded={open}
          onClick={() => {
            show("");
            toggle(!open);
          }}
        >
          {usage ? "Live AI" : "Mock"} ▾
        </button>
      ) : (
        <span>Mock</span>
      )}
      {open && (
        <div className="session-box">
          {usage ? (
            <>
              <b>Live AI · shared prototype usage</b>
              <p>
                {usage.remaining} requests left · {usage.tokens} tutor tokens ·{" "}
                {usage.transcribedSeconds.toFixed(1)} s transcribed ·{" "}
                {usage.assessedSeconds.toFixed(1)} s assessed ·{" "}
                {usage.characters} characters voiced
              </p>
              <p>
                Estimated ${usage.estimatedUsd.toFixed(4)}{" "}
                {usage.incompleteEstimate ? "(partial)" : ""}
              </p>
              <button
                onClick={() => {
                  leave();
                  toggle(false);
                }}
              >
                Switch to mock
              </button>
            </>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (pending) return;
                const value = String(
                  new FormData(e.currentTarget).get("access"),
                );
                wait(true);
                show("");
                try {
                  await unlock(value);
                  toggle(false);
                } catch (e) {
                  show((e as Error).message);
                } finally {
                  wait(false);
                }
              }}
            >
              <b>Live AI practice</b>
              <p>
                Paid requests send submitted speech and lesson data to OpenAI
                and Microsoft Azure. Avoid personal details. Mock practice stays
                on this device.
              </p>
              <label>
                Prototype access token
                <input
                  type="password"
                  required
                  name="access"
                  autoComplete="off"
                  maxLength={180}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <button disabled={pending}>
                {pending ? "Checking…" : "Enable live AI"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
