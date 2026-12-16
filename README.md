# SteelTutor

A Chrome web app that teaches metallurgy with simulations and quizzes. It uses Gemini Nano on-device for simple explanations and a cloud Gemini model for deeper ones, through Firebase AI Logic. One page, no backend, no login.

## What it does

- 12 topics from the metallurgy series: Sintering, Pelletizing, Blast Furnace, Coke
  Making, Direct Reduced Iron (DRI), Basic Oxygen Furnace, Electric Arc Furnace,
  Continuous Casting, Iron–Carbon Diagram, Quenching & Tempering, Corrosion, Fatigue.
- Each topic: key facts, a "Simple · on-device" explanation, a "Deep · cloud"
  explanation, and a 2-question quiz with explanations (fully local, works offline).
- **Interactive simulations (one per topic, 12 total):** each topic page shows a
  hands-on lab (`src/components/simulations/`) with sliders/toggles/clicks, live readouts
  and a "Discovery Challenge" (for example: reach a sinter peak of 1,300-1,480 C, decarburize
  BOF steel below 0.40% C, keep the continuous-casting mould-exit shell at 14 mm or more).
  When the challenge condition is met the lab is marked solved (+25 XP). Play/Pause and
  Reset are shown on labs that animate. The simulations are simplified teaching models
  in the browser, not process-accurate simulators, and use no AI or network.
- **Topic path navigation (`TopicPathNav`):** a "Metallurgy Learning Pathway" bar above
  the lesson groups the 12 topics into 4 stages (Ironmaking, Steelmaking, Structure & Heat,
  Performance). Click a topic to open it. Each topic shows badges: visited, lab solved,
  quiz mastered. Prev/Next buttons on the topic card step through the topics in order.
- **XP and progress:** the header shows XP (10 per visited topic, 25 per solved lab, 15 per
  correct quiz answer) and labs solved out of 12. Visited topics, solved labs, mastered
  quizzes and quiz totals are kept in localStorage (best effort).
- **Ask Anything:** a free-form question box for any metallurgy question, not just the
  selected topic — Simple (on-device) or Deep (cloud).
- **Generate diagram:** per-topic image generation via Firebase AI Logic
  (`gemini-nano-banana-2.1`). Labelled "Cloud · Imagen / Gemini image". Needs a Firebase
  config and image generation enabled on the quota project.
- **Listen:** reads the current answer aloud — cloud Gemini TTS first, browser speech
  synthesis fallback. Always has a Stop button.
- **Photo analysis:** upload a JPEG/PNG of a steel microstructure or process; the AI
  describes the phases/features in simple English (multimodal, prefer on-device).
- **Steel calculators (deterministic, tested):** Carbon Equivalent (IIW), Ms temperature
  and Ac3 temperature (Andrews), with weldability guidance. No AI, no network.
  Run the checks with `npm run test:calc`.
- **Progress:** topics visited and total quiz score persist in localStorage (best effort —
  the app works fine if storage is unavailable), with a progress bar.
- The UI always says where an answer ran — on-device, cloud, or the built-in summary —
  so the hybrid behaviour is visible in the demo.
- Without a Firebase config the app runs in **demo mode**: bundled summaries + quiz +
  calculators + progress. Add `.env` (see `.env.example`) to enable live AI.
  Demo mode never fakes a live result: image generation, photo analysis and Ask Anything
  show a clear "needs Firebase config" message instead.

## Setup (manual steps)

1. **Chrome (desktop, Windows), v139+.** Update at `chrome://settings/help`.
2. Enable the flag `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → Enabled,
   restart Chrome, let Gemini Nano download once. Test in DevTools console:
   `await LanguageModel.availability()` — expect `"available"`.
3. **Firebase Console**:
   create a project → **Firebase AI Logic** → choose **Gemini Developer API**
   (not Vertex AI) → enable **App Check** and take a debug token for localhost
   (do **not** commit the debug token) → Add a Web App and copy its config.
4. Copy `.env.example` to `.env` and paste the web-app config values.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc + vite build (must pass before submitting)
npm run test:calc  # 8 calculator checks (pure iron, 0.40%C steel, AISI 4140)
npm run lint       # oxlint (0 warnings, 0 errors)
```

## Deploy (Firebase Hosting)

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy --only hosting --project fb-ailogic26vrt-3298
# → https://fb-ailogic26vrt-3298.web.app  (firebase.json: public dist, SPA rewrite)
```

## Limits

- Cloud model names in `src/lib/firebase.ts`, `image.ts` and `tts.ts` are configuration. They were not checked against the current Google model list.
- Cloud features need a Firebase project with AI Logic enabled; image generation and cloud TTS also need billing. Without a Firebase config the app falls back to bundled text.
- Gemini Nano needs desktop Chrome v139+ with the Prompt API flag enabled.
- Calculators are checked by `npm run test:calc` (8 checks). The AI answers are not tested.
- Live deployment and App Check were not verified as part of this documentation pass.

## Tech



Vite + React 19 + TypeScript, `firebase/ai` (Firebase AI Logic, `GoogleAIBackend`,
`InferenceMode.PREFER_ON_DEVICE` for Nano with `gemini-3.8-flash` as the in-cloud fallback, and the
response's `inferenceSource` drives the on-device/cloud label; cloud `gemini-4-hydrogen` with `gemini-3.8-flash`
/ `gemini-3.5-flash-lite` fallback for Deep, `gemini-nano-banana-2.1` for diagrams,
`gemini-3.8-flash-tts` for Listen with browser speech-synthesis fallback). Calculators are pure TypeScript
in `src/lib/calculators.ts`, tested by `scripts/check-calculators.ts`.
