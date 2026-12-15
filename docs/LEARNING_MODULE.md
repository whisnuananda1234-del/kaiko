# KAIKO restaurant visit · Step 7

[Open the visit](http://127.0.0.1:3000/learn/restaurant) from Home or Journey. This is Module 05 in the [Step 8 curriculum](CURRICULUM.md), under Stage 3 · Restaurant & F&B. The Mandarin, pinyin, Indonesian translations, prices, usage tips and dialogue are prototype examples pending teacher validation. The restaurant scenes and synthesized audio are temporary assets.

## From the doorway to the bill

| Step | Situation | Action |
| --- | --- | --- |
| 1–2 | Arrive with Ming Ming | Answer 几位？ for two guests, then ask for the menu |
| 3–5 | Read the menu | Explore three pictures with names, prices and audio. Match them and listen for Ming Ming’s order |
| 6–8 | Order a main | Choose beef noodles or dumplings. Arrange the request with 一碗 or 一份 and say it aloud |
| 9 | Specify the spice level | Ask for no heat, less chili or extra chili |
| 10–12 | Choose drinks | Compare hot tea and iced water, identify Ming Ming’s drink and order one using 一杯 |
| 13 | Finish ordering | Respond to 还要别的吗？ using 就这些，谢谢。 |
| 14–16 | Request the bill | Choose and practice 麻烦买单。 Review the itemized sample bill and thank the waiter |

The waiter carries the conversation. Qing Qing guides the learner. Ming Ming joins the meal. Ping Ping celebrates completion. These are placements for this prototype only. Late prompts hide readings and meanings by default. Pinyin, Meaning and Hint provide support on demand. Listen-only prompts wait for playback. A transcript fallback keeps them usable if audio fails.

## Architecture

- `src/content/restaurant.ts` holds the objective, phrases, vocabulary, measure words, prices, dialogue, feedback, companion IDs and ordered stages. Register a lesson in `src/content/catalog.ts`. The existing learn route resolves its ID.
- `src/learning/model.ts` defines course, unit, lesson, stage, activity, sentence pattern, exercise, progress and result types. A selection stores an index under a named slot. Branch variants use the same ordering as their selection. Each exercise has a stable, unique key. Matching and construction use zero-based indexes.
- `Situation.tsx` presents a scene, speaker, language assistance and optional receipt. `Scene.tsx` and `Food.tsx` contain the restaurant SVG artwork. Add new art and scene keys when the setting changes. Reuse the same player, recorder and exercise logic.
- `Player.tsx` separates exploration, personal choices, answer checking and guided speech. Match feedback is immediate. Other challenges use Check answer and Try again. Correct pairs remain locked. A tapped sentence token can be returned to the word bank.
- `progress.ts` stores the current step, furthest completed activity, answers, errors, matching state, committed choices and completion flag in `kaiko.lesson.2.restaurant`. Storage failure falls back to session memory. Unsubmitted input and audio stay out of storage.

## Completion and replay

The dashboard tracks 16 activities. Results count nine checked challenges, with matching counted once. Each rejected submission adds a retry. The other activities include free choices, exploration and two unscored speaking turns. The bill combines the learner’s order with Ming Ming’s dumplings and iced water. All prices are illustrative. No payment action exists.

Going back preserves credit. Changing a confirmed choice restarts the subsequent activities and clears their results. Practice again resets the run while retaining the one-time 10 XP award. A completed Step 5 sample retains its XP. The new sequence starts at the entrance because the previous activity positions have different meanings. Previous progress remains under its original key.

## Voice and assessment boundaries

In Mock mode, `AudioButton.tsx` prefers local Mandarin browser synthesis. The fallback clips in `public/audio/restaurant/visit` use the Windows Huihui voice. All speech models and assets require release review.

`VoicePractice.tsx` requests a microphone only on a learner’s action. Use localhost or HTTPS. The browser records for up to 25 seconds. Stop, listen, retry or submit. Mock submission checks local playback and discards the recording. Leaving the activity also releases tracks and temporary URLs. If permissions are denied, recording is unsupported or the learner prefers typing, the fallback accepts the displayed Hanzi or pinyin. It ignores punctuation, spacing, case and tone marks.

In [Live AI mode](AI_ARCHITECTURE.md), use speech or typed replies at the door, when ordering, when finishing the order, when calling for the bill and when thanking the waiter. Submitting sends the reply for processing. The conversation checks intent and supports follow-ups. Continue becomes available when the objective is met. The three dialogue objectives count toward the nine challenges. The two scripted speaking turns can show pronunciation feedback on audio only. Scores never affect XP or progress. Switching to Mock retains committed lesson progress and clears live history.
