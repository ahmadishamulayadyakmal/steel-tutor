// Progress tracking in localStorage — best effort only. If localStorage is
// unavailable (private mode, storage blocked), everything silently keeps
// working in-memory for the session; nothing in the app depends on it.
import { TOPICS } from "./topics";

const KEY = "steeltutor-progress-v1";

export interface Progress {
  visited: string[]; // topic ids
  totalCorrect: number;
  totalAnswered: number;
}

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { visited: [], totalCorrect: 0, totalAnswered: 0 };
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      visited: Array.isArray(parsed.visited) ? parsed.visited.filter((id) => TOPICS.some((t) => t.id === id)) : [],
      totalCorrect: typeof parsed.totalCorrect === "number" ? parsed.totalCorrect : 0,
      totalAnswered: typeof parsed.totalAnswered === "number" ? parsed.totalAnswered : 0,
    };
  } catch {
    return { visited: [], totalCorrect: 0, totalAnswered: 0 };
  }
}

export function saveProgress(p: Progress): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage unavailable — progress is session-only. Not an error.
  }
}
