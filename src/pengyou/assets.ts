import manifest from "./asset-manifest.json";
import type { PengyouId } from "./profiles";

const characterKeys = {
  qingqing: "qing-qing",
  pingping: "ping-ping",
  mingming: "ming-ming",
} satisfies Record<PengyouId, string>;

export type Pose = keyof (typeof manifest.characters)[number]["assets"];
export const poses = Object.keys(manifest.characters[0].assets) as Pose[];

export function characterAsset(id: PengyouId, pose: Pose) {
  const entry = manifest.characters.find((character) => character.id === characterKeys[id]);
  if (!entry) throw new Error("Missing character assets for " + id);
  return {
    src: "/pengyou/poses/" + entry.assets[pose].file,
    width: 362,
    height: 362,
    alt: entry.name + " · " + pose,
  };
}
