"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { LessonProgress } from "./model";

type Saved = { revision: number; snapshot: LessonProgress };
class InvalidGuestProgress extends Error {}
type State = { ready: boolean; failure: boolean; pending: number; conflict: boolean; records: Record<string, Saved> };

function store(accountId: string) {
  let state: State = { ready: false, failure: false, pending: 0, conflict: false, records: {} };
  const listeners = new Set<() => void>();
  const pending = new Map<string, LessonProgress>();
  let loading = false;
  let stopped = false;
  let draining = false;
  let refreshing = false;
  const initial = state;
  function update(next: Partial<State>) {
    if (stopped) return;
    state = { ...state, ...next };
    listeners.forEach((listener) => listener());
  }
  async function write(module: string, snapshot: LessonProgress, expected: number | null) {
    const result = await fetch("/api/progress", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ module, snapshot, expected, accountId }),
    });
    if (expected === null && result.status === 400) throw new InvalidGuestProgress();
    if (!result.ok && result.status !== 409) throw new Error("Progress sync failed");
    return await result.json() as Saved & { conflict: boolean };
  }
  async function flush() {
    if (stopped || draining || refreshing || !state.ready) return;
    draining = true;
    try {
      while (pending.size && !stopped) {
        const [module, snapshot] = pending.entries().next().value!;
        const saved = await write(module, snapshot, state.records[module]?.revision ?? 0);
        const latest = pending.get(module) ?? snapshot;
        const reapply = saved.conflict && (
          latest.finished > (saved.snapshot?.finished ?? 0) || (latest.completed && !saved.snapshot?.completed)
        );
        if (!reapply && (saved.conflict || latest === snapshot)) pending.delete(module);
        if (reapply) pending.set(module, { ...latest, completed: latest.completed || !!saved.snapshot?.completed });
        update({
          records: { ...state.records, [module]: saved },
          pending: pending.size,
          failure: false,
          conflict: state.conflict || (saved.conflict && !reapply),
        });
      }
    } catch {
      update({ failure: true });
    } finally {
      draining = false;
    }
  }
  async function load() {
    if (stopped || loading || draining || pending.size) {
      void flush();
      return;
    }
    loading = true;
    refreshing = true;
    try {
      const result = await fetch("/api/progress", { cache: "no-store" });
      if (!result.ok) throw new Error("Cloud progress unavailable");
      const data = await result.json() as { accountId: string; records: (Saved & { module_id: string })[] };
      if (data.accountId !== accountId) throw new Error("The account changed");
      update({ records: Object.fromEntries(data.records.map(({ module_id, ...record }) => [module_id, record])), ready: true, failure: false });
    } catch {
      update({ failure: true });
    } finally {
      loading = false;
      refreshing = false;
      if (pending.size) void flush();
    }
  }
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    snapshot: () => state,
    server: () => initial,
    progress(module: string) { return pending.get(module) ?? state.records[module]?.snapshot; },
    save(module: string, snapshot: LessonProgress) {
      pending.set(module, snapshot);
      update({ pending: pending.size, conflict: false });
      void flush();
    },
    load,
    start() { stopped = false; void load(); },
    stop() { stopped = true; },
    retry() { if (pending.size) void flush(); else void load(); },
    async import(module: string, snapshot: LessonProgress) {
      if (!state.ready || draining || pending.size || refreshing) throw new Error("Wait for cloud sync");
      const saved = await write(module, snapshot, null);
      if ((state.records[module]?.revision ?? 0) <= saved.revision)
        update({ records: { ...state.records, [module]: saved }, failure: false });
    },
  };
}

type Cloud = ReturnType<typeof store>;
const Context = createContext<Cloud | null>(null);
const initial: State = { ready: false, failure: false, pending: 0, conflict: false, records: {} };

export function CloudProvider({ accountId, children }: { accountId?: string; children: ReactNode }) {
  const cloud = useMemo(() => accountId ? store(accountId) : null, [accountId]);
  useEffect(() => {
    if (!cloud) return;
    cloud.start();
    const refresh = () => { if (!document.hidden) cloud.retry(); };
    const warn = (event: BeforeUnloadEvent) => { if (cloud.snapshot().pending) event.preventDefault(); };
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("beforeunload", warn);
    return () => {
      cloud.stop();
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("beforeunload", warn);
    };
  }, [cloud]);
  return <Context.Provider value={cloud}>{children}{cloud && <SyncStatus />}</Context.Provider>;
}

export function useCloudProgress() {
  const cloud = useContext(Context);
  const state = useSyncExternalStore(cloud?.subscribe ?? noop, cloud?.snapshot ?? fallback, cloud?.server ?? fallback);
  return { cloud, state };
}

function noop() { return () => {}; }
function fallback() { return initial; }

function SyncStatus() {
  const { cloud, state } = useCloudProgress();
  const status = state.failure ? "Cloud progress is unavailable." : state.conflict ? "Progress changed on another device. The cloud version was loaded." : state.pending ? "Saving progress…" : "";
  if (!status) return null;
  return <aside className="sync-status" role="status">{status} {state.failure && <button onClick={() => cloud?.retry()}>Retry</button>}</aside>;
}

export function GuestImport({ modules }: { modules: string[] }) {
  const { cloud, state } = useCloudProgress();
  const [status, report] = useState("");
  const [busy, wait] = useState(false);
  const lock = useRef(false);
  if (!cloud) return null;
  async function importProgress() {
    if (!cloud || lock.current) return;
    lock.current = true;
    wait(true);
    try {
      let found = 0;
      let skipped = 0;
      for (const moduleId of modules) {
        const prefix = "kaiko.lesson.";
        const current = localStorage.getItem(prefix + "2." + moduleId);
        const prior = moduleId === "restaurant" && localStorage.getItem(prefix + "1." + moduleId);
        let record: LessonProgress;
        try {
          if (current) record = JSON.parse(current);
          else if (prior && JSON.parse(prior)?.completed === true) {
            record = { completed: true, cursor: 0, finished: 0, selections: {}, results: {} };
          } else continue;
        } catch {
          skipped++;
          continue;
        }
        if (!record || (!record.completed && !record.cursor && !record.finished)) continue;
        try {
          await cloud.import(moduleId, record);
          found++;
        } catch (error) {
          if (!(error instanceof InvalidGuestProgress)) throw error;
          skipped++;
        }
      }
      if (skipped)
        report(found ? "Guest progress was imported. Some browser records could not be read." : "The guest records on this device could not be imported.");
      else
        report(found ? "Guest progress is synced to this account." : "There’s no guest progress to import on this device.");
    } catch {
      report("Import couldn’t finish. You can retry safely when the connection returns.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return <section>
    <h2>Guest progress</h2>
    <p>Import lesson progress from this browser if it belongs to you.</p>
    <div className="account-links"><button disabled={!state.ready || busy} onClick={importProgress}>{busy ? "Importing…" : "Import guest progress"}</button></div>
    {status && <p className="account-message" role="status">{status}</p>}
  </section>;
}
