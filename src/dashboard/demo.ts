import { profiles } from "@/pengyou/profiles";
import { beginnerStage } from "@/theme/stages";

// Fictional learner and examples for the local dashboard only.
export const learner = {
  name: "Ayu",
  level: 3,
  stage: "Beginner",
  stageId: beginnerStage,
  xp: 1240,
  streak: 5,
  completed: 2,
  step: 3,
};
export const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function findCompanion(id: (typeof profiles)[number]["id"]) {
  const match = profiles.find((profile) => profile.id === id);
  if (!match) throw new Error("Missing demo profile: " + id);
  return match;
}
export const qing = findCompanion("qingqing"),
  ping = findCompanion("pingping"),
  ming = findCompanion("mingming");
export const skills = [
  { id: "vocabulary", name: "Vocabulary", detail: "5 words" },
  { id: "listening", name: "Listening", detail: "5 clips" },
  { id: "speaking", name: "Speaking", detail: "5 phrases" },
  { id: "chat", name: "AI conversation", detail: "At the café" },
] as const;
export type Skill = (typeof skills)[number]["id"];
export const lessons = [
  { title: "Welcome guests", hint: "Greet a guest at reception." },
  { title: "Reservations", hint: "Ask about a booking." },
  {
    title: "Hotel check-in",
    hint: "Welcome a guest and hand over the room key.",
  },
  { title: "Room service", hint: "Take a food or drink order." },
  { title: "Checking out", hint: "Help a guest settle the bill." },
];

// Each row is a separate mock lesson. Phrases in the check-in row also have local audio.
export type Phrase = [hanzi: string, pinyin: string, en: string];
export const phrases: Phrase[][] = [
  [
    ["早上好", "Zǎoshang hǎo", "Good morning"],
    ["欢迎光临", "Huānyíng guānglín", "Welcome"],
    ["请进", "Qǐng jìn", "Please come in"],
    ["请坐", "Qǐng zuò", "Please sit down"],
    ["再见", "Zàijiàn", "Goodbye"],
  ],
  [
    ["预订", "Yùdìng", "Reservation"],
    ["名字", "Míngzi", "Name"],
    ["双人房", "Shuāngrénfáng", "Double room"],
    ["一晚", "Yì wǎn", "One night"],
    ["两位", "Liǎng wèi", "Two guests"],
  ],
  [
    ["您好", "Nín hǎo", "Hello (polite)"],
    ["我有预订", "Wǒ yǒu yùdìng", "I have a reservation"],
    ["请出示护照", "Qǐng chūshì hùzhào", "Please show your passport"],
    ["这是您的房卡", "Zhè shì nín de fángkǎ", "Here is your key card"],
    ["谢谢", "Xièxie", "Thank you"],
  ],
  [
    ["菜单", "Càidān", "Menu"],
    ["一杯茶", "Yì bēi chá", "A cup of tea"],
    ["咖啡", "Kāfēi", "Coffee"],
    ["请稍等", "Qǐng shāo děng", "One moment, please"],
    ["送餐", "Sòngcān", "Food delivery"],
  ],
  [
    ["退房", "Tuìfáng", "Check out"],
    ["账单", "Zhàngdān", "Bill"],
    ["现金", "Xiànjīn", "Cash"],
    ["信用卡", "Xìnyòngkǎ", "Credit card"],
    ["一路平安", "Yílù píng’ān", "Safe travels"],
  ],
];
export const words: Phrase[] = [
  ["酒店", "Jiǔdiàn", "Hotel"],
  ["房卡", "Fángkǎ", "Key card"],
  ["护照", "Hùzhào", "Passport"],
  ["前台", "Qiántái", "Front desk"],
  ["客人", "Kèrén", "Guest"],
];
export const conversation = [
  {
    ask: ["您好，喝点什么？", "Hello, what would you like to drink?"],
    answers: [
      ["一杯咖啡，谢谢。", "A coffee, please."],
      ["一杯茶，谢谢。", "A tea, please."],
    ],
  },
  {
    ask: ["热的还是冰的？", "Hot or iced?"],
    answers: [
      ["热的，谢谢。", "Hot, please."],
      ["冰的，谢谢。", "Iced, please."],
    ],
  },
  {
    ask: ["在这里喝还是带走？", "For here or to go?"],
    answers: [
      ["在这里喝。", "For here."],
      ["带走，谢谢。", "To go, please."],
    ],
  },
] as const;
export type Activity = Exclude<Skill, "chat"> | number;
export type Panel = Activity | "profile" | "streak";
