import type OpenAI from "openai";
import { Problem, type Config } from "../config";
import type { Meter } from "../usage/meter";
import { line } from "../context/restaurant";

export async function transcribe(
  client: OpenAI,
  c: Config,
  meter: Meter,
  wav: Buffer<ArrayBuffer>,
  signal: AbortSignal,
) {
  meter.speech("transcribe", (wav.length - 44) / 32000);
  // Never supply the reference, choices or a correction prompt.
  const result = await client.audio.transcriptions.create(
    {
      model: c.transcription,
      file: new File([wav], "turn.wav", { type: "audio/wav" }),
      ...(c.transcription === "gpt-transcribe"
        ? { languages: ["zh"] }
        : { language: "zh" }),
    },
    { signal },
  );
  if (!line(result.text) || !/[\p{L}\p{N}]/u.test(result.text))
    throw new Problem(
      422,
      "I couldn’t hear a clear reply. Record again or type it.",
    );
  return result.text;
}
