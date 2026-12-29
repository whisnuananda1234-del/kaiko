import { SceneCharacters, type SceneCast } from "./SceneCharacters";
import type { Venue, Vocabulary } from "./model";
import { Food } from "./Food";

type World = { wall: string; ground: string };
const worlds: Record<Venue, World> = {
  courtyard: { wall: "#d9e9e5", ground: "#e2b999" },
  "produce-stall": { wall: "#f2dc9e", ground: "#c29475" },
  park: { wall: "#c7e6e8", ground: "#b4c98b" },
  street: { wall: "#d5e6f3", ground: "#b6aec0" },
  "cafe-counter": { wall: "#f1c6a3", ground: "#ba8d7c" },
  "hotel-desk": { wall: "#e6d4d1", ground: "#c5a08b" },
  "guest-corridor": { wall: "#e2d5e2", ground: "#c4a7a3" },
  "clothing-stall": { wall: "#eed4cb", ground: "#c2a082" },
  transit: { wall: "#d1e4eb", ground: "#acb9bf" },
};

function VenueDetails({ venue }: { venue: Venue }) {
  switch (venue) {
    case "courtyard":
      return <><rect x="27" y="52" width="187" height="167" rx="13" fill="#dfae86" /><path d="M19 60 114 15l107 45Z" fill="#b47c82" /><rect x="74" y="91" width="83" height="128" rx="36" fill="#89a8ad" /><path d="M115 84v133m-38-62h76m-38 17h21" fill="none" /><Plant x={30} /><Plant x={208} /></>;
    case "park":
      return <><path d="M0 167q93-139 188-51t176-7q67-92 116-32v128H0Z" fill="#9fc596" stroke="none" /><path d="M0 264q81-81 223-72-93 34-103 88H0Z" fill="#f6deb2" stroke="none" /><path d="M35 188h168v22H35Zm12 24v18m138-18v18M46 143h146v20H46Z" fill="#bf8d66" /><Plant x={202} /></>;
    case "street":
      return <><path d="M24 179V94h83v85m91 0V72h96v107m44 0V100h112v79" fill="#d59b90" /><path d="M39 110h20v28H39Zm33 0h20v28H72Zm145-18h22v28h-22Zm36 0h22v28h-22Zm109 28h24v28h-24Zm38 0h24v28h-24Z" fill="#f9e9bd" /><path d="M13 217h451m-447 26h446" stroke="#fff9df" strokeWidth="7" strokeDasharray="28 19" /><path d="M179 168V55m0 18h73l16-15-16-15h-73Z" fill="#83aaa5" /></>;
    case "produce-stall":
    case "clothing-stall":
      return <><path d="M18 203V50h219v153m-226 2h231v26H11Z" fill="#cb965f" /><path d="M1 63 33 20h189l35 43Z" fill={venue === "produce-stall" ? "#c8795d" : "#a27b9f"} /><path d="M54 22 37 63m57-41-7 41m49-41 3 41m35-41 12 41m18-41 19 41" stroke="#f8dcad" strokeWidth="11" />
        {venue === "produce-stall" ? <><ObjectAt item="apple" x={29} y={95} /><ObjectAt item="apple" x={109} y={114} /><ObjectAt item="coin" x={164} y={116} /></> : <><ObjectAt item="shirt" x={29} y={91} /><ObjectAt item="bag" x={102} y={107} /><ObjectAt item="shirt" x={165} y={88} /></>}</>;
    case "cafe-counter":
      return <><rect x="33" y="27" width="174" height="101" rx="9" fill="#5b7371" /><path d="M49 53h83m-83 21h128m-128 23h93" stroke="#f8e3b4" strokeWidth="5" /><path d="M18 190h152v41H18Z" fill="#c88b6a" /><ObjectAt item="dumplings" x={27} y={127} /><ObjectAt item="tea" x={96} y={132} /></>;
    case "hotel-desk":
      return <><rect x="26" y="29" width="158" height="118" rx="11" fill="#b6b4cc" /><rect x="43" y="48" width="124" height="80" rx="8" fill="#d6ebed" /><path d="M105 48v80" /><path d="M9 161h155v78H9Z" fill="#ce9d78" /><path d="M10 164h154m-128 34h104" stroke="#f6d398" strokeWidth="10" /><ObjectAt item="key" x={69} y={109} /></>;
    case "guest-corridor":
      return <><rect x="33" y="35" width="107" height="190" rx="10" fill="#b98d80" /><path d="M44 52h86v166H44Z" fill="#ddae89" /><circle cx="114" cy="139" r="5" fill="#f9df91" /><path d="M152 201h103v22H152Zm8 20v22m80-22v22" fill="#98aba3" /><ObjectAt item="towel" x={157} y={111} /><ObjectAt item="luggage" x={197} y={151} /></>;
    case "transit":
      return <><path d="M0 123h282v67H0Z" fill="#83b3b8" /><path d="M9 140h65v27H9Zm86 0h65v27H95Zm86 0h65v27h-65Z" fill="#edf4dd" /><path d="M0 211h480m-480 13h480" stroke="#f6dda5" strokeWidth="5" /><rect x="33" y="31" width="190" height="59" rx="8" fill="#566c85" /><path d="M52 51h18m13 0h93M52 69h18m13 0h93" stroke="#ead797" strokeWidth="5" /><ObjectAt item="ticket" x={187} y={153} /></>;
  }
}

function Plant({ x }: { x: number }) {
  return <g transform={`translate(${x} 174)`}><path d="M22 31Q-14 21 2 1q22 1 20 30Zm0 0Q13 0 41-4q9 22-19 35Zm0 0q11-23 32-14 1 22-32 14Z" fill="#80a573" /><path d="M6 28h35l-5 30H11Z" fill="#cb8e74" /></g>;
}
function ObjectAt({ item, x, y }: { item: Vocabulary["image"]; x: number; y: number }) {
  return <svg x={x} y={y} width="72" height="62" viewBox="0 0 160 140"><Food item={item} /></svg>;
}

export function WorldBackdrop({ venue, items = {} }: {
  venue: Venue; items?: Record<string, Vocabulary>;
}) {
  const setup = worlds[venue];
  return (
    <svg viewBox="0 0 480 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke="#55475b" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 0h480v280H0Z" fill={setup.wall} stroke="none" />
      <path d="M0 183h480v97H0Z" fill={setup.ground} stroke="none" />
      <VenueDetails venue={venue} />
      <path d="M300 197h153m-142 18h114" fill="none" stroke={setup.wall} opacity=".42" />
      {Object.values(items).slice(0, 2).map((item, index) => <ObjectAt key={index} item={item.image} x={117 + index * 56} y={190} />)}
    </svg>
  );
}

export function WorldScene({ venue, cast, items }: {
  venue: Venue; cast: SceneCast; items: Record<string, Vocabulary>;
}) {
  return (
    <div className="visit-view world-view" data-venue={venue} aria-hidden="true">
      <WorldBackdrop venue={venue} items={items} />
      <SceneCharacters cast={cast} />
    </div>
  );
}
