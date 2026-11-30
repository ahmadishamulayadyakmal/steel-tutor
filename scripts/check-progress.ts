// Progress + quiz-data checks. Run with `npm run test:progress`. No network, no deps.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// progress.ts imports "./topics" without an extension (fine for Vite, not for plain Node),
// so add a tiny resolver that retries relative imports with ".ts".
registerHooks({
  resolve(spec, ctx, next) {
    try {
      return next(spec, ctx);
    } catch (e) {
      if (spec.startsWith(".") && !/\.\w+$/.test(spec)) return next(spec + ".ts", ctx);
      throw e;
    }
  },
});
const { TOPICS } = await import("../src/lib/topics.ts");
// shortcut: resolver hook is test-only; drop it if progress.ts imports get explicit ".ts" extensions.

// Minimal in-memory localStorage; progress.ts reads window.localStorage at call time.
const store = new Map<string, string>();
let broken = false;
const fakeStorage = {
  getItem: (k: string) => {
    if (broken) throw new Error("blocked");
    return store.get(k) ?? null;
  },
  setItem: (k: string, v: string) => {
    if (broken) throw new Error("blocked");
    store.set(k, v);
  },
};
(globalThis as unknown as { window: unknown }).window = { localStorage: fakeStorage };

const { loadProgress, saveProgress } = await import("../src/lib/progress.ts");
const KEY = "steeltutor-progress-v1";
const empty = { visited: [], completedLabs: [], masteredTopics: [], totalCorrect: 0, totalAnswered: 0 };
const id0 = TOPICS[0].id;
const id1 = TOPICS[1].id;
const checks: [string, () => void][] = [];
const check = (name: string, fn: () => void) => checks.push([name, fn]);

check("empty storage gives defaults", () => {
  store.clear();
  assert.deepEqual(loadProgress(), empty);
});
check("save then load round-trips", () => {
  store.clear();
  const p = { visited: [id0, id1], completedLabs: [id0], masteredTopics: [id1], totalCorrect: 5, totalAnswered: 7 };
  saveProgress(p);
  assert.deepEqual(loadProgress(), p);
});
check("corrupt JSON gives defaults", () => {
  store.set(KEY, "{not json");
  assert.deepEqual(loadProgress(), empty);
});
check("unknown ids, non-strings and duplicates are dropped", () => {
  store.set(KEY, JSON.stringify({ visited: [id0, id0, "nope", 42, null], completedLabs: "x" }));
  const p = loadProgress();
  assert.deepEqual(p.visited, [id0]);
  assert.deepEqual(p.completedLabs, []);
});
check("non-number counters become 0", () => {
  store.set(KEY, JSON.stringify({ totalCorrect: "9", totalAnswered: null }));
  const p = loadProgress();
  assert.equal(p.totalCorrect, 0);
  assert.equal(p.totalAnswered, 0);
});
check("blocked storage never throws", () => {
  broken = true;
  assert.deepEqual(loadProgress(), empty);
  assert.doesNotThrow(() => saveProgress(empty));
  broken = false;
});

// Quiz data: scoring in QuizCard is `picked === question.answer`, so answer must index a real option.
check("topic ids are unique", () => {
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length);
});
check("every topic has a quiz", () => {
  for (const t of TOPICS) assert.ok(t.quiz.length > 0, `${t.id} has no quiz`);
});
check("every quiz answer indexes a real, distinct option", () => {
  for (const t of TOPICS)
    t.quiz.forEach((q, i) => {
      const where = `${t.id} Q${i + 1}`;
      assert.ok(q.options.length >= 2, `${where}: needs >=2 options`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${where}: answer out of range`);
      assert.equal(new Set(q.options).size, q.options.length, `${where}: duplicate options`);
      assert.ok(q.q.trim() && q.why.trim(), `${where}: empty question or explanation`);
    });
});

for (const [name, fn] of checks) {
  fn();
  console.log(`  ok ${name}`);
}
console.log(`All ${checks.length} progress/quiz checks passed.`);

