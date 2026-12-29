# KAIKO Version 1 curriculum

The earlier Step 8 prototype contains five stages and ten illustrated Mandarin modules for absolute beginners. All new material and the restaurant prototype are pending professional Mandarin teacher validation. The course follows its own objectives and carries no certification.

## Section-based closed-beta prototype

Journey now opens a section catalog. The 24 entries in `src/content/sections.ts` follow the BAMA workbook release phases and access labels (six free Daily Basics modules, three free testers and fifteen premium modules). Catalog entries without playable lessons are labeled unavailable. Existing lessons linked to a catalog entry are prototype material and may cover only part of its intended scope. The existing casual plans lesson is a supplemental activity in Social Life.

Resto & Kuliner is the first section with a complete five-stage sequence. Eating Out uses the original restaurant lesson ID, activity numbering, selection slots and stored progress across the five ranges. New learners can start the first stage without another section. Completing each stage unlocks the next in Resto. Returning to a finished stage uses temporary Mock practice, so replay leaves the saved visit intact. The original restaurant link can still resume the whole lesson. Taking Customer Orders is a supplemental exercise after Eating Out.

Free starters can open independently. Premium entries display their access label and block new starts. Previously started or completed lessons stay accessible. The Getting Around direction lesson can offer a link to the Shopping preview after completion. Payment and premium entitlements are outside this prototype. The account schema and stable lesson IDs stay unchanged.

### Mandarin 101

Mandarin 101 is a free Daily Basics module with three sequential stages. The first stage introduces initials, finals and tone marks in pinyin. The second compares the four written tone marks and offers optional example playback. The third teaches number patterns from 1 to 100 with example cards and selection exercises. The player labels all three stages Pending teacher validation. The tone exercises assess identification of written marks only.

The first stage opens independently. The remaining stages unlock in order using saved completion. Apply the Mandarin 101 catalog migration to enable account sync for the new lesson IDs.

### Morning Bites

Morning Bites is a free Daily Basics module in Resto & Kuliner. It opens independently of Eating Out. Stage 1 introduces four menu items and basic ordering. Stage 2 practices asking about flavor, describing a sample order and requesting soy milk with no added sugar. Stage 3 introduces jianbing and how to ask about temperature. The existing player marks all three stages Pending teacher validation. Apply the Morning Bites catalog migration to sync their progress for signed-in learners.

### First Meet and Grocery Run follow-ups

First Meet adds asking about country of origin and work after Greetings & Introductions. Grocery Run adds finding an aisle, weighing fruit in jīn, and asking for a bag and the checkout location after Numbers & Prices. Existing lesson IDs and progress remain stable. Apply the free module coverage migration to sync the new stages for signed-in learners.

### Workbook drafts

All 24 workbook entries now link to prototype practice. The [workbook review](WORKBOOK_REVIEW.md) maps the 16 new drafts to their 32 stages and records remaining coverage and validation work.

### Step 8 reference and legacy lesson inventory

| Stage | Theme | Learning objective | Modules |
| --- | --- | --- | --- |
| 1. Mandarin Essentials | Purple | Start an introduction and buy a small quantity of fruit while distinguishing a unit price from the total. | 01–02 |
| 2. Daily Conversation | Blue | Suggest a casual meeting time, then ask for directions and confirm a route on a map. | 03–04 |
| 3. Restaurant & F&B | Orange | Order and confirm a meal as a diner, then take the customer's order as a waiter. | 05–06 |
| 4. Hospitality | Teal | Confirm a booking and room information, then handle a guest request with a clear follow-up. | 07–08 |
| 5. Practical Mandarin | Coral | Negotiate a market price respectfully, buy train tickets and confirm an itinerary. | 09–10 |

In the earlier Step 8 path, each module required completion of the previous modules. The section catalog replaces that shared lock. Learners can review completed modules at any time. Previously started or completed restaurant content remains available under its original ID. Completion and XP persist in the current browser. The Journey shows stage completion separately from module progress.

New modules have nine activities each. The original restaurant visit has sixteen. The course includes 32 Live AI-capable speaking or dialogue activities out of 97, approximately one third. In Mock mode these activities use guided replies or local speech practice. Speech recording in Mock checks local playback and produces no assessment. Live assessment uses only a configured scripted reference and never controls XP.

## Difficulty progression

