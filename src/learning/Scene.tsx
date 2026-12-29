import type { SceneName, Vocabulary } from "./model";
import { Food } from "./Food";
import { SceneCharacters, type SceneCast } from "./SceneCharacters";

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
function TableSetting() {
  return (
    <g>
      <path d="M-38 38h76m-54 0-6 21m38-21 6 21" stroke="#70314a" strokeWidth="6" strokeLinecap="round" />
      <path d="M-24 21h24q-3 12-12 12t-12-12M8 23h16v9H8Z" fill="#fdf0cf" />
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
                <TableSetting />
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
export function RestaurantInterior() {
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
          <TableSetting />
        </g>
      ))}
      <path d="M0 185H480v75H0Z" fill="#a13542" />
      <path d="M0 190H480" stroke="#ec6351" strokeWidth="12" />
    </>
  );
}

export function Scene({
  name,
  cast,
  items,
}: {
  name: SceneName;
  cast: SceneCast;
  items: Record<string, Vocabulary>;
}) {
  const outside = name === "entrance" || name === "welcome";
  return (
    <div className={"visit-view " + name} aria-hidden="true">
      <svg
        viewBox="0 0 480 280"
        preserveAspectRatio="xMidYMid slice"
      >
        {outside ? <Storefront /> : <RestaurantInterior />}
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
      <SceneCharacters cast={cast} />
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
