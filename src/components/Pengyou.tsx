import Image from "next/image";
import type { PengyouProfile, Pose } from "@/pengyou/profiles";
import "@/pengyou/silhouettes.css";

type Props = {
  profile: PengyouProfile;
  compact?: boolean;
  scene?: boolean;
  pose?: Pose;
  decorative?: boolean;
};
export function Pengyou({
  profile,
  compact = false,
  scene = false,
  pose,
  decorative = false,
}: Props) {
  const variant = pose && profile.poses?.[pose];
  const art = variant || profile.artwork;
  return (
    <Image
      className={["pengyou", compact && "compact", scene && "scene-art"]
        .filter(Boolean)
        .join(" ")}
      data-id={variant ? variant.silhouette : profile.id}
      src={art.src}
      alt={decorative ? "" : art.alt}
      width={320}
      height={320}
      sizes={compact ? "72px" : "(max-width: 759px) 200px, 320px"}
    />
  );
}
