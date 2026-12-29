// Catalog and access follow the BAMA workbook. Lesson IDs point to existing KAIKO content.
export const phases = ["Daily Basics", "Travel Mode", "Social Life", "Work & Life"] as const;
export const sections = {
  basics: { title: "Mandarin Dasar", theme: 1 },
  restaurant: { title: "Resto & Kuliner", theme: 3 },
  shopping: { title: "Shopping", theme: 5 },
  travel: { title: "Transportasi & Perjalanan", theme: 2 },
  hotel: { title: "Hotel & Hospitality", theme: 4 },
  social: { title: "Sosial & Budaya", theme: 2 },
  daily: { title: "Kehidupan Sehari-hari", theme: 1 },
  health: { title: "Rumah Sakit & Kesehatan", theme: 4 },
  work: { title: "Dunia Kerja", theme: 5 },
} as const;

export type SectionId = keyof typeof sections;
export type Access = "free" | "tester" | "premium";
type BriefModule = {
  section: SectionId;
  title: string;
  goal: string;
  phase: 1 | 2 | 3 | 4;
  access: Access;
  lessons: readonly string[];
};

export const briefModules: readonly BriefModule[] = [
  { section: "basics", title: "Mandarin 101", goal: "Kenalan dengan pinyin, empat nada, dan angka 1–100.", phase: 1, access: "free", lessons: ["mandarin-101-pinyin","mandarin-101-tones","mandarin-101-numbers"] },
  { section: "basics", title: "First Meet", goal: "Sapa teman baru dan perkenalkan diri.", phase: 1, access: "free", lessons: ["greetings", "first-meet-background"] },
  { section: "restaurant", title: "Morning Bites", goal: "Kenali sarapan khas Tiongkok dan sebutkan rasanya.", phase: 1, access: "free", lessons: ["morning-bites-menu", "morning-bites-flavors", "morning-bites-hot"] },
  { section: "restaurant", title: "Eating Out", goal: "Baca menu, pesan makanan, dan minta tagihan.", phase: 1, access: "free", lessons: ["restaurant", "customer-orders"] },
  { section: "shopping", title: "Grocery Run", goal: "Cari barang, tanyakan harga, dan bayar di kasir.", phase: 1, access: "free", lessons: ["numbers-prices", "grocery-run-aisles"] },
  { section: "social", title: "My Hobbies", goal: "Bicarakan kesukaan dan ajak teman beraktivitas.", phase: 1, access: "free", lessons: ["my-hobbies-1", "my-hobbies-2"] },
  { section: "travel", title: "Getting Around", goal: "Tanya arah dan pastikan rute perjalanan.", phase: 2, access: "tester", lessons: ["directions", "transportation"] },
  { section: "shopping", title: "Shop & Bargain", goal: "Tanya ukuran, tawar harga, dan kenali pembayaran QR.", phase: 2, access: "premium", lessons: ["shopping"] },
  { section: "travel", title: "At the Airport", goal: "Check-in, tanya bagasi, dan cari gate.", phase: 2, access: "premium", lessons: ["at-the-airport-1", "at-the-airport-2"] },
  { section: "travel", title: "Passport Check", goal: "Jawab pertanyaan dasar saat imigrasi.", phase: 2, access: "premium", lessons: ["passport-check-1", "passport-check-2"] },
  { section: "hotel", title: "Hotel Check-In", goal: "Konfirmasi reservasi dan bicarakan kebutuhan tamu.", phase: 2, access: "premium", lessons: ["hotel-check-in", "guest-requests"] },
  { section: "hotel", title: "Spa & Relax", goal: "Pilih layanan dan jelaskan tekanan pijat yang diinginkan.", phase: 2, access: "premium", lessons: ["spa-relax-1", "spa-relax-2"] },
  { section: "social", title: "Local Etiquette", goal: "Kenali etiket memberi hadiah dan makan bersama.", phase: 3, access: "tester", lessons: ["local-etiquette-1", "local-etiquette-2"] },
  { section: "social", title: "Movie Night", goal: "Beli tiket dan bahas film atau C-Drama.", phase: 3, access: "premium", lessons: ["movie-night-1", "movie-night-2"] },
  { section: "social", title: "Party Time", goal: "Basa-basi, bersulang, dan memberi pujian.", phase: 3, access: "premium", lessons: ["party-time-1", "party-time-2"] },
  { section: "social", title: "Date Night", goal: "Ajak kencan dan sampaikan perhatian dengan sopan.", phase: 3, access: "premium", lessons: ["date-night-1", "date-night-2"] },
  { section: "social", title: "Gossip Time", goal: "Kenali ekspresi kaget dan bahasa gaul.", phase: 3, access: "premium", lessons: ["gossip-time-1", "gossip-time-2"] },
  { section: "social", title: "Meet the Family", goal: "Pakai panggilan keluarga dan sapaan yang sopan.", phase: 3, access: "premium", lessons: ["meet-the-family-1", "meet-the-family-2"] },
  { section: "daily", title: "Daily Tech", goal: "Tanya Wi-Fi, beli SIM, dan minta bantuan aplikasi.", phase: 4, access: "tester", lessons: ["daily-tech-1", "daily-tech-2"] },
  { section: "daily", title: "Bank & Money", goal: "Latih percakapan tentang rekening, valas, dan kartu.", phase: 4, access: "premium", lessons: ["bank-money-1", "bank-money-2"] },
  { section: "health", title: "Doctor Visit", goal: "Jelaskan gejala dan sampaikan alergi saat berobat.", phase: 4, access: "premium", lessons: ["doctor-visit-1", "doctor-visit-2"] },
  { section: "health", title: "Emergency SOS", goal: "Lapor kehilangan dan minta bantuan saat darurat.", phase: 4, access: "premium", lessons: ["emergency-sos-1", "emergency-sos-2"] },
  { section: "work", title: "Job Interview", goal: "Perkenalkan pengalaman dan jawab pertanyaan wawancara.", phase: 4, access: "premium", lessons: ["job-interview-1", "job-interview-2"] },
  { section: "work", title: "Office Meeting", goal: "Sampaikan ide dan sepakati tindak lanjut rapat.", phase: 4, access: "premium", lessons: ["office-meeting-1", "office-meeting-2"] },
];

