// Runnable calculator checks — run with `npm run test:calc`.
// Exits non-zero (and prints the failing check) if any check fails.
import { runCalculatorChecks } from "../src/lib/calculators.ts";

const results = runCalculatorChecks();
for (const line of results) console.log(`  ✓ ${line}`);
console.log(`All ${results.length} calculator checks passed.`);
