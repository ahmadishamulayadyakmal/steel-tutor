// Deterministic steel calculators — no AI, no network, pure arithmetic.
// Formulas are the established ones used in textbooks; inputs are wt%.
// All functions throw on non-finite input instead of silently returning 0.

/** Carbon Equivalent (IIW): CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15 */
export function carbonEquivalent(input: {
  C: number;
  Mn: number;
  Cr: number;
  Mo: number;
  V: number;
  Ni: number;
  Cu: number;
}): number {
  for (const [k, v] of Object.entries(input)) {
    if (!Number.isFinite(v)) throw new Error(`carbonEquivalent: ${k} must be a finite number, got ${v}`);
    if (v < 0 || v > 100) throw new Error(`carbonEquivalent: ${k} out of range (0–100 wt%): ${v}`);
  }
  return input.C + input.Mn / 6 + (input.Cr + input.Mo + input.V) / 5 + (input.Ni + input.Cu) / 15;
}

export function weldabilityNote(ce: number): string {
  if (!Number.isFinite(ce)) throw new Error(`weldabilityNote: CE must be finite, got ${ce}`);
  if (ce < 0.4) return "Good weldability — usually weldable without preheat.";
  if (ce <= 0.6) return "Fair weldability — preheat and controlled cooling are usually needed.";
  return "Poor weldability — preheat, low-hydrogen practice and post-weld heat treatment are usually needed.";
}

/** Martensite start temperature, Andrews (1965): Ms = 539 − 423·C − 30.4·Mn − 17.7·Ni − 12.1·Cr − 7.5·Mo (°C) */
export function msTemperature(input: { C: number; Mn: number; Ni: number; Cr: number; Mo: number }): number {
  for (const [k, v] of Object.entries(input)) {
    if (!Number.isFinite(v)) throw new Error(`msTemperature: ${k} must be a finite number, got ${v}`);
    if (v < 0 || v > 100) throw new Error(`msTemperature: ${k} out of range (0–100 wt%): ${v}`);
  }
  return 539 - 423 * input.C - 30.4 * input.Mn - 17.7 * input.Ni - 12.1 * input.Cr - 7.5 * input.Mo;
}

/**
 * Ac3 temperature, Andrews (reduced form, wt%):
 * Ac3 = 910 − 203·√C − 30·Mn − 15.2·Ni − 11·Cr + 31.5·Mo + 44.7·Si (°C)
 * The full Andrews formula has extra terms (V, W, Cu, P, Al, As, Ti); this
 * reduced form is the one used for the common C–Mn–Cr–Mo–Ni–Si steels here.
 */
export function ac3Temperature(input: { C: number; Mn: number; Ni: number; Cr: number; Mo: number; Si: number }): number {
  for (const [k, v] of Object.entries(input)) {
    if (!Number.isFinite(v)) throw new Error(`ac3Temperature: ${k} must be a finite number, got ${v}`);
    if (v < 0 || v > 100) throw new Error(`ac3Temperature: ${k} out of range (0–100 wt%): ${v}`);
  }
  return (
    910 - 203 * Math.sqrt(input.C) - 30 * input.Mn - 15.2 * input.Ni - 11 * input.Cr + 31.5 * input.Mo + 44.7 * input.Si
  );
}

function assertClose(name: string, actual: number, expected: number, tolerance: number): void {
  if (!Number.isFinite(actual)) throw new Error(`check failed: ${name} is not finite (${actual})`);
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`check failed: ${name} = ${actual}, expected ${expected} ± ${tolerance}`);
  }
}

/**
 * Runnable sanity checks against real example steels. Throws on any failure.
 * Run with: `node --experimental-strip-types scripts/check-calculators.ts`
 * (also run by `npm run test:calc`).
 */
export function runCalculatorChecks(): string[] {
  const results: string[] = [];

  // Pure iron: CE must be 0, Ms 539 °C, Ac3 910 °C — the formula intercepts.
  const cePure = carbonEquivalent({ C: 0, Mn: 0, Cr: 0, Mo: 0, V: 0, Ni: 0, Cu: 0 });
  assertClose("CE pure iron", cePure, 0, 1e-9);
  results.push(`CE pure iron = ${cePure.toFixed(3)} (expected 0)`);

  const msPure = msTemperature({ C: 0, Mn: 0, Ni: 0, Cr: 0, Mo: 0 });
  assertClose("Ms pure iron", msPure, 539, 1e-9);
  results.push(`Ms pure iron = ${msPure.toFixed(1)} °C (expected 539)`);

  const ac3Pure = ac3Temperature({ C: 0, Mn: 0, Ni: 0, Cr: 0, Mo: 0, Si: 0 });
  assertClose("Ac3 pure iron", ac3Pure, 910, 1e-9);
  results.push(`Ac3 pure iron = ${ac3Pure.toFixed(1)} °C (expected 910)`);

  // Typical 0.40% C plain-carbon steel (0.80% Mn): CE ≈ 0.53, in the 0.5–0.6 band.
  const ce040 = carbonEquivalent({ C: 0.4, Mn: 0.8, Cr: 0, Mo: 0, V: 0, Ni: 0, Cu: 0 });
  assertClose("CE 0.40%C steel", ce040, 0.533, 0.01);
  if (ce040 < 0.5 || ce040 > 0.6) throw new Error(`check failed: CE 0.40%C steel ${ce040} outside 0.5–0.6`);
  results.push(`CE 0.40%C / 0.80%Mn steel = ${ce040.toFixed(3)} (expected ~0.53, in 0.5–0.6)`);

  // AISI 4140 (0.40 C, 0.85 Mn, 1.00 Cr, 0.20 Mo, 0.25 Si): Ms ≈ 330 °C, Ac3 ≈ 763 °C.
  // Literature values are Ms ~325 °C and Ac3 ~770–780 °C; the reduced Andrews
  // form is expected to land within ~15 °C of those.
  const ms4140 = msTemperature({ C: 0.4, Mn: 0.85, Ni: 0, Cr: 1.0, Mo: 0.2 });
  assertClose("Ms 4140", ms4140, 330.4, 1.0);
  results.push(`Ms 4140 = ${ms4140.toFixed(1)} °C (expected ~330)`);

  const ac34140 = ac3Temperature({ C: 0.4, Mn: 0.85, Ni: 0, Cr: 1.0, Mo: 0.2, Si: 0.25 });
  assertClose("Ac3 4140", ac34140, 762.6, 2.0);
  results.push(`Ac3 4140 = ${ac34140.toFixed(1)} °C (expected ~763)`);

  // Weldability bands.
  if (!weldabilityNote(0.3).startsWith("Good")) throw new Error("check failed: CE 0.3 should be Good");
  if (!weldabilityNote(0.5).startsWith("Fair")) throw new Error("check failed: CE 0.5 should be Fair");
  if (!weldabilityNote(0.7).startsWith("Poor")) throw new Error("check failed: CE 0.7 should be Poor");
  results.push("Weldability bands: 0.3 → Good, 0.5 → Fair, 0.7 → Poor");

  // Invalid input must throw loudly, never silently return 0.
  let threw = false;
  try {
    carbonEquivalent({ C: Number.NaN, Mn: 0, Cr: 0, Mo: 0, V: 0, Ni: 0, Cu: 0 });
  } catch {
    threw = true;
  }
  if (!threw) throw new Error("check failed: NaN input must throw");
  results.push("NaN input throws (no silent 0)");

  return results;
}