Activities move from recognition to understanding, listening, guided practice, speaking and an applied exchange. Pinyin and Indonesian support are introduced early and become optional later. Vocabulary hints and sentence cues remain available. Prices and measure words from the market return in the café and shopping. Everyday time phrases return at the station. The restaurant's drink vocabulary and room-number language return in the hotel service scenarios.

## Implementation and verification checklist

- [x] Five stage themes and ten modules connected to Home and Journey.
- [x] All 97 activities completed in a browser walkthrough. Module review, prerequisites, resume and the five stage completions verified.
- [x] Each module checked for valid answer keys, phrase and audio references, and context in mocked provider tests.
- [x] Recording, local playback, retry and submission tested with a synthetic microphone. Typed alternatives tested with audio capture unavailable.
- [x] Each module preview checked at 320 and 1440 px. Developer preview progress tested separately from the course.
- [ ] Professional teacher review of language, scenarios and temporary assets.
- [ ] Live provider and physical microphone verification on a configured account and device.

## Module checklist and vocabulary

Each module entry lists its communication objective, activity formats and teaching vocabulary. All entries share the pending teacher-validation status above.

### 01. Greetings & Introductions

- Stage 1 · 9 activities
- Prerequisite — None
- Objective — Sapa teman baru, sebutkan namamu, lalu tanyakan namanya dalam obrolan singkat.
- Activities — illustrated discovery, contextual choice, listening comprehension, picture matching, sentence construction, speaking and typed practice, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 你好！ | Nǐ hǎo! | Halo! |
| 再见！ | Zàijiàn! | Sampai jumpa! |
| 谢谢！ | Xièxie! | Terima kasih! |
| 你叫什么名字？ | Nǐ jiào shénme míngzi? | Siapa namamu? |
| 我叫小雨。 | Wǒ jiào Xiǎoyǔ. | Namaku Xiaoyu. |
| 我是小雨。 | Wǒ shì Xiǎoyǔ. | Aku Xiaoyu. |
| 我叫小林。 | Wǒ jiào Xiǎolín. | Namaku Xiaolin. |
| 你呢？ | Nǐ ne? | Kalau kamu? |
| 很高兴认识你！ | Hěn gāoxìng rènshi nǐ! | Senang berkenalan denganmu! |
| 我也很高兴认识你。 | Wǒ yě hěn gāoxìng rènshi nǐ. | Aku juga senang berkenalan denganmu. |
| 下次见！ | Xià cì jiàn! | Sampai ketemu lain kali! |
| 我 | wǒ | aku |
| 叫 | jiào | bernama |
| 小雨 | Xiǎoyǔ | Xiaoyu |

### 02. Numbers & Prices

- Stage 1 · 9 activities
- Prerequisite — Greetings & Introductions
- Objective — Tanyakan harga satuan, pahami jumlah, dan beli tiga apel dengan tepat.
- Activities — illustrated discovery, listening comprehension, sentence construction, contextual choice, speaking and typed practice, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 苹果 | píngguǒ | apel |
| 一个苹果 | yí ge píngguǒ | satu buah apel |
| 两个苹果 | liǎng ge píngguǒ | dua buah apel |
| 三个苹果 | sān ge píngguǒ | tiga buah apel |
| 三块 | sān kuài | tiga yuan |
| 六块 | liù kuài | enam yuan |
| 九块 | jiǔ kuài | sembilan yuan |
| 这个多少钱？ | Zhège duōshao qián? | Yang ini berapa harganya? |
| 一个多少钱？ | Yí ge duōshao qián? | Satu buah berapa harganya? |
| 三块钱一个。 | Sān kuài qián yí ge. | Tiga yuan per buah. |
| 你要几个？ | Nǐ yào jǐ ge? | Mau berapa buah? |
| 一共九块。 | Yígòng jiǔ kuài. | Totalnya sembilan yuan. |
| 我要三个苹果。 | Wǒ yào sān ge píngguǒ. | Saya mau tiga apel. |
| 给我三个苹果吧。 | Gěi wǒ sān ge píngguǒ ba. | Tolong beri saya tiga apel. |
| 我要 | wǒ yào | saya mau |
| 三个 | sān ge | tiga buah |

### 03. Everyday Conversations

