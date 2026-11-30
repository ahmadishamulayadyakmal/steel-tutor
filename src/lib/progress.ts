// Progress tracking in localStorage — best effort only. If localStorage is
// unavailable (private mode, storage blocked), everything silently keeps
// working in-memory for the session; nothing in the app depends on it.
import { TOPICS } from "./topics";

const KEY = "steeltutor-progress-v1";

export interface Progress {
  visited: string[]; // topic ids
  completedLabs: string[]; // topic ids whose Discovery Challenge was solved
  masteredTopics: string[]; // topic ids where quiz questions were mastered
  totalCorrect: number;
  totalAnswered: number;
}

function validTopicIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const allowed = new Set(TOPICS.map((t) => t.id));
  return Array.from(new Set(raw.filter((id): id is string => typeof id === "string" && allowed.has(id))));
}

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      return { visited: [], completedLabs: [], masteredTopics: [], totalCorrect: 0, totalAnswered: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      visited: validTopicIds(parsed.visited),
      completedLabs: validTopicIds(parsed.completedLabs),
      masteredTopics: validTopicIds(parsed.masteredTopics),
      totalCorrect: typeof parsed.totalCorrect === "number" ? parsed.totalCorrect : 0,
      totalAnswered: typeof parsed.totalAnswered === "number" ? parsed.totalAnswered : 0,
    };
  } catch {
    return { visited: [], completedLabs: [], masteredTopics: [], totalCorrect: 0, totalAnswered: 0 };
  }
}

export function saveProgress(p: Progress): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage unavailable — progress is session-only. Not an error.
  }
}
