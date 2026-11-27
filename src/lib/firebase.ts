// Firebase AI Logic wiring for SteelTutor (#BuildHybridAI 2026).
//
// Hybrid design (the hackathon's point):
//  - "Simple" explanations prefer on-device Gemini Nano (mode: "prefer_on_device").
//    Runs in Chrome 139+ on desktop with the Prompt API flag enabled; no billing.
//  - "Deep" explanations try cloud Gemini 4 Hydrogen first, falling back to
//    Gemini 3.8 Flash, then 3.5 Flash Lite (Gemini Developer API backend).
//    NOTE (27 Nov 2026): Gemini 2.5 models are deprecated/shut down — do not use them.
//    Free tier covers text inference; a Sprint 3 quota account is only needed
//    for billing-required features (image generation, TTS, ...).
//
// The app works WITHOUT a Firebase config: explanations fall back to the bundled
// topic summaries in src/lib/topics.ts, and the quiz is fully local. Add your
// config to .env (see .env.example) to enable live AI.
//
// Never commit a real firebaseConfig or App Check debug token to a public repo.
import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";
import { initAppCheck } from "./appcheck";

export type AiStatus = "not-configured" | "on-device" | "cloud" | "fallback";

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY as string | undefined;

const firebaseConfig = {
  apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isConfigured = Boolean(apiKey && firebaseConfig.projectId && firebaseConfig.appId);

let app: FirebaseApp | null = null;

function getApp(): FirebaseApp {
  if (!app) {
    app = initializeApp(firebaseConfig);
    // App Check is enforced for Firebase AI Logic — see src/lib/appcheck.ts.
    // In dev without a site key this enables the debug-token flow; in
    // production it uses reCAPTCHA Enterprise when the site key is set.
    initAppCheck(app);
  }
  return app;
}

/** Shared AI instance for the other lib modules (image, TTS). Throws if not configured. */
export function getAIInstance() {
  if (!isConfigured) throw new Error("Firebase is not configured — add your Firebase config (.env) first.");
  return getAI(getApp(), { backend: new GoogleAIBackend() });
}

/** Is the browser's on-device model (Gemini Nano) available? Chrome Prompt API. */
export async function checkOnDevice(): Promise<boolean> {
  try {
    const lm = (window as unknown as { LanguageModel?: { availability: () => Promise<string> } }).LanguageModel;
    if (!lm) return false;
    const state = await lm.availability();
    return state === "available" || state === "downloadable" || state === "downloading";
  } catch {
    return false;
  }
}

/**
 * Ask for an explanation. `simple` prefers on-device Nano; `deep` tries cloud
 * Gemini 4 Hydrogen first, falling back to Gemini 3.8 Flash, then 3.5 Flash Lite.
 * Returns the text plus where it actually ran, so the UI can show it honestly.
 */
export async function explain(
  topic: string,
  question: string,
  simple: boolean,
): Promise<{ text: string; ranOn: AiStatus; model?: string }> {
  if (!isConfigured) return { text: "", ranOn: "not-configured" };
  const ai = getAI(getApp(), { backend: new GoogleAIBackend() });
  const prompt =
    `You are SteelTutor, a friendly metallurgy tutor for a materials student. ` +
    `Topic: ${topic}. Question: ${question}. ` +
    (simple
      ? `Answer in 3 short sentences, plain English, no jargon without explaining it.`
      : `Answer thoroughly in plain English: explain the mechanism step by step, give one real number (temperature, composition or time) with its unit, and end with a one-line check the student can use to test their understanding.`);

  // Simple: try on-device Nano first, fall back to cloud Flash if Nano is unavailable.
  if (simple) {
    try {
      const nano = getGenerativeModel(ai, { model: "gemini-3.8-flash", mode: "prefer_on_device" });
      const res = await nano.generateContent(prompt);
      return { text: res.response.text(), ranOn: "on-device", model: "Gemini Nano" };
    } catch {
      // fall through to cloud
    }
  }
  // Deep: flagship first, then fast, then lite (all current, billing not required for Flash/Lite).
  const deepModels = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];
  for (const modelName of deepModels) {
    try {
      const cloud = getGenerativeModel(ai, { model: modelName });
      const res = await cloud.generateContent(prompt);
      return { text: res.response.text(), ranOn: "cloud", model: modelName };
    } catch {
      // try the next model
    }
  }
  return {
    text: "AI is unavailable right now. The summary below still covers the essentials.",
    ranOn: "fallback",
  };
}

/**
 * Describe a photo (steel microstructure / process photo) in simple English.
 * Multimodal: text prompt + image, preferring on-device Nano when it can take
 * image input, falling back to cloud Flash. `base64` is the raw image data
 * (no data: URL prefix); `mimeType` is e.g. "image/jpeg" or "image/png".
 * Never fakes a result — throws when AI is unavailable so the UI can say so.
 */
export async function analyzePhoto(
  base64: string,
  mimeType: string,
): Promise<{ text: string; ranOn: AiStatus }> {
  if (!isConfigured) throw new Error("Firebase is not configured — add your Firebase config (.env) to enable photo analysis.");
  if (!base64) throw new Error("analyzePhoto: no image data provided.");
  const ai = getAI(getApp(), { backend: new GoogleAIBackend() });
  const prompt =
    "Describe this steel microstructure / metallurgy process photo in simple English: " +
    "what phases or features do you see, what does it tell us about the steel, and what should " +
    "a student look for next? If the photo is not a metallurgy photo, say so plainly.";
  // Prefer on-device (multimodal Nano in Chrome), fall back to cloud.
  const attempts: Array<{ model: string; mode?: "prefer_on_device" }> = [
    { model: "gemini-3.8-flash", mode: "prefer_on_device" },
    { model: "gemini-3.8-flash" },
  ];
  let lastError: unknown = null;
  for (const attempt of attempts) {
    try {
      const model = attempt.mode
        ? getGenerativeModel(ai, { model: attempt.model, mode: attempt.mode })
        : getGenerativeModel(ai, { model: attempt.model });
      const res = await model.generateContent([
        prompt,
        { type: "inlineData", inlineData: { mimeType, data: base64 } },
      ]);
      return { text: res.response.text(), ranOn: attempt.mode ? "on-device" : "cloud" };
    } catch (e) {
      lastError = e;
    }
  }
  throw new Error(
    `Photo analysis failed: ${lastError instanceof Error ? lastError.message : "unknown error"}. ` +
      "Check that the Chrome Prompt API flag is enabled and the Firebase project has AI Logic enabled.",
  );
}
