import Image from "next/image";
import { characterAsset, type Pose } from "@/pengyou/assets";
import type { PengyouProfile } from "@/pengyou/profiles";

type Props = {
  profile: PengyouProfile;
  compact?: boolean;
  pose?: Pose;
  decorative?: boolean;
  eager?: boolean;
  className?: string;
  sizes?: string;
};
export function Pengyou({
  profile,
  compact = false,
  pose = "happy",
  decorative = false,
  eager = false,
  className,
  sizes,
}: Props) {
  const art = characterAsset(profile.id, pose);
  return (
    <Image
      {...art}
      className={["pengyou", compact && "compact", className]
        .filter(Boolean)
        .join(" ")}
      data-character={profile.id}
      data-pose={pose}
      alt={decorative ? "" : art.alt}
      sizes={sizes ?? (compact ? "72px" : "(max-width: 819px) 160px, 260px")}
      loading={eager ? "eager" : "lazy"}
    />
  );
}
