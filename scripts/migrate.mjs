// Applies prisma/migrations over port 443, for networks that block Postgres port 5432.
// It keeps the same history table as Prisma, so `prisma migrate deploy` stays compatible.
import "dotenv/config";
import { createHash, randomUUID } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor ??= ws;

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is missing. Add it to your .env file.");
  process.exit(1);
}

const pool = new Pool({ connectionString: url });
let client;

try {
  client = await pool.connect();

  await client.query(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    id VARCHAR(36) PRIMARY KEY NOT NULL,
    checksum VARCHAR(64) NOT NULL,
    finished_at TIMESTAMPTZ,
    migration_name VARCHAR(255) NOT NULL,
    logs TEXT,
    rolled_back_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    applied_steps_count INTEGER NOT NULL DEFAULT 0
  )`);

  const { rows } = await client.query(
    `SELECT migration_name FROM "_prisma_migrations"
     WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`,
  );
  const applied = new Set(rows.map((row) => row.migration_name));

  const pending = readdirSync("prisma/migrations")
    .filter((name) => existsSync(`prisma/migrations/${name}/migration.sql`))
    .filter((name) => !applied.has(name))
    .sort();

  for (const name of pending) {
    const sql = readFileSync(`prisma/migrations/${name}/migration.sql`, "utf8");
    const checksum = createHash("sha256").update(sql).digest("hex");

    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        `INSERT INTO "_prisma_migrations"
           (id, checksum, migration_name, finished_at, applied_steps_count)
         VALUES ($1, $2, $3, now(), 1)`,
        [randomUUID(), checksum, name],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
    console.log(`Applied ${name}`);
  }

  console.log(pending.length ? "Database is ready." : "Database is already up to date.");
} catch (error) {
  console.error("Migration failed:", error.message ?? error);
  process.exitCode = 1;
} finally {
  client?.release();
  await pool.end();
}
