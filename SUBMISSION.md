# SteelTutor — submission checklist for #BuildHybridAI 2026

Deadline: **Mon 30 Nov 2026 14:00 PT = Tue 1 Dec 2026 06:00 Shanghai**
Draft: https://devpost.com/software/steeltutor (started 25 Nov 2026 — a draft is NOT a submission)

## Quota (Sprint 3)

- A quota account unlocks billing-required features: image generation, cloud TTS, and
  Gemini 4 Hydrogen for Deep answers. Text inference runs on the free tier and does not
  need a quota account.
- SteelTutor's new features are written to work **without** those APIs too: Deep falls
  back Hydrogen → Flash → Flash Lite, image generation and photo analysis show a clear
  message in demo mode, and Listen falls back to browser speech synthesis.
- Devpost's reminder: submit what you have now, then keep editing until the
  deadline. Push the latest code; repo must be public with a license file.

## What changed in the advanced version (27 Nov 2026)

- Topics 6 → 12: added Coke Making, Direct Reduced Iron (DRI), Electric Arc Furnace
  (EAF), Continuous Casting, Corrosion, Fatigue — each with key facts and a 2-question quiz.
- Deep (cloud) now tries Gemini 4 Hydrogen first, falls back to Gemini 3.8 Flash, then 3.5 Flash Lite.
- Interactive simulations: every one of the 12 topics has a hands-on lab
  (`src/components/simulations/`) with controls, live readouts and a "Discovery Challenge";
  meeting the challenge marks the lab solved (+25 XP). They are simplified teaching models
  that run in the browser with no AI or network.
- Topic path navigation (`TopicPathNav`): a 4-stage learning pathway (Ironmaking,
  Steelmaking, Structure & Heat, Performance) with per-topic badges for visited, lab solved
  and quiz mastered, plus Prev/Next on the topic card.
- Image generation (`gemini-nano-banana-2.1`) per topic, labelled "Cloud · Imagen / Gemini image".
- Listen (TTS): cloud Gemini TTS first, browser speech synthesis fallback.
- Ask Anything: free-form metallurgy questions, Simple or Deep.
- Photo analysis: upload a microstructure/process photo, multimodal description.
- Calculators (tested): Carbon Equivalent (IIW), Ms and Ac3 (Andrews) — `npm run test:calc`.
- Progress: topics visited + total quiz score in localStorage, with a progress bar.
- Model update (27 Nov 2026): Gemini 2.5 models are deprecated/shut down (from 1 Dec 2026 requests auto-route to newer models) — code now uses gemini-4-hydrogen / 3.8-flash / 3.5-flash-lite, gemini-nano-banana-2.1 for images, gemini-3.8-flash-tts for Listen.
- Build verified: `npm run build` passes, `npm run lint` 0 warnings / 0 errors,
  `npm run test:calc` 8/8 checks pass, preview serves HTTP 200.
- **Not verified live yet:** actual Nano/cloud calls, image generation, cloud TTS and
  photo analysis — these need a Firebase config (from the quota project),
  the Chrome Prompt API flag, and the Nano download. Demo mode is verified working.

## Status as of 27 Nov 2026, evening (Shanghai)

- Firebase project + AI Logic (Gemini Developer API) + 35 APIs enabled: DONE.
- Web App SteelTutor created, config wired into local `.env` (gitignored, never committed): DONE.
- App Check: enforcement ON for AI Logic; code now initialises App Check with a
  reCAPTCHA Enterprise site key when set, otherwise a localhost debug token in dev
  builds (see src/lib/appcheck.ts). Production attestation still needs a site key.
- GitHub repo public with LICENSE: DONE — https://github.com/ahmadishamulayadyakmal/steel-tutor
  (head: App Check commit, 27 Nov).
- Firebase Hosting: site provisioned 27 Nov 17:13 — default URL https://fb-ailogic26vrt-3298.web.app (also fb-ailogic26vrt-3298.firebaseapp.com). Dashboard says "Waiting for your first release" — no code deployed yet.
- **Not verified live yet:** actual Nano/cloud calls, image generation, cloud TTS and
  photo analysis — these need the Chrome Prompt API flag and the Nano download.
  Demo mode is verified working.

## Remaining manual steps (only the owner can do these)

1. Chrome 139+ desktop: enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`,
   restart, let Gemini Nano download. Run `npm run dev`, verify Simple (Nano),
   Deep (cloud), Generate diagram, Listen and Photo analysis.
2. `firebase login` + `firebase deploy --only hosting` from the project folder
   (or deploy via the Firebase Console) to get the hosted URL.
3. Record the < 3 min demo video (script in DEMO_SCRIPT.md), upload to YouTube.
4. Fill in the Devpost submission (story, tech, testing instructions below) and hit
   Submit before Tue 1 Dec 06:00 Shanghai. A draft is NOT a submission.

## Suggested Project Story (paste into Devpost, adapt as needed)

**Inspiration:** Metallurgy students face dense textbooks and phase diagrams with no one
to ask. SteelTutor answers in plain English, on the device when possible.
**What it does:** Twelve core topics (ironmaking, steelmaking, heat treatment and
performance), each with key facts, a quiz and an interactive simulation lab with a discovery
challenge, linked by a learning-pathway navigator; Ask Anything for any metallurgy question;
per-topic diagram generation; Listen (spoken answers); photo analysis for
microstructures; and tested steel calculators (Carbon Equivalent, Ms, Ac3) with
weldability guidance. Simple answers run on-device via Gemini Nano; Deep answers use
cloud Gemini 4 Hydrogen. Progress (topics visited, quiz score) is tracked locally.
**How it was built:** Vite + React + TypeScript, Firebase AI Logic (`firebase/ai`,
Gemini Developer API backend, `prefer_on_device` hybrid mode), App Check. Deep tries
Gemini 4 Hydrogen first, then 3.8 Flash / 3.5 Flash Lite; image generation uses
`gemini-nano-banana-2.1`; TTS uses Gemini 3.8 Flash TTS with a browser speech fallback.
**Challenges:** Making the hybrid behaviour visible and honest (the UI labels where each
answer ran), keeping the app useful offline without a quota account, and making every
billing-required feature degrade gracefully instead of faking a result.
**What's next:** More topics from the series, and saving generated diagrams as repo
assets so they survive the quota account expiring.

**Testing instructions:** Open the deployed URL in Chrome 139+ desktop with the Prompt
API flag enabled. Pick a topic, ask a question with "Simple · on-device" (check the
on-device label), then "Deep · cloud". Try the lab on each topic page (adjust the controls until the challenge is solved), the
pathway bar, the quiz, the calculators (defaults are
AISI 4140: CE ≈ 0.53, Ms ≈ 330 °C, Ac3 ≈ 763 °C), "Generate diagram", "Listen", and
"Ask Anything". Upload a microstructure photo to test photo analysis.
No login needed; without a Firebase config the app runs in demo mode with bundled
summaries, calculators and progress.
