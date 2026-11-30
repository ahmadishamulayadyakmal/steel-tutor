// Text-to-speech for SteelTutor answers.
// Tries cloud Gemini TTS through Firebase AI Logic first (billing-required,
// needs the Sprint 3 quota project), then falls back to the browser's built-in
// speech synthesis (free, works offline, English). Never pretends to speak
// when nothing is available — returns a clear error instead.

import { getGenerativeModel, ResponseModality } from "firebase/ai";
import { describeError, getAIInstance, isConfigured } from "./firebase";

export type TtsSource = "cloud-tts" | "browser-tts";
export interface TtsResult {
  source: TtsSource;
  /** Object URL for cloud audio; undefined for browser speech synthesis. */
  audioUrl?: string;
  note: string;
}

export function stopSpeaking(): void {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // Speech synthesis unavailable in this browser — nothing to stop.
  }
  const audio = (window as unknown as { __steelTutorAudio?: HTMLAudioElement }).__steelTutorAudio;
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
}

function speakWithBrowser(text: string): TtsResult {
  if (!("speechSynthesis" in window)) {
    throw new Error("No speech available: this browser has no speech synthesis and cloud TTS is unavailable.");
  }
  stopSpeaking();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
  return { source: "browser-tts", note: "Spoken with the browser's built-in English voice." };
}

/**
 * Speak `text` (an answer or summary). Cloud TTS returns a playable audio
 * URL; browser TTS speaks immediately. Throws only when neither is available.
 */
export async function speakText(text: string): Promise<TtsResult> {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, 2000);
  if (!clean) throw new Error("Nothing to speak — the answer is empty.");

  let cloudIssue = isConfigured ? "" : "no Firebase config";
  if (isConfigured) {
    for (const ttsModel of ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]) {
    try {
      const ai = getAIInstance();
      const model = getGenerativeModel(ai, {
        model: ttsModel,
        generationConfig: {
          responseModalities: [ResponseModality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
          },
        },
      });
      const res = await model.generateContent(`Say this in a clear, friendly tutor voice: ${clean}`);
      const parts = res.response.inlineDataParts?.() ?? [];
      const audioPart = parts.find((p) => p.inlineData.mimeType.startsWith("audio/"));
      if (audioPart) {
        const mime = audioPart.inlineData.mimeType;
        // Browsers can play WAV/MP3 directly; raw PCM (audio/L16) cannot be
        // played by an <audio> element, so fall through to browser TTS then.
        if (mime.includes("wav") || mime.includes("mpeg") || mime.includes("mp3") || mime.includes("ogg")) {
          const bytes = Uint8Array.from(atob(audioPart.inlineData.data), (c) => c.charCodeAt(0));
          const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
          stopSpeaking();
          const audio = new Audio(url);
          (window as unknown as { __steelTutorAudio?: HTMLAudioElement }).__steelTutorAudio = audio;
          await audio.play();
          return { source: "cloud-tts", audioUrl: url, note: "Spoken with cloud Gemini TTS (Kore voice)." };
        }
      }
      // Cloud TTS answered but in an unplayable format — try the next model.
      cloudIssue = `cloud TTS returned no playable audio from ${ttsModel}`;
    } catch (e) {
      // Try the next TTS model, then fall through to browser TTS below.
      cloudIssue = `cloud TTS unavailable: ${describeError(e)}`;
      continue;
    }
    }
  }
  const res = speakWithBrowser(clean);
  return cloudIssue ? { ...res, note: `${res.note} (${cloudIssue})` } : res;
}
