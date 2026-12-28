# KAIKO database and accounts

KAIKO uses Supabase Auth and PostgreSQL. Version 1 lesson content remains in [data/curriculum](../data/curriculum) and [the restaurant module](../src/content/restaurant.ts). SQL seeds describe the five stage IDs, ten module slugs and activity counts. Keep these aligned when making future curriculum migrations. The database does not supply the lesson text.

## Local setup

Install Node.js 24, npm, the Supabase CLI and a supported container runtime. From the repository root, run the following commands.

```sh
npm ci
supabase start
supabase migration up --local
supabase status
npm run dev -- --hostname 127.0.0.1
```

Copy the local API URL and publishable key from `supabase status` into the ignored `.env.local` before starting Next.js. Use the local secret key for AI quota testing. Keep `AI_ENABLED=false` for account and database testing. The local Auth settings require email verification and load the email templates from [supabase/templates](../supabase/templates). Open the local mail inbox URL shown by the CLI to receive verification and reset messages.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key for authentication and user-scoped access |
| `SUPABASE_SECRET_KEY` | Server-only key for durable AI accounting and provider assessment storage |
| `KAIKO_APP_ORIGIN` | Canonical app URL. Set its HTTPS origin in hosted deployments to enable secure session and recovery cookies |
| `AI_ENABLED` | Enables configured Live AI for authenticated users. Defaults to false |
| `AI_REQUEST_LIMIT`, `AI_CONVERSATION_LIMIT`, `AI_BUDGET_WINDOW_SECONDS` | Per-account total requests, conversation and hint requests, and rolling window |
| `AI_TRANSCRIPTION_SECONDS_LIMIT`, `AI_ASSESSMENT_SECONDS_LIMIT`, `AI_SYNTHESIS_CHARACTERS_LIMIT` | Per-account transcription, assessment and synthesis limits |
| `AI_TOKEN_BUDGET`, `AI_MAX_CONTEXT_TOKENS`, `AI_MAX_OUTPUT_TOKENS` | Token quota and per-request reservation |

Provider keys, model options and optional estimation rates are in [.env.example](../.env.example). The publishable key can be public. Keep the Supabase secret and all provider credentials on the server.

## Hosted setup

Link to the intended project using an authorized Supabase CLI login and database access. Review migrations before applying them.

```sh
supabase link --project-ref YOUR_PROJECT_REF
supabase migration list
supabase db push --dry-run
supabase db push
```

Set the Authentication Site URL to the deployed app’s HTTPS origin, configure allowed redirect URLs for the intended environments, and keep email confirmation enabled. Paste the supplied HTML into the **Confirm signup** and **Reset password** templates. Configure an SMTP sender for real learner email delivery. Check the app URL used in the received links. Project linkage and migrations require database access beyond a publishable key. [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates) · [Supabase CLI local development](https://supabase.com/docs/guides/local-development/cli/getting-started)

## Authentication

Registration uses email, password and display name. The confirmation route exchanges the email token hash for an SSR session through Supabase. Password recovery opens a verified recovery session and a short-lived, HTTP-only marker tied to the user. The password update route requires both. Login and logout use the current browser’s session. The Next.js Proxy refreshes session cookies. Protected pages and API handlers verify the user server-side and require a confirmed email. Account pages and usage responses are private. [Supabase SSR client setup](https://supabase.com/docs/guides/auth/server-side/creating-a-client) · [Supabase password recovery](https://supabase.com/docs/guides/auth/passwords) · [Next.js authentication](https://nextjs.org/docs/app/guides/authentication)

Guests can use the existing lessons, local practice and scripted chat. Signed-in learners can import their own guest lesson data from **Profile → Import guest progress**. The browser retains the original guest progress. This opt-in prevents automatically copying progress from a shared browser into the first account that signs in.

## Schema and progress

| Tables | Purpose |
| --- | --- |
| `profiles`, `auth.users` | Display name, proficiency, goals, preferred learning language and account companion. Auth supplies verified email and creation date |
| `stages`, `modules` | Ordered catalog metadata for V1; stage completion is derived from the stage’s module completions |
| `module_progress`, `module_completion` | One versioned resume snapshot and one lifetime completion per learner and module |
| `activity_progress`, `learning_sessions` | First completion per stable activity and a history entry when a learner advances or completes a module |
| `vocabulary_progress`, `learning_streaks` | Unique practiced Hanzi entries and one UTC practice date per learner |
| `assessment_results`, `ai_usage_records` | Provider assessment results for scripted audio, with request-linked quotas and accounting |

A save transaction versions the resume record and publishes the associated activity, vocabulary, history and completion changes together. Previous activity and review remain available. Version 1 activities use authored exercise keys where available and fixed ordinal IDs elsewhere. Import retains the further-reaching resume snapshot and any prior completion. A guest import is labeled with its import date and adds no historical streak days. Account profile preferences are stored for future personalization. The authored lesson guides and translations still follow the curriculum.

Each device loads the latest progress when opening KAIKO or refocusing an idle tab. Cloud saves are serialized and checked by revision. If two devices diverge, the app retains the snapshot with more finished activities. For a tie, the saved cloud version takes priority. Failed writes stay queued in the active browser tab, with retry on reconnection or from the status message.

## Security and usage

All public tables use Row Level Security. The catalog can be read by guests. Private tables are scoped to `auth.uid()`. Profile writes use user-specific policies. The progress transaction derives the actor from the verified database identity, and the Next.js handler validates against the authored lesson. The AI reservation and settlement functions grant execution only to the server service role. They reserve usage transactionally before calling providers and reject duplicate, over-limit and out-of-origin requests. [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)

Conversation tokens come from provider response metadata when available. Speech seconds and synthesized characters are measured from submitted input. Prices estimate cost separately and can be partial. If a usage record cannot be finalized, its reservation remains counted for the duration of the quota window. KAIKO stores no raw voice recordings or full conversation transcripts in PostgreSQL. Assessment history stores only returned scores and word-level assessment details.

## Testing

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

The automated suite runs the real app migrations on isolated PostgreSQL via PGlite, with Supabase’s roles and identity context emulated. It checks the curriculum seeds, RLS, duplicate imports, revisions, completion, usage limits and provider result handling. [PGlite documentation](https://pglite.dev/docs/)

Against a local Supabase stack, register a learner and open the verification link from the inbox. Reload, sign out and sign in again. Request a password reset, open its link and verify the new password. Make guest progress in a fresh browser, sign in and import it twice. Open the same account in another browser and confirm it resumes at the saved activity. Examine profile, history, vocabulary and stage progress. Sign in as a separate learner and verify their history starts empty. Temporarily stop local API access and verify the page reports a save failure and retries when the API returns. Recheck the Mock lesson path, typed responses and microphone playback. Use provider doubles for Live AI testing unless paid calls have been explicitly authorized.

Use `supabase db reset --local` only on a disposable local database. It recreates the database from migrations and deletes local test records.
