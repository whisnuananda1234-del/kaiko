import { Bowl } from "@/learning/Food";
import type { PengyouProfile } from "@/pengyou/profiles";
import { Pengyou } from "@/components/Pengyou";
import { ming, ping, type Skill } from "./demo";

export function Bolt() {
  return (
    <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
      <path fill="#ed8c00" d="M12 2h8l-3 9 4 1-13 14-1-2 2-9H3L2 13Z" />
      <path fill="#ffbf05" d="M10 0h11l-5 9h6L7 24l3-11H2Z" />
      <path fill="#ffe264" d="M10 0h7L6 13H2Z" />
    </svg>
  );
}
export function Avatar() {
  return (
    <svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#ffdbad" />
      <circle cx="33" cy="14" r="12" fill="#40293c" />
      <ellipse cx="32" cy="22" rx="12" ry="7" fill="#fc6779" />
      <path fill="#40293c" d="M9 42Q7 16 31 15Q56 12 56 45L49 54H13Z" />
      <path fill="#8963f9" d="M12 57Q30 39 52 57Q32 71 12 57" />
      <rect x="26" y="41" width="12" height="13" rx="6" fill="#dc8661" />
      <path
        fill="#ffb183"
        d="M16 32Q14 49 32 49T49 32Q37 31 30 22Q24 30 16 32"
      />
      <path
        d="M24 34v2m16-2v2"
        stroke="#382a3a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M29 40q3 4 6 0"
        fill="none"
        stroke="#a84541"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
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
        <defs>
          <linearGradient id="dusk" x2="0" y2="1">
            <stop stopColor="#6082fa" />
            <stop offset="1" stopColor="#fea6cb" />
          </linearGradient>
          <linearGradient id="desk" x2="0" y2="1">
            <stop stopColor="#c16346" />
            <stop offset="1" stopColor="#e38952" />
          </linearGradient>
        </defs>
        <path fill="#5933bc" d="M35 255V138a130 130 0 0 1 260 0v117" />
        <path fill="url(#dusk)" d="M47 252V138a118 118 0 0 1 236 0v114" />
        <circle cx="217" cy="57" r="16" fill="#ffeca7" />
        <path
          fill="#96bafa"
          d="M64 95q0-8 10-8 5-18 21-10 6-1 9 4h22q9 0 9 7H84l-7 7Z"
        />
        <path
          fill="#8472de"
          d="M47 211v-79h18v-30h32v29h24v-9h96v-19h20V81h25v44h21v86"
        />
        <path
          fill="#6552c3"
          d="M47 211v-52h10v-13h24v-19h26v28h111v-21h28v-22h21v24h16v75"
        />
        <path
          stroke="#ffda98"
          strokeWidth="4"
          strokeDasharray="5 8"
          d="M70 111h20m-20 8h20m150-25h17m-17 9h17m-7 19h12m-12 10h12M51 170h22"
        />
        <path
          stroke="#5933bc"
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
          fill="#32bca2"
          d="M312 239Q291 177 267 187Q262 220 312 239M308 233Q303 165 340 154L337 220ZM309 219Q285 198 289 157Q316 170 309 219"
        />
      </svg>
      <Pengyou profile={guide} decorative pose="welcome" scene />
      <svg viewBox="0 0 330 260" className="counter">
        <path fill="url(#desk)" d="M37 230H333V264H45Z" />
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
      <svg viewBox="0 0 200 155">
        <path
          fill="#ffb42f"
          d="M5 152L126 18Q115 61 156 1Q219 89 151 119L72 150L97 124Z"
        />
        <path
          fill="#ffda44"
          d="M47 133L124 48 117 69 170 25Q207 94 112 125L133 102Z"
        />
        <g fill="#ffdf95">
          <path d="M0 106q2-10 15-9 9-17 25-7 13 0 13 10h9q6 0 6 6Z" />
          <path d="M145 139q0-10 11-10 10-24 28-12 10-4 20 5v17Z" />
        </g>
      </svg>
      <Pengyou profile={ping} decorative pose="encourage" scene />
    </div>
  );
}

