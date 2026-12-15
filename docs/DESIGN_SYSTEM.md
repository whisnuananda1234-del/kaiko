# KAIKO design system · Step 8

[Dashboard](http://127.0.0.1:3000/) · [Components](http://127.0.0.1:3000/design-system) · [Pengyou](http://127.0.0.1:3000/characters) · [Local setup](../README.md)

## Character-led learning

The dashboard uses a white canvas, rounded type and vivid scenes. KAIKO has its own navigation, characters and learning sequence. The current direction supersedes the earlier editorial and folded-paper treatments.

Each illustration tells the learner what happens next. The current module card shows its scenario and configured Pengyou. Qing Qing stands at the restaurant counter beside a bowl of noodles when that visit is featured. The featured action changes from Start lesson to Continue and then Results. Journey shows the five-stage path and retains the original hotel vocabulary review. Ping Ping flies across the streak card above the seven-day tracker. Ming Ming appears beside the café conversation. Vocabulary, listening and speaking have individual flashcard, headphone and microphone drawings. Keep titles, counts, progress and actions in HTML.

The dashboard placements, activity names, XP and teaching examples are mock data. They establish no official class assignments, character voices or philosophical associations. Keep progress feedback concise and specific to the activity. Use learner-facing instructions without invented Pengyou quotations.

## Layout

- At 390 px, allow 18 px side margins. Put the streak above the current lesson. Use two columns of practice activities, followed by the vertical journey. Keep Home, Journey, Practice and AI Chat in the bottom bar, clear of device insets.
- Below 361 px, reduce card padding and title size. Wider phones can fit a larger character and illustration. Keep the main action free of overlap.
- At 800 px, move navigation into the header. Lead with the current lesson beside the streak. Use four practice columns and a horizontal lesson path. Cap content width at 1100 px.
- In the expanded Journey view, retain the vertical sequence so lesson descriptions can wrap. Mark completed, active and locked lessons with checks, play symbols and locks. Only completed and current lessons are selectable.
- Practice dialogs use a white surface, one prompt and one main follow-up action. Feedback includes text. The chat preview offers a choice of two replies and displays translations.

## Type and language

Use the locally bundled Nunito variable family, including the provisional KAIKO wordmark. Use weights of 900–1000 for the wordmark and activity titles, 800–900 for buttons and 600–700 for supporting copy. At 390 px, section titles are approximately 20 px, activity names 16 px and card details 12–14 px. Keep display headings compact.

Set Simplified Chinese in Microsoft YaHei, PingFang SC or Noto Sans CJK SC with a system fallback. Keep Hanzi, pinyin, Indonesian and English distinct. Use zh-Hans, zh-Latn, id and en language tags as appropriate. Check tone marks in phrases such as Nín hǎo and Wǒ yǒu yùdìng.

## Surfaces and colors

Use KAIKO purple (`#6546B8`) for the dashboard, global navigation, profile, Pengyou gallery controls and primary actions outside learning. Use white (`#FFFFFF`) for the canvas and sheets, light neutral paper (`#F6F7FB`) for supporting surfaces and ink (`#24243E`) for body text. Let the practice illustrations distinguish activities on a shared white card surface. Keep interface surfaces flat.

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

Use a 4 px spacing scale, 12–14 px phone gutters between activities and 20 px desktop gaps. Use 12–15 px control corners, 20–24 px activity corners and 26 px sheets.

## Artwork and components

- [Pengyou](../src/components/Pengyou.tsx) accepts a profile, optional pose, compact size, scene treatment and decorative flag. A missing pose falls back to the original artwork. Use the supplied artwork without altering costume, color, expression or proportions.
- [Silhouettes](../src/pengyou/silhouettes.css) follow the original PNG contours at their intrinsic aspect ratios. Keep each source unchanged. Give future non-transparent poses their own silhouette key and matching CSS rule. Transparent variants need no mask.
- [Scene artwork](../src/dashboard/art.tsx) layers the desk, window, clouds and practice objects with the original artwork. Use decorative mode when adjacent text already identifies the task. Preserve accessible names for controls.
- [Shared UI](../src/components/ui.tsx) includes cards, progress, vocabulary, choice, feedback, navigation and bubble components. [Practice activities](../src/dashboard/activities.tsx) demonstrate feedback, audio playback, optional self-recording and the scripted conversation.

## Immersive lesson player

Use the [player](../src/learning/Player.tsx) for one action at a time. The persistent header contains an exit, a progress bar and the current position. Keep the scene title, previous activity control and pending teacher validation label at the top. Use a single primary action in the active stage color within thumb reach.

- At 390 px, place the illustration above the task with 5% side gutters. Anchor a waiter’s line directly to the scene. Place optional guidance beside the Pengyou. Allow scrolling on short screens and keep feedback clear of the footer.
- At 820 px and above, position the scene and speaker beside the activity. Center the pair within 1020 px and align the action under the task. Keep the page white and avoid nested panel backgrounds.
- Let the artwork explain the action. Opening the menu reveals named items, choosing a dish changes the sentence and the table, and the receipt reflects both diners’ choices. Prices and order details remain readable in HTML.
- Use Simplified Hanzi as the first line. Give tone marks vertical space, keep Indonesian meanings secondary and label pinyin and meaning switches. Start with both visible and reduce support during the final exchange. Pair checks and corrective colors with explicit feedback and retry controls.
- Use a short entrance transition and a recording pulse. Respect reduced motion. Give the learner a timer, an explicit stop action, local audio controls and an option to type. Live feedback sits beside the target with a transcript, word-level guidance, a revised sentence and retry suggestion when supported. Hide all unavailable measures.

## Cartoon illustration standard

All environments, restaurant objects, characters, customers and food use illustrated forms. Exclude photographs, photographic textures, photorealistic humans, stock imagery, emoji illustrations and mixed visual styles. Preserve the approved Pengyou PNG files. The waiter is a separate illustrated scenario role.

[Scene](../src/learning/Scene.tsx) layers an entrance, hanging lanterns, seated diners, counter, server and selected items in a shared 480 by 280 coordinate system. [Food](../src/learning/Food.tsx) reuses the same objects in menu, matching and serving views. Keep rounded silhouettes, deep plum outlines, red and gold lighting, teal accents and flat shadows. New SVGs are temporary prototype art. Review their style and scale before production.

## Verification

Check 320, 390, 535, 768, 800, 1024, 1280 and 1440 px widths. Inspect the character silhouettes, penultimate and final days of the week, lesson progress, navigation and selected task. Check each palette in the component preview. Target at least 4.5:1 for text and 3:1 for visible focus indicators and essential control graphics. Verify keyboard and pointer selection, incorrect answers, resume after reload, review and the next lesson unlock. Test each clip and both microphone-available and unavailable behavior. Mock progress belongs only to the local browser. The header distinguishes Mock from Live AI. In Mock, recordings stay local. In Live AI, disclose paid data transfer before activation. Keep the waiter’s response in the scene and Pengyou’s feedback beside the learner’s reply. Provide 1× and 0.75× playback, an explicit submit action and a visible fallback on failure.

## Step 8 scenario illustrations

Use the shared [world scene](../src/learning/WorldScene.tsx) for contextual variations across the courtyard, park, street, stalls, hotel, café and station. The original restaurant visit retains its own scene renderer. Maps, selected objects, room slips and tickets support the current task. Keep navigable map targets and scenario details in HTML. This preserves keyboard access and lets instructions and translations wrap on mobile.
