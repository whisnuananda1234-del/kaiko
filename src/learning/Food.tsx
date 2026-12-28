import type { Illustration } from "./model";
import { ObjectArt } from "./ObjectArt";
import { Pengyou } from "@/components/Pengyou";
import { profileFor } from "@/pengyou/profiles";

export function Bowl({ rice = false }: { rice?: boolean }) {
  return (
    <>
      <ellipse cx="80" cy="125" rx="50" ry="7" fill="#453362" opacity=".14" />
      <path fill="#bd3144" d="M58 99h44v22q-22 8-44 0z" />
      <ellipse cx="80" cy="74" rx="67" ry="20" fill="#fff3cd" />
      <ellipse cx="80" cy="73" rx="61" ry="16" fill="#c65736" />
      {rice ? (
        <>
          <path
            fill="#fffefa"
            d="M23 77Q19 53 41 51Q43 31 61 33Q76 16 96 30Q118 29 121 48Q141 48 139 77Q83 99 23 77"
          />
          <path
            d="M46 60l7-7m17-11h9m19 7 7 4m-26 16 6-5m32 4h8m-73 6h9"
            stroke="#d8dcf3"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M94 75L127 7M103 74L150 15"
            stroke="#8d4131"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M31 77Q37 42 72 64T119 68M37 77Q48 49 75 72T126 71M57 79Q70 39 110 67"
            fill="none"
            stroke="#ffc33c"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <ellipse
            cx="61"
            cy="65"
            rx="22"
            ry="17"
            fill="#fffaf1"
            transform="rotate(28 61 65)"
          />
          <circle cx="60" cy="64" r="10" fill="#ff9716" />
          <path
            d="M92 79Q72 42 84 37Q107 43 98 77Q110 44 125 47Q132 69 92 79"
            fill="#27ae63"
          />
          <path
            d="M40 36q-7-6 0-16M64 22q-7-6 0-16"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      <path
        fill="#f64950"
        d="M13 73Q80 100 147 73Q139 116 80 119Q22 116 13 73"
      />
      <path fill="#ff7660" d="M13 73Q28 80 47 83Q53 108 86 119Q24 117 13 73" />
      <path
        d="M22 87Q80 108 138 87"
        stroke="#ffd061"
        fill="none"
        strokeWidth="6"
      />
    </>
  );
}

export function Food({ item }: { item: Illustration }) {
  if (item === "person") {
    return <Pengyou profile={profileFor("qingqing")} pose="greeting" className="food-pic" sizes="110px" decorative />;
  }
  return (
    <svg viewBox="0 0 160 140" className="food-pic" aria-hidden="true">
      {item === "dumplings" ? (
        <Dumplings />
      ) : item === "bill" ? (
        <Receipt />
      ) : item === "chili" || item === "mild" || item === "plain" ? (
        <Pepper heat={item} />
      ) : item === "menu" ? (
        <g transform="rotate(-9 80 70)">
          <rect x="30" y="13" width="100" height="119" rx="8" fill="#9a363d" />
          <rect x="35" y="16" width="92" height="111" rx="7" fill="white" />
          <rect x="30" y="7" width="101" height="115" rx="9" fill="#fb5654" />
          <path stroke="#cf3847" strokeWidth="5" d="M44 7V122" />
          <rect
            x="54"
            y="20"
            width="67"
            height="88"
            rx="6"
            stroke="#ffb969"
            strokeWidth="3"
            fill="none"
          />
          <text
            textAnchor="middle"
            lang="zh-Hans"
            x="88"
            y="58"
            fontWeight="bold"
            fill="#fff"
            fontSize="30"
          >
            菜
          </text>
          <text
            textAnchor="middle"
            lang="zh-Hans"
            x="88"
            y="91"
            fontWeight="bold"
            fill="#fff"
            fontSize="30"
          >
            单
          </text>
        </g>
      ) : item === "tea" ? (
        <>
          <ellipse cx="80" cy="111" rx="68" ry="14" fill="#61bbab" />
          <ellipse cx="80" cy="107" rx="68" ry="13" fill="#effffb" />
          <path
            d="M118 54Q160 45 144 77Q137 90 115 86"
            fill="none"
            stroke="#008c88"
            strokeWidth="12"
          />
          <path fill="#10af9b" d="M23 47H129Q129 110 79 110T23 47" />
          <path
            d="M40 66Q44 87 60 94"
            stroke="#5ee2bb"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="76" cy="47" rx="53" ry="13" fill="white" />
          <ellipse cx="76" cy="49" rx="46" ry="9" fill="#c18128" />
          <path
            d="M60 32q-10-11 0-22m26 21q-9-7 0-16"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : item === "water" ? (
        <>
          <path fill="#92c9fa" d="M31 20h98l-13 106H45Z" />
          <path fill="#edfaff" d="M38 27h84l-12 91H50Z" />
          <path fill="#2aa6f4" d="M42 55q20-12 41 0t35-2l-8 65H50Z" />
          <path
            stroke="#8de9ff"
            strokeWidth="7"
            strokeLinecap="round"
            d="M55 67l4 36"
          />
          <g fill="white">
            <circle cx="89" cy="84" r="5" />
            <circle cx="99" cy="71" r="3" />
          </g>
        </>
      ) : item === "rice" || item === "noodles" ? (
        <Bowl rice={item === "rice"} />
      ) : (
        <g stroke="#59485c" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <ObjectArt item={item} />
        </g>
      )}
    </svg>
  );
}

function Dumplings() {
  return (
    <>
      <ellipse cx="80" cy="92" rx="76" ry="32" fill="#416197" opacity=".22" />
      <ellipse cx="80" cy="85" rx="76" ry="36" fill="#428bcc" />
      <ellipse cx="80" cy="79" rx="76" ry="36" fill="#fff" />
      <ellipse cx="80" cy="79" rx="65" ry="28" fill="#c4e9fa" />
      {[
        ["54", "52", "-12"],
        ["102", "51", "24"],
        ["47", "78", "18"],
        ["101", "82", "-18"],
      ].map(([x, y, r]) => (
        <g
          key={x}
          transform={"translate(" + x + " " + y + ") rotate(" + r + ")"}
        >
          <path
            d="M-31 7Q-18 -11 -12 -11Q-3 -21 5 -15Q16 -16 20 -6L32 11Q2 29 -31 7"
            fill="#f9cd8e"
            stroke="#c37b38"
            strokeWidth="3"
          />
          <path
            d="M-30 6Q-18 -10 -12 -11Q-3 -21 5 -15Q16 -16 20 -6L29 7Q0 15 -30 6"
            fill="#fff7dc"
          />
          <path
            d="M-15 -7l4 6m5-10 4 9m7-10 3 9m6-5 3 7"
            strokeWidth="4"
            strokeLinecap="round"
            stroke="#ebb563"
          />
        </g>
      ))}
      <path
        d="M35 94l8-7m18-44 5 8m30 31 10-3m15 13 4-5"
        stroke="#37a351"
        strokeWidth="6"
      />
    </>
  );
}
function Receipt() {
  return (
    <g transform="rotate(-8 80 70)">
      <rect x="26" y="8" width="108" height="126" rx="9" fill="#2354a5" />
      <path
        d="M38 18h84v100l-12-7-10 7-10-7-10 7-10-7-10 7-10-7-12 7Z"
        fill="white"
      />
      <path
        d="M51 59h58m-58 14h58m-58 18h32"
        stroke="#a0b7e6"
        strokeWidth="6"
      />
      <text
        x="80"
        y="46"
        fontSize="22"
        fill="#1f365f"
        textAnchor="middle"
        lang="zh-Hans"
      >
        账单
      </text>
    </g>
  );
}
function Pepper({ heat }: { heat: string }) {
  return (
    <>
      {(heat === "chili" ? [0, 1] : [0]).map((i) => (
        <g
          key={i}
          transform={
            i
              ? "translate(14 53) scale(.75)"
              : "translate(0 " + (heat === "chili" ? -18 : 0) + ")"
          }
        >
          <path
            d="M100 49q-14 32-79 42-18 6 17 12Q132 116 136 62Q135 27 100 49"
            fill="#ed363f"
          />
          <path
            d="M102 63Q88 84 57 88"
            fill="none"
            stroke="#ff945d"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M93 49q17-18 29-12l10-17 9 6-13 15q14 10 7 28l-8-11-10 5-3-13Z"
            fill="#179969"
          />
        </g>
      ))}
      {heat === "plain" && (
        <path
          d="M28 20l104 103"
          stroke="#3d395f"
          strokeWidth="14"
          strokeLinecap="round"
        />
      )}
    </>
  );
}
