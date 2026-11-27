// Image generation via Firebase AI Logic — billing-required, needs the
// Sprint 3 quota project (fb-ailogic26vrt-3298) with image generation enabled.
// Works only when Firebase is configured; otherwise callers get a clear
// error (never a fake image). Generated images should be saved as files in
// the repo, not regenerated on every page load — the quota account expires
// about 4 days after Fri 27 Nov 2026.
import { getGenerativeModel, ResponseModality } from "firebase/ai";
import { getAIInstance, isConfigured } from "./firebase";

export interface GeneratedImage {
  dataUrl: string;
  mimeType: string;
  model: string;
}

const IMAGE_MODELS = ["gemini-2.5-flash-image", "gemini-2.0-flash-preview-image-generation"];

/**
 * Generate a clean technical-diagram illustration for a topic.
 * Returns a data URL the UI can show directly. Throws a plain-English
 * error when image generation is unavailable (not configured, API not
 * enabled, quota exhausted) so the UI can show it honestly.
 */
export async function generateDiagram(topicTitle: string, oneLiner: string): Promise<GeneratedImage> {
  if (!isConfigured) {
    throw new Error("Image generation needs a Firebase config — add your Firebase config (.env) first.");
  }
  const ai = getAIInstance();
  const prompt =
    `Clean technical diagram illustration for a metallurgy textbook, flat style, ` +
    `muted industrial colours (steel grey, ember orange, off-white), clear English labels, ` +
    `no people, no text other than short labels. Subject: ${topicTitle} — ${oneLiner}`;
  let lastError: unknown = null;
  for (const modelName of IMAGE_MODELS) {
    try {
      const model = getGenerativeModel(ai, {
        model: modelName,
        generationConfig: { responseModalities: [ResponseModality.IMAGE] },
      });
      const res = await model.generateContent(prompt);
      const parts = res.response.inlineDataParts?.() ?? [];
      const imagePart = parts.find((p) => p.inlineData.mimeType.startsWith("image/"));
      if (!imagePart) continue;
      return {
        dataUrl: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`,
        mimeType: imagePart.inlineData.mimeType,
        model: modelName,
      };
    } catch (e) {
      lastError = e;
    }
  }
  throw new Error(
    `Image generation is unavailable: ${lastError instanceof Error ? lastError.message : "no image was returned"}. ` +
      "Check that image generation is enabled on the Firebase project (Sprint 3 quota) and try again.",
  );
}
