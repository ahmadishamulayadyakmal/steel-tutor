import { useState } from "react";
import type { Topic } from "../lib/topics";

interface QuizCardProps {
  topic: Topic;
  score: number;
  answered: number;
  streak: number;
  isMastered: boolean;
  onAnswer: (correct: boolean, topicCompletedPerfect: boolean) => void;
  onNextTopic: () => void;
}

const LETTERS = ["A", "B", "C", "D"];

export function QuizCard({
  topic,
  score,
  answered,
  streak,
  isMastered,
  onAnswer,
  onNextTopic,
}: QuizCardProps) {
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [topicCorrectMap, setTopicCorrectMap] = useState<Record<number, boolean>>({});

  const currentQ = topic.quiz[quizIdx];
  const isCorrect = picked === currentQ.answer;

  function pickOption(i: number) {
    if (picked !== null) return;
    setPicked(i);
    const correct = i === currentQ.answer;
    const nextMap = { ...topicCorrectMap, [quizIdx]: correct };
    setTopicCorrectMap(nextMap);

    const allCorrect =
      topic.quiz.length > 0 && topic.quiz.every((_, idx) => nextMap[idx] === true);
    onAnswer(correct, allCorrect);
  }

  function nextQuestion() {
    setQuizIdx((i) => (i + 1) % topic.quiz.length);
    setPicked(null);
  }

  return (
    <section className="card" aria-label={`Quick quiz for ${topic.title}`}>
      <div className="quiz-header">
        <div>
          <span className="section-eyebrow">Check Understanding</span>
          <h2>Quick Quiz — {topic.title}</h2>
        </div>
        <div className="quiz-pills">
          {streak >= 2 && <span className="streak-pill">🔥 {streak} streak</span>}
          {isMastered && <span className="sim-challenge-pill">★ Mastered</span>}
          <span className="sim-control-val">
            Session {score}/{answered}
          </span>
        </div>
      </div>

      <div className="walkthrough-bar">
        <div className="step-dots" aria-label="Question progress">
          {topic.quiz.map((q, idx) => (
            <button
              key={q.q}
              type="button"
              aria-label={`Question ${idx + 1}`}
              className={`step-dot ${idx === quizIdx ? "active" : topicCorrectMap[idx] ? "done" : ""}`}
              onClick={() => {
                setQuizIdx(idx);
                setPicked(null);
              }}
            />
          ))}
        </div>
        <span className="ran-on" style={{ margin: 0 }}>
          Question {quizIdx + 1} of {topic.quiz.length}
        </span>
      </div>

      <p className="quiz-q">{currentQ.q}</p>

      <div className="options">
        {currentQ.options.map((opt, i) => {
          const isAnswer = i === currentQ.answer;
          const cls =
            picked === null ? "" : isAnswer ? "correct" : picked === i ? "wrong" : "dim";
          return (
            <button
              key={opt}
              type="button"
              className={`option-btn ${cls}`}
              onClick={() => pickOption(i)}
              disabled={picked !== null}
            >
              <span className="option-letter">{LETTERS[i] ?? i + 1}</span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className={`why-box ${isCorrect ? "is-correct" : "is-wrong"}`}>
          <div>
            <strong>
              {isCorrect ? "✓ Spot on!" : "✗ Not quite."}
              {isCorrect && (
                <span className="confetti-dots" aria-hidden="true">
                  <span className="confetti-dot" style={{ background: "#16a34a" }} />
                  <span className="confetti-dot" style={{ background: "#f59e0b", animationDelay: "0.08s" }} />
                  <span className="confetti-dot" style={{ background: "#2563eb", animationDelay: "0.16s" }} />
                </span>
              )}
            </strong>{" "}
            {currentQ.why}
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            {quizIdx + 1 < topic.quiz.length ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={nextQuestion}>
                Next Question →
              </button>
            ) : (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={nextQuestion}>
                  ↺ Retry Q1
                </button>
                <button type="button" className="btn btn-emerald btn-sm" onClick={onNextTopic}>
                  Next Topic →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
