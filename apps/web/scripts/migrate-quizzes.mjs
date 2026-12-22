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
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS quizzes (
      id text PRIMARY KEY,
      title text NOT NULL,
      slug text NOT NULL UNIQUE,
      description text NOT NULL DEFAULT '',
      active boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id text PRIMARY KEY,
      quiz_id text NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      question_type text NOT NULL CHECK (question_type IN ('objective', 'theory')),
      prompt text NOT NULL,
      options jsonb NOT NULL DEFAULT '[]'::jsonb,
      correct_option_index integer NOT NULL DEFAULT -1,
      points integer NOT NULL DEFAULT 1,
      position integer NOT NULL DEFAULT 0,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );
    CREATE INDEX IF NOT EXISTS quiz_questions_quiz_position_idx ON quiz_questions(quiz_id, position, created_at);
    CREATE TABLE IF NOT EXISTS quiz_submissions (
      id text PRIMARY KEY,
      quiz_id text NOT NULL REFERENCES quizzes(id) ON DELETE RESTRICT,
      full_name text NOT NULL,
      email text NOT NULL,
      phone text NOT NULL DEFAULT '',
      score integer NOT NULL DEFAULT 0,
      total_points integer NOT NULL DEFAULT 0,
      percentage numeric(5,2) NOT NULL DEFAULT 0,
      grading_status text NOT NULL DEFAULT 'graded' CHECK (grading_status IN ('graded', 'pending_review')),
      answers jsonb NOT NULL DEFAULT '[]'::jsonb,
      submitted_at timestamptz NOT NULL
    );
    CREATE INDEX IF NOT EXISTS quiz_submissions_quiz_date_idx ON quiz_submissions(quiz_id, submitted_at DESC);
  `)
  console.log("Quiz tables and indexes are ready.")
} finally {
  await sql.end()
}
