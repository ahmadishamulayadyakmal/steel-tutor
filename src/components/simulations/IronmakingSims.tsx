import { useEffect, useState } from "react";
import { SimulationWrapper } from "./SimulationWrapper";

export interface SimProps {
  alreadyCompleted: boolean;
  onComplete: () => void;
}

/* ==================== 1. Sintering ==================== */
export function SinteringSim({ alreadyCompleted, onComplete }: SimProps) {
  const [cokeBreeze, setCokeBreeze] = useState(3.4); // wt%
  const [grateSpeed, setGrateSpeed] = useState(3.4); // m/min

  // Burn-through point (% along strand): faster grate pushes flame front further right;
  // more coke slows vertical burn slightly while raising peak temp.
  const peakTemp = Math.round(1120 + cokeBreeze * 72 - (grateSpeed - 2.5) * 18);
  const burnThroughPct = Math.min(115, Math.max(40, Math.round(45 + grateSpeed * 14 + (cokeBreeze - 3.5) * 3)));

  const tempOk = peakTemp >= 1300 && peakTemp <= 1480;
  const burnOk = burnThroughPct >= 80 && burnThroughPct <= 98;
  const challengeMet = tempOk && burnOk;

  // Coordinates for the strand: x=45 to x=495 (width 450), y=95 to y=170 (bed height 75)
  const strandStart = 45;
  const strandLen = 450;
  const btX = strandStart + (Math.min(108, burnThroughPct) / 100) * strandLen;

  return (
    <SimulationWrapper
      title="Dwight–Lloyd Sinter Strand"
      subtitle="Ignite the top of the ore-coke bed and pull air downward so the flame front reaches the bottom right before discharge."
      challengePrompt="Reach a peak temperature of 1,300–1,480 °C and align burn-through between 80% and 98% of the strand."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      onReset={() => {
        setCokeBreeze(3.4);
        setGrateSpeed(3.4);
      }}
      readouts={[
        {
          label: "Peak Flame Temp",
          value: `${peakTemp.toLocaleString()} °C`,
          tone: tempOk ? "good" : peakTemp > 1480 ? "danger" : "warn",
        },
        {
          label: "Burn-Through Point",
          value: burnThroughPct > 100 ? `${burnThroughPct}% (Incomplete)` : `${burnThroughPct}%`,
          tone: burnOk ? "good" : "warn",
        },
        {
          label: "Bed Quality",
          value: challengeMet ? "Strong Porous Sinter" : burnThroughPct > 100 ? "Unfused Fines!" : peakTemp > 1480 ? "Over-melted Slag" : "Weakly Fused",
          tone: challengeMet ? "good" : "warn",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Coke Breeze Fuel</span>
              <span className="sim-control-val">{cokeBreeze.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={2.0}
              max={6.5}
              step={0.1}
              value={cokeBreeze}
              onChange={(e) => setCokeBreeze(Number(e.target.value))}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Grate Speed</span>
              <span className="sim-control-val">{grateSpeed.toFixed(1)} m/min</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={1.6}
              max={4.6}
              step={0.1}
              value={grateSpeed}
              onChange={(e) => setGrateSpeed(Number(e.target.value))}
            />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 270" role="img" aria-label="Sinter strand cross section and permeability comparison">
        <defs>
          <linearGradient id="flameFront" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ef4444" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#facc15" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Feed Hopper */}
        <polygon points="20,24 85,24 68,86 37,86" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        <text x="52" y="18" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
          Ore + Coke + Flux
        </text>
        <circle cx="48" cy="52" r="3" fill="#64748b" />
        <circle cx="57" cy="64" r="3" fill="#1e293b" />
        <circle cx="52" cy="75" r="3" fill="#94a3b8" />

        {/* Ignition Hood */}
        <rect x="86" y="46" width="84" height="40" rx="6" fill="#334155" />
        <text x="128" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f8fafc">
          IGNITION HOOD
        </text>
        <path d="M100,86 L108,96 L116,86 L124,96 L132,86 L140,96 L148,86 L156,96" fill="none" stroke="#f97316" strokeWidth="3" className="svg-pulse-heat" />

        {/* Raw Mix Bed */}
        <rect x="45" y="95" width="450" height="75" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="2" />

        {/* Fused Sintered Zone above flame front */}
        <polygon
          points={`95,95 495,95 495,${burnThroughPct > 100 ? 95 + (100 / burnThroughPct) * 75 : 170} ${Math.min(495, btX)},170`}
          fill={peakTemp > 1480 ? "#475569" : "#b45309"}
          opacity="0.72"
        />

        {/* Burn-through Flame Front */}
        <line
          x1="95"
          y1="96"
          x2={Math.min(495, btX)}
          y2={burnThroughPct > 100 ? 95 + (100 / burnThroughPct) * 75 : 170}
          stroke="url(#flameFront)"
          strokeWidth="10"
          strokeLinecap="round"
          className="svg-pulse-heat"
        />

        {/* Optimal Target Bracket at Discharge */}
        <rect x="405" y="167" width="82" height="7" rx="3" fill={burnOk ? "#16a34a" : "#2563eb"} opacity="0.85" />
        <text x="446" y="188" textAnchor="middle" fontSize="10" fontWeight="700" fill={burnOk ? "#15803d" : "#1d4ed8"}>
          Target Burn-Through (80–98%)
        </text>

        {/* Moving Grate Track */}
        <line x1="45" y1="173" x2="495" y2="173" stroke="#1e293b" strokeWidth="4" className="svg-march-right" />
        <circle cx="48" cy="178" r="9" fill="#334155" />
        <circle cx="492" cy="178" r="9" fill="#334155" />

        {/* Windboxes & Downward Suction Air */}
        {[120, 200, 280, 360, 440].map((x) => (
          <g key={x}>
            <polygon points={`${x - 24},194 ${x + 24},194 ${x + 12},228 ${x - 12},228`} fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
            <line x1={x} y1="112" x2={x} y2="215" stroke="#0891b2" strokeWidth="2.5" className="svg-flow-down" />
          </g>
        ))}
        <text x="280" y="246" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0e7490">
          Suction Windboxes pull air ↓ through bed
        </text>

        {/* Discharge Sinter Cake */}
        <polygon points="502,165 538,195 510,206 492,175" fill={challengeMet ? "#d97706" : "#64748b"} />
        <text x="518" y="222" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
          Crusher
        </text>

        {/* Permeability Comparison Panel */}
        <rect x="565" y="22" width="158" height="226" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="644" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e293b">
          GAS PERMEABILITY
        </text>
        <text x="644" y="57" textAnchor="middle" fontSize="9.5" fill="#64748b">
          Why blast furnaces need sinter
        </text>

        {/* Raw Fines (Choked) */}
        <rect x="580" y="68" width="128" height="66" rx="8" fill="#fef2f2" stroke="#fecaca" />
        <text x="644" y="83" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">
          Raw Fines: Choked!
        </text>
        <path d="M598,124 L598,108 M644,124 L644,108 M690,124 L690,108" stroke="#ef4444" strokeWidth="2" strokeDasharray="3 3" />
        {[592, 606, 620, 634, 648, 662, 676, 690].map((cx) => (
          <circle key={cx} cx={cx} cy={100} r="4" fill="#64748b" />
        ))}

        {/* Porous Sinter (Open Flow) */}
        <rect x="580" y="146" width="128" height="86" rx="8" fill="#f0fdf4" stroke="#bbf7d0" />
        <text x="644" y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803d">
          Sinter: Smooth Gas Flow
        </text>
        {[600, 644, 688].map((x) => (
          <line key={x} x1={x} y1="222" x2={x} y2="170" stroke="#16a34a" strokeWidth="2.5" className="svg-flow-up" />
        ))}
        <circle cx="614" cy="196" r="10" fill="#b45309" opacity="0.85" />
        <circle cx="646" cy="184" r="9" fill="#d97706" opacity="0.85" />
        <circle cx="672" cy="202" r="11" fill="#b45309" opacity="0.85" />
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 2. Pelletizing ==================== */
export function PelletizingSim({ alreadyCompleted, onComplete }: SimProps) {
  const [binderBalance, setBinderBalance] = useState(25); // 0-100
  const [indurationTemp, setIndurationTemp] = useState(1050); // °C

  // Sweet spot binderBalance 45-70 -> 9-16 mm
  const pelletDiameter = Number((4 + (binderBalance / 100) * 18).toFixed(1));
  const sizeOk = pelletDiameter >= 9 && pelletDiameter <= 16;
  const tempOk = indurationTemp >= 1250 && indurationTemp <= 1350;
  const crushStrength = Math.round(
    (sizeOk ? 1 : 0.72) * Math.max(40, Math.min(340, (indurationTemp - 750) * 0.48))
  );
  const challengeMet = sizeOk && tempOk;

  const pelletR = Math.max(5, Math.min(17, pelletDiameter * 0.85));

  return (
    <SimulationWrapper
      title="Balling Disc & Induration Kiln"
      subtitle="Roll ultra-fine concentrate with bentonite & moisture into uniform green balls, then fire them to full strength."
      challengePrompt="Form green pellets between 9–16 mm and indurate them at 1,250–1,350 °C."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      onReset={() => {
        setBinderBalance(25);
        setIndurationTemp(1050);
      }}
      readouts={[
        {
          label: "Green Pellet Size",
          value: `${pelletDiameter} mm`,
          tone: sizeOk ? "good" : "warn",
        },
        {
          label: "Induration Temp",
          value: `${indurationTemp.toLocaleString()} °C`,
          tone: tempOk ? "good" : indurationTemp > 1350 ? "danger" : "warn",
        },
        {
          label: "Crush Strength",
          value: `${crushStrength} daN/pellet`,
          tone: crushStrength >= 240 ? "good" : "default",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Bentonite + Moisture Mix</span>
              <span className="sim-control-val">{binderBalance}%</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={10}
              max={95}
              step={1}
              value={binderBalance}
              onChange={(e) => setBinderBalance(Number(e.target.value))}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Induration Firing Temp</span>
              <span className="sim-control-val">{indurationTemp} °C</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={850}
              max={1420}
              step={10}
              value={indurationTemp}
              onChange={(e) => setIndurationTemp(Number(e.target.value))}
            />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 250" role="img" aria-label="Disc pelletizer and induration furnace">
        {/* Stage 1: Disc Pelletizer */}
        <rect x="20" y="18" width="280" height="214" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="160" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">
          1. DISC PELLETIZER (BALLING)
        </text>
        <g className="svg-spin-pan">
          <circle cx="150" cy="132" r="72" fill="#e2e8f0" stroke="#475569" strokeWidth="5" />
          <line x1="150" y1="60" x2="150" y2="204" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="78" y1="132" x2="222" y2="132" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="122" cy="108" r={pelletR * 0.7} fill="#475569" />
          <circle cx="176" cy="116" r={pelletR * 0.85} fill="#334155" />
          <circle cx="148" cy="160" r={pelletR} fill="#1e293b" />
          <circle cx="182" cy="154" r={pelletR * 0.9} fill="#334155" />
        </g>
        <text x="160" y="222" textAnchor="middle" fontSize="11" fontWeight="700" fill={sizeOk ? "#15803d" : "#b45309"}>
          Green balls: {pelletDiameter} mm {sizeOk ? "(Ideal 9–16 mm)" : pelletDiameter < 9 ? "(Too small)" : "(Oversize)"}
        </text>

        {/* Conveyor Arrow */}
        <path d="M308,128 L368,128" stroke="#2563eb" strokeWidth="4" className="svg-march-right" />
        <polygon points="366,120 382,128 366,136" fill="#2563eb" />

        {/* Stage 2: Induration Furnace */}
        <rect x="388" y="18" width="332" height="214" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="554" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">
          2. INDURATION FURNACE (FIRING)
        </text>
        <rect
          x="412"
          y="62"
          width="284"
          height="112"
          rx="12"
          fill={indurationTemp >= 1250 ? "#ea580c" : "#f97316"}
          opacity={Math.min(0.95, 0.25 + (indurationTemp - 800) / 800)}
          className="svg-pulse-heat"
        />
        <rect x="412" y="62" width="284" height="112" rx="12" fill="none" stroke="#334155" strokeWidth="3" />
        {[448, 498, 548, 598, 648].map((cx) => (
          <circle
            key={cx}
            cx={cx}
            cy="128"
            r={pelletR}
            fill={indurationTemp >= 1250 ? "#7c2d12" : "#475569"}
            stroke="#fde68a"
            strokeWidth={tempOk ? 2 : 0}
          />
        ))}
        <text x="554" y="92" textAnchor="middle" fontSize="15" fontWeight="800" fill="#ffffff">
          {indurationTemp} °C
        </text>
        <text x="554" y="200" textAnchor="middle" fontSize="11" fontWeight="700" fill={tempOk ? "#15803d" : "#b45309"}>
          {indurationTemp < 1250
            ? "Too cool — pellets crumble during handling"
            : indurationTemp > 1350
              ? "Over-fired — pellets fuse into clusters!"
              : "Hard, uniform high-Fe pellets ready for BF / DRI"}
        </text>
        <text x="554" y="218" textAnchor="middle" fontSize="10.5" fill="#64748b">
          Strength target: ≥ 240 daN/pellet
        </text>
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 3. Blast Furnace ==================== */
type BfZone = "top" | "reduction" | "cohesive" | "hearth";

const BF_ZONES: Record<BfZone, { label: string; temp: string; reaction: string }> = {
  top: {
    label: "Top Charge & Drying",
    temp: "~200 °C",
    reaction: "Ore + Coke + Limestone descend; moisture evaporates",
  },
  reduction: {
    label: "Indirect Reduction Stack",
    temp: "~700–950 °C",
    reaction: "3Fe₂O₃ + CO → 2Fe₃O₄ + CO₂  |  FeO + CO → Fe + CO₂",
  },
  cohesive: {
    label: "Cohesive / Melting Zone",
    temp: "~1,150–1,350 °C",
    reaction: "Softening ore melts; coke grid stays solid to carry gas ↑",
  },
  hearth: {
    label: "Tuyeres & Hearth",
    temp: "~1,500 °C",
    reaction: "Hot blast burns coke → CO; molten iron (~4% C) + slag tapped",
  },
};

export function BlastFurnaceSim({ alreadyCompleted, onComplete }: SimProps) {
  const [zone, setZone] = useState<BfZone>("top");
  const [hotBlast, setHotBlast] = useState(950);
  const [limestoneOn, setLimestoneOn] = useState(false);

  const challengeMet = zone === "reduction" && limestoneOn && hotBlast >= 1050;

  return (
    <SimulationWrapper
      title="Blast Furnace Reactor Explorer"
      subtitle="Click any thermal zone inside the shaft to inspect its chemistry, and tune hot blast + limestone flux."
      challengePrompt="Click the Reduction Zone, enable Limestone Flux, and raise Hot Blast to at least 1,050 °C."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      onReset={() => {
        setZone("top");
        setHotBlast(950);
        setLimestoneOn(false);
      }}
      readouts={[
        { label: "Active Zone", value: BF_ZONES[zone].label, tone: "accent" },
        {
          label: "Hot Blast",
          value: `${hotBlast} °C`,
          tone: hotBlast >= 1050 ? "good" : "warn",
        },
        {
          label: "Slag Fluidity",
          value: limestoneOn ? "Fluid CaO–SiO₂ Slag" : "Viscous! Gangue Clogs",
          tone: limestoneOn ? "good" : "danger",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Hot Blast Temperature</span>
              <span className="sim-control-val">{hotBlast} °C</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={800}
              max={1250}
              step={25}
              value={hotBlast}
              onChange={(e) => setHotBlast(Number(e.target.value))}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Limestone Flux (CaCO₃)</span>
              <span className="sim-control-val">{limestoneOn ? "ON" : "OFF"}</span>
            </div>
            <div className="chip-row">
              <button
                type="button"
                className={`chip-btn ${limestoneOn ? "active" : ""}`}
                onClick={() => setLimestoneOn(true)}
              >
                ✓ Flux Enabled
              </button>
              <button
                type="button"
                className={`chip-btn ${!limestoneOn ? "danger-active" : ""}`}
                onClick={() => setLimestoneOn(false)}
              >
                ✗ No Limestone
              </button>
            </div>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 275" role="img" aria-label="Blast furnace cutaway diagram">
        {/* Furnace Outer Shell */}
        <polygon
          points="155,26 225,26 268,165 252,250 128,250 112,165"
          fill="#f1f5f9"
          stroke="#334155"
          strokeWidth="3.5"
        />

        {/* Thermal Zones (Clickable) */}
        <polygon
          points="158,32 222,32 236,78 144,78"
          fill={zone === "top" ? "#bfdbfe" : "#e2e8f0"}
          stroke={zone === "top" ? "#2563eb" : "none"}
          strokeWidth="2"
          style={{ cursor: "pointer" }}
          onClick={() => setZone("top")}
        />
        <polygon
          points="144,78 236,78 252,132 128,132"
          fill={zone === "reduction" ? "#fed7aa" : "#ffedd5"}
          stroke={zone === "reduction" ? "#ea580c" : "none"}
          strokeWidth="2"
          style={{ cursor: "pointer" }}
          onClick={() => setZone("reduction")}
        />
        <polygon
          points="128,132 252,132 264,178 116,178"
          fill={zone === "cohesive" ? "#fca5a5" : "#fecaca"}
          stroke={zone === "cohesive" ? "#dc2626" : "none"}
          strokeWidth="2"
          style={{ cursor: "pointer" }}
          onClick={() => setZone("cohesive")}
        />

        {/* Slag & Molten Hot Metal Hearth */}
        <polygon
          points="116,178 264,178 258,214 122,214"
          fill={limestoneOn ? "#f59e0b" : "#78716c"}
          opacity="0.88"
          style={{ cursor: "pointer" }}
          onClick={() => setZone("hearth")}
        />
        <polygon
          points="122,214 258,214 250,247 130,247"
          fill="#dc2626"
          className="svg-pulse-heat"
          style={{ cursor: "pointer" }}
          onClick={() => setZone("hearth")}
        />

        {/* Tuyeres Hot Blast Pipes */}
        <path d="M58,188 L122,188" stroke="#ea580c" strokeWidth="7" strokeLinecap="round" className="svg-march-right" />
        <path d="M322,188 L258,188" stroke="#ea580c" strokeWidth="7" strokeLinecap="round" className="svg-march-right" />
        <text x="54" y="176" fontSize="10" fontWeight="700" fill="#c2410c">
          Hot Blast ({hotBlast}°C)
        </text>

        {/* Rising CO Gas Streams */}
        <line x1="168" y1="196" x2="178" y2="42" stroke="#0891b2" strokeWidth="2.5" className="svg-flow-up" />
        <line x1="212" y1="196" x2="202" y2="42" stroke="#0891b2" strokeWidth="2.5" className="svg-flow-up" />

        {/* Zone Labels */}
        <text x="190" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b" pointerEvents="none">
          Top (~200°C)
        </text>
        <text x="190" y="109" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9a3412" pointerEvents="none">
          CO Reduction (700°C)
        </text>
        <text x="190" y="158" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991b1b" pointerEvents="none">
          Melting Zone
        </text>
        <text x="190" y="200" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff" pointerEvents="none">
          {limestoneOn ? "Fluid Slag" : "Clogged Slag!"}
        </text>
        <text x="190" y="235" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff" pointerEvents="none">
          Hot Metal (~1,500°C, 4% C)
        </text>

        {/* Interactive Inspector Card on Right */}
        <rect x="360" y="24" width="358" height="226" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="380" y="50" fontSize="11" fontWeight="800" fill="#2563eb">
          CLICK ANY FURNACE ZONE TO INSPECT
        </text>
        {(["top", "reduction", "cohesive", "hearth"] as BfZone[]).map((z, idx) => {
          const active = zone === z;
          const y = 66 + idx * 34;
          return (
            <g key={z} style={{ cursor: "pointer" }} onClick={() => setZone(z)}>
              <rect
                x="380"
                y={y}
                width="318"
                height="28"
                rx="8"
                fill={active ? "#eff6ff" : "#f8fafc"}
                stroke={active ? "#2563eb" : "#e2e8f0"}
                strokeWidth="1.5"
              />
              <text x="392" y={y + 18} fontSize="11" fontWeight="700" fill={active ? "#1d4ed8" : "#334155"}>
                {BF_ZONES[z].label}
              </text>
              <text x="686" y={y + 18} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#64748b">
                {BF_ZONES[z].temp}
              </text>
            </g>
          );
        })}
        <rect x="380" y="206" width="318" height="32" rx="8" fill="#fff7ed" stroke="#fed7aa" />
        <text x="539" y="226" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9a3412">
          {BF_ZONES[zone].reaction}
        </text>
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 4. Coke Making ==================== */
export function CokeMakingSim({ alreadyCompleted, onComplete }: SimProps) {
  const [airSealed, setAirSealed] = useState(true);
  const [hours, setHours] = useState(6);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setHours((h) => {
        if (h >= 20) {
          setPlaying(false);
          return 20;
        }
        return Number((h + 0.5).toFixed(1));
      });
    }, 220);
    return () => window.clearInterval(id);
  }, [playing]);

  const temp = Math.round(250 + (hours / 20) * 840);
  const volatilePct = Math.max(1, Math.round(32 - (hours / 20) * 30.5));
  const challengeMet = airSealed && hours >= 16 && hours <= 20;

  return (
    <SimulationWrapper
      title="Air-Sealed Coke Oven Battery"
      subtitle="Heat coking coal without air for 15–20 hours to drive off volatiles and leave strong, porous carbon."
      challengePrompt="Keep the oven Air-Sealed (no O₂) and bake for 16–20 hours (~1,000–1,100 °C)."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      playing={playing}
      onTogglePlay={() => setPlaying((p) => !p)}
      onReset={() => {
        setPlaying(false);
        setAirSealed(true);
        setHours(6);
      }}
      readouts={[
        { label: "Oven Temp", value: `${temp} °C`, tone: temp >= 1000 ? "good" : "default" },
        { label: "Remaining Volatiles", value: `${volatilePct}%`, tone: volatilePct <= 5 ? "good" : "warn" },
        {
          label: "Product",
          value: !airSealed ? "Burned to Ash!" : hours >= 16 ? "Strong Porous Coke" : "Partly Carbonised Coal",
          tone: !airSealed ? "danger" : hours >= 16 ? "good" : "warn",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Baking Time</span>
              <span className="sim-control-val">{hours.toFixed(1)} hrs</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={0}
              max={20}
              step={0.5}
              value={hours}
              onChange={(e) => {
                setPlaying(false);
                setHours(Number(e.target.value));
              }}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Oven Atmosphere</span>
              <span className="sim-control-val">{airSealed ? "No Air" : "O₂ Leaking!"}</span>
            </div>
            <div className="chip-row">
              <button
                type="button"
                className={`chip-btn ${airSealed ? "active" : ""}`}
                onClick={() => setAirSealed(true)}
              >
                🔒 Sealed (No Air)
              </button>
              <button
                type="button"
                className={`chip-btn ${!airSealed ? "danger-active" : ""}`}
                onClick={() => setAirSealed(false)}
              >
                🔥 Open Air Leak
              </button>
            </div>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 245" role="img" aria-label="Coke oven cross section">
        {/* Left & Right Heating Flues */}
        <rect x="70" y="60" width="54" height="160" rx="6" fill="#ea580c" opacity="0.88" className="svg-pulse-heat" />
        <rect x="336" y="60" width="54" height="160" rx="6" fill="#ea580c" opacity="0.88" className="svg-pulse-heat" />
        <text x="97" y="142" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
          FLUE
        </text>
        <text x="363" y="142" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
          FLUE
        </text>

        {/* Central Coal -> Coke Chamber */}
        <rect
          x="130"
          y="60"
          width="200"
          height="160"
          rx="4"
          fill={!airSealed ? "#9ca3af" : hours >= 16 ? "#1e293b" : "#334155"}
          stroke="#0f172a"
          strokeWidth="3"
        />

        {/* Seal Cap */}
        <rect x="124" y="48" width="212" height="14" rx="4" fill={airSealed ? "#16a34a" : "#dc2626"} />
        <text x="230" y="39" textAnchor="middle" fontSize="11" fontWeight="800" fill={airSealed ? "#15803d" : "#b91c1c"}>
          {airSealed ? "SEALED CHAMBER — VOLATILES PIPED TO RECOVERY" : "AIR LEAK! COAL BURNING AWAY TO ASH!"}
        </text>

        {/* Porous Coke Texture or Burn Flames */}
        {airSealed ? (
          <>
            {[160, 195, 230, 265, 300].map((cx, i) => (
              <circle key={cx} cx={cx} cy={120 + (i % 2) * 35} r={hours >= 16 ? 7 : 3} fill="#64748b" opacity="0.6" />
            ))}
            <line x1="230" y1="60" x2="230" y2="14" stroke="#7c3aed" strokeWidth="3" className="svg-flow-up" />
          </>
        ) : (
          <path d="M150,200 Q175,110 200,190 Q230,90 260,190 Q290,120 310,200" fill="#f97316" opacity="0.85" className="svg-pulse-heat" />
        )}

        {/* By-Product & Blast Furnace Roles Panel */}
        <rect x="425" y="28" width="290" height="194" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="570" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          COKE&apos;S 3 BLAST FURNACE JOBS
        </text>
        {[
          { title: "1. Fuel", desc: "Burns at tuyeres to supply ~1,500 °C heat" },
          { title: "2. Reductant", desc: "Generates CO gas to strip O₂ from ore" },
          { title: "3. Burden Support", desc: "Porous skeleton stays solid so gas rises" },
        ].map((item, idx) => (
          <g key={item.title}>
            <rect x="442" y={68 + idx * 48} width="256" height="38" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
            <text x="454" y={85 + idx * 48} fontSize="11" fontWeight="800" fill="#1d4ed8">
              {item.title}
            </text>
            <text x="454" y={100 + idx * 48} fontSize="9.8" fill="#475569">
              {item.desc}
            </text>
          </g>
        ))}
      </svg>
    </SimulationWrapper>
  );
}

/* ==================== 5. Direct Reduced Iron (DRI) ==================== */
export function DriSim({ alreadyCompleted, onComplete }: SimProps) {
  const [temp, setTemp] = useState(720); // °C
  const [h2Share, setH2Share] = useState(60); // % H2 vs CO

  const solidOk = temp >= 800 && temp <= 1050;
  const melted = temp > 1480;
  const clustered = temp > 1150 && !melted;
  // Metallisation rises with temperature up to ~95%, slightly boosted by H2 kinetics
  const metallisation = Math.min(96, Math.max(45, Math.round(52 + (temp - 600) * 0.085 + h2Share * 0.08)));
  const challengeMet = solidOk && metallisation >= 91;

  const oxygenCount = Math.max(1, Math.round(((100 - metallisation) / 55) * 8));

  return (
    <SimulationWrapper
      title="MIDREX Solid-State Shaft & Pellet Magnifier"
      subtitle="Strip oxygen from iron ore pellets using H₂ + CO gas without ever melting the iron."
      challengePrompt="Reach at least 91% metallisation while keeping the shaft in the solid-state sweet spot (800–1,050 °C)."
      challengeMet={challengeMet}
      alreadyCompleted={alreadyCompleted}
      onComplete={onComplete}
      onReset={() => {
        setTemp(720);
        setH2Share(60);
      }}
      readouts={[
        {
          label: "Shaft Temp",
          value: `${temp} °C`,
          tone: solidOk ? "good" : melted || clustered ? "danger" : "warn",
        },
        {
          label: "Metallisation",
          value: `${metallisation}%`,
          tone: metallisation >= 91 ? "good" : "warn",
        },
        {
          label: "Physical State",
          value: melted ? "Melted! (Not DRI)" : clustered ? "Stick / Clustering!" : "Porous Solid Sponge Iron",
          tone: melted || clustered ? "danger" : "good",
        },
      ]}
      controls={
        <>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>Reduction Gas Temp</span>
              <span className="sim-control-val">{temp} °C</span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={650}
              max={1520}
              step={10}
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
            />
          </div>
          <div className="sim-control-group">
            <div className="sim-control-label">
              <span>H₂ Gas Share (vs CO)</span>
              <span className="sim-control-val">
                {h2Share}% H₂ / {100 - h2Share}% CO
              </span>
            </div>
            <input
              type="range"
              className="lab-slider"
              min={20}
              max={95}
              step={5}
              value={h2Share}
              onChange={(e) => setH2Share(Number(e.target.value))}
            />
          </div>
        </>
      }
    >
      <svg viewBox="0 0 740 250" role="img" aria-label="DRI shaft furnace and magnified pellet lattice">
        {/* Shaft Furnace */}
        <polygon points="100,26 190,26 202,165 178,224 112,224 88,165" fill="#f1f5f9" stroke="#334155" strokeWidth="3" />
        <polygon
          points="102,42 188,42 197,162 174,218 116,218 93,162"
          fill={melted ? "#ef4444" : solidOk ? "#fed7aa" : "#e2e8f0"}
          opacity="0.85"
        />
        <line x1="125" y1="205" x2="125" y2="38" stroke="#0891b2" strokeWidth="2.5" className="svg-flow-up" />
        <line x1="165" y1="205" x2="165" y2="38" stroke="#0891b2" strokeWidth="2.5" className="svg-flow-up" />

        <text x="145" y="18" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e293b">
          DRI SHAFT FURNACE
        </text>
        <text x="145" y="240" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
          Exhaust: {h2Share >= 50 ? "Mostly H₂O steam" : "Mostly CO₂"}
        </text>

        {/* Gas Inlet */}
        <path d="M22,160 L90,160" stroke="#0891b2" strokeWidth="5" className="svg-march-right" />
        <text x="20" y="148" fontSize="10" fontWeight="700" fill="#0e7490">
          H₂ + CO
        </text>

        {/* Magnified Single Pellet View */}
        <rect x="275" y="22" width="440" height="206" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="495" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">
          MAGNIFIED PELLET: SPONGE IRON TRANSFORMATION
        </text>

        {/* Pellet Circle */}
        <circle
          cx="415"
          cy="134"
          r="66"
          fill={melted ? "#dc2626" : "#64748b"}
          stroke="#334155"
          strokeWidth="3"
        />
        {/* Porous voids left behind */}
        {[
          [390, 108],
          [432, 114],
          [402, 146],
          [442, 152],
          [385, 162],
          [420, 128],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="7" fill="#e2e8f0" opacity={metallisation > 75 ? 0.9 : 0.35} />
        ))}

        {/* Remaining Oxygen Atoms (Red) */}
        {Array.from({ length: oxygenCount }).map((_, idx) => {
          const angle = (idx / oxygenCount) * Math.PI * 2;
          const ox = 415 + Math.cos(angle) * 38;
          const oy = 134 + Math.sin(angle) * 38;
          return (
            <g key={idx}>
              <circle cx={ox} cy={oy} r="6.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
              <text x={ox} y={oy + 3} textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">
                O
              </text>
            </g>
          );
        })}

        {/* Reaction Summary */}
        <rect x="512" y="72" width="184" height="122" rx="10" fill="#f8fafc" stroke="#e2e8f0" />
        <text x="604" y="96" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0e7490">
          Solid-State Chemistry
        </text>
        <text x="604" y="118" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">
          Fe₂O₃ + 3H₂ → 2Fe + 3H₂O
        </text>
        <text x="604" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">
          Fe₂O₃ + 3CO → 2Fe + 3CO₂
        </text>
        <text x="604" y="168" textAnchor="middle" fontSize="10" fill={challengeMet ? "#15803d" : "#64748b"} fontWeight="700">
          {melted ? "Overheated — iron melted!" : "Porous sponge iron (~0.5–2% C)"}
        </text>
      </svg>
    </SimulationWrapper>
  );
}
