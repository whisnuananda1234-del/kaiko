import {
  BookOpen, BriefcaseBusiness, Hotel, MessagesSquare, ShoppingBag,
  Smartphone, Soup, Stethoscope, TrainFront, type LucideIcon,
} from "lucide-react";
import type { SectionId } from "@/content/sections";
import { Food } from "@/learning/Food";
import { ObjectArt } from "@/learning/ObjectArt";

const motifs: Record<SectionId, LucideIcon> = {
  basics: BookOpen,
  restaurant: Soup,
  shopping: ShoppingBag,
  travel: TrainFront,
  hotel: Hotel,
  social: MessagesSquare,
  daily: Smartphone,
  health: Stethoscope,
  work: BriefcaseBusiness,
};

function Artwork({ section }: { section: SectionId }) {
  switch (section) {
    case "basics": return <ObjectArt item="book" />;
    case "restaurant": return <Food item="noodles" />;
    case "shopping": return <ObjectArt item="shop" />;
    case "travel": return <ObjectArt item="station" />;
    case "hotel": return <ObjectArt item="key" />;
    case "daily": return <ObjectArt item="phone" />;
    case "work": return <ObjectArt item="bag" />;
    case "social":
      return <>
        <path d="M56 56h63a19 19 0 0 1 19 19v10a19 19 0 0 1-19 19h-4v15l-20-15H56a19 19 0 0 1-19-19V75a19 19 0 0 1 19-19Z" fill="#80adc3" />
        <path d="M42 26h56a20 20 0 0 1 20 20v15a20 20 0 0 1-20 20H61l-19 13V81a20 20 0 0 1-20-20V46a20 20 0 0 1 20-20Z" fill="#fff6dc" />
        <path d="M48 54h4m14 0h4m14 0h4" fill="none" strokeWidth="5" />
      </>;
    case "health":
      return <>
        <path d="M59 48V34a8 8 0 0 1 8-8h26a8 8 0 0 1 8 8v14" fill="none" strokeWidth="6" />
        <rect x="29" y="45" width="102" height="68" rx="13" fill="#e0aca8" />
        <path d="M74 62h12v13h13v11H86v13H74V86H61V75h13Z" fill="#fff8e8" stroke="none" />
      </>;
  }
}

export function JourneyArt({ section }: { section: SectionId }) {
  const Motif = motifs[section];
  return <>
    <Motif className="topic-motif" strokeWidth={1.65} aria-hidden="true" />
    <span className="journey-thumbnail" aria-hidden="true">
      <svg viewBox="0 0 160 140" stroke="#59485c" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="80" cy="123" rx="51" ry="6" fill="#38264c" stroke="none" opacity=".12" />
        <Artwork section={section} />
      </svg>
    </span>
  </>;
}
