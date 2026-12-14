import type {
  Lesson,
  Phrase,
  Vocabulary,
  Activity,
  Task,
} from "@/learning/model";

function say(zh: string, py: string, id: string): Phrase {
  return {
    zh,
    py,
    id,
    audio:
      "/audio/restaurant/visit/" + zh.replace(/[，。？！、]/gu, "") + ".mp3",
  };
}
const menu = say("菜单", "càidān", "menu");
const bill = say("买单", "mǎidān", "minta tagihan");
const rice: Vocabulary = {
  ...say("米饭", "mǐfàn", "Nasi"),
  image: "rice",
  price: 3,
  tip: "一碗米饭 (yì wǎn mǐfàn) berarti semangkuk nasi.",
};
const beef: Vocabulary = {
  ...say("牛肉面", "niúròumiàn", "Mi daging sapi"),
  image: "noodles",
  price: 22,
  tip: "牛肉 berarti daging sapi. Hitung semangkuk mi dengan 一碗 (yì wǎn).",
};
const dumplings: Vocabulary = {
  ...say("饺子", "jiǎozi", "Pangsit"),
  image: "dumplings",
  price: 16,
  tip: "一份 (yí fèn) berarti satu porsi. Suku kata zi pada jiǎozi ringan.",
};
const tea: Vocabulary = {
  ...say("热茶", "rè chá", "Teh panas"),
  image: "tea",
  price: 6,
  tip: "热 (rè) berarti panas. 一杯 (yì bēi) berarti satu gelas atau cangkir.",
};
const water: Vocabulary = {
  ...say("冰水", "bīngshuǐ", "Air es"),
  image: "water",
  price: 2,
  tip: "冰 (bīng) berarti es. Pesan segelas air es dengan 一杯冰水 (yì bēi bīngshuǐ).",
};
const noodlesOrder = say(
  "我要一碗牛肉面。",
  "Wǒ yào yì wǎn niúròumiàn.",
  "Saya mau semangkuk mi daging sapi.",
);
const dumplingOrder = say(
  "来一份饺子。",
  "Lái yí fèn jiǎozi.",
  "Pesan satu porsi pangsit.",
);
const getBill = say("麻烦买单。", "Máfan mǎidān.", "Tolong minta tagihannya.");
const thanks = say("谢谢！", "Xièxie!", "Terima kasih!");
const menuPlease = say(
  "麻烦给我菜单。",
  "Máfan gěi wǒ càidān.",
  "Tolong berikan saya menu.",
);
const dishes = [beef, dumplings, rice],
  drinks = [tea, water];
