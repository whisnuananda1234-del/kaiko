# KAIKO

KAIKO is a standalone, mobile-first consumer Mandarin learning platform for adult beginners with its own brand. One business objective is to generate qualified leads for Bali Mandarin Academy (BAMA) Mandarin courses. KAIKO is neither BAMA’s official application nor its institutional website. It is separate from MANCA LMS.

[Open the dashboard](http://127.0.0.1:3000/) and choose **Start lesson** to try [Ordering Food at a Restaurant](http://127.0.0.1:3000/learn/restaurant). The Step 7 visit is a fully illustrated prototype pending teacher validation. Read the [learning module guide](docs/LEARNING_MODULE.md) for the exercise flow, content model and local scoring. See the [design system](docs/DESIGN_SYSTEM.md), [component preview](http://127.0.0.1:3000/design-system), [Pengyou profiles](docs/CHARACTER_SYSTEM.md) and [character preview](http://127.0.0.1:3000/characters).

## Demo behavior

Ayu starts at Beginner level 3 on a sample Friday with a five-day streak. The weekly tracker, level and previous unit are fixed examples. The hotel unit in Journey, vocabulary, listening, speaking and café roleplay are interactive. A first completion adds 10 demo XP. Lesson answers advance after Next. Clear the localStorage entry kaiko.dashboard.demo.1 to restore the starting state.

Progress stays in the browser when storage is available. The restaurant lesson saves separately under kaiko.lesson.2.restaurant. It uses temporary browser speech synthesis with local audio and text fallbacks. Café chat uses scripted choices. The five quick practice audio clips are local Windows Huihui synthesis samples for this prototype. Restaurant practice starts in Mock mode. Use localhost or HTTPS for recording. The optional Live AI mode sends submitted recordings for transcription and scripted pronunciation assessment. See [setup, privacy and limits](docs/AI_ARCHITECTURE.md) before enabling paid providers.

## Local development

The initial environment uses Node.js 24.14.0, npm 11.9.0 and Git 2.53.0 on Windows. From the kaiko directory, run the following commands.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [KAIKO locally](http://127.0.0.1:3000). Use the port printed by Next.js if 3000 is occupied. Stop the server with Ctrl+C. In PowerShell, use npm.cmd if script execution is restricted.

No environment file is required. [.env.example](.env.example) lists the optional provider and budget settings. Use an ignored .env.local for local values when integrations are approved.

## Verification

| Command | Purpose |
| --- | --- |
| `npm test` | Exercise the restaurant route and SDK with provider calls intercepted on Node 24 |
| `npm run lint` | Run ESLint with zero warnings allowed |
| `npm run typecheck` | Generate Next.js route types and check strict TypeScript without emitting files |
| `npm run build` | Produce the optimized Next.js build |
| `npm start` | Serve a completed production build |

The app uses Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4 via PostCSS. The lockfile pins the npm dependency tree. ESLint 9 is deprecated but matches the peer ranges of the installed React, import and accessibility plugins. Revisit the major version when those ranges support ESLint 10.

## Repository map

Shared UI lives in src/components. The following directories separate content, presentation and server logic.

| Path | Responsibility |
| --- | --- |
| src/app | Root dashboard, layout, global stylesheet and previews |
| src/dashboard | Mock activities, navigation, scene artwork and sample progress |
| src/content | Lesson catalog and unreviewed restaurant sample |
| src/learning | Lesson player, exercise evaluation, audio and local progress |
| src/pengyou | Character identities and empty class assignment list |
| src/server/ai/providers | Separate OpenAI and Azure Speech adapters |
| src/server/ai/context | Conversation history and instruction assembly |
| src/server/ai/retrieval | Approved BAMA source retrieval |
| src/server/ai/usage | Token accounting and configurable limits |

Supabase is planned for future persistence and authentication. No Supabase dependency or connection is required.

## Project documents

- [Contributor guidance](AGENTS.md)
- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [AI architecture](docs/AI_ARCHITECTURE.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
