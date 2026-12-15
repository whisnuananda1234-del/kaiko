import type { ObjectIllustration } from "./model";

export function ObjectArt({ item }: { item: ObjectIllustration }) {
  switch (item) {
    case "person":
      return <><path fill="#659680" d="M36 128v-16q0-29 44-29t44 29v16Z" /><ellipse fill="#ecab80" cx="80" cy="56" rx="32" ry="38" /><path fill="#514057" d="M48 55q-11-44 28-47 39-3 40 44-14 0-32-21-13 17-36 24Z" /><path fill="none" d="M65 58h2m25 0h2m-22 18q8 8 16 0" /></>;
    case "name-card":
    case "passport":
      return <><rect x="27" y="24" width="106" height="88" rx="12" fill={item === "passport" ? "#963f55" : "#58a5b1"} /><rect x="38" y="36" width="84" height="63" rx="6" fill="#fff9e7" stroke="none" /><circle cx="59" cy="58" r="10" fill="#f0ba8d" /><path d="M47 81q12-24 24 0Zm38-26h22m-22 14h22m-22 14h13" fill="#679aa4" /></>;
    case "clock":
      return <><circle cx="80" cy="68" r="52" fill="#eac36d" /><circle cx="80" cy="68" r="41" fill="#fff8dc" /><path d="M80 43v26l19 11M80 33v3m34 32h2m-36 32v2m-35-34h2" fill="none" /></>;
    case "phone":
      return <><rect x="48" y="13" width="64" height="114" rx="13" fill="#668ab1" /><rect x="55" y="26" width="50" height="77" rx="5" fill="#e8f6f4" /><path d="M74 113h12m-16-51h21m-21 13h12" fill="none" /></>;
    case "calendar":
      return <><rect x="28" y="27" width="104" height="88" rx="12" fill="#fff8e7" /><path fill="#d27a71" d="M28 40q0-13 13-13h78q13 0 13 13v19H28Z" /><path d="M55 19v19m49-19v19m-49 36h13m18 0h15M55 92h13m18 0h15" fill="none" /></>;
    case "coin":
      return <><circle cx="102" cy="77" r="37" fill="#d99450" /><circle cx="63" cy="58" r="40" fill="#f6c76c" /><circle cx="63" cy="58" r="29" fill="#ffe8a5" /><path d="m52 45 11 14 11-14m-11 13v16m-12-15h24m-24 7h24" fill="none" /></>;
    case "apple":
      return <><path fill="#df7767" d="M80 48q-27-24-48-1-17 18 0 57 20 31 48 13 23 16 43-11 21-36 3-57-21-24-46-1Z" /><path d="M80 48V22m1 11q14-25 36-16-5 21-36 16Z" fill="#88a668" /><path d="M44 63q-9 10-6 23" stroke="#ffc2a1" fill="none" /></>;
    case "book":
    case "library":
      return <><path d="M79 33Q47 16 24 33v72q29-14 55 2 25-16 57-2V33q-24-17-57 0Z" fill="#77a4c5" /><path d="M79 39v63M37 50l25 2m-25 15 25 2m34-17 25-2m-25 19 25-2" fill="none" stroke="#fff8dd" /></>;
    case "bag":
    case "luggage":
      return <><path d="M61 44V27q0-7 8-7h22q8 0 8 7v17" fill="none" /><rect x="36" y="43" width="88" height="73" rx="12" fill={item === "bag" ? "#9eb177" : "#d18365"} /><path d="M56 59v40m48-40v40m-35-23h22" fill="none" /></>;
    case "shirt":
      return <path d="m57 25-34 20 16 30 17-8v47h48V67l17 8 16-30-34-20q-23 20-46 0Z" fill="#d48ca8" />;
    case "station":
    case "bus":
      return <><rect x="30" y="28" width="100" height="77" rx="20" fill={item === "bus" ? "#79a68a" : "#5b9bb6"} /><rect x="40" y="39" width="80" height="35" rx="7" fill="#def2ec" /><path d="M80 41v32m-33 15h11m44 0h11m-64 17v10m62-10v10" fill="none" /></>;
    case "shop":
      return <><path d="M34 53h92v64H34Z" fill="#efcb98" /><path d="M24 58l18-30h76l18 30Z" fill="#d57b67" /><path d="M49 73h26v24H49Zm43 0h20v44H92Z" fill="#fff5d5" /></>;
    case "ticket":
      return <><path d="M21 40h118v21a10 10 0 0 0 0 20v20H21V81a10 10 0 0 0 0-20Z" fill="#f3c774" /><path d="M57 55h48M57 68h40m-40 13h24m31-36v50" fill="none" /></>;
    case "key":
      return <><rect x="26" y="37" width="108" height="68" rx="11" fill="#6aa3a7" /><path d="M27 54h106" stroke="#39707e" strokeWidth="12" /><circle cx="63" cy="77" r="9" fill="#fff3c8" /><path d="M72 77h23v9h11" fill="none" stroke="#fff3c8" /></>;
    case "towel":
      return <><path d="M28 82h95q16 0 16 13t-16 14H28q-15-14 0-27Z" fill="#cfb2d4" /><path d="M41 49h76q17 0 17 16t-17 17H41q-17-16 0-33Z" fill="#8db6c5" /><path d="M53 65h62m-72 30h82" fill="none" stroke="#f7f0ed" /></>;
    case "lift":
      return <><rect x="36" y="17" width="88" height="106" rx="8" fill="#b8b4cb" /><path d="M49 49h62v74H49Z" fill="#e7e7f5" /><path d="M80 50v72m-17-87 6-7 6 7m10-7 6 7 6-7" fill="none" /></>;
  }
}
