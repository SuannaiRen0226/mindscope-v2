// MindScope V2.0 — read-only helper for E2E checks (Stage 5).
// Usage: npx tsx scripts/count-contributions.ts [testVersionId]
// Prints the total ResearchContribution row count (and, with a version
// id, that version's count) as JSON. Never writes anything.
import { PrismaClient } from "@prisma/client";

async function main() {
  const versionId = process.argv[2];
  const db = new PrismaClient();
  try {
    const total = await db.researchContribution.count();
    const version = versionId ? await db.researchContribution.count({ where: { testVersionId: versionId } }) : null;
    console.log(JSON.stringify({ total, version }));
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
