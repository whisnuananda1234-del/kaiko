# San You Hao | 三友好

San You Hao is a standalone, mobile-first consumer Mandarin learning platform for adult beginners with its own brand. One business objective is to generate qualified leads for Bali Mandarin Academy (BAMA) Mandarin courses. San You Hao operates independently of BAMA’s institutional website and MANCA LMS.

[Open the dashboard](http://127.0.0.1:3000/) and choose **Journey** to see in-progress sections, search topics and filter by category. [Resto & Kuliner](http://127.0.0.1:3000/journey/restaurant) is the first complete staged experience. The [curriculum guide](docs/CURRICULUM.md) explains the 24-module BAMA catalog and which lessons are playable. All new lessons are pending professional Mandarin teacher validation. See the [restaurant visit](docs/LEARNING_MODULE.md), [design system](docs/DESIGN_SYSTEM.md) and [Pengyou profiles](docs/CHARACTER_SYSTEM.md).

## Learning and practice

Guests can explore with Ayu’s sample dashboard and browser-local progress. Sign in to sync lesson progress across devices, review learning history, and manage a profile. Use **Profile → Import guest progress** to copy your own existing browser progress. The legacy hotel review and four quick practice activities remain accessible through Journey and Practice.

Lessons start in Mock mode. Local recording and typed practice work without provider credentials. Optional Live AI is available to verified accounts when providers and durable account quotas are configured. It sends submitted recordings or text to configured providers. See [AI setup and limits](docs/AI_ARCHITECTURE.md). Café quick practice uses scripted choices.

## Local development

The initial environment uses Node.js 24.14.0, npm 11.9.0 and Git 2.53.0 on Windows. From the kaiko directory, run the following commands.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [San You Hao locally](http://127.0.0.1:3000). Open [the curriculum preview](http://127.0.0.1:3000/dev/curriculum) in development to inspect any module with temporary progress. Use the port printed by Next.js if 3000 is occupied. Stop the server with Ctrl+C. In PowerShell, use npm.cmd if script execution is restricted.

Guest mode works without an environment file. For accounts and cloud progress, configure the Supabase project and apply the SQL migrations using the [database setup guide](docs/DATABASE.md). Copy settings from [.env.example](.env.example) to an ignored `.env.local` for development.

## Verification

| Command | Purpose |
| --- | --- |
| `npm test` | Validate curriculum, provider adapters, progress transactions, quotas and row isolation on Node 24 |
| `npm run lint` | Run ESLint with zero warnings allowed |
| `npm run typecheck` | Generate Next.js route types and check strict TypeScript without emitting files |
| `npm run build` | Produce the optimized Next.js build |
| `npm start` | Serve a completed production build |

The repository and saved-progress identifiers retain their original names for compatibility. The app uses Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4 via PostCSS. The lockfile pins the npm dependency tree. ESLint 9 is deprecated but matches the peer ranges of the installed React, import and accessibility plugins. Revisit the major version when those ranges support ESLint 10.

## Repository map

Shared UI lives in src/components. The following directories separate content, presentation and server logic.

| Path | Responsibility |
| --- | --- |
| src/app | Root dashboard, layout, global stylesheet and previews |
| src/dashboard | Mock activities, navigation, scene artwork and sample progress |
| data/curriculum | Editable curriculum registry and new module content |
| src/content | Server content loader, stage metadata and the existing restaurant visit |
| src/learning | Lesson player, exercise evaluation, guest progress and cloud synchronization |
| src/account | Account presentation and profile settings |
| supabase | Reproducible database migrations, local setup and auth email templates |
| src/pengyou | Character identities and empty class assignment list |
| src/server/ai/providers | Separate OpenAI and Azure Speech adapters |
| src/server/ai/context | Conversation history and instruction assembly |
| src/server/ai/retrieval | Approved BAMA source retrieval |
| src/server/ai/usage | Token accounting and configurable limits |

## Project documents

- [Mac setup and closed-beta handoff](docs/HANDOFF.md)
- [Closed-beta baseline](docs/BASELINE.md)
- [Contributor guidance](AGENTS.md)
- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Curriculum](docs/CURRICULUM.md)
- [AI architecture](docs/AI_ARCHITECTURE.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Database and accounts](docs/DATABASE.md)
