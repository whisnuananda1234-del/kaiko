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

export function Reception({ guide }: { guide: PengyouProfile }) {
  return (
    <div className="reception" aria-hidden="true">
      <svg viewBox="0 0 330 260" className="lobby">
        <path fill="#625282" d="M35 255V138a130 130 0 0 1 260 0v117" />
        <path fill="#a8a0c5" d="M47 252V138a118 118 0 0 1 236 0v114" />
        <circle cx="217" cy="57" r="16" fill="#ffeca7" />
        <path
          fill="#96bafa"
          d="M64 95q0-8 10-8 5-18 21-10 6-1 9 4h22q9 0 9 7H84l-7 7Z"
        />
        <path
          fill="#8476a7"
          d="M47 211v-79h18v-30h32v29h24v-9h96v-19h20V81h25v44h21v86"
        />
        <path
          fill="#77668f"
          d="M47 211v-52h10v-13h24v-19h26v28h111v-21h28v-22h21v24h16v75"
        />
        <path
          stroke="#ffda98"
          strokeWidth="4"
          strokeDasharray="5 8"
          d="M70 111h20m-20 8h20m150-25h17m-17 9h17m-7 19h12m-12 10h12M51 170h22"
        />
        <path
          stroke="#625282"
          strokeWidth="8"
          fill="none"
          d="M165 16V200M47 130H283M164 130 81 47M164 130 249 47"
        />
        <path stroke="#4d2aa4" strokeWidth="3" d="M307 0v67M27 0v49" />
        <g fill="#ffca68">
          <path d="M281 85Q282 57 307 57T333 85Z" />
          <path d="M7 62Q9 42 27 42T47 62Z" />
        </g>
        <g fill="#fff2bd">
          <path d="M281 85Q306 99 333 85Z" />
          <path d="M7 62Q27 73 47 62Z" />
        </g>
        <g fill="#243e95">
          <path d="M320 235Q273 224 268 169Q298 170 320 235M314 235Q289 163 308 133Q342 155 314 235" />
        </g>
        <path
          fill="#75a898"
          d="M312 239Q291 177 267 187Q262 220 312 239M308 233Q303 165 340 154L337 220ZM309 219Q285 198 289 157Q316 170 309 219"
        />
      </svg>
      <Pengyou profile={guide} decorative pose="restaurant" eager sizes="(max-width: 539px) 140px, 220px" />
      <svg viewBox="0 0 330 260" className="counter">
        <path fill="#c47e56" d="M37 230H333V264H45Z" />
        <path fill="#9e4e3f" d="M37 230H333V242H37Z" />
        <rect x="25" y="220" width="317" height="14" rx="7" fill="#f7a360" />
        <path stroke="#ffd28d" strokeWidth="4" d="M30 222H330" />
        <g transform="translate(195 139) scale(.68)">
          <Bowl />
        </g>
      </svg>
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