export function SkillArt({ id }: { id: Skill }) {
  if (id === "chat")
    return (
      <div className="panda-art" aria-hidden="true">
        <Pengyou profile={ming} decorative pose="listen" scene />
        <svg viewBox="0 0 46 38">
          <path
            fill="white"
            d="M0 13Q0 0 16 0H30Q46 0 46 14Q46 27 30 27V35L20 27H15Q0 27 0 13"
          />
          <path
            stroke="#8151df"
            strokeDasharray="4 4"
            strokeWidth="4"
            d="M13 14h22"
          />
        </svg>
      </div>
    );
  return (
    <svg className="tool-art" aria-hidden="true" viewBox="0 0 124 120">
      {id === "vocabulary" ? (
        <g>
          <g transform="rotate(-16 55 70)">
            <rect x="13" y="24" width="70" height="87" rx="11" fill="#2262bb" />
            <rect x="13" y="19" width="70" height="87" rx="11" fill="#ffbc25" />
            <path stroke="#ffdc63" strokeWidth="6" d="M20 31H75" />
          </g>
          <g transform="rotate(12 76 67)">
            <rect x="39" y="19" width="73" height="93" rx="12" fill="#92cdf4" />
            <rect x="39" y="13" width="73" height="93" rx="12" fill="white" />
            <path
              stroke="#cee9ff"
              strokeDasharray="4 4"
              d="M49 57H101M75 22V90"
            />
            <text
              x="75"
              y="73"
              textAnchor="middle"
              fontSize="46"
              fontWeight="bold"
              fill="#2877d4"
              lang="zh-Hans"
            >
              字
            </text>
            <path
              d="M60 92h30"
              stroke="#91caff"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </g>
      ) : id === "listening" ? (
        <g transform="rotate(-13 62 62)">
          <path
            d="M15 79V60A47 47 0 1 1 109 60V79"
            stroke="#066875"
            strokeWidth="14"
            fill="none"
          />
          <path
            d="M15 72V56A47 47 0 1 1 109 56V72"
            stroke="#8af5db"
            strokeWidth="13"
            fill="none"
          />
          <path
            d="M18 39A47 47 0 0 1 106 39"
            stroke="white"
            strokeWidth="15"
            fill="none"
            strokeLinecap="round"
          />
          {[false, true].map((f) => (
            <g
              key={String(f)}
              transform={f ? "translate(124 0) scale(-1 1)" : ""}
            >
              <rect
                x="5"
                y="62"
                width="32"
                height="42"
                rx="15"
                fill="#1c527c"
              />
              <rect x="4" y="59" width="19" height="38" rx="9" fill="#97ddd8" />
              <rect
                x="16"
                y="53"
                width="24"
                height="56"
                rx="11"
                fill="#175773"
              />
              <rect
                x="15"
                y="50"
                width="21"
                height="54"
                rx="10"
                fill="#eafff9"
              />
              <rect x="18" y="53" width="8" height="47" rx="4" fill="white" />
            </g>
          ))}
        </g>
      ) : (
        <g transform="rotate(16 64 62)">
          <path
            d="M61 83V111M42 112H81M24 45V52A37 37 0 0 0 98 52V45"
            fill="none"
            stroke="#a03369"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M61 83V107M42 108H81M24 43V49A37 37 0 0 0 98 49V43"
            fill="none"
            stroke="#ffdade"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <rect x="36" y="4" width="50" height="71" rx="25" fill="#ecb5d0" />
          <rect x="36" y="3" width="44" height="68" rx="22" fill="#fff8fa" />
          <path
            d="M40 25H51M38 36H51M38 47H51M76 25H84M75 36H85M75 47H85"
            stroke="#ed6586"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
