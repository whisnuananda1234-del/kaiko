import type { SceneName, Vocabulary } from "./model";
import { Food } from "./Food";
import { Pengyou } from "@/components/Pengyou";
import type { PengyouProfile } from "@/pengyou/profiles";

function Lantern({ x, y = 0 }: { x: number; y?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path d="M0 0v95" stroke="#5e273f" strokeWidth="4" />
      <rect x="-4" y="81" width="8" height="21" rx="2" fill="#fdac27" />
      <rect x="-15" y="18" width="30" height="66" rx="4" fill="#ffc341" />
      <rect x="-25" y="23" width="50" height="55" rx="22" fill="#e0363c" />
      <ellipse cy="50" rx="18" ry="27" fill="#ff623a" />
      <ellipse cy="50" rx="9" ry="27" fill="#ff903e" />
      <path d="M-23 38h46m-46 24h46" stroke="#ffbc4a" strokeWidth="3" />
    </g>
  );
}
function Server({ wave }: { wave: boolean }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M-54 109h39v124h-37zm67 0h38v124H13Z" fill="#273151" />
      <path
        d="M-64 230h49v9h-60q0-9 11-9m78 0h47q14 0 14 9H14"
        fill="#141d39"
      />
      <path
        d="M-47 72Q-85 73 -92 135l35 11 4 28H51l13-56 30-11Q79 66 32 68Z"
        fill="#fff7dd"
        stroke="#713541"
        strokeWidth="4"
      />
      <path
        d="M-45 80v28l-13 63h111l-11-76V73H30v31h-60V74Z"
        fill="#058981"
        stroke="#14455d"
        strokeWidth="4"
      />
      <path d="M-28 122h56v26q-30 13-56 0Z" fill="#066d73" />
      <path d="M-6 73v17l-18 12-7-29 30 12 31-12-7 29Z" fill="#df3348" />
      {wave ? (
        <g>
          <path
            d="M75 104Q95 100 100 64"
            fill="none"
            stroke="#79384a"
            strokeWidth="30"
          />
          <path
            d="M75 104Q95 100 100 64"
            fill="none"
            stroke="#ffb47f"
            strokeWidth="22"
          />
          <path
            d="M88 69q-22-25-14-31 6-4 12 7l-3-25q0-9 8-5l5 20 2-24q5-7 10 2l-1 24 8-18q7-5 9 3l-9 24 10-9q11 2 3 12l-20 23Z"
            fill="#ffbf8a"
            stroke="#703345"
            strokeWidth="3.5"
          />
        </g>
      ) : (
        <g>
          <path
            d="M80 110l-8 39-48 5"
            stroke="#753841"
            strokeWidth="29"
            fill="none"
          />
          <path
            d="M80 110l-8 39-48 5"
            stroke="#ffb883"
            strokeWidth="22"
            fill="none"
          />
          <g transform="rotate(14 23 136)">
            <rect x="0" y="111" width="57" height="69" rx="7" fill="#384370" />
            <rect x="6" y="116" width="45" height="56" rx="3" fill="#fff" />
            <path d="M15 133h26m-26 10h15" stroke="#c7badd" strokeWidth="5" />
            <path d="M18 115h22" stroke="#ffae34" strokeWidth="9" />
          </g>
        </g>
      )}
      <path
        d="M-76 140q1 26 44 16"
        fill="none"
        stroke="#713541"
        strokeWidth="28"
      />
      <path
        d="M-76 140q1 26 44 16"
        fill="none"
        stroke="#ffbe89"
        strokeWidth="20"
      />
      <path d="M-26 167l23-35" stroke="#d73c40" strokeWidth="7" />
      <circle cx="-25" cy="155" r="13" fill="#ffbf85" />
      <path
        d="M-53 12C-92 -12 -84 46 -51 41Q-41 81 0 80T52 41C80 47 90 -12 54 12Q62 -49 0 -49T-53 12Z"
        fill="#ffbd84"
        stroke="#54243c"
        strokeWidth="4"
      />
      <path
        d="M-54 27Q-91-18-64-43Q-78-69-39-60Q-22-90 16-68Q58-79 58-45Q81-31 54 27L45-8Q22-15 16-33Q-2-6-45-8Z"
        fill="#302342"
        stroke="#271930"
        strokeWidth="4"
      />
      <path
        d="M-46 -39q14-15 34-13m13 0 8 1"
        fill="none"
        stroke="#544165"
        strokeWidth="9"
      />
      {[-1, 1].map((d) => (
        <g key={d} transform={"scale(" + d + " 1)"}>
          <path
            d="M14 3q9-7 19-2"
            fill="none"
            stroke="#432039"
            strokeWidth="5"
          />
          <ellipse cx="24" cy="24" rx="7" ry="11" fill="#301927" />
          <circle cx="22" cy="19" r="3" fill="white" />
          <ellipse cx="39" cy="39" rx="10" ry="6" fill="#ff846b" />
        </g>
      ))}
      <path d="M-16 44Q0 48 16 44Q13 64 0 64T-16 44" fill="#671d35" />
      <path d="M-10 58Q0 50 10 58Q1 70-10 58" fill="#ff6663" />
    </g>
  );
}
function Guests() {
  return (
    <g>
      {[1, -1].map((n) => (
        <g key={n} transform={"translate(" + 42 * n + " 0) scale(" + n + " 1)"}>
          <rect
            x="-18"
            y="0"
            width="35"
            height="50"
            rx="16"
            fill={n === 1 ? "#40869a" : "#b9473f"}
          />
          <circle cx="-5" cy="-12" r="19" fill="#f3a469" />
          <path d="M-26-13Q-25-41 3-33Q26-28 11 1L2 0-4-19Z" fill="#492743" />
          <path
            d="M-3 24l-21-8"
            stroke="#ffbf88"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path d="M-20 16h40q-5 24-20 23t-20-23" fill="#fdf0cf" />
      <path d="M-45 36H45" stroke="#70314a" strokeWidth="10" />
    </g>
  );
}
function Storefront() {
  return (
    <>
      <rect width="480" height="280" fill="#6159c6" />
      <circle cx="445" cy="43" r="22" fill="#ffeac3" />
      {[0, 410].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path fill="#433889" d="M0 66h38v40h33v159H0Z" />
          {[0, 1, 2, 3].map((n) => (
            <path
              key={n}
              stroke="#ffb579"
              strokeWidth="7"
              d={"M10 " + (80 + n * 26) + "h13"}
            />
          ))}
        </g>
      ))}
      <rect y="236" width="480" height="44" fill="#63548c" />
      <path
        d="M0 254h480M45 238l-36 42m94-42-19 42m158-42v42m65-42 17 42m93-42 36 42"
        stroke="#423572"
        strokeWidth="3"
      />
      <path d="M48 239V34h384v205" fill="#9d3944" />
      <path d="M29 34Q52 33 70 1h340q18 32 41 33Z" fill="#203361" />
      {Array.from({ length: 18 }, (_, i) => (
        <path
          key={i}
          d={"M" + (70 + 20 * i) + " 1l" + (i * 4 - 34) + " 30"}
          stroke="#354e82"
          strokeWidth="10"
        />
      ))}
      <path
        d="M29 40h422"
        stroke="#182348"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <rect
        x="59"
        y="68"
        width="362"
        height="160"
        fill="#ffc465"
        stroke="#682944"
        strokeWidth="9"
      />
      {[68, 180, 300].map((x, i) => (
        <g key={x} transform={"translate(" + x + " 80)"}>
          <rect
            y="3"
            width="106"
            height="131"
            fill="#ffdc8a"
            stroke="#8b3341"
            strokeWidth="6"
          />
          {i !== 1 ? (
            <>
              <g transform="translate(53 87) scale(.83)">
                <Guests />
              </g>
              <path
                d="M0 32h104M27 0v32m50-32v32"
                stroke="#9c4c3c"
                strokeWidth="6"
              />
            </>
          ) : (
            <>
              <rect x="6" y="4" width="94" height="138" fill="#643250" />
              <path d="M4 4h98v70l-12 9-37-9-35 8L4 70Z" fill="#106977" />
              <path d="M53 4v74" stroke="#303058" strokeWidth="4" />
              <circle cx="53" cy="38" r="23" fill="#f6b649" />
              <path
                d="M34 37h38q-4 17-19 17T34 37m8-4q-6-7 0-13m11 13q-6-7 0-13m11 13q-6-7 0-13"
                fill="#85383e"
                stroke="#85383e"
                strokeWidth="3"
              />
            </>
          )}
        </g>
      ))}
      <path d="M44 52h392l19 32H25Z" fill="#ff6349" />
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          d={"M" + (26 + i * 33) + " 81h33v7q-16 20-33 0Z"}
          fill={i % 2 ? "#f0403d" : "#ce3043"}
        />
      ))}
      <rect
        x="158"
        y="8"
        width="164"
        height="60"
        rx="10"
        fill="#702742"
        stroke="#ffbb46"
        strokeWidth="5"
      />
      <text
        x="240"
        y="51"
        textAnchor="middle"
        fontSize="39"
        fontWeight="bold"
        lang="zh-Hans"
        fill="#ffec9b"
      >
        面 馆
      </text>
      <Lantern x={66} y={59} />
      <Lantern x={414} y={59} />
      <path d="M176 231h128l20 14H154Z" fill="#e09e72" />
      {[49, 431].map((x) => (
        <g key={x} transform={"translate(" + x + " 235)"}>
          <path
            d="M0-25q-50-9-37-43Q-17-67-9-48Q-7-99 11-84Q23-78 8-42Q45-79 39-55T0-25"
            fill="#1e9e78"
          />
          <path d="M-28-35h56L20 6h-40Z" fill="#db5542" />
          <path d="M-32-34h64" stroke="#ff9758" strokeWidth="11" />
        </g>
      ))}
    </>
  );
}
function Interior() {
  return (
    <>
      <path fill="#ffd184" d="M0 0H480V280H0Z" />
      <path d="M0 0h480v35H0zm0 153h480v112H0Z" fill="#98334b" />
      <rect
        x="96"
        y="17"
        width="288"
        height="181"
        rx="19"
        fill="#ed9678"
        stroke="#742c46"
        strokeWidth="10"
      />
      <circle cx="159" cy="78" r="33" fill="#ffe29a" />
      <path
        d="M102 142l40-15V99h32v24l40-8 36 6 38-41 22 7v19l68-40v120H102Z"
        fill="#996296"
      />
      <path
        d="M100 114h281m-225-93v167M322 21v167"
        stroke="#84384b"
        strokeWidth="8"
      />
      <path d="M0 28H480M0 163H480" stroke="#bc5340" strokeWidth="12" />
      <Lantern x={47} />
      <Lantern x={433} />
      {[73, 400].map((x) => (
        <g transform={"translate(" + x + " 140) scale(.86)"} key={x}>
          <Guests />
        </g>
      ))}
      <path d="M0 185H480v75H0Z" fill="#a13542" />
      <path d="M0 190H480" stroke="#ec6351" strokeWidth="12" />
    </>
  );
}

