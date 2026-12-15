import type { Phrase } from "./model";

export function matchesText(text: string, target: Phrase) {
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .toLowerCase()
      .replace(/[\p{M}\p{P}\s]/gu, "");
  const unframe = (text: string) => {
    const core = text
      .replace(/^(请问|不好意思|您好|qingwen|buhaoyisi|ninhao)/u, "")
      .replace(/(谢谢您|谢谢|多谢|xiexienin|xiexie|duoxie)$/u, "");
    return core || text;
  };
  return [target.zh, target.py].some(
    (value) => unframe(normalize(value)) === unframe(normalize(text)),
  );
}

// Decode the recorder's native format before crossing the provider boundary.
export async function encodeVoice(blob: Blob) {
  const rate = 16000;
  let audio: AudioBuffer;
  try {
    const decoder = new OfflineAudioContext(1, 1, rate);
    audio = await decoder.decodeAudioData(await blob.arrayBuffer());
  } catch {
    throw Error(
      "Can’t decode this recording. Try another browser or type your reply.",
    );
  }
  const size = Math.min(audio.length, 25 * rate);
  if (size < rate / 4) throw Error("That recording was too short. Try again.");
  const bytes = new Uint8Array(44 + size * 2);
  const view = new DataView(bytes.buffer);
  const tag = (at: number, value: string) =>
    bytes.set(new TextEncoder().encode(value), at);
  const word = (at: number, n: number) => view.setUint16(at, n, true);
  const long = (at: number, n: number) => view.setUint32(at, n, true);
  tag(0, "RIFF");
  long(4, bytes.length - 8);
  tag(8, "WAVEfmt ");
  long(16, 16);
  word(20, 1);
  word(22, 1);
  long(24, rate);
  long(28, rate * 2);
  word(32, 2);
  word(34, 16);
  tag(36, "data");
  long(40, size * 2);
  const channels = Array.from({ length: audio.numberOfChannels }, (_, i) =>
    audio.getChannelData(i),
  );
  for (let i = 0; i < size; i++) {
    let sample = 0;
    for (const ch of channels) sample += ch[i];
    view.setInt16(
      44 + i * 2,
      Math.max(-32768, Math.min(32767, (sample * 32768) / channels.length)),
      true,
    );
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
