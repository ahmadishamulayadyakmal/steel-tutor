import { useState } from "react";
import {
  ac3Temperature,
  carbonEquivalent,
  msTemperature,
  weldabilityNote,
} from "../lib/calculators";

type AlloyState = {
  C: string;
  Mn: string;
  Cr: string;
  Mo: string;
  V: string;
  Ni: string;
  Cu: string;
  Si: string;
};

const PRESETS: Array<{ name: string; desc: string; values: AlloyState }> = [
  {
    name: "AISI 4140 (Default)",
    desc: "Cr–Mo high-strength shaft & gear steel",
    values: { C: "0.40", Mn: "0.85", Cr: "1.00", Mo: "0.20", V: "0", Ni: "0", Cu: "0", Si: "0.25" },
  },
  {
    name: "A36 Structural",
    desc: "Weldable mild carbon steel",
    values: { C: "0.20", Mn: "0.80", Cr: "0", Mo: "0", V: "0", Ni: "0", Cu: "0", Si: "0.20" },
  },
  {
    name: "1045 Medium-C",
    desc: "Plain-carbon induction hardening grade",
    values: { C: "0.45", Mn: "0.75", Cr: "0", Mo: "0", V: "0", Ni: "0", Cu: "0", Si: "0.20" },
  },
  {
    name: "1095 Tool Steel",
    desc: "High-carbon blade & spring steel",
    values: { C: "0.95", Mn: "0.40", Cr: "0", Mo: "0", V: "0", Ni: "0", Cu: "0", Si: "0.20" },
  },
  {
    name: "Pure Iron",
    desc: "Zero alloying — baseline intercepts",
    values: { C: "0", Mn: "0", Cr: "0", Mo: "0", V: "0", Ni: "0", Cu: "0", Si: "0" },
  },
];

const SLIDER_MAX: Record<keyof AlloyState, number> = {
  C: 1.5,
  Mn: 2.0,
  Cr: 3.0,
  Mo: 1.0,
  V: 0.5,
  Ni: 3.5,
  Cu: 1.0,
  Si: 1.5,
};

