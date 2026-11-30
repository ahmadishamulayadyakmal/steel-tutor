// Firebase AI Logic wiring for SteelTutor (#BuildHybridAI 2026).
//
// Hybrid design (the hackathon's point):
//  - "Simple" explanations prefer on-device Gemini Nano (InferenceMode.PREFER_ON_DEVICE).
//    Runs in Chrome desktop with the Prompt API enabled; no billing. If Nano is not
//    available the SDK falls back to cloud Gemini 3.8 Flash — and the UI says so,
//    using the response's `inferenceSource` (never assumed).
//  - "Deep" explanations try cloud Gemini 4 Hydrogen first, falling back to
//    Gemini 3.8 Flash, then 3.5 Flash Lite (Gemini Developer API backend).
//    Only current models are used (older generations are shut down).
//
// The app works WITHOUT a Firebase config: explanations fall back to the bundled
// topic summaries in src/lib/topics.ts, and the quiz is fully local. Add your
// config to .env (see .env.example) to enable live AI.
//
// Never commit a real firebaseConfig or App Check debug token to a public repo.
import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  InferenceSource,
  type EnhancedGenerateContentResponse,
  type Part,
} from "firebase/ai";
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

/** Cloud model used when an on-device (Nano) request has to fall back to the cloud. */
const HYBRID_CLOUD_MODEL = "gemini-3.8-flash";
/** Deep answers: flagship first, then fast, then lite. */
const DEEP_MODELS = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];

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

/** Plain-English summary of an SDK error, for honest UI messages. */
export function describeError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e ?? "unknown error");
  if (/app.?check|appCheck|attestation|401|403|PERMISSION_DENIED|UNAUTHENTICATED/i.test(msg)) {
    return `blocked by App Check / permissions (${msg})`;
  }
  if (/429|quota|RESOURCE_EXHAUSTED/i.test(msg)) return `quota exhausted (${msg})`;
  if (/404|not found|NOT_FOUND/i.test(msg)) return `model not available on this project (${msg})`;
  return msg;
}

/** Where did this response actually run? Read from the SDK, never assumed. */
function sourceOf(res: EnhancedGenerateContentResponse): AiStatus {
  return res.inferenceSource === InferenceSource.ON_DEVICE ? "on-device" : "cloud";
}

export type NanoAvailability = "available" | "downloadable" | "downloading" | "unavailable" | "no-api";

/** Exact Chrome Prompt API state for Gemini Nano (LanguageModel.availability()). */
export async function checkOnDevice(): Promise<NanoAvailability> {
  try {
    const lm = (window as unknown as { LanguageModel?: { availability: () => Promise<string> } }).LanguageModel;
    if (!lm) return "no-api";
    const state = await lm.availability();
    if (state === "available" || state === "downloadable" || state === "downloading") return state;
    return "unavailable";
  } catch {
    return "unavailable";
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
): Promise<{ text: string; ranOn: AiStatus; model?: string; error?: string }> {
  if (!isConfigured) return { text: "", ranOn: "not-configured" };
  const ai = getAI(getApp(), { backend: new GoogleAIBackend() });
  const prompt =
    `You are SteelTutor, a friendly metallurgy tutor for a materials student. ` +
    `Topic: ${topic}. Question: ${question}. ` +
    (simple
      ? `Answer in 3 short sentences, plain English, no jargon without explaining it.`
      : `Answer thoroughly in plain English: explain the mechanism step by step, give one real number (temperature, composition or time) with its unit, and end with a one-line check the student can use to test their understanding.`);

  let lastError: unknown = null;

  // Simple: prefer on-device Nano; the SDK falls back to cloud Flash if Nano is unavailable.
  if (simple) {
    try {
      const hybrid = getGenerativeModel(ai, {
        mode: InferenceMode.PREFER_ON_DEVICE,
        inCloudParams: { model: HYBRID_CLOUD_MODEL },
      });
      const res = await hybrid.generateContent(prompt);
      const ranOn = sourceOf(res.response);
      return {
        text: res.response.text(),
        ranOn,
        model: ranOn === "on-device" ? "Gemini Nano (on-device)" : HYBRID_CLOUD_MODEL,
      };
    } catch (e) {
      lastError = e;
      // fall through to the cloud chain below
    }
  }
  for (const modelName of DEEP_MODELS) {
    try {
      const cloud = getGenerativeModel(ai, { model: modelName });
      const res = await cloud.generateContent(prompt);
      return { text: res.response.text(), ranOn: "cloud", model: modelName };
    } catch (e) {
      lastError = e;
      // try the next model
    }
  }
  const error = describeError(lastError);
  console.warn("[SteelTutor] AI unavailable:", lastError);
  return {
    text: `AI is unavailable right now (${error}). The built-in summary still covers the essentials.`,
    ranOn: "fallback",
    error,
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
): Promise<{ text: string; ranOn: AiStatus; model: string }> {
  if (!isConfigured) throw new Error("Firebase is not configured — add your Firebase config (.env) to enable photo analysis.");
  if (!base64) throw new Error("analyzePhoto: no image data provided.");
  const ai = getAI(getApp(), { backend: new GoogleAIBackend() });
  const prompt =
    "Describe this steel microstructure / metallurgy process photo in simple English: " +
    "what phases or features do you see, what does it tell us about the steel, and what should " +
    "a student look for next? If the photo is not a metallurgy photo, say so plainly.";
  const parts: Array<string | Part> = [prompt, { type: "inlineData", inlineData: { mimeType, data: base64 } }];
  let lastError: unknown = null;
  // 1) Hybrid: multimodal Nano in Chrome when available, SDK falls back to cloud Flash.
  try {
    const hybrid = getGenerativeModel(ai, {
      mode: InferenceMode.PREFER_ON_DEVICE,
      inCloudParams: { model: HYBRID_CLOUD_MODEL },
      onDeviceParams: { createOptions: { expectedInputs: [{ type: "image" }] } },
    });
    const res = await hybrid.generateContent(parts);
    const ranOn = sourceOf(res.response);
    return { text: res.response.text(), ranOn, model: ranOn === "on-device" ? "Gemini Nano (on-device)" : HYBRID_CLOUD_MODEL };
  } catch (e) {
    lastError = e;
  }
  // 2) Cloud only.
  try {
    const cloud = getGenerativeModel(ai, { model: HYBRID_CLOUD_MODEL });
    const res = await cloud.generateContent(parts);
    return { text: res.response.text(), ranOn: "cloud", model: HYBRID_CLOUD_MODEL };
  } catch (e) {
    lastError = e;
  }
  console.warn("[SteelTutor] Photo analysis failed:", lastError);
  throw new Error(
    `Photo analysis is unavailable: ${describeError(lastError)}. No result is shown — nothing is faked.`,
  );
}
