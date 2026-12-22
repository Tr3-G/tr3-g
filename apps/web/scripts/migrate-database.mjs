import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import postgres from "postgres"
import argon2 from "argon2"
import crypto from "node:crypto"

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const envFile = path.join(scriptDir, "..", ".env")

let databaseUrl = process.env.DATABASE_URL
if (!databaseUrl && fs.existsSync(envFile)) {
  const content = fs.readFileSync(envFile, "utf8")
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (trimmed.startsWith("DATABASE_URL=")) {
      databaseUrl = trimmed.slice("DATABASE_URL=".length).trim()
      // Remove any surrounding quotes
      if (databaseUrl.startsWith('"') && databaseUrl.endsWith('"')) {
        databaseUrl = databaseUrl.slice(1, -1)
      } else if (databaseUrl.startsWith("'") && databaseUrl.endsWith("'")) {
        databaseUrl = databaseUrl.slice(1, -1)
      }
      break
    }
  }
}

if (!databaseUrl) {
  console.error("❌ ERROR: DATABASE_URL not found in environment or apps/web/.env")
  process.exit(1)
}

console.log("🔗 Connecting to PostgreSQL database...")
const sql = postgres(databaseUrl, { max: 5, prepare: false })

async function runMigration() {
  console.log("🚀 Executing database migration schema...\n")

  // 1. Create Core Tables
  await sql.unsafe(`
    -- 1. Images & File Assets
    CREATE TABLE IF NOT EXISTS images (
      id text PRIMARY KEY,
      filename text NOT NULL,
      mime text NOT NULL,
      size integer NOT NULL,
      bytes bytea NOT NULL,
      created_at timestamptz NOT NULL
    );

    -- 2. CMS Content (Services, Solutions, Team, Partners, Careers, Stack)
    CREATE TABLE IF NOT EXISTS content (
      id text PRIMARY KEY,
      numeric_id text,
      type text NOT NULL,
      title text NOT NULL,
      slug text NOT NULL,
      description text NOT NULL DEFAULT '',
      body text NOT NULL DEFAULT '',
      icon text NOT NULL DEFAULT 'briefcase',
      image_id text,
      image_mime text,
      document_id text,
      document_name text,
      document_mime text,
      meta jsonb NOT NULL DEFAULT '{}'::jsonb,
      sort_order integer NOT NULL DEFAULT 0,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 3. Career Applications
    CREATE TABLE IF NOT EXISTS applications (
      id text PRIMARY KEY,
      career_id text,
      career_title text,
      form_id text,
      form_title text,
      custom_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
      full_name text NOT NULL,
      email text NOT NULL,
      phone text NOT NULL DEFAULT '',
      link text NOT NULL DEFAULT '',
      cover_note text NOT NULL,
      resume_id text,
      resume_name text,
      resume_mime text,
      status text NOT NULL DEFAULT 'new',
      created_at timestamptz NOT NULL
    );

    -- 4. Contact Inquiries
    CREATE TABLE IF NOT EXISTS contacts (
      id text PRIMARY KEY,
      name text NOT NULL,
      organization text NOT NULL DEFAULT '',
      email text NOT NULL,
      phone text NOT NULL DEFAULT '',
      topic text NOT NULL DEFAULT '',
      message text NOT NULL,
      status text NOT NULL DEFAULT 'new',
      created_at timestamptz NOT NULL
    );

    -- 5. Administrative Staff Users
    CREATE TABLE IF NOT EXISTS staff (
      id text PRIMARY KEY,
      username text NOT NULL UNIQUE,
      email text NOT NULL,
      full_name text NOT NULL,
      password_hash text NOT NULL,
      role text NOT NULL,
      permissions jsonb NOT NULL,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 6. Recruitment Forms Builder
    CREATE TABLE IF NOT EXISTS recruitment_forms (
      id text PRIMARY KEY,
      title text NOT NULL,
      code text NOT NULL,
      description text NOT NULL DEFAULT '',
      category text NOT NULL DEFAULT 'General',
      career_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
      fields jsonb NOT NULL DEFAULT '[]'::jsonb,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 7. Media Gallery (with public boolean)
    CREATE TABLE IF NOT EXISTS gallery (
      id text PRIMARY KEY,
      title text NOT NULL,
      description text NOT NULL DEFAULT '',
      media_url text NOT NULL,
      media_type text NOT NULL DEFAULT 'image',
      public_id text,
      is_public boolean NOT NULL DEFAULT true,
      file_size integer NOT NULL DEFAULT 0,
      mime_type text NOT NULL DEFAULT '',
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 8. Personnel BioData & Central Registry
    CREATE TABLE IF NOT EXISTS biodata (
      id text PRIMARY KEY,
      staff_uid text NOT NULL UNIQUE,
      first_name text NOT NULL,
      last_name text NOT NULL,
      other_name text NOT NULL DEFAULT '',
      email text NOT NULL,
      phone_number text NOT NULL,
      phone_number_2 text NOT NULL DEFAULT '',
      marital_status text NOT NULL DEFAULT 'Single',
      ethnicity text NOT NULL DEFAULT '',
      religion text NOT NULL DEFAULT '',
      date_of_birth text NOT NULL,
      gender text NOT NULL DEFAULT 'Male',
      passport_url text NOT NULL DEFAULT '',
      signature_url text NOT NULL DEFAULT '',
      state_of_origin text NOT NULL DEFAULT '',
      lga_of_origin text NOT NULL DEFAULT '',
      current_state_of_residence text NOT NULL DEFAULT '',
      current_lga_of_residence text NOT NULL DEFAULT '',
      current_residence_address text NOT NULL DEFAULT '',
      country text NOT NULL DEFAULT 'Nigeria',
      disability text NOT NULL DEFAULT 'None',
      guarantor_1 jsonb NOT NULL DEFAULT '{}'::jsonb,
      guarantor_2 jsonb NOT NULL DEFAULT '{}'::jsonb,
      identification_nin text NOT NULL DEFAULT '',
      id_card_front_url text NOT NULL DEFAULT '',
      id_card_back_url text NOT NULL DEFAULT '',
      designation text NOT NULL DEFAULT '',
      company_email text NOT NULL DEFAULT '',
      department text NOT NULL DEFAULT '',
      idcard boolean NOT NULL DEFAULT false,
      reference text NOT NULL DEFAULT '',
      workstation text NOT NULL DEFAULT '',
      highest_education_level text NOT NULL DEFAULT '',
      school_name text NOT NULL DEFAULT '',
      education_state text NOT NULL DEFAULT '',
      education_lga text NOT NULL DEFAULT '',
      education_address text NOT NULL DEFAULT '',
      years_spent text NOT NULL DEFAULT '',
      consent_attestation boolean NOT NULL DEFAULT false,
      bank_name text NOT NULL DEFAULT '',
      bank_code text NOT NULL DEFAULT '',
      account_number text NOT NULL DEFAULT '',
      account_name text NOT NULL DEFAULT '',
      status text NOT NULL DEFAULT 'pending',
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 9. Daily Workforce Attendance
    CREATE TABLE IF NOT EXISTS attendance (
      id text PRIMARY KEY,
      staff_id text NOT NULL DEFAULT '',
      staff_uid text NOT NULL,
      staff_name text NOT NULL DEFAULT '',
      designation text NOT NULL DEFAULT '',
      department text NOT NULL DEFAULT '',
      passport text NOT NULL DEFAULT '',
      date text NOT NULL,
      check_in_time timestamptz NOT NULL,
      check_out_time timestamptz,
      duration_minutes integer NOT NULL DEFAULT 0,
      status text NOT NULL DEFAULT 'checked_in',
      notes text NOT NULL DEFAULT '',
      workstation text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 10. Operational Reports & Shift Handovers
    CREATE TABLE IF NOT EXISTS reports (
      id text PRIMARY KEY,
      staff_uid text NOT NULL,
      staff_name text NOT NULL DEFAULT '',
      workstation text NOT NULL DEFAULT '',
      email text NOT NULL,
      title text NOT NULL,
      body text NOT NULL,
      file_url text NOT NULL DEFAULT '',
      file_name text NOT NULL DEFAULT '',
      file_type text NOT NULL DEFAULT '',
      status text NOT NULL DEFAULT 'pending',
      approved_by text NOT NULL DEFAULT '',
      approved_by_id text NOT NULL DEFAULT '',
      approved_at timestamptz,
      admin_notes text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 11. Enterprise Compliance & Security Audit Logs
    CREATE TABLE IF NOT EXISTS audit_logs (
      id text PRIMARY KEY,
      actor_id text NOT NULL DEFAULT '',
      actor_name text NOT NULL DEFAULT '',
      actor_role text NOT NULL DEFAULT '',
      action text NOT NULL,
      resource text NOT NULL,
      resource_id text NOT NULL DEFAULT '',
      details text NOT NULL DEFAULT '',
      ip_address text NOT NULL DEFAULT '',
      user_agent text NOT NULL DEFAULT '',
      status text NOT NULL DEFAULT 'success',
      created_at timestamptz NOT NULL
    );

    -- 12. Personnel Guarantor Attestations
    CREATE TABLE IF NOT EXISTS guarantors (
      id text PRIMARY KEY,
      staff_uid text NOT NULL,
      first_name text NOT NULL,
      last_name text NOT NULL,
      other_names text NOT NULL DEFAULT '',
      email text NOT NULL,
      phone text NOT NULL,
      alternate_phone text NOT NULL DEFAULT '',
      relationship text NOT NULL DEFAULT '',
      occupation text NOT NULL DEFAULT '',
      organization text NOT NULL DEFAULT '',
      state text NOT NULL DEFAULT '',
      lga text NOT NULL DEFAULT '',
      address text NOT NULL,
      passport_url text NOT NULL DEFAULT '',
      signature_url text NOT NULL DEFAULT '',
      id_card_url text NOT NULL DEFAULT '',
      consent_attestation boolean NOT NULL DEFAULT false,
      status text NOT NULL DEFAULT 'submitted',
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );

    -- 13. System Global Configuration & Feature Toggles
    CREATE TABLE IF NOT EXISTS system_config (
      key text PRIMARY KEY,
      value jsonb NOT NULL,
      description text NOT NULL DEFAULT '',
      updated_at timestamptz NOT NULL DEFAULT NOW(),
      updated_by text NOT NULL DEFAULT ''
    );

    INSERT INTO system_config (key, value, description)
    VALUES 
      ('public_biodata_create_enabled', 'true'::jsonb, 'Toggle whether the public BioData enrollment intake form is open and accepting submissions'),
      ('public_biodata_edit_enabled', 'true'::jsonb, 'Toggle whether the public BioData self-service editing portal is open and allowing updates'),
      ('public_biodata_create_notice', '"Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator."'::jsonb, 'Message displayed to visitors when public BioData intake is disabled'),
      ('public_biodata_edit_notice', '"BioData self-service portal is currently unavailable at the moment. Please contact the administrator."'::jsonb, 'Message displayed to visitors when public BioData edit is disabled'),
      ('public_recruitment_enabled', 'true'::jsonb, 'Toggle whether recruitment forms and talent applications are open and accepting submissions'),
      ('public_recruitment_notice', '"Recruitment and open application submissions are currently unavailable or paused at the moment. Please check back later."'::jsonb, 'Message displayed to visitors when recruitment forms are disabled'),
      ('public_careers_enabled', 'true'::jsonb, 'Toggle whether public careers portal and open positions register are active'),
      ('public_careers_notice', '"Our careers portal is currently undergoing updates and not accepting open applications at the moment. Please check back soon."'::jsonb, 'Message displayed to visitors when careers portal is disabled'),
      ('public_attendance_enabled', 'true'::jsonb, 'Toggle whether staff attendance kiosk terminal is open for clock-in/out'),
      ('public_attendance_notice', '"Staff attendance clock-in and clock-out is currently unavailable or closed at the moment. Please contact your Operations supervisor."'::jsonb, 'Message displayed to visitors when attendance kiosk is disabled'),
      ('public_reports_enabled', 'true'::jsonb, 'Toggle whether staff incident and shift report submission is open'),
      ('public_reports_notice', '"Staff incident and handover report submission is currently unavailable at the moment. Please reach out to administrative dispatch directly."'::jsonb, 'Message displayed to visitors when reports submission is disabled'),
      ('public_guarantor_enabled', 'true'::jsonb, 'Toggle whether the public Guarantor attestation form is open and accepting submissions'),
      ('public_guarantor_notice', '"Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."'::jsonb, 'Message displayed to visitors when the public Guarantor form is disabled')
    ON CONFLICT (key) DO NOTHING;

    -- Schema Indexes
    CREATE INDEX IF NOT EXISTS content_type_active_sort_idx ON content(type, active, sort_order);
    CREATE INDEX IF NOT EXISTS applications_created_idx ON applications(created_at DESC);
    CREATE INDEX IF NOT EXISTS contacts_created_idx ON contacts(created_at DESC);
    CREATE INDEX IF NOT EXISTS forms_created_idx ON recruitment_forms(created_at DESC);
    CREATE INDEX IF NOT EXISTS gallery_created_idx ON gallery(created_at DESC);

    -- Asset Request Forms & Device Collection Signatures
    CREATE TABLE IF NOT EXISTS asset_requests (
      id text PRIMARY KEY,
      staff_uid text NOT NULL,
      staff_name text NOT NULL DEFAULT '',
      designation text NOT NULL DEFAULT '',
      department text NOT NULL DEFAULT '',
      device_name text NOT NULL,
      description text NOT NULL DEFAULT '',
      image_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
      collection_date date NOT NULL,
      device_condition text NOT NULL,
      collector_name text NOT NULL,
      collector_signature text NOT NULL,
      admin_signature text NOT NULL DEFAULT '',
      admin_signed_by text NOT NULL DEFAULT '',
      admin_signed_at timestamptz,
      status text NOT NULL DEFAULT 'pending_admin_signature',
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );
    CREATE INDEX IF NOT EXISTS asset_requests_created_idx ON asset_requests(created_at DESC);
    CREATE INDEX IF NOT EXISTS asset_requests_staff_uid_idx ON asset_requests(staff_uid);
    CREATE TABLE IF NOT EXISTS payroll_applications (
      id text PRIMARY KEY,
      payload_ciphertext text NOT NULL,
      status text NOT NULL DEFAULT 'new',
      created_at timestamptz NOT NULL
    );
    CREATE INDEX IF NOT EXISTS payroll_applications_created_idx ON payroll_applications(created_at DESC);
    CREATE TABLE IF NOT EXISTS payroll_application_documents (
      id text PRIMARY KEY,
      application_id text NOT NULL REFERENCES payroll_applications(id) ON DELETE CASCADE,
      kind text NOT NULL,
      filename text NOT NULL,
      mime text NOT NULL,
      size integer NOT NULL,
      payload_ciphertext text NOT NULL,
      created_at timestamptz NOT NULL,
      UNIQUE(application_id, kind)
    );
    CREATE INDEX IF NOT EXISTS biodata_created_idx ON biodata(created_at DESC);
    CREATE INDEX IF NOT EXISTS biodata_staff_uid_idx ON biodata(staff_uid);
    CREATE INDEX IF NOT EXISTS attendance_date_idx ON attendance(date DESC);
    CREATE INDEX IF NOT EXISTS attendance_staff_uid_idx ON attendance(staff_uid);
    CREATE INDEX IF NOT EXISTS attendance_created_idx ON attendance(created_at DESC);
    CREATE INDEX IF NOT EXISTS reports_created_idx ON reports(created_at DESC);
    CREATE INDEX IF NOT EXISTS reports_staff_uid_idx ON reports(staff_uid);
    CREATE INDEX IF NOT EXISTS reports_status_idx ON reports(status);
    CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS audit_logs_action_idx ON audit_logs(action);
    CREATE INDEX IF NOT EXISTS audit_logs_resource_idx ON audit_logs(resource);
    CREATE INDEX IF NOT EXISTS audit_logs_actor_idx ON audit_logs(actor_name);
    CREATE INDEX IF NOT EXISTS guarantors_created_idx ON guarantors(created_at DESC);
    CREATE INDEX IF NOT EXISTS guarantors_staff_uid_idx ON guarantors(staff_uid);

    -- Column Alterations for Backward Compatibility
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS career_title text;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS form_id text;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS form_title text;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS custom_answers jsonb NOT NULL DEFAULT '{}'::jsonb;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS link text NOT NULL DEFAULT '';
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_id text;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_name text;
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_mime text;
    ALTER TABLE applications DROP CONSTRAINT IF EXISTS fk_applications_career;
    ALTER TABLE applications ALTER COLUMN id TYPE text USING id::text;
    ALTER TABLE applications ALTER COLUMN career_id TYPE text USING career_id::text;
    ALTER TABLE contacts ALTER COLUMN id TYPE text USING id::text;
    ALTER TABLE content DROP CONSTRAINT IF EXISTS content_image_id_fkey;
    ALTER TABLE content DROP CONSTRAINT IF EXISTS content_document_id_fkey;

    -- Biodata Educational Background & Consent Columns
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS highest_education_level text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS school_name text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS education_state text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS education_lga text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS education_address text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS years_spent text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS consent_attestation boolean NOT NULL DEFAULT false;
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS signature_url text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS bank_name text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS bank_code text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS account_number text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS account_name text NOT NULL DEFAULT '';
    ALTER TABLE biodata DROP COLUMN IF EXISTS relationship_status;
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS ethnicity text NOT NULL DEFAULT '';
    ALTER TABLE biodata ADD COLUMN IF NOT EXISTS religion text NOT NULL DEFAULT '';

    -- Gallery Categories & Uploader Metadata
    ALTER TABLE gallery ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General';
    ALTER TABLE gallery ADD COLUMN IF NOT EXISTS uploaded_by text NOT NULL DEFAULT '';

    -- 14. Media Staff (Dedicated Media Portal Personnel & Granular CRUD Permissions)
    CREATE TABLE IF NOT EXISTS media_staff (
      id text PRIMARY KEY,
      name text NOT NULL,
      email text NOT NULL UNIQUE,
      password_hash text NOT NULL DEFAULT '',
      permissions jsonb NOT NULL DEFAULT '{"blog":{"create":true,"read":true,"update":true,"delete":false},"gallery":{"create":true,"read":true,"update":true,"delete":false}}'::jsonb,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );
    CREATE INDEX IF NOT EXISTS media_staff_email_idx ON media_staff(lower(email));

    -- 15. Editorial Blog Articles
    CREATE TABLE IF NOT EXISTS blogs (
      id text PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      excerpt text NOT NULL DEFAULT '',
      content text NOT NULL DEFAULT '',
      cover_image text NOT NULL DEFAULT '',
      category text NOT NULL DEFAULT 'Insights',
      tags jsonb NOT NULL DEFAULT '[]'::jsonb,
      author_id text NOT NULL DEFAULT '',
      author_name text NOT NULL DEFAULT 'Tr3-G Innovations Media',
      author_image text NOT NULL DEFAULT '/img/tr3-g.webp',
      status text NOT NULL DEFAULT 'draft',
      views_count integer NOT NULL DEFAULT 0,
      upvotes integer NOT NULL DEFAULT 0,
      downvotes integer NOT NULL DEFAULT 0,
      published_at timestamptz,
      created_at timestamptz NOT NULL,
      updated_at timestamptz NOT NULL
    );
    CREATE INDEX IF NOT EXISTS blogs_status_idx ON blogs(status);
    CREATE INDEX IF NOT EXISTS blogs_created_idx ON blogs(created_at DESC);
    CREATE INDEX IF NOT EXISTS blogs_slug_idx ON blogs(slug);

    -- 16. Blog Comments
    CREATE TABLE IF NOT EXISTS blog_comments (
      id text PRIMARY KEY,
      blog_id text NOT NULL,
      author_name text NOT NULL,
      author_email text NOT NULL DEFAULT '',
      content text NOT NULL,
      status text NOT NULL DEFAULT 'approved',
      created_at timestamptz NOT NULL
    );
    CREATE INDEX IF NOT EXISTS blog_comments_blog_id_idx ON blog_comments(blog_id, created_at DESC);
  `)

  console.log("✅ DDL schema execution finished successfully.\n")

  // Ensure default administrator account exists
  const existingStaff = await sql`SELECT count(*)::int as count FROM staff`
  if (existingStaff[0].count === 0) {
    console.log("👤 Creating default admin staff account...")
    const passwordHash = await argon2.hash("admin123")
    const now = new Date()
    await sql`
      INSERT INTO staff (
        id, username, email, full_name, password_hash, role, permissions, active, created_at, updated_at
      ) VALUES (
        ${crypto.randomUUID()},
        'admin',
        'admin@tr3-g.com.ng',
        'System Administrator',
        ${passwordHash},
        'superadmin',
        ${sql.json({
          manage_content: true,
          manage_staff: true,
          manage_applications: true,
          manage_recruitment: true,
          manage_contacts: true,
          manage_biodata: true,
          manage_attendance: true,
          manage_reports: true,
          manage_gallery: true,
          view_audit_logs: true,
        })},
        true,
        ${now},
        ${now}
      )
    `
    console.log("✅ Default superadmin account provisioned (admin / admin123).")
  }

  // Record audit log entry for migration
  await sql`
    INSERT INTO audit_logs (
      id, actor_id, actor_name, actor_role, action, resource, resource_id, details, status, created_at
    ) VALUES (
      ${crypto.randomUUID()},
      'system',
      'Database Migration Engine',
      'system',
      'MIGRATE',
      'system',
      'all_tables',
      'Full database schema migration executed successfully.',
      'success',
      ${new Date()}
    )
  `

  // 2. Fetch and Print Table Status
  const tables = await sql`
    SELECT 
      table_name,
      (SELECT count(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
    FROM information_schema.tables t
    WHERE table_schema = 'public'
    ORDER BY table_name ASC
  `

  console.log("📊 Active Database Tables in Public Schema:")
  console.log("---------------------------------------------------------")
  for (const t of tables) {
    const countRow = await sql.unsafe(`SELECT count(*)::int as count FROM "${t.table_name}"`)
    const rowCount = countRow[0]?.count ?? 0
    console.log(
      `  • ${t.table_name.padEnd(20)} | Columns: ${String(t.column_count).padEnd(4)} | Rows: ${rowCount}`
    )
  }
  console.log("---------------------------------------------------------")
  console.log("\n🎉 Database migration completed with zero errors!")

  await sql.end()
}

runMigration().catch((err) => {
  console.error("❌ Migration failed with error:", err)
  process.exit(1)
})