- Stage 2 · 9 activities
- Prerequisite — Numbers & Prices
- Objective — Tanyakan jam luang, tawarkan kegiatan, dan sepakati waktu bertemu dengan teman.
- Activities — illustrated discovery, contextual choice, listening comprehension, sentence construction, speaking and typed practice, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 今天 | jīntiān | hari ini |
| 明天 | míngtiān | besok |
| 下午 | xiàwǔ | sore atau setelah tengah hari |
| 上午 | shàngwǔ | pagi sebelum tengah hari |
| 你今天有空吗？ | Nǐ jīntiān yǒu kòng ma? | Kamu ada waktu hari ini? |
| 我今天有点儿忙。 | Wǒ jīntiān yǒudiǎnr máng. | Hari ini aku agak sibuk. |
| 我明天下午有空。 | Wǒ míngtiān xiàwǔ yǒu kòng. | Besok sore aku ada waktu. |
| 明天下午我有空。 | Míngtiān xiàwǔ wǒ yǒu kòng. | Besok sore aku luang. |
| 要不要一起喝咖啡？ | Yào bu yào yìqǐ hē kāfēi? | Mau minum kopi bareng? |
| 好啊，几点见？ | Hǎo a, jǐ diǎn jiàn? | Boleh, ketemu jam berapa? |
| 下午三点见吧。 | Xiàwǔ sān diǎn jiàn ba. | Ketemu jam tiga sore, ya. |
| 我们下午三点见。 | Wǒmen xiàwǔ sān diǎn jiàn. | Kita ketemu jam tiga sore. |
| 明天见！ | Míngtiān jiàn! | Sampai ketemu besok! |
| 有空 | yǒu kòng | ada waktu luang |
| 我 | wǒ | aku |
| 明天下午 | míngtiān xiàwǔ | besok sore |

### 04. Asking for Directions

- Stage 2 · 9 activities
- Prerequisite — Everyday Conversations
- Objective — Tanyakan letak tempat, ikuti petunjuk kiri dan kanan, lalu pastikan rute pada peta.
- Activities — illustrated discovery, picture matching, listening comprehension, interactive map, sentence construction, speaking and typed practice, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 图书馆 | túshūguǎn | perpustakaan |
| 地铁站 | dìtiězhàn | stasiun metro |
| 书店 | shūdiàn | toko buku |
| 左边 | zuǒbian | sebelah kiri |
| 右边 | yòubian | sebelah kanan |
| 一直走 | yìzhí zǒu | jalan terus |
| 请问，地铁站在哪儿？ | Qǐngwèn, dìtiězhàn zài nǎr? | Permisi, stasiun metro di mana? |
| 请问，怎么去地铁站？ | Qǐngwèn, zěnme qù dìtiězhàn? | Permisi, bagaimana cara ke stasiun metro? |
| 图书馆在左边。 | Túshūguǎn zài zuǒbian. | Perpustakaan ada di kiri. |
| 书店在右边。 | Shūdiàn zài yòubian. | Toko buku ada di kanan. |
| 一直走就到了。 | Yìzhí zǒu jiù dào le. | Jalan terus dan nanti sampai. |
| 我一直走就到了，对吗？ | Wǒ yìzhí zǒu jiù dào le, duì ma? | Saya jalan terus sampai tujuan, benar? |
| 一直走就能到地铁站吗？ | Yìzhí zǒu jiù néng dào dìtiězhàn ma? | Apa jalan terus akan sampai ke stasiun metro? |
| 在哪儿 | zài nǎr | ada di mana |
| 地铁站在哪儿？ | Dìtiězhàn zài nǎr? | Stasiun metro di mana? |

### 05. Ordering Food & Drinks

- Stage 3 · 16 activities
- Prerequisite — Asking for Directions
- Objective — Pesan makanan dan minuman, pilih tingkat pedas, lalu minta tagihan dan berterima kasih.
- Activities — illustrated discovery, menu selection, picture matching, listening comprehension, sentence construction, guided or Live AI dialogue, speaking and typed practice, illustrated receipt.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 两位 | liǎng wèi | dua orang |
| 菜单 | càidān | menu |
| 牛肉面 | niúròumiàn | mi daging sapi |
| 饺子 | jiǎozi | pangsit |
| 米饭 | mǐfàn | nasi |
| 热茶 | rè chá | teh panas |
| 冰水 | bīngshuǐ | air es |
| 一碗 | yì wǎn | semangkuk |
| 一份 | yí fèn | satu porsi |
| 一杯 | yì bēi | secangkir atau segelas |
| 不要辣 | bú yào là | tanpa pedas |
| 少放一点辣椒 | shǎo fàng yìdiǎn làjiāo | kurangi cabainya sedikit |
| 多放一点辣椒 | duō fàng yìdiǎn làjiāo | tambahkan cabai lebih banyak |
| 买单 | mǎidān | minta tagihan |
| 就这些，谢谢 | jiù zhèxiē, xièxie | itu saja, terima kasih |

