# SteelTutor — #BuildHybridAI 2026

A Chrome web app that teaches metallurgy with a hybrid AI design: **Gemini Nano on-device**
for simple explanations and a quiz, **cloud Gemini 2.5 Pro** (Flash fallback) for deeper
explanations — all through **Firebase AI Logic**. One page, no backend, no login.

Devpost draft: https://devpost.com/software/steeltutor
Submission deadline: **Mon 30 Nov 2026, 14:00 PT = Tue 1 Dec 2026, 06:00 Shanghai**

## What it does

- 12 topics from Ahmad's metallurgy series: Sintering, Pelletizing, Blast Furnace, Coke
  Making, Direct Reduced Iron (DRI), Basic Oxygen Furnace, Electric Arc Furnace,
  Continuous Casting, Iron–Carbon Diagram, Quenching & Tempering, Corrosion, Fatigue.
- Each topic: key facts, a "Simple · on-device" explanation, a "Deep · cloud Pro"
  explanation, and a 2-question quiz with explanations (fully local, works offline).
- **Ask Anything:** a free-form question box for any metallurgy question, not just the
  selected topic — Simple (on-device) or Deep (cloud Pro).
- **Generate diagram:** per-topic image generation via Firebase AI Logic
  (`gemini-2.5-flash-image`). Labelled "Cloud · Imagen / Gemini image". Needs a Firebase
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

## Quota account (Sprint 3) — received Fri 27 Nov 2026

- Google Cloud project **"Firebase AI Logic 3-3298"**, Project ID `fb-ailogic26vrt-3298`,
  Project number 188731564157. Valid about 4 days from Fri 27 Nov, for this project only.
- Text inference runs on the Firebase AI Logic **free tier** (Gemini Developer API backend,
  no billing) and does not need the quota account.
- The quota account unlocks billing-required features: image generation, cloud TTS, and
  Gemini 2.5 Pro for Deep answers. Console check 27 Nov 16:36 (read-only): 30 APIs enabled,
  including Gemini for Google Cloud; Vertex AI, Generative Language API, Firebase AI
  Logic/Management, Cloud Text-to-Speech and image-generation APIs were **not** enabled yet
  and must be enabled before those features work live. See `SUBMISSION.md`.
- Because the account expires around the submission deadline, generate any images/audio
  you want to keep **now** and save them as files in the repo — do not rely on live quota
  after the deadline.

## Setup (manual steps — only Ahmad can do these)

1. **Chrome (desktop, Windows), v139+.** Update at `chrome://settings/help`.
2. Enable the flag `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → Enabled,
   restart Chrome, let Gemini Nano download once. Test in DevTools console:
   `await LanguageModel.availability()` — expect `"available"`.
3. **Firebase Console** (same Google account as Devpost: `ishamulayadyakmal@gmail.com`):
   create a project → **Firebase AI Logic** → choose **Gemini Developer API**
   (not Vertex AI) → enable **App Check** and take a debug token for localhost
   (do **not** commit the debug token) → Add a Web App and copy its config.
4. Copy `.env.example` to `.env` and paste the web-app config values.
5. **VPN stays on, one stable server** (e.g. Singapore) for the whole Firebase/Devpost
   session — Google is blocked in China; do not switch servers mid-flow.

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
firebase init hosting   # choose this folder, single-page app: yes
firebase deploy         # → https://steeltutor.web.app
```

## Demo video (max 3 min, English narration/subtitles)

Suggested shape: 0:00–0:25 the problem (metallurgy is hard to learn from walls of text),
0:25–1:10 on-device demo (Simple answer + quiz, show the "on-device" label),
1:10–1:50 cloud demo (Deep Pro answer + calculator with a real number),
1:50–2:30 image generation + photo analysis + Listen,
2:30–3:00 wrap-up (12 topics, progress bar).
Record with OBS Studio, light edit in CapCut/Clipchamp, upload to YouTube (public/unlisted).

## Repo checklist for Devpost

- [ ] Public GitHub repo with this code + README
- [ ] `LICENSE` (MIT) in the repo, linked from About
- [ ] Deployed URL in the submission (Firebase Hosting)
- [ ] Demo video link (< 3 min) in the submission
- [ ] Project Story / testing instructions pasted (see `SUBMISSION.md`)
- [ ] Hit **Submit** before Tue 1 Dec 2026, 06:00 Shanghai — a draft is not a submission

## Tech

Vite + React 19 + TypeScript, `firebase/ai` (Firebase AI Logic, `GoogleAIBackend`,
`mode: "prefer_on_device"` for Nano, cloud `gemini-2.5-pro` with `gemini-2.5-flash`
fallback for Deep, `gemini-2.5-flash-image` for diagrams, `gemini-2.5-flash-preview-tts`
for Listen with browser speech-synthesis fallback). Calculators are pure TypeScript
in `src/lib/calculators.ts`, tested by `scripts/check-calculators.ts`.
