# Continue San You Hao

## 1. Open the project on a Mac

Paste this into a new Codex chat to bring it up to speed.

> Open https://github.com/whisnuananda1234-del/kaiko on branch main. Clone it if needed, or fast-forward the existing checkout. Set up Node.js 24 and npm, install from the lockfile, and start the app. Read AGENTS.md, docs/BASELINE.md and docs/HANDOFF.md before editing. Review Progres Belajar in the profile, then continue with first-run onboarding.

For a first checkout, open Terminal and run these commands individually. Use a GitHub account with access if GitHub prompts. The same commands work in the VS Code terminal.

```sh
git clone https://github.com/whisnuananda1234-del/kaiko.git
cd kaiko
node --version
npm ci
npm run dev
```

Use Node.js 24. Install the matching macOS version from [Node.js](https://nodejs.org/en/download) or ask Codex to set up Node 24 if the version command fails or reports a different major version. Open [localhost:3000](http://localhost:3000) or the URL printed by Next.js. Press Ctrl+C in the terminal to stop the server.

For an existing checkout, check for local changes with `git status --short`, preserve any edits and update with `git pull --ff-only origin main`. Run `npm ci` after pulling.

## 2. Review the working baseline

1. Open [Home](http://localhost:3000/#home). Check the full-width scene behind the hero copy and the official Pengyou artwork.
2. Open [Journey](http://localhost:3000/#journey). Try search, category filter and the full catalog. Start a lesson and return to check the active folder and progress.
3. Open [Resto & Kuliner](http://localhost:3000/journey/restaurant). Play the five stages in Mock mode. Check that each unlocks the next and that replay preserves saved progress. Open Shopping independently.
4. Open [Practice](http://localhost:3000/#practice), [AI Chat](http://localhost:3000/#chat), the [Pengyou gallery](http://localhost:3000/characters), and [Sign in](http://localhost:3000/auth). Check Outfit, light surfaces, purple controls and character artwork on phone and desktop.
5. Guest progress is browser-local. For sign-in, profile settings, history and sync across devices, follow the [database guide](DATABASE.md). Copy variables from [the example](../.env.example) to an ignored local environment file. Use [AI setup](AI_ARCHITECTURE.md) for authorized provider testing. Mock runs without provider keys.

## 3. Continue toward closed beta

1. Review [Progres Belajar](http://localhost:3000/account/progress) with a fresh browser and after completing a Resto stage. Verify guest progress, resume and signed-in metrics when the account service is configured.
2. Verify the first-run introduction and optional questions in a fresh browser. Skip or finish the tour, reload Home, and replay it from the dashboard profile menu. The answers and completion marker stay in that browser. The tour currently highlights Home, Journey, Practice and the profile.
3. Extend the section → stage → lesson structure to the other topics. Follow the BAMA workbook's 24 entries and free, tester and premium split. Keep free starters independent and stage difficulty ordered within each topic. Preserve stable progress keys. Use Resto as the completed reference.
4. Complete and validate the remaining learning content with a Mandarin teacher. Label unreviewed material. Keep suggested additions such as anatomy, fruit and family vocabulary in planning until placed in the curriculum.
5. Review account sync and the optional Live AI and voice flows in a configured test environment. Verify real provider behavior and quotas before enabling live access. Treat transcription and pronunciation assessment as separate signals.
6. Review retention and upgrade flows against the approved access plan. Confirm how premium entitlements, course referrals and any payments should work before shipping them.
7. Before inviting testers, run the checks below, walk through onboarding and at least one full learning journey, and test returning users, account sync and locked content. Record which content, account services and provider paths were exercised.

## 4. Closed-beta readiness

The workbook catalog has 24 entries. All 24 now link to prototype lessons. See [the workbook review](WORKBOOK_REVIEW.md) for the draft mapping and coverage gaps. Social Life also has a standalone conversation exercise. Existing lessons can cover only part of a workbook objective. Review each objective with BAMA before marking a module complete. Start with the free and tester entries so testers can try a complete path.

| Area | Release work |
| --- | --- |
| Curriculum | Fill the missing entries, check difficulty progression within each topic and have a Mandarin teacher verify the learning content. |
| Accounts | Configure the closed-beta Supabase project and verify sign-in, guest import, cross-device progress and private history. |
| Live practice | Verify the enabled providers, quotas and speech quality in an authorized test environment. Mock is available for rehearsal. |
| Premium and referral | Confirm what beta testers can access, what a real upgrade grants and how learners reach BAMA courses. |
| Final regression | Check the full first-run and return journeys, Resto through results, independent free starters, locked content and account recovery. |

## 5. Verify and share an update

Run these commands from the project directory.

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Check 320, 390, 768 and 1440 px in the browser. Use the routes and flows above as a regression checklist. Review the Git diff and exclude local credentials and browser-only artifacts. Commit verified changes and push through the repository's GitHub workflow. Confirm the remote branch points to the intended commit before moving between computers.
