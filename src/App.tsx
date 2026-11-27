import { useEffect, useState } from "react";
import { TOPICS, type Topic } from "./lib/topics";
import {
  analyzePhoto,
  checkOnDevice,
  explain,
  isConfigured,
  type AiStatus,
} from "./lib/firebase";
import { generateDiagram } from "./lib/image";
import { speakText, stopSpeaking } from "./lib/tts";
import {
  ac3Temperature,
  carbonEquivalent,
  msTemperature,
  weldabilityNote,
} from "./lib/calculators";
import { loadProgress, saveProgress } from "./lib/progress";

const RAN_ON_LABEL: Record<AiStatus, string> = {
  "not-configured": "Demo mode — add your Firebase config (.env) to enable live AI.",
  "on-device": "Answered on-device by Gemini Nano — no network, no billing.",
  cloud: "Answered by cloud Gemini — Pro first, Flash fallback (Firebase AI Logic).",
  fallback: "AI was unavailable — showing the built-in summary instead.",
};

function parseInput(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export default function App() {
  const [topic, setTopic] = useState<Topic>(TOPICS[0]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerModel, setAnswerModel] = useState("");
  const [ranOn, setRanOn] = useState<AiStatus>(isConfigured ? "cloud" : "not-configured");
  const [loading, setLoading] = useState(false);
  const [nano, setNano] = useState<boolean | null>(null);
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  // Progress (localStorage, best effort). The first topic counts as visited
  // from the start — derived during state initialisation, not in an effect.
  const [progress, setProgress] = useState(() => {
    const p = loadProgress();
    return p.visited.includes(TOPICS[0].id) ? p : { ...p, visited: [...p.visited, TOPICS[0].id] };
  });
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Image generation (per topic).
  const [imageUrl, setImageUrl] = useState("");
  const [imageModel, setImageModel] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState("");

  // TTS.
  const [ttsStatus, setTtsStatus] = useState("");

  // Ask Anything (free-form, not bound to the selected topic).
  const [freeQ, setFreeQ] = useState("");
  const [freeAnswer, setFreeAnswer] = useState("");
  const [freeModel, setFreeModel] = useState("");
  const [freeRanOn, setFreeRanOn] = useState<AiStatus>("not-configured");
  const [freeLoading, setFreeLoading] = useState(false);

  // Photo analysis.
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoResult, setPhotoResult] = useState("");
  const [photoRanOn, setPhotoRanOn] = useState<AiStatus>("not-configured");
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");

  // Calculators — defaults are AISI 4140 (0.40 C, 0.85 Mn, 1.00 Cr, 0.20 Mo, 0.25 Si).
  const [calc, setCalc] = useState({
    C: "0.40",
    Mn: "0.85",
    Cr: "1.00",
    Mo: "0.20",
    V: "0",
    Ni: "0",
    Cu: "0",
    Si: "0.25",
  });

  useEffect(() => {
    checkOnDevice().then(setNano);
  }, []);

  function pickTopic(t: Topic) {
    setTopic(t);
    setAnswer("");
    setAnswerModel("");
    setRanOn(isConfigured ? "cloud" : "not-configured");
    setQuizIdx(0);
    setPicked(null);
    setImageUrl("");
    setImageModel("");
    setImageError("");
    setTtsStatus("");
    stopSpeaking();
    setProgress((p) => (p.visited.includes(t.id) ? p : { ...p, visited: [...p.visited, t.id] }));
  }

  async function ask(simple: boolean) {
    const q = question.trim() || `Explain ${topic.title} to a materials student.`;
    setLoading(true);
    setAnswer("");
    setAnswerModel("");
    if (!isConfigured) {
      // Honest offline path: the bundled summary is the answer.
      setAnswer(topic.summary);
      setRanOn("not-configured");
      setLoading(false);
      return;
    }
    const res = await explain(topic.title, q, simple);
    setAnswer(res.text || topic.summary);
    setAnswerModel(res.model ?? "");
    setRanOn(res.ranOn === "not-configured" ? "fallback" : res.ranOn);
    setLoading(false);
  }

  async function askFree(simple: boolean) {
    const q = freeQ.trim();
    if (!q) return;
    setFreeLoading(true);
    setFreeAnswer("");
    setFreeModel("");
    if (!isConfigured) {
      setFreeAnswer(
        "Ask Anything needs live AI. Add your Firebase config (.env) to enable it — " +
          "or pick a topic above and read its bundled summary, which works offline.",
      );
      setFreeRanOn("not-configured");
      setFreeLoading(false);
      return;
    }
    const res = await explain("General metallurgy", q, simple);
    setFreeAnswer(res.text);
    setFreeModel(res.model ?? "");
    setFreeRanOn(res.ranOn);
    setFreeLoading(false);
  }

  async function onListen() {
    const text = answer || topic.summary;
    setTtsStatus("Speaking…");
    try {
      const res = await speakText(text);
      setTtsStatus(res.source === "cloud-tts" ? `🔊 ${res.note}` : `🔊 ${res.note}`);
    } catch (e) {
      setTtsStatus(`Speech unavailable: ${e instanceof Error ? e.message : "unknown error"}`);
    }
  }

  async function onGenerateDiagram() {
    if (!isConfigured) {
      setImageError("Image generation needs a Firebase config — add your Firebase config (.env) first. It also needs image generation enabled on the Sprint 3 quota project.");
      return;
    }
    setImageLoading(true);
    setImageError("");
    try {
      const img = await generateDiagram(topic.title, topic.oneLiner);
      setImageUrl(img.dataUrl);
      setImageModel(img.model);
    } catch (e) {
      setImageError(e instanceof Error ? e.message : "Image generation failed.");
    } finally {
      setImageLoading(false);
    }
  }

  function onPhotoFile(file: File | undefined) {
    if (!file) return;
    setPhotoError("");
    setPhotoResult("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("That file is not an image — please choose a JPEG or PNG photo.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setPhotoError("Could not read that image file. Try a different JPEG or PNG.");
    reader.onload = async () => {
      const dataUrl = String(reader.result ?? "");
      setPhotoPreview(dataUrl);
      const base64 = dataUrl.split(",")[1] ?? "";
      if (!base64) {
        setPhotoError("Could not read that image file. Try a different JPEG or PNG.");
        return;
      }
      if (!isConfigured) {
        setPhotoError(
          "Photo analysis needs a Firebase config (.env) and the Chrome Prompt API flag for on-device image input. " +
            "No result is shown in demo mode — nothing is faked.",
        );
        return;
      }
      setPhotoLoading(true);
      try {
        const res = await analyzePhoto(base64, file.type);
        setPhotoResult(res.text);
        setPhotoRanOn(res.ranOn);
      } catch (e) {
        setPhotoError(e instanceof Error ? e.message : "Photo analysis failed.");
      } finally {
        setPhotoLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  const currentQ = topic.quiz[quizIdx];
  function pickOption(i: number) {
    if (picked !== null) return;
    setPicked(i);
    setAnswered((a) => a + 1);
    const correct = i === currentQ.answer;
    if (correct) setScore((s) => s + 1);
    setProgress((p) => ({
      ...p,
      totalAnswered: p.totalAnswered + 1,
      totalCorrect: p.totalCorrect + (correct ? 1 : 0),
    }));
  }
  function nextQuestion() {
    setQuizIdx((i) => (i + 1) % topic.quiz.length);
    setPicked(null);
  }

  // Calculators: parse every field; if any field is not a number, show the
  // problem loudly instead of silently computing with 0.
  const parsed = {
    C: parseInput(calc.C),
    Mn: parseInput(calc.Mn),
    Cr: parseInput(calc.Cr),
    Mo: parseInput(calc.Mo),
    V: parseInput(calc.V),
    Ni: parseInput(calc.Ni),
    Cu: parseInput(calc.Cu),
    Si: parseInput(calc.Si),
  };
  const calcValid = Object.values(parsed).every((v) => v !== null);
  let ce: number | null = null;
  let ms: number | null = null;
  let ac3: number | null = null;
  if (calcValid) {
    try {
      ce = carbonEquivalent({
        C: parsed.C as number,
        Mn: parsed.Mn as number,
        Cr: parsed.Cr as number,
        Mo: parsed.Mo as number,
        V: parsed.V as number,
        Ni: parsed.Ni as number,
        Cu: parsed.Cu as number,
      });
      ms = msTemperature({
        C: parsed.C as number,
        Mn: parsed.Mn as number,
        Ni: parsed.Ni as number,
        Cr: parsed.Cr as number,
        Mo: parsed.Mo as number,
      });
      ac3 = ac3Temperature({
        C: parsed.C as number,
        Mn: parsed.Mn as number,
        Ni: parsed.Ni as number,
        Cr: parsed.Cr as number,
        Mo: parsed.Mo as number,
        Si: parsed.Si as number,
      });
    } catch {
      ce = null;
      ms = null;
      ac3 = null;
    }
  }

  const visitedCount = progress.visited.length;

  return (
    <div className="page">
      <header>
        <h1>SteelTutor</h1>
        <p className="tagline">
          A metallurgy tutor that explains on your device first — Gemini Nano when it can,
          cloud Gemini Pro when it must. Built for #BuildHybridAI 2026.
        </p>
        <p className="status">
          {nano === null
            ? "Checking on-device model…"
            : nano
              ? "● Gemini Nano looks available in this browser."
              : "○ No on-device model detected — enable chrome://flags/#prompt-api-for-gemini-nano-multimodal-input and reload."}
          {!isConfigured && " No Firebase config yet — running in demo mode."}
        </p>
        <div className="progress" aria-label="Learning progress">
          <span>
            Progress: {visitedCount}/{TOPICS.length} topics visited · Quiz total: {progress.totalCorrect}/
            {progress.totalAnswered} correct
          </span>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${Math.round((visitedCount / TOPICS.length) * 100)}%` }}
            />
          </div>
        </div>
      </header>

      <nav className="topics" aria-label="Topics">
        {TOPICS.map((t) => (
          <button key={t.id} className={t.id === topic.id ? "active" : ""} onClick={() => pickTopic(t)}>
            <span className="group">{t.group}</span>
            {t.title}
            {progress.visited.includes(t.id) ? " ✓" : ""}
          </button>
        ))}
      </nav>

      <main>
        <section className="card">
          <h2>{topic.title}</h2>
          <p className="oneliner">{topic.oneLiner}</p>
          <ul>
            {topic.keyPoints.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>

          <label className="ask-label" htmlFor="q">
            Ask SteelTutor about {topic.title}
          </label>
          <div className="ask-row">
            <input
              id="q"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void ask(true);
              }}
              placeholder={`e.g. Why does ${topic.title.toLowerCase()} matter for steel quality?`}
            />
            <button onClick={() => void ask(true)} disabled={loading}>
              Simple · on-device
            </button>
            <button onClick={() => void ask(false)} disabled={loading}>
              Deep · cloud Pro
            </button>
          </div>
          <p className="ran-on">
            {RAN_ON_LABEL[ranOn]}
            {answerModel ? ` Model: ${answerModel}.` : ""}
          </p>
          {loading && <p className="answer">Thinking…</p>}
          {answer && !loading && <p className="answer">{answer}</p>}
          {answer && !loading && (
            <div className="ask-row">
              <button
                onClick={() => {
                  void onListen();
                }}
              >
                🔊 Listen
              </button>
              <button
                onClick={() => {
                  stopSpeaking();
                  setTtsStatus("");
                }}
              >
                Stop
              </button>
            </div>
          )}
          {ttsStatus && <p className="ran-on">{ttsStatus}</p>}

          <div className="diagram">
            <button
              onClick={() => {
                void onGenerateDiagram();
              }}
              disabled={imageLoading}
            >
              {imageLoading ? "Generating diagram…" : "Generate diagram"}
            </button>
            {imageUrl && (
              <figure>
                <img src={imageUrl} alt={`Generated diagram for ${topic.title}`} />
                <figcaption>Cloud · Imagen / Gemini image — model: {imageModel}</figcaption>
              </figure>
            )}
            {imageError && <p className="error">{imageError}</p>}
            {!isConfigured && (
              <p className="ran-on">Image generation needs a Firebase config — demo mode shows this message, not a fake image.</p>
            )}
          </div>
        </section>

        <section className="card">
          <h2>Quick quiz — {topic.title}</h2>
          <p className="score">
            Score this session: {score}/{answered} · Question {quizIdx + 1} of {topic.quiz.length}
          </p>
          <p className="quiz-q">{currentQ.q}</p>
          <div className="options">
            {currentQ.options.map((opt, i) => {
              const isAnswer = i === currentQ.answer;
              const cls =
                picked === null ? "" : isAnswer ? "correct" : picked === i ? "wrong" : "dim";
              return (
                <button key={opt} className={cls} onClick={() => pickOption(i)} disabled={picked !== null}>
                  {opt}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="why">
              <p>{picked === currentQ.answer ? "✓ Correct." : "✗ Not quite."} {currentQ.why}</p>
              <button onClick={nextQuestion}>Next question →</button>
            </div>
          )}
        </section>

        <section className="card">
          <h2>Ask Anything</h2>
          <p className="oneliner">Any metallurgy question — not just the topic above.</p>
          <div className="ask-row">
            <input
              value={freeQ}
              onChange={(e) => setFreeQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void askFree(true);
              }}
              placeholder="e.g. Why does stainless steel not rust?"
              aria-label="Ask any metallurgy question"
            />
            <button onClick={() => void askFree(true)} disabled={freeLoading || !freeQ.trim()}>
              Simple · on-device
            </button>
            <button onClick={() => void askFree(false)} disabled={freeLoading || !freeQ.trim()}>
              Deep · cloud Pro
            </button>
          </div>
          {freeLoading && <p className="answer">Thinking…</p>}
          {freeAnswer && !freeLoading && <p className="answer">{freeAnswer}</p>}
          {freeAnswer && !freeLoading && (
            <p className="ran-on">
              {RAN_ON_LABEL[freeRanOn]}
              {freeModel ? ` Model: ${freeModel}.` : ""}
            </p>
          )}
        </section>

        <section className="card">
          <h2>Photo analysis</h2>
          <p className="oneliner">Upload a photo of a steel microstructure or a process — the AI describes what it sees.</p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => onPhotoFile(e.target.files?.[0])}
            aria-label="Upload a metallurgy photo"
          />
          {photoPreview && (
            <figure>
              <img src={photoPreview} alt="Uploaded metallurgy photo" className="photo-preview" />
            </figure>
          )}
          {photoLoading && <p className="answer">Analysing photo…</p>}
          {photoResult && !photoLoading && <p className="answer">{photoResult}</p>}
          {photoResult && !photoLoading && <p className="ran-on">{RAN_ON_LABEL[photoRanOn]}</p>}
          {photoError && <p className="error">{photoError}</p>}
        </section>

        <section className="card">
          <h2>Steel calculators</h2>
          <p className="oneliner">
            Deterministic — no AI, no network. Enter composition in wt% (defaults are AISI 4140).
          </p>
          <div className="calc-grid">
            {(Object.keys(calc) as Array<keyof typeof calc>).map((key) => (
              <label key={key} className="calc-field">
                {key} (wt%)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={calc[key]}
                  onChange={(e) => setCalc((c) => ({ ...c, [key]: e.target.value }))}
                  aria-label={`${key} in weight percent`}
                />
              </label>
            ))}
          </div>
          {!calcValid && (
            <p className="error">
              Enter a number in every field — results are hidden until all inputs are valid numbers.
            </p>
          )}
          {calcValid && ce !== null && ms !== null && ac3 !== null && (
            <div className="calc-results">
              <p>
                <strong>Carbon Equivalent (IIW): {ce.toFixed(3)}</strong> — {weldabilityNote(ce)}
              </p>
              <p>
                <strong>Ms temperature: {ms.toFixed(0)} °C</strong> (Andrews) — martensite starts forming here on
                quenching.
              </p>
              <p>
                <strong>Ac3 temperature: {ac3.toFixed(0)} °C</strong> (Andrews, reduced form) — heat above this to
                fully austenitise.
              </p>
              <p className="ran-on">
                Formulas: CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15; Ms = 539 − 423·C − 30.4·Mn − 17.7·Ni −
                12.1·Cr − 7.5·Mo; Ac3 = 910 − 203·√C − 30·Mn − 15.2·Ni − 11·Cr + 31.5·Mo + 44.7·Si. Estimates
                for teaching, not design values.
              </p>
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>
          Free tier covers text inference — no quota account needed for that. The Sprint 3 quota
          project (fb-ailogic26vrt-3298) unlocks billing-required features: image generation, cloud
          TTS and Gemini 2.5 Pro for Deep answers. When those are unavailable the app falls back to
          bundled summaries, browser speech, or a clear message — it never fakes a result.
        </p>
      </footer>
    </div>
  );
}