### 06. Taking Customer Orders

- Stage 3 · 9 activities
- Prerequisite — Ordering Food & Drinks
- Objective — Sambut tamu, pahami pesanan dan pilihan tingkat pedas, lalu konfirmasi pesanan dengan sopan.
- Activities — illustrated discovery, contextual choice, listening comprehension, speaking and typed practice, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 欢迎光临！ | Huānyíng guānglín! | Selamat datang! |
| 您想吃点什么？ | Nín xiǎng chī diǎn shénme? | Anda ingin makan apa? |
| 一份饺子 | yí fèn jiǎozi | satu porsi pangsit |
| 一碗牛肉面 | yì wǎn niúròumiàn | semangkuk mi daging sapi |
| 一杯热茶 | yì bēi rè chá | secangkir teh panas |
| 一杯冰水 | yì bēi bīngshuǐ | segelas air es |
| 来一份饺子。 | Lái yí fèn jiǎozi. | Saya pesan satu porsi pangsit. |
| 再来一杯热茶。 | Zài lái yì bēi rè chá. | Tambah secangkir teh panas. |
| 您要辣吗？ | Nín yào là ma? | Mau pedas? |
| 您想要辣的吗？ | Nín xiǎng yào là de ma? | Anda mau yang pedas? |
| 不要辣，谢谢。 | Bú yào là, xièxie. | Tanpa pedas, terima kasih. |
| 还要别的吗？ | Hái yào bié de ma? | Ada tambahan lain? |
| 就这些，谢谢。 | Jiù zhèxiē, xièxie. | Itu saja, terima kasih. |
| 一份饺子，不辣，再加一杯热茶，对吗？ | Yí fèn jiǎozi, bú là, zài jiā yì bēi rè chá, duì ma? | Satu porsi pangsit tanpa pedas ditambah secangkir teh panas, benar? |
| 您要一份不辣的饺子和一杯热茶，对吗？ | Nín yào yí fèn bú là de jiǎozi hé yì bēi rè chá, duì ma? | Anda pesan satu porsi pangsit tanpa pedas dan secangkir teh panas, benar? |
| 好的，请稍等。 | Hǎo de, qǐng shāo děng. | Baik, mohon tunggu sebentar. |

### 07. Hotel Check-in

- Stage 4 · 9 activities
- Prerequisite — Taking Customer Orders
- Objective — Konfirmasi reservasi atas nama latihan, pahami nomor kamar dan lokasi lift, lalu ambil kartu kamar.
- Activities — illustrated discovery, picture matching, speaking and typed practice, guided or Live AI dialogue, contextual choice, listening comprehension.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 预订 | yùdìng | reservasi |
| 护照 | hùzhào | paspor |
| 房卡 | fángkǎ | kartu kamar |
| 电梯 | diàntī | lift |
| 三零五号房 | sān líng wǔ hào fáng | kamar 305 |
| 五零三号房 | wǔ líng sān hào fáng | kamar 503 |
| 三楼 | sān lóu | lantai tiga |
| 两晚 | liǎng wǎn | dua malam |
| 您有预订吗？ | Nín yǒu yùdìng ma? | Apakah Anda punya reservasi? |
| 我有预订。 | Wǒ yǒu yùdìng. | Saya punya reservasi. |
| 我已经预订了。 | Wǒ yǐjīng yùdìng le. | Saya sudah memesan. |
| 预订用的是小雨的名字。 | Yùdìng yòng de shì Xiǎoyǔ de míngzi. | Reservasinya atas nama Xiaoyu. |
| 请问，您用什么名字订的？ | Qǐngwèn, nín yòng shénme míngzi dìng de? | Permisi, reservasinya atas nama siapa? |
| 您的房间在三楼，三零五号房。 | Nín de fángjiān zài sān lóu, sān líng wǔ hào fáng. | Kamar Anda di lantai tiga, kamar 305. |
| 电梯在右边。 | Diàntī zài yòubian. | Lift ada di kanan. |
| 请问，电梯在哪儿？ | Qǐngwèn, diàntī zài nǎr? | Permisi, lift di mana? |
| 请问，电梯怎么走？ | Qǐngwèn, diàntī zěnme zǒu? | Permisi, bagaimana cara menuju lift? |
| 这是您的房卡。 | Zhè shì nín de fángkǎ. | Ini kartu kamar Anda. |

