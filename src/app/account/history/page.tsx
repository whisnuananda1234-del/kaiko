import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountFrame } from "@/account/AccountFrame";
import { streakFor } from "@/account/streak";
import { stages } from "@/content/catalog";
import { loadModuleSummaries } from "@/content/lessons";
import type { Assessment } from "@/learning/interaction";
import { currentAccount } from "@/server/supabase/server";

function Recorded({ date }: { date: string }) {
  return <time dateTime={date}>{new Date(date).toLocaleDateString("en", { dateStyle: "medium", timeZone: "UTC" })}</time>;
}

export default async function HistoryPage() {
  const account = await currentAccount();
  if (account.state === "guest") redirect("/auth");
  if (account.state === "unavailable")
    return <AccountFrame title="History unavailable" pose="encouraging"><p>Reload this page to retry.</p></AccountFrame>;
  const { db } = account;
  const [sessions, completion, vocabulary, assessments, streak, usage] = await Promise.all([
    db.from("learning_sessions").select("module_id, revision, recorded_at, finished, completed, source").order("recorded_at", { ascending: false }).limit(40),
    db.from("module_completion").select("module_id"),
    db.from("vocabulary_progress").select("hanzi, pinyin, meaning", { count: "exact" }).order("first_practiced_at", { ascending: false }).limit(60),
    db.from("assessment_results").select("module_id, request_id, activity_ordinal, result, recorded_at").order("recorded_at", { ascending: false }).limit(30),
    db.from("learning_streaks").select("practice_day").order("practice_day", { ascending: false }).limit(366),
    db.from("ai_usage_records").select("request_id, action, created_at, finished_at, tokens, transcription_ms, assessment_ms, synthesis_characters, estimated_usd, incomplete_estimate").order("created_at", { ascending: false }).limit(20),
  ]);
  const modules = loadModuleSummaries();
  const name = (id: string) => modules.find((module) => module.id === id)?.title ?? id;
  const complete = new Set(completion.data?.map((row) => row.module_id) ?? []);
  return (
    <AccountFrame title="Learning history" companion="mingming" pose="reading">
      <div className="account-links"><Link href="/account">Profile</Link><Link href="/account/progress">Progres Belajar</Link><Link href="/#journey">Learning journey</Link></div>
      {[sessions, completion, vocabulary, assessments, streak, usage].some((response) => response.error) &&
        <p role="status" className="account-message">Some learning records are temporarily unavailable.</p>}
      <div className="account-history-summary">
        {!completion.error && <span>{complete.size} / {modules.length} modules completed</span>}
        {!vocabulary.error && <span>{vocabulary.count ?? 0} vocabulary items practiced</span>}
        {!streak.error && <span>{streakFor(streak.data.map((row) => row.practice_day)).count}-day streak</span>}
      </div>
      {!completion.error && <section>
        <h2>Stages</h2>
        <ul>{stages.map((stage) => {
          const entries = modules.filter((module) => module.stageId === stage.id);
          return <li data-stage={stage.id} key={stage.id}>{stage.title} · {entries.filter((entry) => complete.has(entry.id)).length} / {entries.length} modules</li>;
        })}</ul>
      </section>}
      {!sessions.error && <section>
        <h2>Recent practice</h2>
        {sessions.data.length ? <ul>{sessions.data.map((row) => <li key={row.module_id + ":" + row.revision}>
          <b>{name(row.module_id)}</b> · {row.finished} activities · <Recorded date={row.recorded_at} />
          {row.source === "guest_import" ? " · Imported guest progress" : ""}
        </li>)}</ul> : <p>Completed activities will appear here.</p>}
      </section>}
      {!vocabulary.error && <section>
        <h2>Recently practiced vocabulary</h2>
        {vocabulary.data.length ? <ul>{vocabulary.data.map((row) => <li key={row.hanzi}>
          <b lang="zh-Hans">{row.hanzi}</b> · <span lang="zh-Latn">{row.pinyin}</span> · <span lang="id">{row.meaning}</span>
        </li>)}</ul> : <p>Vocabulary appears here after you practice it in a lesson.</p>}
      </section>}
      {!assessments.error && <section>
        <h2>Pronunciation assessments</h2>
        {assessments.data.length ? <ul>{assessments.data.map((row) => {
          const score = row.result as Assessment;
          return <li key={row.request_id}><b>{name(row.module_id)}</b> · Activity {row.activity_ordinal} · <Recorded date={row.recorded_at} />
            <p>Accuracy {score.accuracy}/100{score.fluency !== undefined && " · Fluency " + score.fluency}{score.completeness !== undefined && " · Completeness " + score.completeness}</p>
            {score.words.length > 0 && <p>{score.words.map((word, index) => <span key={index}> <b lang="zh-Hans">{word.word}</b> {word.accuracy}/100</span>)}</p>}
          </li>;
        })}</ul> : <p>Provider assessments from scripted voice exercises will appear here.</p>}
      </section>}
      {!usage.error && <section>
        <h2>Recent AI usage</h2>
        {usage.data.length ? <ul>{usage.data.map((row) => <li key={row.request_id}>
          <b>{{ hint: "Tutor hint", turn: "Conversation", audio: "Audio generation" }[row.action as "hint" | "turn" | "audio"]}</b> · <Recorded date={row.created_at} />
          <p>{row.finished_at ? [
            row.tokens == null ? "Token count unavailable" : row.tokens + " tutor tokens",
            row.transcription_ms ? (row.transcription_ms / 1000).toFixed(1) + " s submitted for transcription" : "",
            row.assessment_ms ? (row.assessment_ms / 1000).toFixed(1) + " s submitted for assessment" : "",
            row.synthesis_characters ? row.synthesis_characters + " characters submitted for synthesis" : "",
            row.estimated_usd == null ? "" : "Estimated $" + Number(row.estimated_usd).toFixed(4) + (row.incomplete_estimate ? " (partial)" : ""),
          ].filter(Boolean).join(" · ") : "Usage totals pending."}</p>
        </li>)}</ul> : <p>Live practice usage will appear here.</p>}
      </section>}
    </AccountFrame>
  );
}
