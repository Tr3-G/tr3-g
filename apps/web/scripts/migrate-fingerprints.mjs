import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import postgres from "postgres"

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const envFile = path.join(scriptDir, "..", ".env")
let databaseUrl = process.env.DATABASE_URL

if (!databaseUrl && fs.existsSync(envFile)) {
  const content = fs.readFileSync(envFile, "utf8")
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed.startsWith("DATABASE_URL=")) continue
    databaseUrl = trimmed.slice("DATABASE_URL=".length).trim().replace(/^("|')(.*)(\1)$/, "$2")
    break
  }
}

if (!databaseUrl) {
  console.error("DATABASE_URL is not configured in the environment or apps/web/.env")
  process.exit(1)
}

const sql = postgres(databaseUrl, { max: 1, prepare: false })

try {
  await sql.begin(async (transaction) => {
    await transaction.unsafe(`
      CREATE TABLE IF NOT EXISTS biodata_fingerprint_enrollments (
        id text PRIMARY KEY,
        biodata_id text NOT NULL REFERENCES biodata(id) ON DELETE CASCADE,
        finger_slot integer NOT NULL CHECK (finger_slot BETWEEN 1 AND 4),
        label text NOT NULL,
        sample_ciphertext text NOT NULL,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        UNIQUE (biodata_id, finger_slot)
      );
      CREATE INDEX IF NOT EXISTS biodata_fingerprint_enrollments_biodata_idx
        ON biodata_fingerprint_enrollments(biodata_id);
    `)
  })
  console.log("Fingerprint enrollment table and index are ready.")
} finally {
  await sql.end()
}