### 08. Handling Guest Requests

- Stage 4 · 9 activities
- Prerequisite — Hotel Check-in
- Objective — Kenali kebutuhan tamu, cek jumlah dan nomor kamar, lalu sepakati tindakan yang bisa dilakukan.
- Activities — illustrated discovery, picture matching, listening comprehension, contextual choice, speaking and typed practice, illustrated object selection, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 毛巾 | máojīn | handuk |
| 水 | shuǐ | air |
| 行李 | xíngli | bagasi |
| 两条毛巾 | liǎng tiáo máojīn | dua helai handuk |
| 一条毛巾 | yì tiáo máojīn | sehelai handuk |
| 一瓶水 | yì píng shuǐ | sebotol air |
| 可以再给我两条毛巾吗？ | Kěyǐ zài gěi wǒ liǎng tiáo máojīn ma? | Bisa beri saya dua handuk tambahan? |
| 请问，您住几号房？ | Qǐngwèn, nín zhù jǐ hào fáng? | Permisi, Anda di kamar nomor berapa? |
| 请问，您的房间号是多少？ | Qǐngwèn, nín de fángjiānhào shì duōshao? | Permisi, berapa nomor kamar Anda? |
| 我住三零五号房。 | Wǒ zhù sān líng wǔ hào fáng. | Saya menginap di kamar 305. |
| 我住五零三号房。 | Wǒ zhù wǔ líng sān hào fáng. | Saya menginap di kamar 503. |
| 好的，我这就给您送过去。 | Hǎo de, wǒ zhè jiù gěi nín sòng guòqu. | Baik, segera saya antar ke sana. |
| 没问题，我马上给您送过去。 | Méi wèntí, wǒ mǎshàng gěi nín sòng guòqu. | Tidak masalah, segera saya antar. |
| 两条毛巾，对吗？ | Liǎng tiáo máojīn, duì ma? | Dua handuk, benar? |

### 09. Shopping & Negotiating

- Stage 5 · 9 activities
- Prerequisite — Handling Guest Requests
- Objective — Nyatakan preferensi ukuran, tanya harga, dan ajukan tawaran yang sopan di kios pasar.
- Activities — illustrated discovery, illustrated object selection, scenario choice, listening comprehension, contextual choice, speaking and typed practice, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 一件T恤 | yí jiàn T xù | satu kaus |
| 一个包 | yí ge bāo | satu tas |
| 大一点儿的 | dà yìdiǎnr de | yang sedikit lebih besar |
| 小一点儿的 | xiǎo yìdiǎnr de | yang sedikit lebih kecil |
| 有大一点儿的吗？ | Yǒu dà yìdiǎnr de ma? | Ada yang sedikit lebih besar? |
| 请问，有大一点儿的吗？ | Qǐngwèn, yǒu dà yìdiǎnr de ma? | Permisi, ada yang sedikit lebih besar? |
| 这件八十五块。 | Zhè jiàn bāshíwǔ kuài. | Yang ini harganya 85 yuan. |
| 八十五块 | bāshíwǔ kuài | 85 yuan |
| 五十八块 | wǔshíbā kuài | 58 yuan |
| 七十块 | qīshí kuài | 70 yuan |
| 七十块可以吗？ | Qīshí kuài kěyǐ ma? | Boleh 70 yuan? |
| 七十块行吗？ | Qīshí kuài xíng ma? | Tujuh puluh yuan bisa? |
| 能便宜一点儿吗？ | Néng piányi yìdiǎnr ma? | Bisa sedikit lebih murah? |
| 不好意思，不能再便宜了。 | Bù hǎoyìsi, bù néng zài piányi le. | Maaf, harganya tidak bisa lebih murah lagi. |
| 没关系，谢谢。 | Méi guānxi, xièxie. | Tidak apa-apa, terima kasih. |

