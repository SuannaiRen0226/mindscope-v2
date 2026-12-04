// MindScope V2.0 — Stage 4 isolated-delete verification (read-only).
// Usage: npx tsx scripts/verify-isolated-delete.ts <path-to-json>
// The JSON is written by tests/e2e/stage4.spec.ts and holds ONLY the
// temporary test account's identifiers (email, userId, resultIds).
//
// Asserts that every row belonging to THAT account alone is zero:
//   User, AssessmentSession, AnswerRecord, AssessmentResult, AIReport,
//   ConsentRecord.
// Safety rules (hard-coded, never bypassed):
//   - the email must match /^stage4-\\d+@example\\.test$/;
//   - the script only COUNTS rows; it never deletes, updates or resets
//     anything — the 10 seeded banks, metadata and all other records
//     are never touched. A bank sanity line (read-only counts) is
//     printed to show the seed is intact.
// Exit 0 only when every count is 0; exit 1 otherwise.
import { readFileSync } from "node:fs";
import { db } from "@/lib/db";

const file = process.argv[2];
if (!file) {
  console.error("usage: npx tsx scripts/verify-isolated-delete.ts <stage4-isolated-delete.json>");
  process.exit(2);
}
const { email, userId, resultIds } = JSON.parse(readFileSync(file, "utf-8")) as {
  email: string;
  userId: string;
  resultIds: string[];
};
if (!/^stage4-\d+@example\.test$/.test(email) || typeof userId !== "string" || !userId) {
  console.error(`refusing: unexpected test account identifier (email=${email})`);
  process.exit(2);
}

async function main() {
  const counts: [string, number][] = [
    ["User", await db.user.count({ where: { id: userId } })],
    ["AssessmentSession (by userId)", await db.assessmentSession.count({ where: { userId } })],
    [
      "AnswerRecord (via session.userId)",
      await db.answerRecord.count({ where: { session: { userId } } }),
    ],
    ["AssessmentResult (by id)", await db.assessmentResult.count({ where: { id: { in: resultIds } } })],
    ["AssessmentResult (by userId)", await db.assessmentResult.count({ where: { userId } })],
    ["AIReport (by resultId)", await db.aIReport.count({ where: { resultId: { in: resultIds } } })],
    ["AIReport (by userId)", await db.aIReport.count({ where: { userId } })],
    ["ConsentRecord (by userId)", await db.consentRecord.count({ where: { userId } })],
  ];
  for (const [label, n] of counts) console.log(`  ${label}: ${n}`);
  // Bank sanity (read-only): the seed must be untouched.
  const tests = await db.test.count();
  const questions = await db.question.count();
  console.log(`  bank sanity: tests=${tests} questions=${questions} (expect 10 / 483 incl. archived v2.0.0 cognitive)`);
  const bad = counts.filter(([, n]) => n !== 0);
  if (bad.length > 0) {
    console.error(`FAIL: ${bad.length} table(s) still hold rows for isolated test account ${email}`);
    process.exit(1);
  }
  console.log(`PASS: isolated test account ${email} fully removed; no other data touched.`);
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
