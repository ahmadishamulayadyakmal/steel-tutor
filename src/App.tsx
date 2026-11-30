import { useCallback, useEffect, useState } from "react";
import { TOPICS, type Topic } from "./lib/topics";
import {
  analyzePhoto,
  checkOnDevice,
  explain,
  isConfigured,
  type AiStatus,
  type NanoAvailability,
} from "./lib/firebase";
import { generateDiagram } from "./lib/image";
import { speakText, stopSpeaking } from "./lib/tts";
import { loadProgress, saveProgress } from "./lib/progress";
import { TopicPathNav } from "./components/TopicPathNav";
import { TopicSimulation } from "./components/simulations/TopicSimulation";
import { QuizCard } from "./components/QuizCard";
import { CalculatorLab } from "./components/CalculatorLab";

const RAN_ON_LABEL: Record<AiStatus, string> = {
  "not-configured": "Demo mode — add your Firebase config (.env) to enable live AI.",
  "on-device": "Answered on-device by Gemini Nano — no network, no billing.",
  cloud: "Answered by cloud Gemini via Firebase AI Logic (network used).",
  fallback: "AI was unavailable — showing the built-in summary instead.",
};

type WorkspaceMode = "lessons" | "calculators" | "sandbox";

const FREE_STARTER_QUESTIONS = [
  "Why does stainless steel not rust?",
  "How does carbon change steel hardness and weldability?",
  "Why is EAF steelmaking lower CO₂ than a blast furnace?",
];

