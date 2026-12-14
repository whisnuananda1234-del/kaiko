import type { Phrase } from "./model";

export type Turn = { stage: number; guest: string; waiter: string };
export type Assessment = {
  accuracy: number;
  fluency?: number;
  completeness?: number;
  words: { word: string; accuracy: number; error?: string }[];
};
export type Guidance = {
  understood: boolean;
  goalMet: boolean;
  waiter: Phrase | null;
  tutor: string;
  grammar: string | null;
  vocabulary: string | null;
  appropriateness: string | null;
  suggestion: Phrase | null;
};
export type Reply = Guidance & {
  said: string;
  source: "audio" | "text" | "hint";
  assessment?: Assessment;
  assessmentUnavailable?: boolean;
};
export type Usage = {
  requests: number;
  remaining: number;
  tokens: number;
  reservedTokens: number;
  transcribedSeconds: number;
  assessedSeconds: number;
  characters: number;
  estimatedUsd: number;
  incompleteEstimate: boolean;
};
