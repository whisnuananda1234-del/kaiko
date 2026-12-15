# KAIKO lesson AI and voice · Step 8

All ten [curriculum modules](CURRICULUM.md) start in **Mock** and work without provider credentials. Optional Live AI is available for the configured speaking and dialogue activities. The dashboard and café quick practice remain local. The learning material and generated responses are pending teacher validation.

## Enabling the prototype

1. Use Node 24, run `npm ci` and work on localhost or a trusted HTTPS origin. Copy [.env.example](../.env.example) to the ignored `.env.local` if it does not already exist. Keep provider secrets on the server. Never prefix them with NEXT_PUBLIC_.
2. Supply OPENAI_API_KEY, AZURE_SPEECH_KEY and AZURE_SPEECH_REGION. Use the short Azure resource region, for example eastasia. Check model access, Speech resource capabilities, regional voices and provider spending limits in the respective accounts.
3. Set AI_PROTOTYPE_TOKEN to a separate random secret of 32–180 printable ASCII characters without spaces. One local generation command is `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Share only this temporary prototype secret with authorized testers. Rotate it between test groups.
4. Review rates and quotas below. Set AI_ENABLED=true only for authorized live use and restart the Next server. Missing keys, an invalid token or unsupported voice name leave live mode unavailable.
5. Open [the visit](http://127.0.0.1:3000/learn/restaurant), select **Mock** in the header and enter the prototype secret. Unlock checks access locally on the server. Live AI turns, hints and audio can incur charges, including automatic playback of the waiter’s response. The **Live AI** menu shows the latest shared usage snapshot and a switch back to Mock. Reloading also clears access. Set AI_ENABLED=false and restart to disable the route for everyone.

Step 7 and Step 8 used mocked provider calls for verification. Catalog availability and SDK compatibility were checked on 14 December 2026. Account entitlement, resource region, latency, speech quality and actual billing remain unverified.

## Provider boundaries

The browser uses [Live.tsx](../src/learning/Live.tsx) and [typed lesson data](../src/learning/interaction.ts). Only [the Node route](../src/app/api/restaurant/route.ts) invokes [provider adapters](../src/server/ai/providers). The official OpenAI JavaScript SDK is locked at 7.74.0. The installed types and mocked SDK requests cover both operations. Azure uses server-side REST requests with the resource key. Provider responses never become HTML.

| Adapter | Defaults and verified contract |
| --- | --- |
| conversation.ts | OPENAI_TUTOR_MODEL defaults to [gpt-6.2-sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol). The SDK sends text to POST /v1/responses using [strict JSON schema](https://developers.openai.com/api/docs/guides/structured-outputs) and store=false. No tools or provider conversation IDs are used. |
| transcription.ts | OPENAI_TRANSCRIPTION_MODEL defaults to [gpt-transcribe](https://developers.openai.com/api/docs/models/gpt-transcribe). The SDK sends WAV to [POST /v1/audio/transcriptions](https://developers.openai.com/api/docs/guides/speech-to-text) with languages=["zh"]. Other compatible models must support language="zh" and return text. No reference sentence or expected answer is supplied. |
| synthesis.ts | AZURE_SPEECH_VOICE defaults to zh-CN-XiaoxiaoNeural. AZURE_WAITER_VOICE optionally overrides it for the waiter. Use a [supported Mainland Mandarin neural voice](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support). The [regional TTS endpoint](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-text-to-speech) receives escaped SSML and returns 24 kHz mono MP3. |
| pronunciation.ts | The [short audio REST endpoint](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-speech-to-text-short) uses zh-CN, detailed results and a base64 JSON Pronunciation-Assessment header. Only guided voice turns use the server-selected reference. The request asks for word granularity, comprehensive assessment and a hundred-point scale. |

Check documentation, pricing and test the contract again before changing models. The lightweight and real-time model variables remain unused. There is no streaming, external retrieval, database or payment integration.

## Guided and flexible practice

Across 97 activities, 32 support optional Live AI exchanges. Each new module has two speaking activities and one flexible dialogue. In the restaurant visit, eleven activities remain guided and five permit spoken or typed replies. The guest asks for a table (1), orders the chosen dish (8), finishes ordering (13), requests the bill (15) and thanks the waiter (16). The roleplay can ask a follow-up and the learner can retry. Understanding a reply and satisfying the objective are separate decisions.

- The server resolves the step, registered module ID, stage, scenario, learner and partner roles, level, objective, vocabulary and expected outcome from the [curriculum loader](../src/content/lessons.ts). It also resolves committed selections, prior vocabulary, patterns and curated alternatives. It checks each submitted choice against that stage. Prior guest and waiter lines are bounded, untrusted data. The browser keeps up to six turns in memory, discards later stages on backtracking and clears history on exit, reload or return to Mock.
- One structured response separates the Mandarin waiter from the Indonesian tutor. The waiter stays in the scene. Pengyou gives short encouragement and optional grammar, vocabulary and situation-specific guidance. Alternative expressions and waiter lines include Simplified Chinese, pinyin and Indonesian. An explicit hint request produces only tutor guidance.
- The server reads the [profile](../src/pengyou/profiles.ts) for the configured scene or tutor override. Qing Qing guides most stages, Ming Ming covers listening and Ping Ping supports the closing thanks. These are temporary lesson placements. The common tutor instruction uses only existing identity and trait fields. No new official personas, voices, class assignments or philosophical mappings are defined.
- Runtime checks reject incomplete responses, invalid types, extra fields, contradictory flags, malformed Mandarin phrases and excessive text. Invalid replies yield a retry message. The schema cannot guarantee linguistic accuracy. Learner history is client supplied and unsuitable for high-stakes grading.

## Recording, playback and assessment

Recording starts only on a learner action. Stop, listen locally, discard, retry or type. Submit decodes the browser recorder format with Web Audio, mixes channels and resamples to 16 kHz mono 16-bit PCM WAV. The server checks the RIFF header, length, sample format, 0.25–25 second duration and a basic audibility threshold. Empty transcripts and obvious silence prompt another attempt. Background sounds may still be misrecognized.

Voice notes go to OpenAI transcription first. The returned words appear unchanged, separately from suggested corrections. For scripted speaking activities, including restaurant steps 8 and 15, the same audio also goes to [Azure Pronunciation Assessment](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment) alongside the trusted reference, in parallel with the tutor request. The screen shows only returned, in-range accuracy, fluency, completeness and word results. An unavailable assessment leaves the language response usable. Free speech, typed replies and Mock get no pronunciation grade. Pronunciation never affects XP.

**Lexical tone scores are withheld.** A transcript, pinyin or general pronunciation score cannot establish tone accuracy. Before exposing any such metric, independently compare representative learner recordings against qualified Mandarin judgments across individual tone contrasts and connected speech. Document error patterns and agree on acceptance criteria.

Live playback asks for Azure audio for lesson vocabulary, sentences and dialogue. Fixed lines are cached in memory by region, voice and text, up to 96 entries per process. The server permits only fixed lesson text and up to 128 hashes of validated generated lines for ten minutes. Generated MP3s are reused by the mounted player. Speed changes between 1× and 0.75× are local. If playback is blocked, tap to replay. Device Mandarin speech, bundled clips when present and readable text provide fallbacks.

## Access, privacy and limits

GET /api/restaurant reports only whether configuration is present. Every POST checks the browser origin against the request scheme and host and compares a bearer secret on the server. Keep reverse proxy host and scheme consistent. The JSON body is capped at 1,080,000 bytes. Actions are unlock, turn, hint and audio. The endpoint path is retained for compatibility. A module ID scopes activity context and authorized audio. Requests without an ID use the original restaurant module. The browser cannot choose a provider URL, reference, prompt, model or voice ID. Inputs use strict field lists and short bounded strings. Use a private, single-process prototype deployment.

The browser holds access, recent turns and recordings in memory. Leaving an activity releases microphone tracks and temporary recording URLs. Local storage retains only lesson state. KAIKO does not log secrets, raw recordings or transcripts. Responses use private, no-store caching. Live providers process submitted content under their own account policies. Check retention terms and disable body and authorization logging at any proxy. Cancelling an in-flight operation cannot reverse a charge already incurred.

| Server setting | Default | Effect |
| --- | --- | --- |
| AI_REQUEST_LIMIT | 40 | Shared requests per window including hints, turns and playback requests, even fixed audio cache hits. A turn can use several services. |
| AI_BUDGET_WINDOW_SECONDS | 3600 | Fixed window per process. Restart or another instance has separate counters. |
| AI_HISTORY_TURNS | 4 | Keep 0–6 previous exchanges. Drop oldest first when necessary. |
| AI_MAX_CONTEXT_TOKENS | 6000 | Conservative UTF-8 byte estimate for instructions, schema and input with framing allowance. |
| AI_MAX_OUTPUT_TOKENS | 1200 | Responses output limit, including reasoning. |
| AI_TOKEN_BUDGET | 60000 | Reserve the context and output ceilings before transcription or tutoring. Reconcile against reported tutor tokens. Missing usage keeps the reservation until reset. |
| AI_TIMEOUT_MS | 20000 | Shared upstream deadline for each request. Automatic SDK retries are disabled. |

A window remembers request IDs and rejects duplicate submissions or the same payload already in flight. At most four requests run concurrently. Speech counts use submitted seconds and synthesized characters. Usage estimates apply AI_INPUT_USD_PER_M and AI_OUTPUT_USD_PER_M per million tutor tokens ($2 and $10 for the default model), AI_TRANSCRIBE_USD_MIN per minute ($0.0045 for the default model), AI_PRONUNCIATION_USD_HOUR per hour and AI_TTS_USD_PER_M per million characters. Set Azure rates from the actual resource. Missing rates or unknown token counts yield a partial estimate. Caching discounts, rounding, failed calls and account tiers can change invoices. These controls cannot enforce an account-wide dollar cap. Use provider-side spending controls. Public deployment needs per-user access and shared, durable quotas.

## Verification

Run `npm test` on Node 24. The tests replace fetch before loading the route and supply dummy credentials. They exercise SDK serialization, all 16 restaurant contexts, all ten module configurations, three tutor selections, response validation, transcription, pronunciation separation, caching, malformed audio, provider failures, missing credentials, duplicates and quotas. Run `npm run lint`, `npm run typecheck` and `npm run build` as well.

For browser checks, follow both main-dish branches, deny or cancel the microphone, submit a voice note, try text and retry after an error. Confirm waiter audio, slower playback, hints, no pronunciation result on free speech, a separate result on guided speech, completion and dashboard credit. Use provider doubles by default. A paid smoke test requires separate explicit authorization and a configured account.

