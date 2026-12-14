import { createHash } from "node:crypto";
import type { Usage } from "@/learning/interaction";
import { Problem, type Config } from "../config";

const limited = () =>
  new Problem(429, "Practice limit reached. Use mock mode or try later.");
export function meter(c: Config) {
  const stats: Usage = {
    requests: 0,
    remaining: c.requests,
    tokens: 0,
    reservedTokens: 0,
    transcribedSeconds: 0,
    assessedSeconds: 0,
    characters: 0,
    estimatedUsd: 0,
    incompleteEstimate: false,
  };
  const ids = new Set<string>(),
    inFlight = new Set<string>();
  const expires = Date.now() + c.window;
  function charge(units: number, price: number) {
    if (price < 0) stats.incompleteEstimate = true;
    else stats.estimatedUsd += units * price;
  }
  return {
    expires,
    stats,
    begin(id: string, content: string) {
      const hash = createHash("sha256").update(content).digest("hex");
      if (ids.has(id) || inFlight.has(hash))
        throw new Problem(409, "This request was already submitted.");
      if (!stats.remaining || inFlight.size >= 4) throw limited();
      ids.add(id);
      inFlight.add(hash);
      stats.requests++;
      stats.remaining--;
      return () => {
        inFlight.delete(hash);
      };
    },
    reserve() {
      const hold = c.context + c.output;
      if (stats.tokens + stats.reservedTokens + hold > c.budget)
        throw limited();
      stats.reservedTokens += hold;
      return (
        usage?: { input_tokens: number; output_tokens: number } | null,
      ) => {
        if (!usage) {
          stats.incompleteEstimate = true;
          return;
        }
        stats.reservedTokens -= hold;
        stats.tokens += usage.input_tokens + usage.output_tokens;
        charge(usage.input_tokens / 1e6, c.prices.input);
        charge(usage.output_tokens / 1e6, c.prices.output);
      };
    },
    speech(kind: "transcribe" | "pronounce" | "tts", amount: number) {
      if (kind === "transcribe") stats.transcribedSeconds += amount;
      if (kind === "pronounce") stats.assessedSeconds += amount;
      if (kind === "tts") stats.characters += amount;
      charge(
        amount / (kind === "tts" ? 1e6 : kind === "transcribe" ? 60 : 3600),
        c.prices[kind],
      );
    },
  };
}
export type Meter = ReturnType<typeof meter>;
let active: Meter | undefined;
export function currentMeter(c: Config) {
  if (!active || active.expires <= Date.now()) active = meter(c);
  return active;
}
