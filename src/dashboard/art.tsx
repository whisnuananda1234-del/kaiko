import { RestaurantInterior } from "@/learning/Scene";
import { WorldBackdrop } from "@/learning/WorldScene";
import type { Venue } from "@/learning/model";
import { venuePose } from "@/pengyou/casting";
import { Bowl } from "@/learning/Food";
import type { Pose } from "@/pengyou/assets";
import type { PengyouProfile } from "@/pengyou/profiles";
import { Pengyou } from "@/components/Pengyou";
import { ming, ping, qing, type Skill } from "./demo";

export function Bolt() {
  return (
    <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
      <path fill="#ed8c00" d="M12 2h8l-3 9 4 1-13 14-1-2 2-9H3L2 13Z" />
      <path fill="#ffbf05" d="M10 0h11l-5 9h6L7 24l3-11H2Z" />
      <path fill="#ffe264" d="M10 0h7L6 13H2Z" />
    </svg>
  );
}
export function Flame() {
  return (
    <svg width="36" height="42" viewBox="0 0 36 42" aria-hidden="true">
      <path
        fill="#ffd33f"
        d="M19 0C21 10 31 13 28 21Q32 19 32 15C43 32 27 42 18 42 4 42-4 28 5 13Q5 20 9 20 8 10 19 0"
      />
      <path
        fill="#fff4a4"
        d="M18 19C21 27 28 28 25 36C22 44 8 41 10 32Q11 28 14 26L15 30Z"
      />
    </svg>
  );
}

export function Reception({ guide, venue }: { guide: PengyouProfile; venue?: Venue }) {
  return (
    <div className="reception" data-venue={venue ?? "restaurant"} aria-hidden="true">
      {venue === "courtyard" ? (
        <div className="courtyard-view" />
      ) : venue ? (
        <WorldBackdrop venue={venue} />
      ) : (
        <svg viewBox="0 0 480 280" preserveAspectRatio="xMidYMid slice">
          <RestaurantInterior />
        </svg>
      )}
      <div className="scene-haze" />
      <Pengyou profile={guide} decorative pose={venuePose(venue)} eager sizes="(max-width: 539px) 160px, 246px" />
      {!venue && (
        <svg viewBox="0 0 330 260" className="counter">
          <path fill="#c47e56" d="M37 230H333V264H45Z" />
          <path fill="#9e4e3f" d="M37 230H333V242H37Z" />
          <rect x="25" y="220" width="317" height="14" rx="7" fill="#f7a360" />
          <path stroke="#ffd28d" strokeWidth="4" d="M30 222H330" />
          <g transform="translate(195 139) scale(.68)">
            <Bowl />
          </g>
        </svg>
      )}
    </div>
  );
}

export function Flight() {
  return (
    <div className="flight" aria-hidden="true">
      <Pengyou profile={ping} decorative pose="celebrating" sizes="(max-width: 539px) 94px, 155px" />
    </div>
  );
}

const practiceCast = {
  vocabulary: { profile: qing, pose: "reading" },
  listening: { profile: ping, pose: "listening" },
  speaking: { profile: ming, pose: "speaking" },
  chat: { profile: ming, pose: "thinking" },
} satisfies Record<Skill, { profile: PengyouProfile; pose: Pose }>;

export function SkillArt({ id }: { id: Skill }) {
  return (
    <Pengyou
      {...practiceCast[id]}
      className="practice-art"
      sizes="(max-width: 539px) 85px, 115px"
      decorative
    />
  );
}
