import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const learner = "10000000-0000-4000-8000-000000000001";
const other = "10000000-0000-4000-8000-000000000002";
const migrations = new URL("../supabase/migrations/", import.meta.url);
const base = { cursor: 2, finished: 1, completed: false, results: {}, selections: {} };
const vocabulary = [{ zh: "你好", py: "Nǐ hǎo", meaning: "Halo" }];

before(async () => {
  // Emulate the auth schema and roles Supabase provides before applying app migrations.
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email_confirmed_at timestamptz, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as
    'select nullif(current_setting(''request.jwt.claim.sub'', true), '''')::uuid';
    grant usage on schema auth to authenticated, anon;
    insert into auth.users(id, email_confirmed_at) values ('${learner}',now()),('${other}',now());
  `);
  for (const entry of (await readdir(migrations)).filter((name) => name.endsWith(".sql")).sort())
    await db.exec(await readFile(new URL(entry, migrations), "utf8"));
});
after(async () => db.close());

async function as(role, id, run) {
  await db.exec("set role " + role);
  try {
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id ?? ""]);
    return await run();
  } finally {
    await db.exec("reset role");
  }
}
async function save(snapshot, version, id = "greetings") {
  const completed = Array.from({ length: snapshot.finished }, (_, i) => "activity-" + (i + 1));
  const result = await db.query(
    "select public.save_kaiko_progress($1,$2,$3,$4,$5) as response",
    [id, version, JSON.stringify(snapshot), JSON.stringify(completed), JSON.stringify(vocabulary)],
  );
  return result.rows[0].response;
}
async function count(table) {
  return (await db.query("select count(*)::integer as count from public." + table)).rows[0].count;
}

test("catalog seeds match the curriculum IDs, order and stage counts", async () => {
  const entries = JSON.parse(await readFile(new URL("../data/curriculum/index.json", import.meta.url), "utf8"));
  const { rows } = await as("anon", null, () => db.query("select id, stage_id, activity_count from public.modules order by ordinal"));
  assert.deepEqual(rows.map((row) => [row.id, row.stage_id]), entries.map((entry) => [entry.id, entry.stageId]));
  for (const row of rows) {
    const expected = row.id === "restaurant" ? 16 : JSON.parse(await readFile(new URL("../data/curriculum/" + row.id + ".json", import.meta.url))).activities.length;
    assert.equal(row.activity_count, expected);
  }
});

test("guest import is idempotent, revision conflicts are returned and completion survives review", async () => {
  await as("authenticated", learner, async () => {
    assert.equal((await save(base, null)).revision, 1);
    assert.equal((await save(base, null)).revision, 1);
    assert.equal(await count("module_progress"), 1);
    assert.equal(await count("learning_sessions"), 1);
    assert.equal(await count("activity_progress"), 1);
    assert.equal(await count("vocabulary_progress"), 1);
    assert.equal(await count("learning_streaks"), 0);
    assert.equal((await save({ ...base, cursor: 3, finished: 2 }, 0)).conflict, true);
    assert.equal((await save({ ...base, cursor: 3, finished: 2 }, 1)).revision, 2);
    assert.equal((await save(base, null)).snapshot.finished, 2);
    assert.equal(await count("learning_streaks"), 1);
    await save({ ...base, cursor: 10, finished: 9, completed: true }, 2);
    assert.equal(await count("module_completion"), 1);
    const review = await save({ ...base, cursor: 0, finished: 0, completed: true }, 3);
    assert.equal(review.snapshot.completed, true);
    assert.equal(await count("module_completion"), 1);
    assert.equal(await count("activity_progress"), 9);
  });
});

test("RLS isolates learner records, and browser roles cannot write provider usage", async () => {
  await as("authenticated", learner, () => db.query(
    "insert into public.profiles (user_id, display_name) values ($1, $2)", [learner, "Test learner"],
  ));
  await as("authenticated", other, async () => {
    for (const table of ["profiles", "module_progress", "module_completion", "activity_progress", "learning_sessions", "vocabulary_progress", "learning_streaks", "assessment_results"])
      assert.equal(await count(table), 0, table);
    await assert.rejects(db.query("insert into public.profiles (user_id, display_name) values ($1,$2)", [learner, "Other"]), { code: "42501" });
    await assert.rejects(db.query("delete from public.module_progress"), { code: "42501" });
    await assert.rejects(db.query("insert into public.ai_usage_records default values"), { code: "42501" });
    await assert.rejects(db.query("select public.finish_kaiko_ai($1,$2,null,null,null)", [learner, crypto.randomUUID()]), { code: "42501" });
  });
  await as("anon", null, async () => {
    await assert.rejects(db.query("select * from public.profiles"), { code: "42501" });
    await assert.rejects(db.query("select public.save_kaiko_progress('greetings',0,null,null,null)"), { code: "42501" });
  });
});

test("durable AI reservations enforce per-account limits before provider usage", async () => {
  const id = crypto.randomUUID();
  const hold = { conversation: 1, tokens: 100, transcription: 500, assessment: 400, synthesis: 20 };
  const limits = { requests: 10, conversation: 10, tokens: 1000, transcription: 550, assessment: 450, synthesis: 30 };
  async function reserve(user, { request = crypto.randomUUID(), fingerprint = "a", desired = hold, caps = limits } = {}) {
    const { rows } = await db.query("select public.reserve_kaiko_ai($1,$2,'greetings','turn',$3,$4,$5,3600,20) as result", [
      user, request, fingerprint.repeat(64), JSON.stringify(desired), JSON.stringify(caps),
    ]);
    return rows[0].result.status;
  }
  await as("service_role", null, async () => {
    assert.equal(await reserve(learner, { request: id }), "ok");
    assert.equal(await reserve(learner), "duplicate");
    assert.equal(await reserve(other, { request: id }), "ok");
    const none = { conversation: 0, tokens: 0, transcription: 0, assessment: 0, synthesis: 0 };
    for (const [unit, amount] of Object.entries({ transcription: 100, assessment: 100, synthesis: 20, tokens: 901, conversation: 10 })) {
      assert.equal(await reserve(learner, { fingerprint: "b", desired: { ...none, [unit]: amount } }), "limit", unit);
    }
    const usage = { tokens: 45, transcription: 300, assessment: 200, synthesis: 0, estimatedUsd: 0.003, incompleteEstimate: false };
    await db.query("select public.finish_kaiko_ai($1,$2,$3,7,$4)", [
      learner, id, JSON.stringify(usage), JSON.stringify({ accuracy: 85, words: [] }),
    ]);
    assert.equal(await reserve(learner, { request: id, fingerprint: "b" }), "duplicate");
    assert.equal(await reserve(learner, { fingerprint: "b", desired: { ...none, synthesis: 30 } }), "ok");
  });
  await as("authenticated", learner, async () => {
    const { rows } = await db.query("select tokens, transcription_ms from public.ai_usage_records where request_id=$1", [id]);
    assert.deepEqual(rows, [{ tokens: 45, transcription_ms: 300 }]);
    assert.equal(await count("assessment_results"), 1);
    await assert.rejects(db.query("select active_fingerprint from public.ai_usage_records"), { code: "42501" });
  });
  await as("authenticated", other, async () => assert.equal(await count("assessment_results"), 0));
});
