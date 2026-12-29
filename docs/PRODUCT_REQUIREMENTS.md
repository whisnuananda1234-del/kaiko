# San You Hao product requirements

San You Hao (formerly KAIKO) is a standalone, mobile-first consumer Mandarin learning platform for adult beginners with its own brand. One business objective is to generate qualified leads for Bali Mandarin Academy (BAMA) Mandarin courses. San You Hao operates independently of BAMA’s institutional website and MANCA LMS. The planned learning mix is 70% structured learning and 30% flexible AI interaction. How to measure that mix is still open.

## Product direction

- Teach practical Mandarin, including hospitality situations, through structured material and interactive exercises.
- Support Hanzi, tone-marked pinyin, Indonesian and English. Preserve these representations separately so each can be presented as needed.
- Offer contextual AI conversation, grammar feedback and roleplay alongside structured study.
- Provide vocabulary and sentence audio, pronunciation practice and Mandarin tone practice. Tone-specific scoring depends on independent validation.
- Allow a class to have an assigned Pengyou with an approved personality, teaching approach and visual identity.
- Provide a path for interested learners to discover BAMA courses. The acquisition flow is undecided.

## Character sources and pending inputs

The [character system](CHARACTER_SYSTEM.md) records the supplied profiles, artwork and Sān Yǒu philosophy. Detailed teaching behavior, voices, class assignments, learning materials and course offers remain pending. The [closed-beta baseline](BASELINE.md) records the current visual system and its reference screens.

## Step 1 acceptance

The original root placeholder identified KAIKO. Step 4 replaces it with the learning dashboard. A clean npm installation supports local development, lint, type checking and production compilation without application credentials. Git tracks the project, configuration template and foundational documentation.

## Step 2 acceptance

Document an independent design system and inspect reusable components at /design-system on mobile and desktop. The initial design-system step excluded the dashboard and integrations.

## Step 4 acceptance

At the root, show level, streak, weekly activity, guided lesson progress, structured journey and four practice options. Use official art and fictional learner data. Provide mobile navigation and desktop adaptation. Keep AI conversation scripted and service integrations inactive.

## Step 5 acceptance

Complete one [unreviewed prototype lesson](LEARNING_MODULE.md) about ordering food. Include vocabulary, patterns, listening, five exercise formats, guided conversation, immediate feedback, retries and results. Preserve progress locally and surface it in Home and Journey. Use temporary browser audio and predefined character responses. Content approval and production speech remain pending.

## Step 6 · An immersive restaurant visit

Keep the existing dashboard, navigation, progression and official Pengyou assets. The current lesson follows a single restaurant visit from the door to an itemized example bill. Use a fully illustrated cartoon world for the location, people, food, objects and activities. Exclude photography, realistic portraits, photorealistic renders, stock imagery and emoji substitutes.

- Connect each task to an everyday purpose. Count guests, request a menu, recognize food, listen to a friend, choose a dish, construct and speak the order, specify chili preferences, order a drink, finish ordering and request the bill.
- Teach everyday Mainland Mandarin in small increments. Supply Simplified Hanzi, tone-marked pinyin, Indonesian meanings, usage notes and measure words. Reduce guidance over time and offer hints and optional reading support.
- Keep the waiter separate from Pengyou. Use predefined dialogue and carry choices forward into later scenes. The 70/30 structured and AI-assisted mix remains a direction for future releases. This prototype uses local branches only.
- Support browser microphone permission, timed capture, local playback and retry, local submission and a typed fallback. Exclude voice from scoring. Never derive pronunciation or tone feedback from a transcript.
- Label all materials pending teacher validation. Treat all new art, menu prices and audio as prototype examples. The receipt is a language activity only.

See [the restaurant visit](LEARNING_MODULE.md) for the acceptance journey, versioned progress and assessment boundaries.

## Step 7 · Optional live restaurant practice

Preserve all sixteen activities and the default mock experience. In the protected prototype, support five spoken or typed exchanges, contextual Pengyou hints and adjustable Mandarin playback. Keep transcription separate from scripted pronunciation feedback. Withhold tone scores. See [AI architecture](AI_ARCHITECTURE.md) for limits, test coverage and outstanding validation.

## Step 8 · Version 1 curriculum

The [curriculum](CURRICULUM.md) includes two modules in each of five stages, with the established restaurant visit in Stage 3. Keep the existing dashboard and navigation, and use the centralized stage theme on the path and in every module. Store completion, review and resume state in the browser. Development preview sessions allow inspection without changing learner progress. All content, visuals and teaching audio remain subject to professional validation before release.
