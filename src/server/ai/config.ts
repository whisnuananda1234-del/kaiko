const env = (key: string) => process.env[key]?.trim() ?? "";
const number = (key: string, fallback: number, min: number, max: number) => {
  const n = Number(env(key));
  return env(key) && Number.isFinite(n) && n >= min && n <= max ? n : fallback;
};
export function configuration() {
  const model = env("OPENAI_TUTOR_MODEL") || "gpt-6.2-sol";
  const transcription = env("OPENAI_TRANSCRIPTION_MODEL") || "gpt-transcribe";
  const region = env("AZURE_SPEECH_REGION");
  const voice = env("AZURE_SPEECH_VOICE") || "zh-CN-XiaoxiaoNeural";
  const waiter = env("AZURE_WAITER_VOICE") || voice;
  const openai = env("OPENAI_API_KEY"),
    azure = env("AZURE_SPEECH_KEY");
  const ready = Boolean(
    env("AI_ENABLED") === "true" &&
    openai &&
    azure &&
    /^[a-z0-9]{2,40}$/.test(region) &&
    [voice, waiter].every((value) => /^zh-CN-[a-zA-Z0-9]+Neural$/.test(value)),
  );
  return {
    model,
    transcription,
    region,
    voice,
    waiter,
    openai,
    azure,
    ready,
    timeout: Math.floor(number("AI_TIMEOUT_MS", 20000, 1000, 60000)),
    requests: Math.floor(number("AI_REQUEST_LIMIT", 40, 1, 1000)),
    window:
      Math.floor(number("AI_BUDGET_WINDOW_SECONDS", 3600, 1, 86400)) * 1000,
    conversationLimit: Math.floor(number("AI_CONVERSATION_LIMIT", 30, 0, 1000)),
    transcriptionLimit: Math.floor(number("AI_TRANSCRIPTION_SECONDS_LIMIT", 300, 0, 86400)),
    assessmentLimit: Math.floor(number("AI_ASSESSMENT_SECONDS_LIMIT", 240, 0, 86400)),
    synthesisLimit: Math.floor(number("AI_SYNTHESIS_CHARACTERS_LIMIT", 2400, 0, 90000)),
    history: Math.floor(number("AI_HISTORY_TURNS", 4, 0, 6)),
    context: Math.floor(number("AI_MAX_CONTEXT_TOKENS", 6000, 1000, 16000)),
    output: Math.floor(number("AI_MAX_OUTPUT_TOKENS", 1200, 256, 4096)),
    budget: Math.floor(number("AI_TOKEN_BUDGET", 60000, 1, 1e7)),
    prices: {
      input: number(
        "AI_INPUT_USD_PER_M",
        model === "gpt-6.2-sol" ? 2 : -1,
        0,
        1000,
      ),
      output: number(
        "AI_OUTPUT_USD_PER_M",
        model === "gpt-6.2-sol" ? 10 : -1,
        0,
        1000,
      ),
      transcribe: number(
        "AI_TRANSCRIBE_USD_MIN",
        transcription === "gpt-transcribe" ? 0.0045 : -1,
        0,
        1000,
      ),
      pronounce: number("AI_PRONUNCIATION_USD_HOUR", -1, 0, 1000),
      tts: number("AI_TTS_USD_PER_M", -1, 0, 1000),
    },
  };
}
export type Config = ReturnType<typeof configuration>;
export class Problem extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export function check(
  ok: unknown,
  message = "Invalid lesson request.",
): asserts ok {
  if (!ok) throw new Problem(400, message);
}
