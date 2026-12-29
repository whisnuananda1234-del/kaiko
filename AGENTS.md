# Working on San You Hao

Read the [closed-beta baseline](docs/BASELINE.md) for the current design and architecture. Read [product requirements](docs/PRODUCT_REQUIREMENTS.md), [AI architecture](docs/AI_ARCHITECTURE.md) and the [roadmap](docs/DEVELOPMENT_ROADMAP.md) before changing scope.

- Work only on the requested step. Follow [the design system](docs/DESIGN_SYSTEM.md). Preserve the independent San You Hao consumer identity. Keep BAMA corporate and MANCA LMS branding out of the UI. Preview fixtures stay outside learning content.
- Use npm and commit package-lock.json with dependency changes. Keep TypeScript strict and prefer App Router server components unless browser behavior is needed.
- Keep learning content, reusable assessment logic and Pengyou configuration independent of routes and provider SDKs. Preserve Hanzi, tone marks and both translation languages.
- Use only BAMA-approved characters, philosophy, instructions and learning materials. Leave missing information pending.
- Keep credentials and provider calls on the server. Never commit secrets or expose them through NEXT_PUBLIC_ variables. Update .env.example without real values when configuration changes.
- Before integrating a provider, verify exact identifiers, endpoints, locale support and account availability using official documentation. Obtain explicit authorization before paid calls.
- Keep transcription and pronunciation assessment separate. Withhold tone-specific scores pending independent Mandarin lexical tone validation.
- Run `npm run lint`, `npm run typecheck` and `npm run build` from the repository root. Report failures and any unverified behavior.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
