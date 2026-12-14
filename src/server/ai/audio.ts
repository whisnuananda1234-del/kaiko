import { check, Problem } from "./config";
export function validateAudio(input: unknown) {
  check(
    typeof input === "string" &&
      input.length <= 1066728 &&
      /^[A-Za-z0-9+/]+={0,2}$/.test(input),
    "Invalid recording.",
  );
  const wav = Buffer.from(input, "base64");
  const tag = (offset: number) => wav.toString("ascii", offset, offset + 4);
  const size = wav.length - 44;
  check(
    size >= 8000 &&
      size <= 25 * 32000 &&
      size % 2 === 0 &&
      tag(0) === "RIFF" &&
      tag(8) === "WAVE" &&
      tag(12) === "fmt " &&
      tag(36) === "data" &&
      wav.readUInt32LE(4) === wav.length - 8 &&
      wav.readUInt32LE(16) === 16 &&
      wav.readUInt16LE(20) === 1 &&
      wav.readUInt16LE(22) === 1 &&
      wav.readUInt32LE(24) === 16000 &&
      wav.readUInt32LE(28) === 32000 &&
      wav.readUInt16LE(32) === 2 &&
      wav.readUInt16LE(34) === 16 &&
      wav.readUInt32LE(40) === size,
    "Record between 0.25 and 25 seconds of speech.",
  );
  let audible = 0;
  for (let i = 44; i < wav.length; i += 2)
    if (Math.abs(wav.readInt16LE(i)) > 100) audible++;
  if (audible < 160)
    throw new Problem(422, "No clear audio detected. Please record again.");
  return wav;
}
