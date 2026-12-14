import type { Assessment } from "@/learning/interaction";
import { object, line } from "../context/restaurant";
import type { Config } from "../config";
import type { Meter } from "../usage/meter";
function score(value: unknown) {
  return typeof value === "number" && value >= 0 && value <= 100
    ? value
    : undefined;
}
export function parseAssessment(data: unknown): Assessment | undefined {
  if (
    !object(data) ||
    data.RecognitionStatus !== "Success" ||
    !Array.isArray(data.NBest)
  )
    return;
  const top = data.NBest[0];
  if (!object(top)) return;
  const info = object(top.PronunciationAssessment)
    ? top.PronunciationAssessment
    : top;
  const accuracy = score(info.AccuracyScore);
  if (accuracy === undefined) return;
  const words: Assessment["words"] = [];
  if (Array.isArray(top.Words))
    for (const word of top.Words.slice(0, 32)) {
      if (!object(word) || !line(word.Word, 50)) continue;
      const detail = object(word.PronunciationAssessment)
        ? word.PronunciationAssessment
        : word;
      const n = score(detail.AccuracyScore);
      if (n !== undefined)
        words.push({
          word: word.Word,
          accuracy: n,
          error:
            line(detail.ErrorType, 30) && detail.ErrorType !== "None"
              ? detail.ErrorType
              : undefined,
        });
    }
  return {
    accuracy,
    fluency: score(info.FluencyScore),
    completeness: score(info.CompletenessScore),
    words,
  };
}
export async function assess(
  c: Config,
  meter: Meter,
  wav: Buffer<ArrayBuffer>,
  reference: string,
  signal: AbortSignal,
) {
  meter.speech("pronounce", (wav.length - 44) / 32000);
  const settings = {
    ReferenceText: reference,
    GradingSystem: "HundredMark",
    Granularity: "Word",
    Dimension: "Comprehensive",
    EnableMiscue: "True",
  };
  const r = await fetch(
    "https://" +
      c.region +
      ".stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=zh-CN&format=detailed",
    {
      method: "POST",
      signal,
      redirect: "error",
      cache: "no-store",
      body: wav,
      headers: {
        "Ocp-Apim-Subscription-Key": c.azure,
        "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
        "Pronunciation-Assessment": Buffer.from(
          JSON.stringify(settings),
        ).toString("base64"),
        Accept: "application/json",
      },
    },
  );
  if (!r.ok) throw Error("Speech assessment unavailable");
  return parseAssessment(await r.json());
}