export default function App() {
  const [mode, setMode] = useState<WorkspaceMode>("lessons");
  const [topic, setTopic] = useState<Topic>(TOPICS[0]);
  const [conceptIdx, setConceptIdx] = useState(0);
  const [showAllNotes, setShowAllNotes] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerModel, setAnswerModel] = useState("");
  const [ranOn, setRanOn] = useState<AiStatus>(isConfigured ? "cloud" : "not-configured");
  const [loading, setLoading] = useState(false);

  const [nano, setNano] = useState<NanoAvailability | null>(null);
  const [statusOpen, setStatusOpen] = useState(false);

  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);

  // Progress (localStorage, best effort). The first topic counts as visited from the start.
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
  const [photoModel, setPhotoModel] = useState("");
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [draggingPhoto, setDraggingPhoto] = useState(false);

  useEffect(() => {
    checkOnDevice().then(setNano);
  }, []);

  function pickTopic(t: Topic) {
    setTopic(t);
    setConceptIdx(0);
    setShowAllNotes(false);
    setQuestion("");
    setAnswer("");
    setAnswerModel("");
    setRanOn(isConfigured ? "cloud" : "not-configured");
    setImageUrl("");
    setImageModel("");
    setImageError("");
    setTtsStatus("");
    stopSpeaking();
    setProgress((p) => (p.visited.includes(t.id) ? p : { ...p, visited: [...p.visited, t.id] }));
  }

  function stepTopic(delta: number) {
    const idx = TOPICS.findIndex((t) => t.id === topic.id);
    const next = TOPICS[(idx + delta + TOPICS.length) % TOPICS.length];
    pickTopic(next);
  }

  const markLabComplete = useCallback((topicId: string) => {
    setProgress((p) =>
      p.completedLabs.includes(topicId) ? p : { ...p, completedLabs: [...p.completedLabs, topicId] },
    );
  }, []);

  async function ask(simple: boolean, overrideQuestion?: string) {
    const q = (overrideQuestion ?? question).trim() || `Explain ${topic.title} to a materials student.`;
    setLoading(true);
    setAnswer("");
    setAnswerModel("");
    if (!isConfigured) {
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

  async function askFree(simple: boolean, overrideQ?: string) {
    const q = (overrideQ ?? freeQ).trim();
    if (!q) return;
    setFreeLoading(true);
    setFreeAnswer("");
    setFreeModel("");
    if (!isConfigured) {
      setFreeAnswer(
        "Ask Anything needs live AI. Add your Firebase config (.env) to enable it — " +
          "or pick a topic in Interactive Lessons and read its bundled summary, which works offline.",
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
      setTtsStatus(`🔊 ${res.note}`);
    } catch (e) {
      setTtsStatus(`Speech unavailable: ${e instanceof Error ? e.message : "unknown error"}`);
    }
  }

  async function onGenerateDiagram() {
    if (!isConfigured) {
      setImageError(
        "Image generation needs a Firebase config — add your Firebase config (.env) first. It also needs image generation enabled on the Sprint 3 quota project.",
      );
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
        setPhotoModel(res.model);
      } catch (e) {
        setPhotoError(e instanceof Error ? e.message : "Photo analysis failed.");
      } finally {
        setPhotoLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  const visitedCount = progress.visited.length;
  const pctVisited = Math.round((visitedCount / TOPICS.length) * 100);
  const xp = visitedCount * 10 + progress.completedLabs.length * 25 + progress.totalCorrect * 15;

  const statusDotClass =
    nano === "available" && isConfigured ? "ready" : !isConfigured ? "demo" : "partial";
  const statusPillText =
    nano === null
      ? "Checking Nano…"
      : nano === "available"
        ? "On-Device Ready"
        : !isConfigured
          ? "Demo Mode"
          : "Cloud Fallback";

  const topicPrompts = [
    `Why does ${topic.title.toLowerCase()} matter for final steel quality?`,
    `What temperature range is critical in ${topic.title.toLowerCase()}?`,
    `What goes wrong if ${topic.title.toLowerCase()} is done poorly?`,
  ];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-group">
            <div className="brand-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 13h16l-2.5 5H6.5L4 13Z"
                  fill="#ffffff"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M8 9c0-2.2 1.8-4 4-4s4 1.8 4 4" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="12" cy="9" r="2" fill="#fde68a" />
              </svg>
            </div>
            <div>
              <h1 className="brand-title">SteelTutor</h1>
              <p className="brand-sub">Visual Metallurgy Lab · #BuildHybridAI 2026</p>
            </div>
          </div>

          <div className="topbar-metrics">
            <span className="xp-pill" title="Earned from visiting topics, solving interactive labs, and answering quizzes">
              ⚡ {xp} XP · {progress.completedLabs.length}/{TOPICS.length} Labs
            </span>

            <div className="progress-compact" aria-label="Learning progress">
              <div className="progress-compact-label">
                <span>
                  {visitedCount}/{TOPICS.length} Topics
                </span>
                <span>
                  Quiz {progress.totalCorrect}/{progress.totalAnswered}
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pctVisited}%` }} />
              </div>
            </div>

            <button
              type="button"
              className="status-pill-btn"
              onClick={() => setStatusOpen((s) => !s)}
              aria-expanded={statusOpen}
            >
              <span className={`status-dot ${statusDotClass}`} />
              <span>{statusPillText}</span>
            </button>
          </div>
        </div>

        {statusOpen && (
          <div className="status-drawer">
            <div className="status-drawer-box">
              {nano === null
                ? "Checking on-device model…"
                : nano === "available"
                  ? "● Gemini Nano is available in this browser (LanguageModel: available)."
                  : nano === "downloadable" || nano === "downloading"
                    ? `◐ Gemini Nano is ${nano} — Simple answers use cloud Flash until the download finishes (labelled below).`
                    : nano === "no-api"
                      ? "○ No Prompt API in this browser — enable chrome://flags/#prompt-api-for-gemini-nano-multimodal-input and relaunch. Simple answers will use cloud Flash (labelled below)."
                      : "○ Gemini Nano is unavailable on this device — Simple answers will use cloud Flash (labelled below)."}
              {!isConfigured && " No Firebase config yet — running in demo mode."}
            </div>
          </div>
        )}
      </header>

      <main className="page">
        <div className="mode-tabs" role="tablist" aria-label="Workspace modes">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "lessons"}
            className={`mode-tab ${mode === "lessons" ? "active" : ""}`}
            onClick={() => setMode("lessons")}
          >
            <span>🔬 Interactive Lessons</span>
            <span className="mode-tab-badge">12 Labs</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "calculators"}
            className={`mode-tab ${mode === "calculators" ? "active" : ""}`}
            onClick={() => setMode("calculators")}
          >
            <span>🧮 Alloy Calculator Lab</span>
            <span className="mode-tab-badge">CE · Ms · Ac3</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "sandbox"}
            className={`mode-tab ${mode === "sandbox" ? "active" : ""}`}
            onClick={() => setMode("sandbox")}
          >
            <span>🤖 AI Sandbox &amp; Photo Lab</span>
          </button>
        </div>

        {mode === "lessons" && (
          <>
            <TopicPathNav
              activeTopicId={topic.id}
              visitedIds={progress.visited}
              completedLabIds={progress.completedLabs}
              masteredIds={progress.masteredTopics}
              onSelectTopic={pickTopic}
            />

            <section className="card">
              <div className="card-header-row">
                <div>
                  <span className="section-eyebrow">{topic.group}</span>
                  <h2>{topic.title}</h2>
                  <p className="oneliner">{topic.oneLiner}</p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => stepTopic(-1)}>
                    ← Prev
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => stepTopic(1)}>
                    Next →
                  </button>
                </div>
              </div>
            </section>

            <TopicSimulation
              topicId={topic.id}
              alreadyCompleted={progress.completedLabs.includes(topic.id)}
              onComplete={() => markLabComplete(topic.id)}
            />

            {/* Guided Concept Walkthrough */}
            <section className="card" aria-label="Guided concept walkthrough">
              <div className="walkthrough-bar">
                <div>
                  <span className="section-eyebrow">Guided Concept Deck</span>
                  <h2 style={{ marginBottom: 0 }}>Core Takeaways — {topic.title}</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowAllNotes((v) => !v)}
                >
                  {showAllNotes ? "Interactive Deck View" : "View Full Summary"}
                </button>
              </div>

              {!showAllNotes ? (
                <>
                  <div className="walkthrough-bar" style={{ marginBottom: 10 }}>
                    <div className="step-dots" aria-label="Concept steps">
                      {topic.keyPoints.map((kp, idx) => (
                        <button
                          key={kp}
                          type="button"
                          aria-label={`Concept ${idx + 1}`}
                          className={`step-dot ${idx === conceptIdx ? "active" : idx < conceptIdx ? "done" : ""}`}
                          onClick={() => setConceptIdx(idx)}
                        />
                      ))}
                    </div>
                    <span className="ran-on" style={{ margin: 0 }}>
                      Card {conceptIdx + 1} of {topic.keyPoints.length}
                    </span>
                  </div>

                  <div key={`${topic.id}-${conceptIdx}`} className="concept-stage-box">
                    <span className="concept-step-num">Key Principle {conceptIdx + 1}</span>
                    <p className="concept-step-text">{topic.keyPoints[conceptIdx]}</p>
                  </div>

                  <div className="concept-footer">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={conceptIdx === 0}
                      onClick={() => setConceptIdx((i) => Math.max(0, i - 1))}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        if (conceptIdx + 1 < topic.keyPoints.length) {
                          setConceptIdx((i) => i + 1);
                        } else {
                          setShowAllNotes(true);
                        }
                      }}
                    >
                      {conceptIdx + 1 < topic.keyPoints.length ? "Next Concept →" : "Read Full Synthesis →"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="summary-box">{topic.summary}</div>
                  <ul className="keypoint-list">
                    {topic.keyPoints.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <QuizCard
              key={topic.id}
              topic={topic}
              score={score}
              answered={answered}
              streak={streak}
              isMastered={progress.masteredTopics.includes(topic.id)}
              onAnswer={(correct, topicCompletedPerfect) => {
                setAnswered((a) => a + 1);
                if (correct) {
                  setScore((s) => s + 1);
                  setStreak((st) => st + 1);
                } else {
                  setStreak(0);
                }
                setProgress((p) => ({
                  ...p,
                  totalAnswered: p.totalAnswered + 1,
                  totalCorrect: p.totalCorrect + (correct ? 1 : 0),
                  masteredTopics:
                    topicCompletedPerfect && !p.masteredTopics.includes(topic.id)
                      ? [...p.masteredTopics, topic.id]
                      : p.masteredTopics,
                }));
              }}
              onNextTopic={() => stepTopic(1)}
            />

            {/* Hybrid AI Tutor & Diagram Generator */}
            <section className="card" aria-label="Hybrid AI Tutor">
              <span className="section-eyebrow">Hybrid AI Tutor · On-Device First</span>
              <h2>Ask SteelTutor about {topic.title}</h2>
              <p className="oneliner">
                Tap a curiosity prompt or ask your own question — Simple prefers Gemini Nano on-device; Deep routes to cloud Gemini.
              </p>

              <div className="prompt-chips">
                {topicPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="prompt-chip"
                    onClick={() => {
                      setQuestion(p);
                      void ask(true, p);
                    }}
                  >
                    ✦ {p}
                  </button>
                ))}
              </div>

              <label className="ask-label" htmlFor="q">
                Your question
              </label>
              <div className="ask-row">
                <input
                  id="q"
                  className="text-input"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void ask(true);
                  }}
                  placeholder={`e.g. Why does ${topic.title.toLowerCase()} matter for steel quality?`}
                />
                <button type="button" className="btn btn-primary" onClick={() => void ask(true)} disabled={loading}>
                  Simple · on-device
                </button>
                <button type="button" className="btn btn-ember" onClick={() => void ask(false)} disabled={loading}>
                  Deep · cloud
                </button>
              </div>

              <p className="ran-on">
                {RAN_ON_LABEL[ranOn]}
                {answerModel ? ` Model: ${answerModel}.` : ""}
              </p>

              {loading && <div className="shimmer-box">Thinking with hybrid AI…</div>}
              {answer && !loading && <div className="answer-box">{answer}</div>}

              {answer && !loading && (
                <div className="ask-row" style={{ marginTop: 12 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => void onListen()}>
                    {ttsStatus.startsWith("Speaking") || ttsStatus.startsWith("🔊") ? (
                      <span className="equalizer" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : (
                      "🔊"
                    )}{" "}
                    Listen
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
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

              <div className="diagram-panel">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => void onGenerateDiagram()}
                  disabled={imageLoading}
                >
                  {imageLoading ? "Generating diagram…" : "Generate AI technical diagram"}
                </button>
                {imageUrl && (
                  <figure>
                    <img src={imageUrl} alt={`Generated diagram for ${topic.title}`} />
                    <figcaption>Cloud · Imagen / Gemini image — model: {imageModel}</figcaption>
                  </figure>
                )}
                {imageError && <p className="error">{imageError}</p>}
                {!isConfigured && (
                  <p className="ran-on">
                    Image generation needs a Firebase config — demo mode shows this message, not a fake image.
                  </p>
                )}
              </div>
            </section>
          </>
        )}

        {mode === "calculators" && <CalculatorLab />}

        {mode === "sandbox" && (
          <>
            <section className="card">
              <span className="section-eyebrow">Open-Ended Hybrid AI</span>
              <h2>Ask Anything</h2>
              <p className="oneliner">Any metallurgy question — not just the selected lesson.</p>

              <div className="prompt-chips">
                {FREE_STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="prompt-chip"
                    onClick={() => {
                      setFreeQ(q);
                      void askFree(true, q);
                    }}
                  >
                    ✦ {q}
                  </button>
                ))}
              </div>

              <div className="ask-row">
                <input
                  className="text-input"
                  value={freeQ}
                  onChange={(e) => setFreeQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void askFree(true);
                  }}
                  placeholder="e.g. Why does stainless steel not rust?"
                  aria-label="Ask any metallurgy question"
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void askFree(true)}
                  disabled={freeLoading || !freeQ.trim()}
                >
                  Simple · on-device
                </button>
                <button
                  type="button"
                  className="btn btn-ember"
                  onClick={() => void askFree(false)}
                  disabled={freeLoading || !freeQ.trim()}
                >
                  Deep · cloud
                </button>
              </div>
              {freeLoading && <div className="shimmer-box">Thinking…</div>}
              {freeAnswer && !freeLoading && <div className="answer-box">{freeAnswer}</div>}
              {freeAnswer && !freeLoading && (
                <p className="ran-on">
                  {RAN_ON_LABEL[freeRanOn]}
                  {freeModel ? ` Model: ${freeModel}.` : ""}
                </p>
              )}
            </section>

            <section className="card">
              <span className="section-eyebrow">Multimodal Vision</span>
              <h2>Photo Analysis</h2>
              <p className="oneliner">
                Drop or upload a photo of a steel microstructure or process — the AI describes what it sees.
              </p>

              <div
                className={`dropzone ${draggingPhoto ? "dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingPhoto(true);
                }}
                onDragLeave={() => setDraggingPhoto(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDraggingPhoto(false);
                  onPhotoFile(e.dataTransfer.files?.[0]);
                }}
              >
                <p style={{ margin: "0 0 10px", fontWeight: 700 }}>
                  Drag &amp; drop a JPEG / PNG / WebP image here, or select a file:
                </p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => onPhotoFile(e.target.files?.[0])}
                  aria-label="Upload a metallurgy photo"
                />
              </div>

              {photoPreview && (
                <figure>
                  <div className="photo-scan-wrap">
                    <img src={photoPreview} alt="Uploaded metallurgy photo" className="photo-preview" />
                    {photoLoading && <div className="photo-scan-beam" />}
                  </div>
                </figure>
              )}
              {photoLoading && <div className="shimmer-box">Analysing microstructure / process photo…</div>}
              {photoResult && !photoLoading && <div className="answer-box">{photoResult}</div>}
              {photoResult && !photoLoading && (
                <p className="ran-on">
                  {RAN_ON_LABEL[photoRanOn]}
                  {photoModel ? ` Model: ${photoModel}.` : ""}
                </p>
              )}
              {photoError && <p className="error">{photoError}</p>}
            </section>
          </>
        )}
      </main>

      <footer>
        <p>
          Free tier covers text inference — no quota account needed for that. The Sprint 3 quota account unlocks
          billing-required features: image generation, cloud TTS and Gemini 4 Hydrogen for Deep answers. When those are
          unavailable the app falls back to bundled summaries, browser speech, or a clear message — it never fakes a
          result.
        </p>
      </footer>
    </div>
  );
}