### 10. Transportation & Travel

- Stage 5 · 9 activities
- Prerequisite — Shopping & Negotiating
- Objective — Sebutkan tujuan, beli dua tiket, dan pastikan waktu berangkat serta peron.
- Activities — illustrated discovery, picture matching, sentence construction, contextual choice, listening comprehension, speaking and typed practice, guided or Live AI dialogue.

| Hanzi | Pinyin | Indonesian |
| --- | --- | --- |
| 车票 | chēpiào | tiket kereta |
| 两张票 | liǎng zhāng piào | dua lembar tiket |
| 一张票 | yì zhāng piào | satu lembar tiket |
| 上海 | Shànghǎi | Shanghai |
| 杭州 | Hángzhōu | Hangzhou |
| 上午九点 | shàngwǔ jiǔ diǎn | jam sembilan pagi |
| 晚上九点 | wǎnshang jiǔ diǎn | jam sembilan malam |
| 上午十点 | shàngwǔ shí diǎn | jam sepuluh pagi |
| 二号站台 | èr hào zhàntái | peron nomor dua |
| 三号站台 | sān hào zhàntái | peron nomor tiga |
| 您要去哪儿？ | Nín yào qù nǎr? | Anda mau ke mana? |
| 我要去上海。 | Wǒ yào qù Shànghǎi. | Saya mau ke Shanghai. |
| 去上海 | qù Shànghǎi | pergi ke Shanghai |
| 我要 | wǒ yào | saya mau |
| 我想买两张去上海的票。 | Wǒ xiǎng mǎi liǎng zhāng qù Shànghǎi de piào. | Saya ingin membeli dua tiket ke Shanghai. |
| 请给我两张去上海的票。 | Qǐng gěi wǒ liǎng zhāng qù Shànghǎi de piào. | Tolong beri saya dua tiket ke Shanghai. |
| 您要几张票？ | Nín yào jǐ zhāng piào? | Anda mau berapa tiket? |
| 明天上午九点发车。 | Míngtiān shàngwǔ jiǔ diǎn fāchē. | Kereta berangkat besok jam sembilan pagi. |
| 请到二号站台。 | Qǐng dào èr hào zhàntái. | Silakan menuju peron nomor dua. |
| 明天上午九点，二号站台，对吗？ | Míngtiān shàngwǔ jiǔ diǎn, èr hào zhàntái, duì ma? | Besok jam sembilan pagi, peron dua, benar? |
| 是明天上午九点从二号站台出发吗？ | Shì míngtiān shàngwǔ jiǔ diǎn cóng èr hào zhàntái chūfā ma? | Apakah berangkat besok jam sembilan pagi dari peron dua? |

## Content operations and preview

- The registry and new module data live in [data/curriculum](../data/curriculum). Module IDs are stable. The existing restaurant lesson stays in its [original TypeScript source](../src/content/restaurant.ts) to preserve its branching behavior and local progress.
- Update the registry and JSON on the local server to change module order, add examples or edit activities. The dashboard, module route and AI context load that content at request time. Preserve activity order within published modules whenever possible. A future incompatible change needs a progress migration.
- Local developers can open [the curriculum preview](http://127.0.0.1:3000/dev/curriculum) under `npm run dev`. It uses isolated Mock sessions with temporary progress and permits direct inspection of every module. The preview route and query override are disabled in production.
- New environments, people, props and maps are temporary original SVG illustrations using the established cartoon treatment. Existing Pengyou artwork and the restaurant illustrations are preserved. Assignment fields place Pengyou into teaching moments. Characters retain their approved profiles.
- Prototype language audio uses browser Mandarin speech, or optional local clips under `public/audio/curriculum` and the established audio system. Mac system-voice clips used for local validation stay out of source control and distribution. Keep text available as a fallback and obtain separately cleared teaching recordings for release. [Apple macOS Tahoe Software License Agreement](https://www.apple.com/legal/sla/docs/macOSTahoe.pdf)
- Teacher review should cover natural alternatives, Mainland pronunciation, pinyin sandhi and neutral tones, Indonesian translation choices, politeness and vocabulary pacing. Review the temporary visuals and references with teachers before release.
