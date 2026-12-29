# San You Hao · Design system

[Dashboard](http://127.0.0.1:3000/) · [Components](http://127.0.0.1:3000/design-system) · [Pengyou](http://127.0.0.1:3000/characters) · [Local setup](../README.md)

## Character-led learning

Home leads with the next lesson and assigned Pengyou. The backdrop fills the entire card. Blur and tint it behind the text, keeping the guide and controls in focus. Home reports progress by activity. Keep the streak and quick practice in the same neutral and purple palette.

Journey uses a two-column topic grid on phones, three columns on tablets and up to four on desktop. Each tile has a small illustration and a larger, partially faded topic motif. Use the topic hue to tint the dark title, progress and arrow. Always show a labeled progress bar, including at 0%. Resto counts completed stages out of five.

Show up to three active topics as stacked files under Lanjut belajar, with a shallow centered notch. Leave these out of the eight-topic preview to avoid duplicates. Lihat semua, search and category filters use the full catalog in pages of twelve. Keep discovery available when no lesson has been started. Search and category selection work together.

Use overlapping file edges for stage lists across Journey details. Use Outfit 600 for stage titles and keep description weights lighter. A check and Ulangi mark completed stages, a purple action highlights the active stage, and a lock with text identifies unavailable stages. Reserve space below the controls so the next tab never covers a target.

Keep actions, counts, labels and Mandarin text in HTML. Dashboard activity names, XP and examples use local demo data where a real course record is unavailable. Feedback should describe the learner’s current action in plain language.

## Layout

- At 390 px, allow 18 px side margins. Lead with the current lesson, then the streak. Use two columns of practice activities, followed by the compact Journey preview. Keep Home, Journey, Practice and AI Chat in the bottom bar, clear of device insets.
- Below 361 px, reduce card padding and title size. Wider phones can fit a larger character and illustration. Keep the main action free of overlap.
- At 800 px, move navigation into the header. Give the current lesson the wider card beside the streak. Use four practice columns and keep the topic grid responsive. Cap content width at 1100 px.
- In Resto detail, retain the vertical stage sequence so descriptions can wrap. Mark completed, active and locked lessons with checks, play symbols and locks. Only completed and current lessons are selectable.
- Practice dialogs use a white surface, one prompt and one main follow-up action. Feedback includes text. The chat preview offers a choice of two replies and displays translations.

## Type and language

Use locally bundled Outfit Variable across the app, including the San You Hao wordmark. Use 400 for descriptions, 500 for card headings, 600 for page titles and primary actions, and 740 for the wordmark. Keep tracking close to the natural spacing of the face. Use Nunito as a fallback for glyphs outside Outfit’s coverage. Keep practice cards lightly tinted with fading activity motifs, and compose chat and account views with light panels and the shared purple accent.

Set Simplified Chinese in Microsoft YaHei, PingFang SC or Noto Sans CJK SC with a system fallback. Keep Hanzi, pinyin, Indonesian and English distinct. Use zh-Hans, zh-Latn, id and en language tags as appropriate. Check tone marks in phrases such as Nín hǎo and Wǒ yǒu yùdìng.

## Surfaces and colors

Use purple (`#6546B8`) for the dashboard, global navigation, profile, Pengyou gallery controls and primary actions outside learning. Use white (`#FFFFFF`) for sheets and navigation, light neutral paper for Home and Journey, and ink (`#24243E`) for general body text. Keep gradients subtle on illustrated surfaces.

| Learning stage | Primary | Secondary | Light surface | Pressed | Selected | Border | Text |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 · Purple | `#6546B8` | `#56399F` | `#F6F2FC` | `#462B85` | `#E9DFF9` | `#8C73BC` | `#50358E` |
| 2 · Blue | `#315FA5` | `#284F8A` | `#EEF4FC` | `#1E3E70` | `#DBEBFD` | `#6787B4` | `#244B82` |
| 3 · Orange | `#9A4E24` | `#85411B` | `#FCF4EC` | `#6B3417` | `#F8E4D2` | `#A67550` | `#753912` |
| 4 · Teal | `#226C70` | `#1B5B60` | `#EDF7F7` | `#15494D` | `#D5EEEF` | `#588889` | `#18555A` |
| 5 · Coral | `#A14360` | `#8A3651` | `#FCF1F4` | `#702B40` | `#F8DFE7` | `#B56E84` | `#812F49` |

- Put `data-stage` on the learning interface boundary using the module’s curriculum `stageId`. The scope stays in place across the intro, exercises, feedback and results. Each curriculum stage contains two modules. All restaurant story steps belong to Stage 3. Standalone quick practice uses the global brand palette. Stage 1 shares the KAIKO brand palette.
- Use `--accent-primary` for filled actions, progress fills and current path markers. Use `--accent-secondary` for primary hover and `--accent-pressed` for active states and button depth. Set action labels in white.
- Use `--accent-surface` for small supporting panels, `--accent-selected` for selected options and `--accent-border` for interactive outlines and path details. Pair selection with a clear border or icon. Use `--accent-text` for headers, labels, supporting controls and keyboard focus. Keep locked items neutral and recognizable by their locks.
- Keep semantic green and red in the shared feedback tokens. Use text and symbols for feedback alongside color. Successful path completion uses the stage palette and a checkmark. The active recording indicator uses semantic red.
- Preserve the illustration palette, including food, environments, objects and Pengyou costumes. Stage color identifies the learning context. Character identity and Sān Yǒu keep their own meaning.

Add future palettes in [stage tokens](../src/theme/stages.css), register their IDs and names in [stage configuration](../src/theme/stages.ts), and assign the ID in the [curriculum registry](../data/curriculum/index.json). Shared controls inherit the palette through CSS custom properties. The five-theme selector in the local [design system preview](http://127.0.0.1:3000/design-system) updates the component examples in place and resets on reload. It is separate from the learner’s course and progress.

Use a 4 px spacing scale, 12–14 px phone gutters between activities and 20 px desktop gaps. Use 12–15 px control corners, approximately 18 px for dashboard cards, and larger corners for sheets. Aim for a minimum 44 px target on frequently used controls.

## Artwork and components

- Render named actors with the manifest-backed [Pengyou](../src/components/Pengyou.tsx) component. Keep each PNG transparent and contained. The [character system](CHARACTER_SYSTEM.md) covers visual sources, casting and pose choices.
- Use the layered [world scene](../src/learning/WorldScene.tsx) for courtyards, parks, streets, stalls, cafés, hotels and stations. The [restaurant](../src/learning/Scene.tsx) has its own exterior and dining room. Frame the characters alongside doors, counters, lanterns, maps, menus, dishes, room keys or tickets that establish the activity.
- Use flat colors and consistent outlines in environments and props. Keep the original character palette, including costume colors. Leave open space for the two roles to read distinctly in paired scenes.
- [Shared UI](../src/components/ui.tsx) includes cards, progress, vocabulary, choice and feedback. [Practice activities](../src/dashboard/activities.tsx) include feedback, audio playback, optional self-recording and scripted conversation.

## Immersive lesson player

Use the [player](../src/learning/Player.tsx) for one action at a time. The persistent header carries exit, progress and mode. The current scene title, previous control and validation status sit just below it.

- Put the scene above the task on phones and tablets. From 820 px, place the scene and speaker beside the task within a 1020 px column. Align the primary action below the task. Give the interactive map room to show the route and labels.
- Put scenario dialogue next to its scene. Place coaching and answer feedback beside the learner’s controls. Keep Hanzi, tone-marked pinyin and Indonesian meanings legible at small widths. Support toggles keep their existing scaffolding.
- Let scene content mirror the task. The restaurant table changes when dishes are chosen and the receipt shows the resulting total. Shops show products and prices, hotels frame the desk or guest corridor, and the map keeps its destinations as accessible controls.
- Use brief entrance and response transitions with reduced-motion support. Pair selection, correct answers and retry states with explicit text or icons.

## Voice controls

Keep the speaking prompt, example playback and recorder together. Cue the learner with a speaking or listening pose and indicate permission and processing in the recorder. Show the elapsed time, an explicit stop control and the recording limit. Keep local playback, retry, submit and the Hanzi or pinyin fallback accessible.

For returned live feedback, show the transcript, goal status and tutor guidance clearly. Show pronunciation measurements only when the provider returns them. Surface an unavailable assessment as text. Mock mode records and plays back locally. The existing Live AI consent and usage controls apply to submitted speech.

## Verification

Check mobile, tablet and desktop layouts, including 320, 390, 768 and 1440 px. Inspect role separation, image proportions, control states, keyboard focus, answer feedback, progress and the responsive placement of captions. Target at least 4.5:1 for text and 3:1 for visible focus indicators and essential control graphics. Use the [curriculum preview](/dev/curriculum) in development to audit all ten modules without changing learner progress. Check resume, review and unlock separately through the production lesson entry points.
