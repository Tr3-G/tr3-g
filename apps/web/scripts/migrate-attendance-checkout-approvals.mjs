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
    if (trimmed.startsWith("DATABASE_URL=")) {
      databaseUrl = trimmed.slice("DATABASE_URL=".length).trim().replace(/^("|')(.*)\1$/, "$2")
      break
    }
  }
}
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to migrate attendance checkout approvals")
}

const sql = postgres(databaseUrl, { max: 1, prepare: false })
try {
  await sql.begin(async (transaction) => {
    await transaction.unsafe(`
      CREATE TABLE IF NOT EXISTS attendance_checkout_approvals (
        id text PRIMARY KEY,
        staff_uid text NOT NULL,
        attendance_date date NOT NULL,
        approved_checkout_at timestamptz NOT NULL,
        reason text NOT NULL DEFAULT '',
        approved_by_id text NOT NULL DEFAULT '',
        approved_by_name text NOT NULL DEFAULT '',
        used_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT NOW(),
        updated_at timestamptz NOT NULL DEFAULT NOW(),
        UNIQUE (staff_uid, attendance_date)
      );
      CREATE INDEX IF NOT EXISTS attendance_checkout_approvals_date_idx
        ON attendance_checkout_approvals(attendance_date, used_at);
    `)

    for (const [key, value, description] of [
      ["attendance_clock_in_start", "08:00", "Earliest local time staff may clock in"],
      ["attendance_clock_in_end", "11:00", "Latest local time staff may clock in"],
      ["attendance_clock_out_start", "17:00", "Earliest local time staff may clock out"],
      ["attendance_clock_out_end", "23:59", "Latest local time staff may clock out"],
      ["attendance_min_shift_minutes", 120, "Minimum time between clock-in and regular clock-out"],
    ]) {
      await transaction`INSERT INTO system_config (key, value, description)
        VALUES (${key}, ${JSON.stringify(value)}::jsonb, ${description})
        ON CONFLICT (key) DO NOTHING`
    }
  })
  console.log("Attendance clock settings and checkout approval table are ready.")
} finally {
  await sql.end()
}
