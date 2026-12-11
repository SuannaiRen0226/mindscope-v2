import fs from "node:fs";
import path from "node:path";
import { closeDb, getRawDbWithoutAutoSeed } from "./index";
import { seedDatabase } from "./seed";

function loadEnvFile(): void {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim();
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvFile();
  const db = await getRawDbWithoutAutoSeed();
  const res = await seedDatabase(db);
  console.log(
    `[MindScope Seed] 完成：新写入 ${res.seededTests} 套测评、${res.seededQuestions} 道题目；管理员账号：${res.adminEmail}`
  );
  await closeDb();
}

main().catch(async (err) => {
  console.error("[MindScope Seed] 初始化失败:", err);
  await closeDb();
  process.exit(1);
});
