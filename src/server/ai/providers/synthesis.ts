import type { Config } from "../config";
import type { Meter } from "../usage/meter";
import { fixedLines } from "../context/restaurant";
const cache = new Map<string, Promise<Uint8Array<ArrayBuffer>>>();
const escapeText = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function synthesize(
  c: Config,
  meter: Meter,
  text: string,
  role: "waiter" | "study",
  signal: AbortSignal,
) {
  const voice = role === "waiter" ? c.waiter : c.voice;
  const key = [c.region, voice, text].join("|");
  const hit = cache.get(key);
  if (hit) return hit;
  async function render() {
    meter.speech("tts", Array.from(text).length);
    const r = await fetch(
      "https://" + c.region + ".tts.speech.microsoft.com/cognitiveservices/v1",
      {
        method: "POST",
        signal,
        redirect: "error",
        cache: "no-store",
        headers: {
          "Ocp-Apim-Subscription-Key": c.azure,
          "Content-Type": "application/ssml+xml",
          "User-Agent": "KaikoLesson",
          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        },
        body:
          '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-CN"><voice name="' +
          voice +
          '">' +
          escapeText(text) +
          "</voice></speak>",
      },
    );
    if (!r.ok || !r.headers.get("content-type")?.startsWith("audio/"))
      throw Error("Synthesis failed");
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (!bytes.length || bytes.length > 1000000) throw Error("Invalid MP3");
    return bytes;
  }
  if (!fixedLines.has(text)) return render();
  const pending = render();
  if (cache.size >= 96) cache.delete(cache.keys().next().value!);
  cache.set(key, pending);
  try {
    return await pending;
  } catch (err) {
    cache.delete(key);
    throw err;
  }
}
