import { Pengyou } from "@/components/Pengyou";
import type { Pose } from "@/pengyou/assets";
import type { PengyouProfile } from "@/pengyou/profiles";

type Role = { profile: PengyouProfile; pose: Pose };
export type SceneCast = { guide: Role; partner?: Role };

export function SceneCharacters({ cast }: { cast: SceneCast }) {
  const { guide, partner } = cast;
  return (
    <div className="scene-cast" data-paired={!!partner}>
      <Pengyou
        profile={guide.profile}
        pose={guide.pose}
        className="cast-guide"
        sizes="(max-width: 819px) 126px, 190px"
        decorative
        eager
      />
      {partner && (
        <Pengyou
          profile={partner.profile}
          pose={partner.pose}
          className="cast-partner"
          sizes="(max-width: 819px) 148px, 210px"
          decorative
          eager
        />
      )}
    </div>
  );
}