const spice: Vocabulary[] = [
  {
    ...say("不要辣。", "Bú yào là.", "Tidak pedas."),
    image: "plain",
    tip: "不 dibaca bú sebelum nada keempat, seperti pada bú yào.",
  },
  {
    ...say(
      "少放一点辣椒。",
      "Shǎo fàng yìdiǎn làjiāo.",
      "Kurangi cabainya sedikit.",
    ),
    image: "mild",
    tip: "少放 berarti kurangi takarannya. 辣椒 (làjiāo) berarti cabai.",
  },
  {
    ...say(
      "多放点辣椒。",
      "Duō fàng diǎn làjiāo.",
      "Tambahkan cabai lebih banyak.",
    ),
    image: "chili",
    tip: "多放点 berarti tambahkan lebih banyak.",
  },
];
const orderVariants: Task[] = [
  {
    type: "arrange",
    key: "order",
    prompt: "Order a bowl of beef noodles",
    pieces: [
      beef,
      say("一碗", "yì wǎn", "semangkuk"),
      say("我要", "wǒ yào", "saya mau"),
    ],
    order: [2, 1, 0],
    solution: noodlesOrder,
    hint: "Mulai dengan 我要, lalu satu mangkuk, lalu nama hidangannya.",
    feedback: "碗 dipakai untuk semangkuk mi.",
  },
  {
    type: "arrange",
    key: "order",
    prompt: "Order a portion of dumplings",
    pieces: [
      say("一份", "yí fèn", "seporsi"),
      dumplings,
      say("来", "lái", "pesankan"),
    ],
    order: [2, 0, 1],
    solution: dumplingOrder,
    hint: "Mulai dengan 来, lalu satu porsi, lalu nama hidangannya.",
    feedback: "来 di awal pesanan berarti minta dihidangkan.",
  },
];
const speakOrder: Task[] = [noodlesOrder, dumplingOrder].map((target) => ({
  type: "speak",
  prompt: "Say your order",
  target,
  tip: "Dengarkan dulu, lalu coba ucapkan pesananmu dengan satu tarikan napas.",
}));
const more = say("还要别的吗？", "Hái yào bié de ma?", "Mau yang lain lagi?");
const steps: Activity[] = [
  {
    title: "At the door",
    scene: "welcome",
    type: "dialogue",
    key: "guests",
    line: say(
      "欢迎光临！几位？",
      "Huānyíng guānglín! Jǐ wèi?",
      "Selamat datang! Untuk berapa orang?",
    ),
    prompt: "Ask for a table for two",
    tip: "Bersama Ming Ming, kalian berdua. 位 (wèi) dipakai untuk menghitung tamu.",
    choices: [
      say("一位。", "Yí wèi.", "Satu orang."),
      say("两位。", "Liǎng wèi.", "Dua orang."),
      say("三位。", "Sān wèi.", "Tiga orang."),
    ],
    answer: 1,
    hint: "Gunakan 两 (liǎng) untuk dua orang, lalu 位.",
    feedback: "Mejamu sudah siap. Sekarang minta menu.",
  },
  {
    title: "At your table",
    scene: "dining",
    type: "blank",
    key: "menu",
    prompt: "Ask for the menu",
    sentence: {
      zh: "麻烦给我 ___。",
      py: "Máfan gěi wǒ ___.",
      id: menuPlease.id,
    },
    choices: [rice, bill, menu],
    answer: 2,
    solution: menuPlease,
    tip: "麻烦 (máfan) memperhalus permintaan. Daftar makanan disebut 菜单 (càidān).",
    hint: "Cari kata càidān. 菜 berarti hidangan.",
    feedback: "Menu sudah di meja. Lihat pilihan makanannya.",
  },
  {
    title: "The menu",
    scene: "menu",
    type: "explore",
    prompt: "Explore the dishes",
    items: dishes,
  },
  {
    title: "The menu",
    scene: "menu",
    type: "match",
    key: "match",
    prompt: "Match the dishes to their names",
    pairs: dishes,
    order: [1, 2, 0],
    support: "pinyin",
    hint: "牛肉面 adalah mi daging sapi, 饺子 pangsit, dan 米饭 nasi.",
    feedback: "Sekarang dengarkan pesanan Ming Ming.",
  },
  {
    title: "Your friend’s order",
    scene: "dining",
    companion: "coach",
    type: "listen",
    key: "friend",
    sound: dumplingOrder,
    prompt: "What did Ming Ming order?",
    choices: dishes,
    answer: 1,
    hint: "Dengarkan kata setelah 一份 (yí fèn), satu porsi.",
    feedback: "来一份饺子 berarti pesan seporsi pangsit.",
  },
  {
    title: "Your order",
    scene: "kitchen",
    type: "select",
    slot: "main",
    line: say(
      "您想吃点什么？",
      "Nín xiǎng chī diǎn shénme?",
      "Anda ingin makan apa?",
    ),
    prompt: "Choose your main dish",
    items: [beef, dumplings],
    confirm: "Build my order",
  },
  {
    title: "Your order",
    scene: "kitchen",
    type: "branch",
    slot: "main",
    variants: orderVariants,
  },
  {
    title: "Your order",
    scene: "kitchen",
    type: "branch",
    slot: "main",
    variants: speakOrder,
  },
  {
    title: "Spice preference",
    scene: "kitchen",
    type: "select",
    slot: "spice",
    line: say("要辣吗？", "Yào là ma?", "Mau pedas?"),
    prompt: "How spicy would you like it?",
    items: spice,
    confirm: "Tell the waiter",
    tip: "辣 (là) berarti pedas. 辣椒 (làjiāo) berarti cabai.",
  },
  {
    title: "Drinks",
    scene: "menu",
    type: "explore",
    prompt: "Explore the drinks",
    items: drinks,
  },
  {
    title: "Your friend’s drink",
    scene: "dining",
    companion: "coach",
    type: "listen",
    key: "friend-drink",
    sound: say("来一杯冰水。", "Lái yì bēi bīngshuǐ.", "Pesan segelas air es."),
    prompt: "Which drink did Ming Ming ask for?",
    choices: drinks,
    answer: 1,
    hint: "Dengarkan bīng yang berarti es.",
    feedback: "一杯冰水 berarti segelas air es.",
  },
  {
    title: "Your drink",
    scene: "kitchen",
    type: "select",
    slot: "drink",
    line: say("您喝点什么？", "Nín hē diǎn shénme?", "Anda mau minum apa?"),
    support: "pinyin",
    prompt: "Order a drink",
    confirm: "Order drink",
    items: drinks.map((d, i) => ({
      ...d,
      label: d.zh,
      ...(i
        ? say(
            "我要一杯冰水。",
            "Wǒ yào yì bēi bīngshuǐ.",
            "Saya mau segelas air es.",
          )
        : say(
            "我要一杯热茶。",
            "Wǒ yào yì bēi rè chá.",
            "Saya mau secangkir teh panas.",
          )),
    })),
  },
  {
    title: "Finish ordering",
    scene: "kitchen",
    line: more,
    type: "dialogue",
    key: "all",
    prompt: "Say that’s everything",
    support: "optional",
    choices: [
      dumplingOrder,
      say("就这些，谢谢。", "Jiù zhèxiē, xièxie.", "Itu saja, terima kasih."),
      noodlesOrder,
    ],
    answer: 1,
    hint: "就这些 (jiù zhèxiē) berarti itu saja.",
    feedback: "Pesanan sudah lengkap. Selamat makan!",
  },
  {
    title: "After the meal",
    scene: "served",
    type: "choice",
    key: "bill",
    prompt: "Ask for the bill",
    tip: "买单 (mǎidān) berarti minta tagihan. Tambahkan 麻烦 agar lebih sopan.",
    support: "optional",
    choices: [getBill, menuPlease, dumplingOrder],
    answer: 0,
    hint: "Pilih kalimat yang diakhiri 买单.",
    feedback: "Sekarang coba katakan langsung kepada pelayan.",
  },
  {
    title: "After the meal",
    scene: "served",
    type: "speak",
    prompt: "Call for the bill",
    target: getBill,
    tip: "Ucapkan máfan dengan ringan, lalu mǎidān.",
  },
  {
    title: "The bill",
    tutor: "celebration",
    scene: "bill",
    line: say(
      "这是您的账单。",
      "Zhè shì nín de zhàngdān.",
      "Ini tagihan Anda.",
    ),
    type: "dialogue",
    key: "thanks",
    prompt: "Thank the waiter",
    support: "optional",
    choices: [menuPlease, noodlesOrder, thanks],
    answer: 2,
    hint: "Gunakan xièxie untuk berterima kasih.",
    feedback: "Kamu berhasil memesan hingga meminta tagihan!",
  },
];
export const restaurant: Lesson = {
  id: "restaurant",
  shortTitle: "Ordering food",
  title: "Ordering Food at a Restaurant",
  sharedOrder: [dumplings, water],
  intro: { title: "Restaurant visit", scene: "entrance", companion: "coach" },
  objective:
    "Ayo makan bersama Ming Ming! Pesan makanan dan minuman, pilih tingkat pedas, lalu minta tagihan.",
  review: "Pending teacher validation",
  xp: 10,
  minutes: 8,
  partner: "Waiter",
  assignment: { guide: "qingqing", coach: "mingming", celebration: "pingping" },
  messages: {
    correct: "Tepat!",
    retry: "Coba lagi.",
    matched: "Cocok! Cari pasangan berikutnya.",
    complete:
      "Dari memilih meja sampai meminta tagihan, kamu sudah menyelesaikan satu kunjungan dalam bahasa Mandarin.",
  },
  activities: steps,
};
