import { briefModules, sections, type SectionId } from "./sections";

export const journeyCategories = {
  basics: { label: "Dasar & Sehari-hari", sections: ["basics", "daily"] },
  food: { label: "Kuliner & Belanja", sections: ["restaurant", "shopping"] },
  travel: { label: "Perjalanan & Hotel", sections: ["travel", "hotel"] },
  social: { label: "Sosial & Budaya", sections: ["social"] },
  services: { label: "Kerja & Kesehatan", sections: ["work", "health"] },
} as const satisfies Record<string, { label: string; sections: readonly SectionId[] }>;

export type JourneyCategory = keyof typeof journeyCategories;

const keywords: Record<SectionId, string> = {
  basics: "pemula sapaan percakapan nada perkenalan angka",
  restaurant: "makan nasi mie restoran pelayan pesan order bill pedas chinese food",
  shopping: "belanja supermarket pasar diskon negosiasi tawar-menawar ukuran harga",
  travel: "airport arah jalan transport kereta tiket sopir bagasi boarding taksi",
  hotel: "check-in check in checkin hotel kamar reservasi resepsionis pelayanan tamu",
  social: "keluarga hobi teman hiburan film kencan pesta etiket",
  daily: "bank perbankan uang pembayaran aplikasi sim wifi wechat",
  health: "dokter hospital obat sakit darurat bagian tubuh alergi",
  work: "profesional wawancara interview rapat bisnis kantor",
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function discoverSections(query: string, category?: JourneyCategory): SectionId[] {
  const words = normalize(query).split(" ").filter(Boolean);
  const keys = category ? journeyCategories[category].sections : Object.keys(sections) as SectionId[];
  return keys.filter((id) => {
    const modules = briefModules.filter((entry) => entry.section === id);
    const searchable = normalize([sections[id].title, keywords[id], ...modules.flatMap((entry) => [entry.title, entry.goal])].join(" "));
    return words.every((word) => searchable.includes(word));
  });
}
