// MindScope V2.0 — bank quality gate runner: `npm run lint:bank`.
// Exit code 1 on any ERROR; WARNs are printed but do not fail the gate.
import { ALL_BANKS } from "../src/data/index";
import { lintBanks } from "../src/psychometrics/linter";

const report = lintBanks(ALL_BANKS);
console.log("MindScope bank linter");
console.log(`Banks: ${ALL_BANKS.length}  Questions: ${ALL_BANKS.reduce((s, b) => s + b.questions.length, 0)}`);
console.log("--- checks ---");
for (const c of report.checks) console.log(`  PASS ${c}`);
if (report.warnings.length > 0) {
  console.log("--- warnings ---");
  for (const w of report.warnings) console.log(`  WARN [${w.test}] ${w.code}: ${w.message}`);
}
if (report.errors.length > 0) {
  console.log("--- errors ---");
  for (const e of report.errors) console.log(`  ERROR [${e.test}] ${e.code}: ${e.message}`);
  console.log(`RESULT: FAIL — ${report.errors.length} error(s), ${report.warnings.length} warning(s)`);
  process.exit(1);
}
console.log(`RESULT: PASS — 0 errors, ${report.warnings.length} warning(s)`);
