# SteelTutor — submission checklist for #BuildHybridAI 2026

Deadline: **Mon 30 Nov 2026 14:00 PT = Tue 1 Dec 2026 06:00 Shanghai**
Draft: https://devpost.com/software/steeltutor (started 25 Nov 2026 — a draft is NOT a submission)

## Quota (Sprint 3) — status as of Fri 27 Nov 2026, 16:31 Shanghai

- **Account received.** Google Cloud project "Firebase AI Logic 3-3298", Project ID
  `fb-ailogic26vrt-3298`, Project number 188731564157. Valid about 4 days from Fri 27 Nov,
  for this project only. (Whether the Didit check was completed before the Thu 26 Nov
  02:00 deadline was never confirmed in chat — the account arrived anyway.)
- Console check 27 Nov 16:36 (read-only, nothing changed): 30 APIs enabled, including
  Gemini for Google Cloud API (only one with traffic: 1 request, 0 errors) and Gemini
  Cloud Assist, plus BigQuery and Cloud Storage. **Not enabled:** Vertex AI, Generative
  Language API (Gemini API), Firebase AI Logic/Management, Cloud Text-to-Speech, any
  image-generation API, Cloud Run. Billing enabled, linked to "TI Cloud -> Operations ->
  DevRel (low reputation)"; quotas 0% usage. Ahmad agreed to enable the needed APIs.
- SteelTutor's new features are written to work **without** those APIs too: Deep falls
  back Pro → Flash, image generation and photo analysis show a clear message in demo
  mode, and Listen falls back to browser speech synthesis.
- Devpost's reminder (25 Nov): submit what you have now, then keep editing until the
  deadline. Push the latest code; repo must be public with a license file.

## What changed in the advanced version (27 Nov 2026)

- Topics 6 → 12: added Coke Making, Direct Reduced Iron (DRI), Electric Arc Furnace
  (EAF), Continuous Casting, Corrosion, Fatigue — each with key facts and a 2-question quiz.
- Deep (cloud) now tries Gemini 2.5 Pro first, falls back to Gemini 2.5 Flash.
- Image generation (`gemini-2.5-flash-image`) per topic, labelled "Cloud · Imagen / Gemini image".
- Listen (TTS): cloud Gemini TTS first, browser speech synthesis fallback.
- Ask Anything: free-form metallurgy questions, Simple or Deep.
- Photo analysis: upload a microstructure/process photo, multimodal description.
- Calculators (tested): Carbon Equivalent (IIW), Ms and Ac3 (Andrews) — `npm run test:calc`.
- Progress: topics visited + total quiz score in localStorage, with a progress bar.
- Build verified: `npm run build` passes, `npm run lint` 0 warnings / 0 errors,
  `npm run test:calc` 8/8 checks pass, preview serves HTTP 200.
- **Not verified live yet:** actual Nano/cloud calls, image generation, cloud TTS and
  photo analysis — these need Ahmad's Firebase config (from the Sprint 3 project),
  the Chrome Prompt API flag, and the Nano download. Demo mode is verified working.

## Remaining manual steps (Ahmad)

1. Firebase project (use the Sprint 3 project `fb-ailogic26vrt-3298`) + AI Logic
   (Gemini Developer API) + enable Vertex AI / Generative Language / TTS / image APIs +
   App Check debug token — see README. Never commit `.env` or the debug token.
2. Paste config into `.env`, run `npm run build`, `npm run dev`, verify Simple (Nano),
   Deep (cloud Pro), Generate diagram, Listen and Photo analysis in Chrome.
3. Push to a public GitHub repo (with LICENSE) + deploy to Firebase Hosting.
4. Record the < 3 min demo video, upload to YouTube.
5. Fill in the Devpost submission (story, tech, testing instructions) and hit Submit
   before Tue 1 Dec 06:00 Shanghai.

## Suggested Project Story (paste into Devpost, adapt as needed)

**Inspiration:** Metallurgy students face dense textbooks and phase diagrams with no one
to ask. SteelTutor answers in plain English, on the device when possible.
**What it does:** Twelve core topics (ironmaking, steelmaking, heat treatment and
performance), each with key facts and a quiz; Ask Anything for any metallurgy question;
per-topic diagram generation; Listen (spoken answers); photo analysis for
microstructures; and tested steel calculators (Carbon Equivalent, Ms, Ac3) with
weldability guidance. Simple answers run on-device via Gemini Nano; Deep answers use
cloud Gemini 2.5 Pro. Progress (topics visited, quiz score) is tracked locally.
**How it was built:** Vite + React + TypeScript, Firebase AI Logic (`firebase/ai`,
Gemini Developer API backend, `prefer_on_device` hybrid mode), App Check. Deep tries
Gemini 2.5 Pro first, then Flash; image generation uses `gemini-2.5-flash-image`; TTS
uses Gemini TTS with a browser speech fallback.
**Challenges:** Making the hybrid behaviour visible and honest (the UI labels where each
answer ran), keeping the app useful offline without a quota account, and making every
billing-required feature degrade gracefully instead of faking a result.
**What's next:** More topics from the series, and saving generated diagrams as repo
assets so they survive the quota account expiring.

**Testing instructions:** Open the deployed URL in Chrome 139+ desktop with the Prompt
API flag enabled. Pick a topic, ask a question with "Simple · on-device" (check the
on-device label), then "Deep · cloud Pro". Try the quiz, the calculators (defaults are
AISI 4140: CE ≈ 0.53, Ms ≈ 330 °C, Ac3 ≈ 763 °C), "Generate diagram", "Listen", and
"Ask Anything". Upload a microstructure photo to test photo analysis.
No login needed; without a Firebase config the app runs in demo mode with bundled
summaries, calculators and progress.
