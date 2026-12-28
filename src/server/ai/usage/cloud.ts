import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { supabaseConfig } from "@/server/supabase/config";
import { currentAccount } from "@/server/supabase/server";
import { Problem, type Config } from "../config";
import type { Budget } from "../restaurant";
import { meter } from "./meter";
import type { Usage } from "@/learning/interaction";

export function cloudUsageConfigured() {
  return !!(supabaseConfig() && process.env.SUPABASE_SECRET_KEY?.trim());
}
const unavailable = () => new Problem(503, "AI usage tracking is unavailable. Use mock mode.");
const windowStart = (window: number) => new Date(Date.now() - window).toISOString();

export async function accountBudget(_req: Request, c: Config): Promise<Budget | null> {
  const account = await currentAccount();
  if (account.state === "unavailable") throw unavailable();
  if (account.state !== "signed-in") return null;
  const config = supabaseConfig();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!config || !key) throw unavailable();
  const actor = account.user.id;
  const db = createClient(config.url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return {
    scope: actor,
    async usage() {
      const { data, error, count } = await db.from("ai_usage_records")
        .select("tokens,transcription_ms,assessment_ms,synthesis_characters,estimated_usd,incomplete_estimate", { count: "exact" })
        .eq("user_id", actor).gt("created_at", windowStart(c.window)).order("created_at", { ascending: false })
        .limit(c.requests).abortSignal(AbortSignal.timeout(8000));
      if (error || count == null) throw unavailable();
      const stats = { ...meter(c).stats, requests: count, remaining: Math.max(0, c.requests - count) };
      for (const row of data) {
        stats.tokens += row.tokens ?? 0;
        stats.transcribedSeconds += (row.transcription_ms ?? 0) / 1000;
        stats.assessedSeconds += (row.assessment_ms ?? 0) / 1000;
        stats.characters += row.synthesis_characters ?? 0;
        stats.estimatedUsd += Number(row.estimated_usd ?? 0);
        stats.incompleteEstimate ||= row.incomplete_estimate;
      }
      stats.incompleteEstimate ||= count > data.length;
      return stats;
    },
    async reserve(charge) {
      const { data, error } = await db.rpc("reserve_kaiko_ai", {
        p_user: actor, p_id: charge.id, p_module: charge.module, p_action: charge.action,
        p_hash: createHash("sha256").update(charge.raw).digest("hex"),
        p_hold: {
          conversation: charge.action === "audio" ? 0 : 1,
          tokens: charge.action === "audio" ? 0 : c.context + c.output,
          transcription: charge.transcription, assessment: charge.assessment, synthesis: charge.synthesis,
        },
        p_limits: {
          requests: c.requests, conversation: c.conversationLimit, tokens: c.budget,
          transcription: c.transcriptionLimit * 1000, assessment: c.assessmentLimit * 1000, synthesis: c.synthesisLimit,
        },
        p_window: c.window / 1000, p_timeout: Math.ceil(c.timeout / 1000) + 15,
      }).abortSignal(AbortSignal.timeout(8000));
      if (error) throw unavailable();
      if (data.status === "limit") throw new Problem(429, "Practice limit reached. Use mock mode or try later.");
      if (data.status === "duplicate") throw new Problem(409, "This request was already submitted.");
      if (data.status !== "ok") throw unavailable();
      const prior: Usage = data.usage;
      const measured = meter(c);
      return {
        meter: measured,
        async finish(assessment) {
          const stats = measured.stats;
          const { error } = await db.rpc("finish_kaiko_ai", {
            p_user: actor, p_id: charge.id,
            p_usage: {
              tokens: stats.reservedTokens ? null : stats.tokens,
              transcription: Math.ceil(stats.transcribedSeconds * 1000),
              assessment: Math.ceil(stats.assessedSeconds * 1000),
              synthesis: stats.characters,
              estimatedUsd: stats.estimatedUsd, incompleteEstimate: stats.incompleteEstimate,
            },
            p_activity: assessment?.activity ?? null, p_assessment: assessment?.result ?? null,
          }).abortSignal(AbortSignal.timeout(8000));
          if (error) throw unavailable();
          return {
            ...prior,
            tokens: prior.tokens + stats.tokens,
            reservedTokens: prior.reservedTokens + stats.reservedTokens,
            transcribedSeconds: prior.transcribedSeconds + stats.transcribedSeconds,
            assessedSeconds: prior.assessedSeconds + stats.assessedSeconds,
            characters: prior.characters + stats.characters,
            estimatedUsd: prior.estimatedUsd + stats.estimatedUsd,
            incompleteEstimate: prior.incompleteEstimate || stats.incompleteEstimate,
          };
        },
      };
    },
  };
}
