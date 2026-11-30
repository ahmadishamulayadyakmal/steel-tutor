import { useEffect, useState } from "react";
import { SimulationWrapper } from "./SimulationWrapper";
import type { SimProps } from "./IronmakingSims";

/* ==================== 9. Iron–Carbon Diagram ==================== */
export function FeCDiagramSim({ alreadyCompleted, onComplete }: SimProps) {
  const [carbon, setCarbon] = useState(0.4); // 0 - 4.5 wt%
  const [temp, setTemp] = useState(900); // 400 - 1550 °C

  // Map (carbon, temp) -> phase label & microstructure type
  let phaseName = "";
  let microKind: "liquid" | "austenite" | "ferrite_pearlite" | "pearlite" | "pearlite_cementite" | "cast_iron" =
    "austenite";

  const a3Temp = Math.max(727, 910 - ((910 - 727) / 0.76) * Math.min(0.76, carbon));
  const acmTemp = 727 + ((1147 - 727) / (2.11 - 0.76)) * Math.max(0, carbon - 0.76);
  const liquidus =
    carbon <= 4.3 ? 1538 - ((1538 - 1147) / 4.3) * carbon : 1147 + ((1300 - 1147) / 2.37) * (carbon - 4.3);
  const solidus = carbon <= 2.11 ? 1538 - ((1538 - 1147) / 2.11) * carbon : 1147;

  if (temp >= liquidus) {
    phaseName = "Liquid Steel / Iron (L)";
    microKind = "liquid";
  } else if (temp >= solidus) {
    phaseName = carbon <= 2.11 ? "Mushy Zone (Austenite + Liquid)" : "Liquid + Austenite / Cementite";
    microKind = "liquid";
  } else if (carbon <= 2.11 && temp >= (carbon <= 0.76 ? a3Temp : acmTemp)) {
    phaseName = "Austenite (γ, FCC) — up to 2.11% C";
    microKind = "austenite";
  } else if (carbon > 2.11) {
    phaseName = "Cast Iron (Austenite/Pearlite + Fe₃C)";
    microKind = "cast_iron";
  } else if (carbon >= 0.7 && carbon <= 0.84 && temp <= 727) {
    phaseName = "100% Pearlite (α + Fe₃C lamellae)";
    microKind = "pearlite";
  } else if (carbon < 0.76) {
    phaseName = "Hypoeutectoid Steel (Ferrite α + Pearlite)";
    microKind = "ferrite_pearlite";
  } else {
    phaseName = "Hypereutectoid Steel (Pearlite + Cementite Fe₃C)";
    microKind = "pearlite_cementite";
  }

  const challengeMet = carbon >= 0.7 && carbon <= 0.84 && temp >= 650 && temp <= 740;

  // Diagram SVG box: x from 55 to 415 (0 -> 4.5% C), y from 35 (1600°C) to 220 (400°C)
  const mapX = (c: number) => 55 + (c / 4.5) * 360;
  const mapY = (t: number) => 220 - ((t - 400) / 1200) * 185;

  function onDiagramClick(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * 740;
    const svgY = ((e.clientY - rect.top) / rect.height) * 260;
    if (svgX >= 55 && svgX <= 415 && svgY >= 35 && svgY <= 220) {
      const nextC = Math.max(0.02, Math.min(4.5, Number((((svgX - 55) / 360) * 4.5).toFixed(2))));
      const nextT = Math.max(400, Math.min(1550, Math.round(400 + ((220 - svgY) / 185) * 1200)));
      setCarbon(nextC);
      setTemp(nextT);
    }
  }

  return (
    <SimulationWrapper
      title="Interactive Iron–Carbon Phase Map"
      subtitle="Click anywhere on the phase diagram (or drag the sliders) to watch the steel crystal structure transform in real time."
      challengePrompt="Navigate to the Eutectoid zone (~0.76% C, just below 727 °C) to form 100% lamellar Pearlite."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      onReset={() => {
        setCarbon(0.4);
        setTemp(900);
      }}
      readouts={[
        { label: "Alloy Class", value: carbon <= 2.11 ? "Steel (≤2.11% C)" : "Cast Iron (>2.11% C)", tone: "accent" },
        { label: "Position", value: `${carbon.toFixed(2)}% C @ ${temp} °C`, tone: "default" },
        { label: "Equilibrium Phases", value: phaseName, tone: challengeMet ? "good" : "default" },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Carbon Content</span>
              <span className="sim-control-val">{carbon.toFixed(2)}% C</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0.02}
              max={4.5}
              step={0.02}
              value={carbon}
              onChange={(e) => setCarbon(Number(e.target.value))}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Temperature</span>
              <span className="sim-control-val">{temp} °C</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={400}
              max={1550}
              step={10}
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
            />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 260" onClick={onDiagramClick} role="img" aria-label="Interactive Iron Carbon Phase Diagram">
        {/* Phase Regions */}
        <rect x="55" y="35" width="360" height="185" fill="#fff7ed" stroke="#94a3b8" strokeWidth="1.5" />
        {/* Austenite region polygon */}
        <polygon
          points={`${mapX(0)},${mapY(910)} ${mapX(0)},${mapY(1495)} ${mapX(2.11)},${mapY(1147)} ${mapX(0.76)},${mapY(727)}`}
          fill="#fed7aa"
          opacity="0.85"
        />
        {/* Below 727°C Steel */}
        <rect
          x={mapX(0)}
          y={mapY(727)}
          width={mapX(2.11) - mapX(0)}
          height={mapY(400) - mapY(727)}
          fill="#e0f2fe"
          opacity="0.8"
        />
        {/* Cast Iron region */}
        <rect
          x={mapX(2.11)}
          y={mapY(1147)}
          width={mapX(4.5) - mapX(2.11)}
          height={mapY(400) - mapY(1147)}
          fill="#e2e8f0"
          opacity="0.7"
        />

        {/* Key Phase Lines */}
        <polyline
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.5"
          points={`${mapX(0)},${mapY(1538)} ${mapX(4.3)},${mapY(1147)} ${mapX(4.5)},${mapY(1165)}`}
        />
        <line x1={mapX(0)} y1={mapY(910)} x2={mapX(0.76)} y2={mapY(727)} stroke="#2563eb" strokeWidth="2.5" />
        <line x1={mapX(0.76)} y1={mapY(727)} x2={mapX(2.11)} y2={mapY(1147)} stroke="#2563eb" strokeWidth="2.5" />
        <line x1={mapX(0)} y1={mapY(727)} x2={mapX(4.5)} y2={mapY(727)} stroke="#334155" strokeWidth="2" strokeDasharray="5 3" />
        <line x1={mapX(2.11)} y1={mapY(400)} x2={mapX(2.11)} y2={mapY(1147)} stroke="#7c3aed" strokeWidth="2" strokeDasharray="4 4" />

        {/* Eutectoid Star */}
        <circle cx={mapX(0.76)} cy={mapY(727)} r="5" fill="#16a34a" stroke="#ffffff" strokeWidth="1.5" />
        <text x={mapX(0.76) + 8} y={mapY(727) - 6} fontSize="9.5" fontWeight="800" fill="#15803d">
          Eutectoid (0.76% C, 727°C)
        </text>
        <text x={mapX(1.1)} y={mapY(990)} fontSize="11" fontWeight="800" fill="#9a3412">
          Austenite (γ)
        </text>
        <text x={mapX(2.22)} y={mapY(1280)} fontSize="10" fontWeight="800" fill="#6d28d9">
          2.11% C
        </text>
        <text x={mapX(2.5)} y={mapY(1440)} fontSize="11" fontWeight="800" fill="#dc2626">
          Liquid (L)
        </text>

        {/* Crosshair */}
        <line x1={mapX(carbon)} y1="35" x2={mapX(carbon)} y2="220" stroke="#2563eb" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="55" y1={mapY(temp)} x2="415" y2={mapY(temp)} stroke="#2563eb" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx={mapX(carbon)} cy={mapY(temp)} r="7" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5" />

        {/* Axes Labels */}
        <text x="235" y="245" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
          Carbon Content (wt% C) — Click map to explore
        </text>
        <text x="16" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155" transform="rotate(-90 16 130)">
          Temp (°C)
        </text>

        {/* Synchronized Microstructure Visualizer on Right */}
        <rect x="442" y="24" width="276" height="212" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="580" y="46" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          LIVE MICROSTRUCTURE VIEW
        </text>

        <g transform="translate(490, 60)">
          <rect width="180" height="128" rx="12" fill={microKind === "liquid" ? "#f97316" : "#f8fafc"} stroke="#334155" strokeWidth="2" />
          {microKind === "liquid" && (
            <>
              <circle cx="52" cy="48" r="10" fill="#fde047" opacity="0.65" className="svg-bubble" />
              <circle cx="115" cy="84" r="12" fill="#fde047" opacity="0.65" className="svg-bubble" />
              <text x="90" y="70" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
                Molten Atoms Flowing
              </text>
            </>
          )}
          {microKind === "austenite" && (
            <>
              <polygon points="10,10 86,10 74,64 10,72" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
              <polygon points="86,10 170,10 170,74 74,64" fill="#ffedd5" stroke="#9a3412" strokeWidth="2" />
              <polygon points="10,72 74,64 98,118 10,118" fill="#ffedd5" stroke="#9a3412" strokeWidth="2" />
              <polygon points="74,64 170,74 170,118 98,118" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
              <text x="90" y="68" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c2d12">
                FCC γ Grains (Carbon Dissolved)
              </text>
            </>
          )}
          {(microKind === "pearlite" || microKind === "ferrite_pearlite" || microKind === "pearlite_cementite" || microKind === "cast_iron") && (
            <>
              {/* Lamellar pearlite stripes */}
              {[18, 30, 42, 54, 66, 78, 90, 102, 114].map((y) => (
                <line key={y} x1="12" y1={y} x2="168" y2={y + 4} stroke="#1e293b" strokeWidth={microKind === "pearlite" ? 4.5 : 3} opacity="0.8" />
              ))}
              {microKind === "ferrite_pearlite" && (
                <>
                  <circle cx="48" cy="44" r="24" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
                  <circle cx="132" cy="86" r="26" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
                </>
              )}
              {(microKind === "pearlite_cementite" || microKind === "cast_iron") && (
                <path d="M12,12 L90,64 L168,12 M90,64 L90,120" stroke="#7c3aed" strokeWidth="5" fill="none" />
              )}
            </>
          )}
        </g>
        <text x="580" y="212" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1d4ed8">
          {phaseName}
        </text>
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 10. Quenching & Tempering ==================== */
type QuenchMedium = "furnace" | "oil" | "water";

export function QuenchTemperSim({ alreadyCompleted, onComplete }: SimProps) {
  const [quench, setQuench] = useState<QuenchMedium>("furnace");
  const [temperOn, setTemperOn] = useState(false);
  const [temperTemp, setTemperTemp] = useState(400); // 150 - 650 °C

  // Calculate resulting phase, Hardness (HRC), and Toughness (J)
  let phase = "";
  let hardness = 18;
  let toughness = 72;

  if (quench === "furnace") {
    phase = "Coarse Pearlite (Soft, ductile)";
    hardness = 18;
    toughness = 75;
  } else if (quench === "oil") {
    if (!temperOn) {
      phase = "Martensite + Bainite (Very hard, stressed)";
      hardness = 56;
      toughness = 14;
    } else {
      phase = `Tempered Martensite (${temperTemp} °C)`;
      hardness = Math.round(56 - ((temperTemp - 150) / 500) * 20);
      toughness = Math.round(16 + ((temperTemp - 150) / 500) * 52);
    }
  } else {
    if (!temperOn) {
      phase = "As-Quenched Martensite (Glass-hard, brittle!)";
      hardness = 63;
      toughness = 8;
    } else {
      phase = `Tempered Martensite (${temperTemp} °C)`;
      hardness = Math.round(63 - ((temperTemp - 150) / 500) * 24);
      toughness = Math.round(12 + ((temperTemp - 150) / 500) * 56);
    }
  }

  const formedMartensite = quench !== "furnace";
  const challengeMet = formedMartensite && temperOn && hardness >= 45 && toughness >= 40;

  // TTT Curve cooling path coordinates
  const coolPath =
    quench === "furnace"
      ? "M75,48 C135,55 180,95 255,155"
      : quench === "oil"
        ? "M75,48 C95,95 104,135 112,188"
        : "M75,48 C82,105 86,155 89,192";

  return (
    <SimulationWrapper
      title="TTT Quench Race & Tempering Trade-off"
      subtitle="Cool austenite fast enough to dodge the pearlite nose and form martensite, then temper to restore toughness."
      challengePrompt="Form Martensite (Oil or Water quench) AND temper it so Hardness ≥ 45 HRC while Toughness ≥ 40 J."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      onReset={() => {
        setQuench("furnace");
        setTemperOn(false);
        setTemperTemp(400);
      }}
      readouts={[
        { label: "Resulting Phase", value: phase, tone: formedMartensite ? "accent" : "default" },
        { label: "Hardness", value: `${hardness} HRC`, tone: hardness >= 45 ? "good" : "warn" },
        { label: "Toughness", value: `${toughness} J`, tone: toughness >= 40 ? "good" : "danger" },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>1. Quench Cooling Medium</span>
              <span className="sim-control-val">{quench.toUpperCase()}</span>
            </div>
            <div className="chip-row">
              <button type="button" className={`chip-btn ${quench === "furnace" ? "active" : ""}`} onClick={() => setQuench("furnace")}>
                Furnace (Slow)
              </button>
              <button type="button" className={`chip-btn ${quench === "oil" ? "active" : ""}`} onClick={() => setQuench("oil")}>
                Oil (Fast)
              </button>
              <button type="button" className={`chip-btn ${quench === "water" ? "active" : ""}`} onClick={() => setQuench("water")}>
                Water (Fastest)
              </button>
            </div>
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>2. Temper Reheat</span>
              <span className="sim-control-val">{temperOn ? `${temperTemp} °C` : "OFF"}</span>
            </div>
            <div className="chip-row" style={{ marginBottom: 6 }}>
              <button type="button" className={`chip-btn ${!temperOn ? "active" : ""}`} onClick={() => setTemperOn(false)}>
                As-Quenched (No Temper)
              </button>
              <button type="button" className={`chip-btn ${temperOn ? "active" : ""}`} onClick={() => setTemperOn(true)}>
                ✓ Temper Steel
              </button>
            </div>
            {temperOn && (
              <input
                type="range"
                className="lab-slider"
                min={150}
                max={650}
                step={25}
                value={temperTemp}
                onChange={(e) => setTemperTemp(Number(e.target.value))}
              />
            )}
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 245" role="img" aria-label="TTT diagram cooling curve and hardness versus toughness meters">
        {/* TTT Diagram Panel */}
        <rect x="20" y="18" width="320" height="208" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="180" y="40" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          TTT COOLING RACE (AVOID THE NOSE!)
        </text>
        <line x1="65" y1="50" x2="65" y2="195" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="65" y1="195" x2="310" y2="195" stroke="#94a3b8" strokeWidth="1.5" />

        {/* Pearlite Nose C-Curve */}
        <path d="M265,68 Q115,105 265,152" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
        <text x="195" y="114" fontSize="10.5" fontWeight="800" fill="#92400e">
          Pearlite Nose
        </text>

        {/* Ms Line */}
        <line x1="65" y1="168" x2="310" y2="168" stroke="#2563eb" strokeWidth="2" strokeDasharray="5 4" />
        <text x="306" y="163" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#1d4ed8">
          Ms (~330°C) → Martensite
        </text>

        {/* Active Cooling Trajectory */}
        <path d={coolPath} fill="none" stroke="#dc2626" strokeWidth="3.5" className="svg-flow-down" />
        <text x="180" y="214" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
          Log Time (seconds → hours)
        </text>

        {/* Hardness vs Toughness Bars */}
        <rect x="366" y="18" width="354" height="208" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="543" y="40" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          MECHANICAL PROPERTY TRADE-OFF
        </text>

        {/* Hardness */}
        <text x="392" y="76" fontSize="11" fontWeight="700" fill="#334155">
          Hardness: {hardness} HRC (Target ≥ 45)
        </text>
        <rect x="392" y="84" width="295" height="16" rx="8" fill="#e2e8f0" />
        <rect x="392" y="84" width={Math.round((hardness / 70) * 295)} height="16" rx="8" fill="#ea580c" />
        <line x1={392 + Math.round((45 / 70) * 295)} y1="80" x2={392 + Math.round((45 / 70) * 295)} y2="104" stroke="#15803d" strokeWidth="2" />

        {/* Toughness */}
        <text x="392" y="132" fontSize="11" fontWeight="700" fill="#334155">
          Impact Toughness: {toughness} J (Target ≥ 40)
        </text>
        <rect x="392" y="140" width="295" height="16" rx="8" fill="#e2e8f0" />
        <rect x="392" y="140" width={Math.round((toughness / 80) * 295)} height="16" rx="8" fill="#2563eb" />
        <line x1={392 + Math.round((40 / 80) * 295)} y1="136" x2={392 + Math.round((40 / 80) * 295)} y2="160" stroke="#15803d" strokeWidth="2" />

        {/* Impact Status */}
        <rect
          x="392"
          y="174"
          width="295"
          height="36"
          rx="10"
          fill={toughness < 20 ? "#fef2f2" : challengeMet ? "#f0fdf4" : "#f8fafc"}
          stroke={toughness < 20 ? "#fecaca" : challengeMet ? "#bbf7d0" : "#e2e8f0"}
        />
        <text
          x="539"
          y="196"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill={toughness < 20 ? "#b91c1c" : challengeMet ? "#15803d" : "#475569"}
        >
          {toughness < 20
            ? "⚠ Brittle! Would shatter on impact — temper it!"
            : challengeMet
              ? "✓ Balanced high hardness + high toughness!"
              : "Too soft for wear tools — quench faster first."}
        </text>
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 11. Corrosion ==================== */
type ProtectionMode = "bare" | "paint" | "galvanized" | "stainless";

export function CorrosionSim({ alreadyCompleted, onComplete }: SimProps) {
  const [water, setWater] = useState(true);
  const [oxygen, setOxygen] = useState(true);
  const [salt, setSalt] = useState(true);
  const [mode, setMode] = useState<ProtectionMode>("bare");
  const [scratched, setScratched] = useState(false);

  const electrolyteActive = water && oxygen;
  let ironRusting = false;
  let zincSacrificing = false;
  let passiveHealed = false;
  let statusText = "Dry steel — no electrochemical cell";

  if (!water || !oxygen) {
    statusText = "No rust: needs BOTH water and oxygen";
  } else if (mode === "bare") {
    ironRusting = true;
    statusText = salt ? "Rapid pitting! Salt ions speed electron flow" : "Iron dissolves at anode → hydrated rust";
  } else if (mode === "paint") {
    if (scratched) {
      ironRusting = true;
      statusText = "Scratch exposes bare iron — rust creeps under paint!";
    } else {
      statusText = "Intact barrier blocks water and oxygen";
    }
  } else if (mode === "galvanized") {
    zincSacrificing = true;
    statusText = scratched
      ? "Zinc sacrifices itself at the scratch — steel stays protected!"
      : "Zinc coating acts as sacrificial anode";
  } else {
    passiveHealed = true;
    statusText = scratched
      ? "≥10.5% Cr self-heals a fresh Cr₂O₃ passive film instantly!"
      : "Invisible Cr₂O₃ passive film shields steel";
  }

  const challengeMet =
    water && oxygen && salt && scratched && (mode === "galvanized" || mode === "stainless") && !ironRusting;

  return (
    <SimulationWrapper
      title="Electrochemical Corrosion Cell"
      subtitle="See how water + oxygen create an iron-dissolving battery — and scratch different coatings to see which ones truly protect."
      challengePrompt="Turn on Salt Water, click 'Scratch Surface', and protect the steel with Zero Iron Pitting using Galvanized or Stainless."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      onReset={() => {
        setWater(true);
        setOxygen(true);
        setSalt(true);
        setMode("bare");
        setScratched(false);
      }}
      readouts={[
        {
          label: "Steel Base",
          value: ironRusting ? (salt ? "Fast Pitting!" : "Rusting") : "Protected (No Iron Loss)",
          tone: ironRusting ? "danger" : "good",
        },
        {
          label: "Mechanism",
          value: zincSacrificing ? "Zn → Zn²⁺ (Sacrificial)" : passiveHealed ? "Cr₂O₃ Passive Film" : statusText,
          tone: zincSacrificing || passiveHealed ? "good" : "default",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Environment</span>
              <span className="sim-control-val">{electrolyteActive ? (salt ? "Salt Water + O₂" : "Water + O₂") : "Incomplete"}</span>
            </div>
            <div className="chip-row">
              <button type="button" className={`chip-btn ${water ? "active" : ""}`} onClick={() => setWater((w) => !w)}>
                💧 Water: {water ? "ON" : "OFF"}
              </button>
              <button type="button" className={`chip-btn ${oxygen ? "active" : ""}`} onClick={() => setOxygen((o) => !o)}>
                🫧 Oxygen: {oxygen ? "ON" : "OFF"}
              </button>
              <button type="button" className={`chip-btn ${salt ? "active" : ""}`} onClick={() => setSalt((s) => !s)}>
                🧂 Salt: {salt ? "ON" : "OFF"}
              </button>
            </div>
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Protection &amp; Damage Test</span>
              <button
                type="button"
                className={`chip-btn ${scratched ? "danger-active" : ""}`}
                onClick={() => setScratched((s) => !s)}
              >
                {scratched ? "⚡ Scratched! (Click to heal)" : "🔪 Scratch Surface"}
              </button>
            </div>
            <div className="chip-row">
              {(["bare", "paint", "galvanized", "stainless"] as ProtectionMode[]).map((m) => (
                <button key={m} type="button" className={`chip-btn ${mode === m ? "active" : ""}`} onClick={() => setMode(m)}>
                  {m === "bare" ? "Bare Steel" : m === "paint" ? "Paint" : m === "galvanized" ? "Galvanized (Zn)" : "Stainless (≥10.5% Cr)"}
                </button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 245" role="img" aria-label="Steel corrosion droplet and protection cell">
        {/* Steel Substrate */}
        <rect x="70" y="138" width="600" height="84" rx="8" fill="#64748b" stroke="#334155" strokeWidth="2.5" />
        <text x="370" y="198" textAnchor="middle" fontSize="13" fontWeight="800" fill="#f8fafc">
          {mode === "stainless" ? "STAINLESS STEEL (Fe + ≥10.5% Cr)" : "CARBON STEEL SUBSTRATE (Fe)"}
        </text>

        {/* Coating Layer */}
        {mode === "paint" && (
          <>
            <rect x="70" y="126" width={scratched ? 275 : 600} height="12" fill="#2563eb" />
            {scratched && <rect x="395" y="126" width="275" height="12" fill="#2563eb" />}
          </>
        )}
        {mode === "galvanized" && (
          <>
            <rect x="70" y="124" width={scratched ? 275 : 600} height="14" fill="#cbd5e1" stroke="#475569" />
            {scratched && <rect x="395" y="124" width="275" height="14" fill="#cbd5e1" stroke="#475569" />}
            <text x="160" y="134" fontSize="9.5" fontWeight="800" fill="#1e293b">
              Zinc (Zn) Layer
            </text>
          </>
        )}
        {mode === "stainless" && (
          <rect x="70" y="131" width="600" height="7" fill="#10b981" opacity="0.85" />
        )}

        {/* Water Droplet */}
        {water && (
          <path
            d="M170,138 Q370,18 570,138 Z"
            fill={salt ? "#bae6fd" : "#e0f2fe"}
            stroke="#0284c7"
            strokeWidth="2"
            opacity="0.72"
          />
        )}

        {/* Iron Rust Pit & Electrons */}
        {ironRusting && (
          <>
            <path d="M340,138 Q370,172 400,138 Z" fill="#9a3412" />
            <circle cx="355" cy="112" r="14" fill="#ea580c" opacity="0.85" className="svg-bubble" />
            <circle cx="388" cy="104" r="11" fill="#c2410c" opacity="0.85" className="svg-bubble" />
            <path d="M370,152 L485,152" stroke="#facc15" strokeWidth="3" className="svg-march-right" />
            <text x="370" y="100" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c2d12">
              RUST (Fe₂O₃·nH₂O)
            </text>
            <text x="430" y="168" fontSize="10" fontWeight="800" fill="#fde047">
              e⁻ flow →
            </text>
          </>
        )}

        {/* Galvanized Sacrificial Electrons */}
        {zincSacrificing && (
          <>
            <path d="M310,131 L368,146" stroke="#facc15" strokeWidth="3" className="svg-march-right" />
            <text x="370" y="96" textAnchor="middle" fontSize="11" fontWeight="800" fill="#15803d">
              Zn sacrifices e⁻ to protect Steel!
            </text>
          </>
        )}

        {/* Stainless Self-healing */}
        {passiveHealed && (
          <text x="370" y="96" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
            ✓ Self-healing Cr₂O₃ passive barrier blocks corrosion
          </text>
        )}

        {/* Oxygen Labels */}
        <text x="515" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">
          {oxygen ? "Cathode: O₂ + H₂O + e⁻" : "No O₂"}
        </text>
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 12. Fatigue ==================== */
type SurfaceType = "notch" | "fillet" | "peened";

const SURFACE_INFO: Record<SurfaceType, { label: string; kt: number; enduranceMult: number }> = {
  notch: { label: "Sharp Notch (Kt = 3.0)", kt: 3.0, enduranceMult: 0.42 },
  fillet: { label: "Smooth Fillet (Kt = 1.2)", kt: 1.2, enduranceMult: 0.88 },
  peened: { label: "Polished + Shot-Peened", kt: 1.0, enduranceMult: 1.15 },
};

export function FatigueSim({ alreadyCompleted, onComplete }: SimProps) {
  const [stress, setStress] = useState(340); // MPa (yield = 600 MPa)
  const [surface, setSurface] = useState<SurfaceType>("notch");
  const [cycles, setCycles] = useState(0);
  const [playing, setPlaying] = useState(true);

  const info = SURFACE_INFO[surface];
  const enduranceLimit = Math.round(300 * info.enduranceMult); // MPa
  const infiniteLife = stress <= enduranceLimit;

  // Compute cycles to failure on log scale (10^3 to 10^7)
  const maxLogCycles = infiniteLife ? 7.2 : Math.max(3.2, 7 - ((stress - enduranceLimit) / 260) * 3.6);
  const lifeCycles = infiniteLife ? "∞ (> 10⁷ cycles)" : `~${Math.round(Math.pow(10, maxLogCycles)).toLocaleString()}`;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setCycles((c) => {
        if (infiniteLife) return (c + 1) % 100;
        if (c >= 100) {
          setPlaying(false);
          return 100;
        }
        return c + 3;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [playing, infiniteLife]);

  const fractured = !infiniteLife && cycles >= 100;
  const crackLen = infiniteLife ? 0 : Math.round((cycles / 100) * 36);
  const challengeMet = infiniteLife && stress >= 150;

  // S-N curve mapping: x = log10(N) from 3 to 7 (410 to 690), y = stress 100 to 550 (190 to 55)
  const snX = (logN: number) => 410 + ((logN - 3) / 4) * 270;
  const snY = (s: number) => 195 - ((s - 100) / 460) * 140;

  return (
    <SimulationWrapper
      title="Cyclic Fatigue & S–N Endurance Lab"
      subtitle="Repeated loads far below yield (600 MPa) still nucleate cracks at sharp corners — unless you stay below the endurance limit."
      challengePrompt="Eliminate the sharp stress concentration and tune Applied Stress so the part survives Infinite Life (> 10⁷ cycles)."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setStress(340);
        setSurface("notch");
        setCycles(0);
        setPlaying(true);
      }}
      readouts={[
        { label: "Applied Stress", value: `${stress} MPa (Yield: 600)`, tone: "accent" },
        { label: "Endurance Limit", value: `${enduranceLimit} MPa`, tone: "default" },
        {
          label: "Predicted Life",
          value: infiniteLife ? lifeCycles : fractured ? `FRACTURED @ ${lifeCycles}` : lifeCycles,
          tone: infiniteLife ? "good" : "danger",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Cyclic Stress Amplitude</span>
              <span className="sim-control-val">{stress} MPa</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={120}
              max={520}
              step={10}
              value={stress}
              onChange={(e) => {
                setCycles(0);
                setStress(Number(e.target.value));
              }}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Geometry &amp; Surface Finish</span>
              <span className="sim-control-val">Kt = {info.kt.toFixed(1)}</span>
            </div>
            <div className="chip-row">
              {(["notch", "fillet", "peened"] as SurfaceType[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip-btn ${surface === s ? "active" : ""}`}
                  onClick={() => {
                    setCycles(0);
                    setPlaying(true);
                    setSurface(s);
                  }}
                >
                  {SURFACE_INFO[s].label}
                </button>
              ))}
            </div>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 240" role="img" aria-label="Cyclic fatigue specimen and S-N curve">
        {/* Specimen Card */}
        <rect x="20" y="18" width="320" height="204" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="180" y="40" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          CYCLIC LOADED SHAFT SPECIMEN
        </text>

        {/* Stepped Bar */}
        <rect x="64" y="96" width="90" height="58" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
        <rect x="154" y="106" width="120" height="38" rx={surface === "notch" ? 0 : 8} fill="#94a3b8" stroke="#334155" strokeWidth="2" />

        {/* Stress Pulses */}
        <path d="M36,125 L58,125" stroke="#ea580c" strokeWidth="4" className="svg-march-right" />
        <path d="M304,125 L280,125" stroke="#ea580c" strokeWidth="4" className="svg-march-right" />

        {/* Growing Fatigue Crack */}
        {crackLen > 0 && (
          <polyline
            points={`156,106 ${159},${106 + crackLen * 0.45} ${155},${106 + crackLen * 0.75} 158,${106 + crackLen}`}
            fill="none"
            stroke="#dc2626"
            strokeWidth="3"
          />
        )}
        <text x="180" y="185" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={infiniteLife ? "#15803d" : "#b91c1c"}>
          {infiniteLife
            ? "✓ Below endurance limit — crack never grows!"
            : fractured
              ? "✗ Sudden final fracture!"
              : "Crack growing per cycle…"}
        </text>

        {/* S-N Curve */}
        <rect x="366" y="18" width="354" height="204" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="543" y="40" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          S–N CURVE (STRESS vs CYCLES)
        </text>
        <line x1="410" y1="55" x2="410" y2="195" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="410" y1="195" x2="690" y2="195" stroke="#94a3b8" strokeWidth="1.5" />

        {/* Endurance Limit Knee Curve */}
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="3"
          points={`${snX(3)},${snY(520)} ${snX(6.1)},${snY(enduranceLimit)} ${snX(7)},${snY(enduranceLimit)}`}
        />
        <line
          x1="410"
          y1={snY(enduranceLimit)}
          x2="690"
          y2={snY(enduranceLimit)}
          stroke="#16a34a"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <text x="688" y={snY(enduranceLimit) - 5} textAnchor="end" fontSize="9.5" fontWeight="800" fill="#15803d">
          Endurance Limit ({enduranceLimit} MPa)
        </text>

        {/* Current Operating Dot */}
        <circle
          cx={snX(Math.min(7, maxLogCycles))}
          cy={snY(stress)}
          r="7"
          fill={infiniteLife ? "#16a34a" : "#dc2626"}
          stroke="#ffffff"
          strokeWidth="2"
        />
        <text x="550" y="212" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
          Log Cycles to Failure (10³ → 10⁷+)
        </text>
      </svg>
    </SimulationWrapper>
  );
}