function parseInput(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function CalculatorLab() {
  // Defaults are AISI 4140 (0.40 C, 0.85 Mn, 1.00 Cr, 0.20 Mo, 0.25 Si).
  const [calc, setCalc] = useState<AlloyState>(PRESETS[0].values);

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

  // Gauge needle angle (-90 deg = CE 0, +90 deg = CE 1.0)
  const ceClamped = ce !== null ? Math.max(0, Math.min(1, ce)) : 0;
  const needleDeg = -90 + ceClamped * 180;

  // Temperature bar positions (20 °C to 1000 °C)
  const mapTempPct = (t: number) => Math.max(2, Math.min(98, ((t - 20) / 980) * 100));
  const cVal = parsed.C ?? 0;

  return (
    <section className="card" aria-label="Steel calculators">
      <div className="card-header-row">
        <div>
          <span className="section-eyebrow">Deterministic Alloy Lab · No AI / No Network</span>
          <h2>Interactive Steel Alloy Composer</h2>
          <p className="oneliner">
            Tune alloying elements in wt% or pick a real grade to watch weldability, Ac3, and Ms respond live.
          </p>
        </div>
      </div>

      <div className="chip-row" style={{ marginTop: 14 }}>
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            className="chip-btn"
            title={p.desc}
            onClick={() => setCalc(p.values)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="calc-layout">
        <div>
          <div className="calc-sliders-grid">
            {(Object.keys(calc) as Array<keyof AlloyState>).map((key) => {
              const numericVal = parseInput(calc[key]) ?? 0;
              return (
                <div key={key} className="calc-element-card">
                  <div className="calc-element-top">
                    <label htmlFor={`calc-${key}`}>{key} (wt%)</label>
                    <input
                      id={`calc-${key}`}
                      type="number"
                      step="0.01"
                      min="0"
                      className="calc-num-input"
                      value={calc[key]}
                      onChange={(e) => setCalc((c) => ({ ...c, [key]: e.target.value }))}
                      aria-label={`${key} in weight percent`}
                    />
                  </div>
                  <input
                    type="range"
                    className="lab-slider"
                    min={0}
                    max={SLIDER_MAX[key]}
                    step={0.01}
                    value={Math.min(SLIDER_MAX[key], Math.max(0, numericVal))}
                    onChange={(e) => setCalc((c) => ({ ...c, [key]: e.target.value }))}
                    aria-label={`${key} slider`}
                  />
                </div>
              );
            })}
          </div>

          {!calcValid && (
            <p className="error">
              Enter a number in every field — results are hidden until all inputs are valid numbers.
            </p>
          )}
        </div>

        {calcValid && ce !== null && ms !== null && ac3 !== null && (
          <div className="calc-visual-stack">
            {/* 1. Weldability Gauge */}
            <div className="calc-viz-card">
              <p className="calc-viz-title">1. Weldability Risk Gauge (IIW CE)</p>
              <svg viewBox="0 0 320 132" role="img" aria-label="Carbon equivalent weldability gauge">
                {/* Green (<0.40), Amber (0.40-0.60), Red (>0.60) arcs */}
                <path d="M40,108 A120,120 0 0,1 123,20" fill="none" stroke="#16a34a" strokeWidth="14" strokeLinecap="round" />
                <path d="M127,18 A120,120 0 0,1 193,18" fill="none" stroke="#f59e0b" strokeWidth="14" />
                <path d="M197,20 A120,120 0 0,1 280,108" fill="none" stroke="#dc2626" strokeWidth="14" strokeLinecap="round" />

                {/* Needle */}
                <g transform={`translate(160, 108) rotate(${needleDeg})`}>
                  <line x1="0" y1="0" x2="0" y2="-88" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="0" cy="0" r="7" fill="#111827" />
                </g>

                <text x="160" y="96" textAnchor="middle" fontSize="18" fontWeight="800" fill="#111827">
                  CE = {ce.toFixed(3)}
                </text>
                <text x="42" y="126" fontSize="10" fontWeight="700" fill="#15803d">
                  0.0 Good
                </text>
                <text x="160" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b45309">
                  0.4–0.6 Fair
                </text>
                <text x="278" y="126" textAnchor="end" fontSize="10" fontWeight="700" fill="#b91c1c">
                  1.0 Poor
                </text>
              </svg>
              <p style={{ margin: "6px 0 0", fontSize: "0.88rem", fontWeight: 700 }}>{weldabilityNote(ce)}</p>
            </div>

            {/* 2. Thermal Transformation Ladder */}
            <div className="calc-viz-card">
              <p className="calc-viz-title">2. Thermal Transformation Ladder (Andrews)</p>
              <svg viewBox="0 0 320 96" role="img" aria-label="Ms and Ac3 temperature ladder">
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="55%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </linearGradient>
                </defs>
                <rect x="16" y="38" width="288" height="12" rx="6" fill="url(#tempGrad)" />

                {/* Ms marker */}
                <circle cx={16 + (mapTempPct(ms) / 100) * 288} cy="44" r="7" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                <text x={16 + (mapTempPct(ms) / 100) * 288} y="24" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1d4ed8">
                  Ms {ms.toFixed(0)}°C
                </text>

                {/* Ac3 marker */}
                <circle cx={16 + (mapTempPct(ac3) / 100) * 288} cy="44" r="7" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
                <text x={16 + (mapTempPct(ac3) / 100) * 288} y="74" textAnchor="middle" fontSize="10" fontWeight="800" fill="#b91c1c">
                  Ac3 {ac3.toFixed(0)}°C
                </text>

                <text x="16" y="88" fontSize="9" fill="#64748b">
                  20 °C
                </text>
                <text x="304" y="88" textAnchor="end" fontSize="9" fill="#64748b">
                  1,000 °C
                </text>
              </svg>
              <p style={{ margin: "2px 0 0", fontSize: "0.84rem", color: "#475569" }}>
                Heat above <strong>{ac3.toFixed(0)} °C</strong> to austenitise; quench past{" "}
                <strong>{ms.toFixed(0)} °C</strong> to start forming martensite.
              </p>
            </div>

            {/* 3. Predicted Annealed Tendency + Formula */}
            <div className="calc-viz-card">
              <p className="calc-viz-title">3. Annealed Structure Hint &amp; Equations</p>
              <p style={{ margin: "0 0 6px", fontSize: "0.88rem", fontWeight: 700, color: "#1e293b" }}>
                {cVal < 0.05
                  ? "Mostly soft BCC Ferrite grains"
                  : cVal < 0.72
                    ? `Hypoeutectoid (~${Math.min(95, Math.round((cVal / 0.76) * 100))}% Pearlite + Ferrite)`
                    : cVal <= 0.85
                      ? "Near-eutectoid (~100% lamellar Pearlite)"
                      : "Hypereutectoid (Pearlite + hard Fe₃C network)"}
              </p>
              <p className="ran-on" style={{ margin: 0 }}>
                CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15; Ms = 539 − 423·C − 30.4·Mn − 17.7·Ni − 12.1·Cr − 7.5·Mo;
                Ac3 = 910 − 203·√C − 30·Mn − 15.2·Ni − 11·Cr + 31.5·Mo + 44.7·Si. Estimates for teaching, not design values.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
