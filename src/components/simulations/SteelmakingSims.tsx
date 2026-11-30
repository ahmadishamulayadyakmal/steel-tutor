import { useEffect, useState } from "react";
import { SimulationWrapper } from "./SimulationWrapper";
import type { SimProps } from "./IronmakingSims";

/* ==================== 6. Basic Oxygen Furnace (BOF) ==================== */
export function BofSim({ alreadyCompleted, onComplete }: SimProps) {
  const [blowMin, setBlowMin] = useState(4); // 0 - 20 min
  const [scrapPct, setScrapPct] = useState(8); // 0 - 30%
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setBlowMin((m) => {
        if (m >= 20) {
          setPlaying(false);
          return 20;
        }
        return Number((m + 0.5).toFixed(1));
      });
    }, 200);
    return () => window.clearInterval(id);
  }, [playing]);

  // Hot metal starts ~4.2% C at 1320°C. O2 blow drops C exponentially/linearly down to ~0.05% at 18 min.
  const carbonPct = Math.max(0.04, Number((4.2 * Math.pow(1 - blowMin / 22, 1.5)).toFixed(2)));
  // Oxidation heat raises temp up to ~1820°C without scrap; each 1% scrap cools by ~10°C
  const bathTemp = Math.round(1320 + blowMin * 25 - scrapPct * 9.5);

  const carbonOk = carbonPct < 0.4;
  const tempOk = bathTemp >= 1600 && bathTemp <= 1650;
  const challengeMet = carbonOk && tempOk;

  // Progress chart points for C curve
  const chartPoints = [0, 4, 8, 12, 16, 20]
    .map((m) => {
      const c = Math.max(0.04, 4.2 * Math.pow(1 - m / 22, 1.5));
      const x = 445 + (m / 20) * 235;
      const y = 185 - (c / 4.2) * 105;
      return `${x},${y}`;
    })
    .join(" ");

  const curX = 445 + (blowMin / 20) * 235;
  const curY = 185 - (carbonPct / 4.2) * 105;

  return (
    <SimulationWrapper
      title="Basic Oxygen Furnace (BOF) Blow"
      subtitle="Blow pure oxygen onto 4.2% C hot metal and balance the intense heat with recycled steel scrap coolant."
      challengePrompt="Decarburize below 0.40% C AND land tapping temperature in the 1,600–1,650 °C window."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        setBlowMin(4);
        setScrapPct(8);
      }}
      readouts={[
        { label: "Carbon Content", value: `${carbonPct.toFixed(2)}% C`, tone: carbonOk ? "good" : "warn" },
        {
          label: "Bath Temp",
          value: `${bathTemp} °C`,
          tone: tempOk ? "good" : bathTemp > 1650 ? "danger" : "warn",
        },
        {
          label: "Blow Status",
          value: challengeMet ? "Ready to Tap Steel!" : bathTemp > 1650 ? "Too Hot — Add Scrap!" : "Blowing O₂…",
          tone: challengeMet ? "good" : bathTemp > 1650 ? "danger" : "accent",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Oxygen Blow Time</span>
              <span className="sim-control-val">{blowMin.toFixed(1)} min</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0}
              max={20}
              step={0.5}
              value={blowMin}
              onChange={(e) => {
                setPlaying(false);
                setBlowMin(Number(e.target.value));
              }}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Scrap Steel Coolant</span>
              <span className="sim-control-val">{scrapPct}% charge</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0}
              max={30}
              step={1}
              value={scrapPct}
              onChange={(e) => setScrapPct(Number(e.target.value))}
            />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 250" role="img" aria-label="BOF vessel and carbon removal chart">
        {/* Pear-shaped BOF Vessel */}
        <path
          d="M140,48 L230,48 L268,118 L254,218 Q185,240 116,218 L102,118 Z"
          fill="#f1f5f9"
          stroke="#334155"
          strokeWidth="4"
        />
        {/* Molten Steel Bath */}
        <path
          d="M114,155 L256,155 L250,214 Q185,234 120,214 Z"
          fill={bathTemp > 1650 ? "#ef4444" : "#f97316"}
          className="svg-pulse-heat"
        />
        {/* Basic Lime Slag Layer */}
        <rect x="114" y="142" width="142" height="14" rx="4" fill="#d97706" opacity="0.85" />
        <text x="185" y="152" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
          Basic Lime Slag (removes P &amp; S)
        </text>

        {/* Water-Cooled Oxygen Lance */}
        <rect x="177" y="10" width="16" height="114" rx="4" fill="#64748b" stroke="#1e293b" strokeWidth="1.5" />
        {blowMin > 0 && blowMin < 20 && (
          <>
            <line x1="185" y1="124" x2="185" y2="152" stroke="#38bdf8" strokeWidth="5" className="svg-flow-down" />
            <circle cx="172" cy="136" r="3" fill="#facc15" className="svg-bubble" />
            <circle cx="198" cy="134" r="3" fill="#facc15" className="svg-bubble" />
            <line x1="158" y1="115" x2="150" y2="26" stroke="#7c3aed" strokeWidth="2.5" className="svg-flow-up" />
            <line x1="212" y1="115" x2="220" y2="26" stroke="#7c3aed" strokeWidth="2.5" className="svg-flow-up" />
          </>
        )}
        <text x="185" y="242" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e293b">
          BOF Vessel (~{bathTemp} °C)
        </text>
        <text x="275" y="34" fontSize="10" fontWeight="700" fill="#7c3aed">
          CO gas ↑
        </text>

        {/* Live Carbon Removal Chart */}
        <rect x="395" y="24" width="320" height="202" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="555" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">
          DECARBURIZATION CURVE
        </text>
        <line x1="445" y1="75" x2="445" y2="185" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="445" y1="185" x2="685" y2="185" stroke="#94a3b8" strokeWidth="1.5" />

        {/* Target Steel Band (<0.40% C) */}
        <rect x="445" y="175" width="240" height="10" fill="#dcfce7" />
        <text x="682" y="172" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#15803d">
          Steel &lt; 0.40% C
        </text>

        <polyline fill="none" stroke="#ea580c" strokeWidth="3" points={chartPoints} />
        <circle cx={curX} cy={curY} r="6.5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
        <text x="436" y="84" textAnchor="end" fontSize="9.5" fill="#64748b">
          4.2%
        </text>
        <text x="436" y="188" textAnchor="end" fontSize="9.5" fill="#64748b">
          0%
        </text>
        <text x="565" y="206" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
          Blow Time (0 → 20 min)
        </text>
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 7. Electric Arc Furnace (EAF) ==================== */
export function EafSim({ alreadyCompleted, onComplete }: SimProps) {
  const [meltPct, setMeltPct] = useState(35);
  const [scrapShare, setScrapShare] = useState(50); // % scrap vs DRI
  const [refiningOn, setRefiningOn] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setMeltPct((p) => {
        if (p >= 100) {
          setPlaying(false);
          return 100;
        }
        return Math.min(100, p + 4);
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [playing]);

  const temp = Math.round(350 + (meltPct / 100) * 1280); // 1630 °C at 100%
  const co2Saved = Math.round(scrapShare * 0.72); // % CO2 saved vs BF-BOF
  const tempOk = temp >= 1600 && temp <= 1650;
  const challengeMet = tempOk && scrapShare >= 80 && refiningOn;

  const liquidHeight = Math.round((meltPct / 100) * 58);

  return (
    <SimulationWrapper
      title="Electric Arc Furnace (EAF) Meltdown"
      subtitle="Strike a lightning-hot electric arc from graphite electrodes to melt recycled steel scrap and DRI."
      challengePrompt="Melt to tapping temperature (1,600–1,650 °C) using at least 80% recycled scrap with Lime/O₂ Refining ON."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        setMeltPct(35);
        setScrapShare(50);
        setRefiningOn(false);
      }}
      readouts={[
        { label: "Bath Temp", value: `${temp} °C`, tone: tempOk ? "good" : "warn" },
        { label: "Recycled Scrap", value: `${scrapShare}% (${100 - scrapShare}% DRI)`, tone: scrapShare >= 80 ? "good" : "default" },
        { label: "CO₂ Reduction", value: `~${co2Saved}% vs ore route`, tone: "accent" },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Arc Meltdown Progress</span>
              <span className="sim-control-val">{meltPct}%</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0}
              max={100}
              step={2}
              value={meltPct}
              onChange={(e) => {
                setPlaying(false);
                setMeltPct(Number(e.target.value));
              }}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Scrap Steel Share</span>
              <span className="sim-control-val">{scrapShare}%</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0}
              max={100}
              step={5}
              value={scrapShare}
              onChange={(e) => setScrapShare(Number(e.target.value))}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>O₂ + Lime Foaming Slag</span>
              <span className="sim-control-val">{refiningOn ? "ON" : "OFF"}</span>
            </div>
            <div className="chip-row">
              <button type="button" className={`chip-btn ${refiningOn ? "active" : ""}`} onClick={() => setRefiningOn(true)}>
                ✓ Refining ON
              </button>
              <button type="button" className={`chip-btn ${!refiningOn ? "active" : ""}`} onClick={() => setRefiningOn(false)}>
                Off
              </button>
            </div>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 250" role="img" aria-label="Electric arc furnace with graphite electrodes and molten bath">
        {/* EAF Bowl */}
        <path
          d="M110,72 L370,72 L352,202 Q240,235 128,202 Z"
          fill="#f1f5f9"
          stroke="#334155"
          strokeWidth="4"
        />
        {/* Water-cooled Roof */}
        <path d="M102,72 Q240,34 378,72 Z" fill="#475569" stroke="#1e293b" strokeWidth="2" />

        {/* Molten Bath */}
        {liquidHeight > 0 && (
          <path
            d={`M${122 + (100 - meltPct) * 0.08},${205 - liquidHeight} L${358 - (100 - meltPct) * 0.08},${205 - liquidHeight} L350,200 Q240,230 130,200 Z`}
            fill="#ea580c"
            className="svg-pulse-heat"
          />
        )}

        {/* Foaming Slag */}
        {refiningOn && meltPct > 30 && (
          <rect x="130" y={194 - liquidHeight} width="220" height="12" rx="6" fill="#f59e0b" opacity="0.88" />
        )}

        {/* Unmelted Scrap Chunks */}
        {meltPct < 92 && (
          <g opacity={1 - meltPct / 110}>
            <polygon points="150,152 178,136 196,158 164,174" fill="#64748b" stroke="#334155" />
            <polygon points="212,146 248,132 262,162 218,168" fill="#475569" stroke="#1e293b" />
            <polygon points="274,154 316,138 332,166 286,174" fill="#64748b" stroke="#334155" />
          </g>
        )}

        {/* 3 Graphite Electrodes & Electric Arcs */}
        {[175, 240, 305].map((ex) => (
          <g key={ex}>
            <rect x={ex - 9} y="14" width="18" height="106" rx="3" fill="#1e293b" />
            {meltPct < 100 && (
              <polyline
                points={`${ex},120 ${ex - 7},134 ${ex + 6},144 ${ex - 4},158`}
                fill="none"
                stroke="#a855f7"
                strokeLinecap="round"
                className="svg-arc-flicker"
              />
            )}
          </g>
        ))}

        {/* Right Info Panel */}
        <rect x="420" y="28" width="295" height="194" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="568" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">
          CIRCULAR STEEL RECYCLING
        </text>
        <text x="440" y="84" fontSize="11" fontWeight="700" fill="#334155">
          Arc Temp: &gt; 3,000 °C plasma
        </text>
        <text x="440" y="106" fontSize="11" fontWeight="700" fill="#334155">
          Bath Temp: {temp} °C (Tap 1,600–1,650 °C)
        </text>
        <text x="440" y="132" fontSize="11" fontWeight="700" fill="#0e7490">
          Charge: {scrapShare}% Scrap + {100 - scrapShare}% DRI
        </text>
        <rect x="440" y="148" width="255" height="12" rx="6" fill="#e2e8f0" />
        <rect x="440" y="148" width={Math.round((scrapShare / 100) * 255)} height="12" rx="6" fill="#16a34a" />
        <text x="440" y="184" fontSize="10.5" fontWeight="700" fill={refiningOn ? "#15803d" : "#b45309"}>
          {refiningOn ? "✓ Lime + O₂ removes P and shields arc" : "Turn on Refining to form foaming slag"}
        </text>
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 8. Continuous Casting ==================== */
export function ContinuousCastingSim({ alreadyCompleted, onComplete }: SimProps) {
  const [castSpeed, setCastSpeed] = useState(1.8); // m/min
  const [sprayCooling, setSprayCooling] = useState(55); // %
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 100), 140);
    return () => window.clearInterval(id);
  }, [playing]);

  // Shell thickness at mould exit (mm): slower speed + stronger cooling = thicker shell
  const shellMm = Number((18 - (castSpeed - 0.8) * 5.2 + (sprayCooling - 50) * 0.04).toFixed(1));
  // Metallurgical length (% of strand before full solidification): faster speed = deeper liquid core
  const liquidLengthPct = Math.min(112, Math.max(42, Math.round(52 + (castSpeed - 0.8) * 38 - (sprayCooling - 50) * 0.35)));

  const shellSafe = shellMm >= 14;
  const solidBeforeTorch = liquidLengthPct <= 95;
  const challengeMet = shellSafe && solidBeforeTorch;

  const torchOffset = (tick % 40) * 0.6;

  return (
    <SimulationWrapper
      title="Curved Slab Continuous Caster"
      subtitle="Pour liquid steel into a water-cooled copper mould, spray-cool the strand, and solidify before the torch cut-off."
      challengePrompt="Keep mould-exit shell ≥ 14 mm (no breakout!) AND solidify the liquid core before the torch cutter (≤ 95%)."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setCastSpeed(1.8);
        setSprayCooling(55);
      }}
      readouts={[
        {
          label: "Mould-Exit Shell",
          value: `${shellMm} mm`,
          tone: shellSafe ? "good" : "danger",
        },
        {
          label: "Liquid Core Length",
          value: `${liquidLengthPct}% of strand`,
          tone: solidBeforeTorch ? "good" : "danger",
        },
        {
          label: "Caster Safety",
          value: !shellSafe ? "BREAKOUT RISK!" : !solidBeforeTorch ? "Liquid at Torch!" : "Steady Continuous Slab",
          tone: challengeMet ? "good" : "danger",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Withdrawal Speed</span>
              <span className="sim-control-val">{castSpeed.toFixed(1)} m/min</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0.6}
              max={2.2}
              step={0.1}
              value={castSpeed}
              onChange={(e) => setCastSpeed(Number(e.target.value))}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Secondary Water Sprays</span>
              <span className="sim-control-val">{sprayCooling}%</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={30}
              max={100}
              step={5}
              value={sprayCooling}
              onChange={(e) => setSprayCooling(Number(e.target.value))}
            />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 250" role="img" aria-label="Continuous casting ladle tundish copper mould and strand">
        {/* Ladle */}
        <polygon points="35,18 115,18 106,68 44,68" fill="#334155" />
        <rect x="48" y="28" width="54" height="34" fill="#f97316" />
        <text x="75" y="13" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e293b">
          Ladle (1,530°C)
        </text>
        <line x1="75" y1="68" x2="75" y2="88" stroke="#f97316" strokeWidth="5" />

        {/* Tundish */}
        <polygon points="40,88 150,88 140,122 50,122" fill="#475569" />
        <rect x="52" y="96" width="86" height="20" fill="#f97316" />
        <text x="95" y="83" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
          Tundish
        </text>

        {/* Water-cooled Copper Mould */}
        <rect x="92" y="132" width="12" height="44" fill="#d97706" stroke="#92400e" />
        <rect x="136" y="132" width="12" height="44" fill="#d97706" stroke="#92400e" />
        <text x="168" y="150" fontSize="10" fontWeight="800" fill="#b45309">
          Copper Mould
        </text>

        {/* Curved Strand Body */}
        <path
          d="M104,132 L136,132 Q138,195 235,196 L600,196 L600,224 L230,224 Q104,220 104,132 Z"
          fill="#64748b"
          stroke="#1e293b"
          strokeWidth="2"
        />

        {/* Narrowing Liquid Steel Core */}
        <path
          d={`M111,132 L129,132 Q130,206 235,207 L${235 + (Math.min(100, liquidLengthPct) / 100) * 355},210 L235,213 Q113,210 111,132 Z`}
          fill="#f97316"
          className="svg-pulse-heat"
        />

        {/* Secondary Water Sprays */}
        {[175, 225, 285, 345].map((x) => (
          <line
            key={x}
            x1={x}
            y1="168"
            x2={x}
            y2="195"
            stroke="#0891b2"
            strokeWidth={sprayCooling >= 65 ? 3.5 : 2}
            className="svg-flow-down"
          />
        ))}
        <text x="260" y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0e7490">
          Water Sprays ({sprayCooling}%)
        </text>

        {/* Torch Cut-Off */}
        <rect x={576 + torchOffset * 0.2} y="158" width="14" height="24" rx="3" fill="#dc2626" />
        <line x1={583 + torchOffset * 0.2} y1="182" x2={583 + torchOffset * 0.2} y2="196" stroke="#facc15" strokeWidth="3" />
        <text x="583" y="150" textAnchor="middle" fontSize="10" fontWeight="800" fill="#b91c1c">
          Torch Cut-off
        </text>

        {/* Cut Slab */}
        <rect x={625 + torchOffset} y="196" width="84" height="28" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="2" />
        <text x="667" y="186" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
          Solid Slab
        </text>
      </svg>
    </SimulationWrapper>
  );
}
