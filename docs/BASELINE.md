# Closed-beta baseline

San You Hao (三友好), formerly KAIKO, is an independent, mobile-first Mandarin learning brand for adult beginners. It helps learners practice everyday and hospitality Mandarin and gives interested learners a path to BAMA courses. The planned learning mix is 70% structured practice and 30% flexible AI interaction. Simplified Hanzi, tone-marked pinyin, Indonesian and English remain separate in lesson data.

## Visual reference in the app

| View | Route | Decisions |
| --- | --- | --- |
| Home | [Home](http://127.0.0.1:3000/#home) | Neutral canvas with purple controls. The lesson scene fills the card and fades behind copy. Pengyou stays sharp. The hero measures activities in the featured lesson. |
| Journey | [Journey](http://127.0.0.1:3000/#journey) | Two topic columns on mobile and up to four on desktop. Coordinated pastel cards use readable, darker text, a small illustration and a larger fading motif. Progress is visible from 0%. Up to three active topics appear as stacked folders, separate from the overview of up to eight other topics. Search and category filtering work together across the full catalog, with twelve results per page. |
| Resto & Kuliner | [Resto](http://127.0.0.1:3000/journey/restaurant) | Eating Out has five stacked stage folders with shallow center notches. Purple highlights the active stage. Labels and icons distinguish completed and locked stages. The Journey card counts completed stages out of five. |

All Journey details use the Resto header and stage folder patterns. Modules awaiting content use a muted card and availability label.

These implemented routes are the visual reference for future screens. Use Outfit Variable for the dashboard and section pages, with lighter descriptions and medium-weight card titles. Keep the official Qing Qing, Ping Ping and Ming Ming art and configured casting. Record unapproved character traits and philosophy associations as pending. See the [design system](DESIGN_SYSTEM.md) and [character system](CHARACTER_SYSTEM.md).

## Architecture and compatibility

- Keep Next.js App Router, React, strict TypeScript, Tailwind CSS and npm. Separate curriculum and lesson data, dashboard components, the player, Pengyou profiles and server providers. The public name is San You Hao. Repository, package and saved-progress identifiers retain their legacy names.
- The learning flow is section → stage, ordered from easier to harder → lesson. The BAMA workbook's four release phases and 24 catalog entries govern availability and access (6 free, 3 free testers, 15 premium). Release phases and stage order within a section are independent. Resto is the complete staged reference. Available starters in other sections have their own entry points. Curriculum entries awaiting implementation retain their labels.
- Use stable lesson and activity identifiers to preserve existing guest and cloud progress. Resto reuses the original lesson activities and progress keys. Completing a stage unlocks the next. Revisiting completed stages in Mock uses temporary progress. Supabase handles accounts, revisioned saves, guest import and learning history. Payment and premium entitlements remain future work. See the [curriculum](CURRICULUM.md), [Resto player](LEARNING_MODULE.md) and [database guide](DATABASE.md).
- Mock is the default learning mode. Live AI uses server-only credentials, configurable models and separate OpenAI and Azure Speech adapters. Account-level limits use durable reservations. Transcription and pronunciation assessment remain separate. Lexical tone scores require independent validation. Use approved BAMA materials for future retrieval. See the [AI architecture](AI_ARCHITECTURE.md).

Practice, scripted café chat, lesson screens, and account surfaces use the same Outfit family and light surfaces. The lesson player retains the existing stage accent colors and original learning visuals. The [handoff guide](HANDOFF.md) explains setup, verification and the path to closed beta.

## Next task

The profile links to Progres Belajar. The overview uses the existing guest or cloud lesson records. Topic percentages cover currently accessible lessons and XP reflects completed structured lessons. Signed-in profiles can also show recorded vocabulary, streak and weekly activity. First-run onboarding on Home includes optional questions and a skippable menu tour. Replay it from the dashboard profile. The handoff tracks remaining closed-beta work.