export type RestaurantPart = { number: number; title: string; goal: string; start: number; end: number };
export const restaurantParts: readonly RestaurantPart[] = [
  { number: 1, title: "Masuk & minta menu", goal: "Minta meja untuk dua orang dan minta menu.", start: 1, end: 2 },
  { number: 2, title: "Kenali isi menu", goal: "Kenali nama makanan dan pahami pesanan teman.", start: 3, end: 5 },
  { number: 3, title: "Pesan makanan", goal: "Pilih hidangan, ucapkan pesanan, dan atur tingkat pedas.", start: 6, end: 9 },
  { number: 4, title: "Tambahkan minuman", goal: "Pesan minuman dan pastikan pesanan sudah lengkap.", start: 10, end: 13 },
  { number: 5, title: "Minta tagihan", goal: "Minta tagihan dan ucapkan terima kasih.", start: 14, end: 16 },
];

export function sectionHref(section: SectionId) {
  return "/journey/" + section;
}

export function modulePlacement(lessonId: string) {
  return briefModules.find((module) => module.lessons.includes(lessonId));
}

export function restaurantPartAvailable(part: RestaurantPart, finished: number) {
  return finished >= part.start - 1;
}

export function restaurantPartFor(finished: number) {
  return restaurantParts.find((part) => finished < part.end) ?? restaurantParts[restaurantParts.length - 1];
}

export function restaurantHref(part: RestaurantPart) {
  return "/learn/restaurant?part=" + part.number;
}