export function Scene({
  name,
  guide,
  items,
}: {
  name: SceneName;
  guide?: PengyouProfile;
  items: Record<string, Vocabulary>;
}) {
  const outside = name === "entrance" || name === "welcome";
  const host = name === "welcome" || name === "kitchen" || name === "bill";
  return (
    <div className={"visit-view " + name} aria-hidden="true">
      <svg
        viewBox="0 0 480 280"
        preserveAspectRatio={host ? "xMidYMin slice" : "xMidYMid slice"}
      >
        {outside ? <Storefront /> : <Interior />}
        {host && (
          <g
            transform={
              outside
                ? "translate(240 75) scale(.84)"
                : "translate(238 82) scale(.91)"
            }
          >
            <Server wave={outside} />
          </g>
        )}
        {!outside && (
          <>
            <path
              d="M28 201H452L530 280H-50Z"
              fill="#ffb353"
              stroke="#95384a"
              strokeWidth="7"
            />
            <path
              d="M19 232h442m-475 30h509"
              stroke="#ec8939"
              strokeWidth="4"
            />
            <path
              d="M40 235l72-15m-69 25 74-22m240 1 75 17m-71-23 76 13"
              stroke="#773037"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      {name === "entrance" && guide && (
        <Pengyou profile={guide} scene pose="welcome" decorative />
      )}
      {name === "dining" && guide && (
        <Pengyou profile={guide} scene pose="thinking" decorative />
      )}
      {name === "menu" && (
        <div className="open-book">
          <Food item="menu" />
        </div>
      )}
      {name === "bill" ? (
        <div className="on-table center">
          <Food item="bill" />
        </div>
      ) : (
        !outside && (
          <>
            <div className="on-table left">
              <Food item={items.main?.image ?? "tea"} />
            </div>
            <div className="on-table right">
              <Food
                item={
                  items.drink?.image ?? (name === "dining" ? "menu" : "water")
                }
              />
            </div>
            {items.spice && (
              <div className="on-table condiment">
                <Food item={items.spice.image} />
              </div>
            )}
            {name === "served" && (
              <div className="on-table center">
                <Food item="dumplings" />
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
