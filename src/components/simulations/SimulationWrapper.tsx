import { useEffect, type ReactNode } from "react";

export interface ReadoutItem {
  label: string;
  value: string;
  tone?: "default" | "good" | "warn" | "danger" | "accent";
}

interface SimulationWrapperProps {
  title: string;
  subtitle: string;
  badge?: string;
  challengePrompt: string;
  challengeMet: boolean;
  alreadyCompleted: boolean;
  onComplete?: () => void;
  onReset?: () => void;
  playing?: boolean;
  onTogglePlay?: () => void;
  readouts?: ReadoutItem[];
  controls?: ReactNode;
  children: ReactNode;
}

export function SimulationWrapper({
  title,
  subtitle,
  badge = "INTERACTIVE LAB",
  challengePrompt,
  challengeMet,
  alreadyCompleted,
  onComplete,
  onReset,
  playing,
  onTogglePlay,
  readouts,
  controls,
  children,
}: SimulationWrapperProps) {
  useEffect(() => {
    if (challengeMet && !alreadyCompleted && onComplete) {
      onComplete();
    }
  }, [challengeMet, alreadyCompleted, onComplete]);

  const solved = challengeMet || alreadyCompleted;

  return (
    <section className="sim-card" aria-label={title}>
      <div className="sim-topbar">
        <div className="sim-title-wrap">
          <span className="sim-badge">⚡ {badge}</span>
          <h3 className="sim-title">{title}</h3>
          <p className="sim-subtitle">{subtitle}</p>
        </div>
        <div className="sim-actions">
          {onTogglePlay !== undefined && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onTogglePlay}>
              {playing ? "⏸ Pause" : "▶ Play"}
            </button>
          )}
          {onReset !== undefined && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
              ↺ Reset
            </button>
          )}
        </div>
      </div>

      <div className="sim-stage">{children}</div>

      {readouts && readouts.length > 0 && (
        <div className="sim-readouts">
          {readouts.map((r) => (
            <div key={r.label} className={`readout-pill ${r.tone ?? "default"}`}>
              <span className="readout-label">{r.label}</span>
              <span className="readout-value">{r.value}</span>
            </div>
          ))}
        </div>
      )}

      {controls && <div className="sim-controls">{controls}</div>}

      <div className={`sim-challenge ${solved ? "solved" : ""}`}>
        <div className="sim-challenge-text">
          <strong>{solved ? "Discovery Unlocked:" : "Discovery Challenge:"}</strong> {challengePrompt}
        </div>
        <span className="sim-challenge-pill">{solved ? "✓ Solved (+25 XP)" : "Adjust controls above"}</span>
      </div>
    </section>
  );
}
