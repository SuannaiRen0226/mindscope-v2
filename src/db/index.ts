import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { SCHEMA_BOOTSTRAP_SQL } from "./bootstrap";

export type AppDatabase =
  | PgliteDatabase<typeof schema>
  | NodePgDatabase<typeof schema>;

type GlobalDbState = {
  __mindscopeDb?: AppDatabase;
  __mindscopePgClient?: PGlite | Pool;
  __mindscopeInitPromise?: Promise<AppDatabase>;
  __mindscopeSeeded?: boolean;
};

const g = globalThis as unknown as GlobalDbState;

async function createDbConnection(): Promise<AppDatabase> {
  if (g.__mindscopeDb) return g.__mindscopeDb;

  const databaseUrl =
    process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();
  if (databaseUrl) {
    const pool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 15_000,
    });
    const db = drizzlePg(pool, { schema });
    const client = await pool.connect();
    try {
      await client.query("SELECT pg_advisory_lock(88202601)");
      await client.query(SCHEMA_BOOTSTRAP_SQL);
    } finally {
      await client.query("SELECT pg_advisory_unlock(88202601)").catch(() => {});
      client.release();
    }
    g.__mindscopePgClient = pool;
    g.__mindscopeDb = db;
    return db;
  }

  const dataDir = path.resolve(
    process.cwd(),
    process.env.PGLITE_DATA_DIR?.trim() || "./data/pgdata"
  );
  fs.mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  await client.waitReady;
  await client.exec(SCHEMA_BOOTSTRAP_SQL);
  const db = drizzlePglite(client, { schema });
  g.__mindscopePgClient = client;
  g.__mindscopeDb = db;
  return db;
}

export async function getDb(): Promise<AppDatabase> {
  if (!g.__mindscopeInitPromise) {
    g.__mindscopeInitPromise = createDbConnection().catch((err) => {
      g.__mindscopeInitPromise = undefined;
      throw err;
    });
  }
  const db = await g.__mindscopeInitPromise;

  if (!g.__mindscopeSeeded) {
    g.__mindscopeSeeded = true;
    try {
      const { seedDatabase } = await import("./seed");
      await seedDatabase(db);
    } catch (err) {
      g.__mindscopeSeeded = false;
      throw err;
    }
  }

  return db;
}

export async function getRawDbWithoutAutoSeed(): Promise<AppDatabase> {
  if (!g.__mindscopeInitPromise) {
    g.__mindscopeInitPromise = createDbConnection().catch((err) => {
      g.__mindscopeInitPromise = undefined;
      throw err;
    });
  }
  return g.__mindscopeInitPromise;
}

export async function closeDb(): Promise<void> {
  const client = g.__mindscopePgClient;
  g.__mindscopeDb = undefined;
  g.__mindscopePgClient = undefined;
  g.__mindscopeInitPromise = undefined;
  g.__mindscopeSeeded = false;
  if (!client) return;
  if (client instanceof PGlite) {
    await client.close();
  } else {
    await client.end();
  }
}
