import postgres from "postgres"
import argon2 from "argon2"
import crypto from "node:crypto"

export interface ContentItem {
  _id?: string
  id?: number | string
  type: "service" | "solution" | "team" | "partner" | "career" | "stack"
  title: string
  slug: string
  description: string
  body?: string
  icon?: string
  image_id?: string | null
  image_mime?: string | null
  image_bytes?: string | null
  document_id?: string | null
  document_name?: string | null
  document_mime?: string | null
  meta: Record<string, any>
  sort_order: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface Application {
  _id?: string
  career_id?: string | number | null
  career_title?: string | null
  form_id?: string | null
  form_title?: string | null
  custom_answers?: Record<string, any>
  full_name: string
  email: string
  phone?: string
  link?: string
  cover_note: string
  resume_id?: string | null
  resume_name?: string | null
  resume_mime?: string | null
  status: "new" | "reviewing" | "shortlisted" | "rejected" | "hired"
  created_at: string
}

export interface FormField {
  id: string
  label: string
  type: "text" | "textarea" | "email" | "tel" | "number" | "select" | "checkbox" | "file"
  placeholder?: string
  required: boolean
  options?: string[]
  helperText?: string
}

export interface RecruitmentForm {
  _id?: string
  title: string
  code: string
  description: string
  category?: string
  career_ids?: string[]
  fields: FormField[]
  active: boolean
  created_at: string
  updated_at: string
}

export interface Contact {
  _id?: string
  name: string
  organization?: string
  email: string
  phone?: string
  topic?: string
  message: string
  status: "new" | "read" | "replied" | "archived"
  created_at: string
}

export interface StaffPermissions {
  create: boolean
  read: boolean
  update: boolean
  delete: boolean
}

export interface Staff {
  _id?: string
  username: string
  email: string
  full_name: string
  password_hash: string
  role: "admin" | "staff"
  permissions: StaffPermissions
  active: boolean
  created_at: string
  updated_at?: string
}

export interface ImageFile {
  _id?: string
  filename: string
  mime: string
  size: number
  bytes_base64: string
  created_at: string
}

export interface GalleryItem {
  _id?: string
  id?: string
  title: string
  description?: string
  media_url: string
  media_type: "image" | "video"
  public_id?: string | null
  is_public: boolean
  file_size?: number
  mime_type?: string
  category?: string
  uploaded_by?: string
  sort_order?: number
  created_at: string
  updated_at: string
}

export interface MediaCrudPermissions {
  create: boolean
  read: boolean
  update: boolean
  delete: boolean
}

export interface MediaStaffPermissions {
  blog: MediaCrudPermissions
  gallery: MediaCrudPermissions
}

export interface MediaStaff {
  _id?: string
  id?: string
  name: string
  email: string
  password_hash?: string
  permissions: MediaStaffPermissions
  active: boolean
  created_at: string
  updated_at: string
}

export type BlogStatus = "published" | "draft" | "pending" | "scheduled" | "archived"

export interface BlogPost {
  _id?: string
  id?: string
  slug: string
  title: string
  excerpt?: string
  content: string
  cover_image?: string
  category?: string
  tags?: string[]
  author_id?: string
  author_name: string
  author_image: string
  status: BlogStatus
  views_count: number
  upvotes: number
  downvotes: number
  comments_count?: number
  published_at?: string | null
  created_at: string
  updated_at: string
}

export interface BlogComment {
  _id?: string
  id?: string
  blog_id: string
  author_name: string
  author_email?: string
  content: string
  status: "approved" | "pending" | "hidden"
  created_at: string
}

export interface Guarantor {
  full_name?: string
  first_name?: string
  last_name?: string
  other_names?: string
  email: string
  phone: string
  alternate_phone?: string
  passport?: string
  passport_url?: string
  signature_url?: string
  id_card_url?: string
  address: string
  state?: string
  lga?: string
  relationship?: string
  occupation?: string
  organization?: string
  consent_attestation?: boolean
}

export interface GuarantorRecord {
  _id?: string
  id?: string
  staff_uid: string
  first_name: string
  last_name: string
  other_names?: string
  email: string
  phone: string
  alternate_phone?: string
  relationship?: string
  occupation?: string
  organization?: string
  state: string
  lga: string
  address: string
  passport_url?: string
  signature_url?: string
  id_card_url?: string
  consent_attestation: boolean
  status: string
  created_at: string
  updated_at: string
}

export interface BioData {
  _id?: string
  id?: string
  fingerprint_count?: number
  staff_uid: string
  first_name: string
  last_name: string
  other_name?: string
  email: string
  phone_number: string
  phone_number_2?: string
  marital_status: string
  ethnicity?: string
  religion?: string
  date_of_birth: string
  gender: string
  passport_url?: string
  passport?: string
  signature_url?: string

  state_of_origin: string
  lga_of_origin: string
  current_state_of_residence: string
  current_state?: string
  current_lga_of_residence: string
  current_lga?: string
  current_residence_address: string
  current_address?: string
  country: string
  disability?: string

  guarantor_1: Guarantor
  guarantor_2: Guarantor

  identification_nin: string
  id_card_front_url?: string
  id_card_front?: string
  id_card_back_url?: string
  id_card_back?: string

  designation: string
  company_email?: string
  department: string
  idcard: boolean
  reference?: string
  workstation: string

  highest_education_level?: string
  school_name?: string
  education_state?: string
  education_lga?: string
  education_address?: string
  years_spent?: string
  consent_attestation?: boolean

  bank_name?: string
  bank_code?: string
  account_number?: string
  account_name?: string

  status: "pending" | "verified" | "active" | "archived"
  created_at: string
  updated_at: string
}

export interface AttendanceRecord {
  id: string
  _id?: string
  staff_id: string
  staff_uid: string
  staff_name: string
  designation: string
  department: string
  passport: string
  date: string
  check_in_time: string
  check_out_time: string | null
  duration_minutes: number
  status: "checked_in" | "completed" | "present" | string
  notes?: string
  workstation?: string
  created_at: string
  updated_at: string
}

export interface StaffReport {
  id: string
  _id?: string
  staff_uid: string
  staff_name: string
  workstation: string
  email: string
  title: string
  body: string
  file_url: string
  file_name?: string
  file_type?: string
  status: "pending" | "reviewed" | "approved" | "rejected" | string
  approved_by?: string
  approved_by_id?: string
  approved_at?: string | null
  admin_notes?: string
  created_at: string
  updated_at: string
}

export interface AuditLogEntry {
  id: string
  _id?: string
  actor_id: string
  actor_name: string
  actor_role: string
  action: string
  resource: string
  resource_id?: string
  details: string
  ip_address?: string
  user_agent?: string
  status: "success" | "failure" | "warning" | string
  created_at: string
}

const sql = postgres(process.env.DATABASE_URL || "", {
  max: 10,
  prepare: false,
})

let schemaPromise: Promise<void> | null = null

async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql.unsafe(`
        CREATE TABLE IF NOT EXISTS images (
          id text PRIMARY KEY,
          filename text NOT NULL,
          mime text NOT NULL,
          size integer NOT NULL,
          bytes bytea NOT NULL,
          created_at timestamptz NOT NULL
        );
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
          status text NOT NULL,
          created_at timestamptz NOT NULL
        );
        CREATE TABLE IF NOT EXISTS contacts (
          id text PRIMARY KEY,
          name text NOT NULL,
          organization text NOT NULL DEFAULT '',
          email text NOT NULL,
          phone text NOT NULL DEFAULT '',
          topic text NOT NULL DEFAULT '',
          message text NOT NULL,
          status text NOT NULL,
          created_at timestamptz NOT NULL
        );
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
        CREATE INDEX IF NOT EXISTS biodata_created_idx ON biodata(created_at DESC);
        CREATE INDEX IF NOT EXISTS biodata_staff_uid_idx ON biodata(staff_uid);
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
        CREATE INDEX IF NOT EXISTS guarantors_staff_uid_idx ON guarantors(staff_uid);
        CREATE INDEX IF NOT EXISTS guarantors_created_idx ON guarantors(created_at DESC);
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
        CREATE INDEX IF NOT EXISTS attendance_date_idx ON attendance(date DESC);
        CREATE INDEX IF NOT EXISTS attendance_staff_uid_idx ON attendance(staff_uid);
        CREATE INDEX IF NOT EXISTS attendance_created_idx ON attendance(created_at DESC);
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
        CREATE INDEX IF NOT EXISTS attendance_checkout_approvals_date_idx ON attendance_checkout_approvals(attendance_date, used_at);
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
        CREATE INDEX IF NOT EXISTS reports_created_idx ON reports(created_at DESC);
        CREATE INDEX IF NOT EXISTS reports_staff_uid_idx ON reports(staff_uid);
        CREATE INDEX IF NOT EXISTS reports_status_idx ON reports(status);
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
        CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON audit_logs(created_at DESC);
        CREATE INDEX IF NOT EXISTS audit_logs_action_idx ON audit_logs(action);
        CREATE INDEX IF NOT EXISTS audit_logs_resource_idx ON audit_logs(resource);
        CREATE INDEX IF NOT EXISTS audit_logs_actor_idx ON audit_logs(actor_name);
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
        ALTER TABLE biodata DROP COLUMN IF EXISTS relationship_status;
        ALTER TABLE biodata ADD COLUMN IF NOT EXISTS ethnicity text NOT NULL DEFAULT '';
        ALTER TABLE biodata ADD COLUMN IF NOT EXISTS religion text NOT NULL DEFAULT '';
        ALTER TABLE gallery ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General';
        ALTER TABLE gallery ADD COLUMN IF NOT EXISTS uploaded_by text NOT NULL DEFAULT '';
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
        CREATE INDEX IF NOT EXISTS content_type_active_sort_idx ON content(type, active, sort_order);
        CREATE INDEX IF NOT EXISTS applications_created_idx ON applications(created_at DESC);
        CREATE INDEX IF NOT EXISTS contacts_created_idx ON contacts(created_at DESC);
        CREATE INDEX IF NOT EXISTS forms_created_idx ON recruitment_forms(created_at DESC);
        CREATE INDEX IF NOT EXISTS gallery_created_idx ON gallery(created_at DESC);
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
          ('public_recruitment_enabled', 'true'::jsonb, 'Toggle whether recruitment forms and candidate applications are open and accepting submissions'),
          ('public_recruitment_notice', '"Recruitment and open application submissions are currently unavailable or paused at the moment. Please check back later."'::jsonb, 'Message displayed when recruitment form submission is disabled'),
          ('public_careers_enabled', 'true'::jsonb, 'Toggle whether the public careers page and open positions are accessible to candidates'),
          ('public_careers_notice', '"Our careers portal is currently undergoing updates and not accepting open applications at the moment. Please check back soon."'::jsonb, 'Message displayed when public careers page is disabled'),
          ('public_attendance_enabled', 'true'::jsonb, 'Toggle whether the staff attendance clock-in/out kiosk is active and accepting logs'),
          ('public_attendance_notice', '"Staff attendance clock-in and clock-out is currently unavailable or closed at the moment. Please contact your Operations supervisor."'::jsonb, 'Message displayed when attendance logging is disabled'),
          ('attendance_clock_in_start', '"08:00"'::jsonb, 'Earliest local time staff may clock in'),
          ('attendance_clock_in_end', '"11:00"'::jsonb, 'Latest local time staff may clock in'),
          ('attendance_clock_out_start', '"17:00"'::jsonb, 'Earliest local time staff may clock out'),
          ('attendance_clock_out_end', '"23:59"'::jsonb, 'Latest local time staff may clock out'),
          ('attendance_min_shift_minutes', '120'::jsonb, 'Minimum time between clock-in and regular clock-out'),
          ('public_reports_enabled', 'true'::jsonb, 'Toggle whether staff incident and shift handover reports can be submitted'),
          ('public_reports_notice', '"Staff incident and handover report submission is currently unavailable at the moment. Please reach out to administrative dispatch directly."'::jsonb, 'Message displayed when report submission is disabled'),
          ('public_guarantor_enabled', 'true'::jsonb, 'Toggle whether the public Guarantor attestation form is open and accepting submissions'),
          ('public_guarantor_notice', '"Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."'::jsonb, 'Message displayed to visitors when the public Guarantor form is disabled')
        ON CONFLICT (key) DO NOTHING;
      `)
    })()
  }
  await schemaPromise
}

function iso(value: string | Date) {
  return new Date(value).toISOString()
}

function idOf(value: unknown) {
  return String(value || crypto.randomUUID())
}

function fromContent(row: any): ContentItem {
  return {
    _id: row.id,
    id: row.numeric_id ?? undefined,
    type: row.type,
    title: row.title,
    slug: row.slug,
    description: row.description,
    body: row.body,
    icon: row.icon,
    image_id: row.image_id,
    image_mime: row.image_mime,
    document_id: row.document_id,
    document_name: row.document_name,
    document_mime: row.document_mime,
    meta: row.meta,
    sort_order: row.sort_order,
    active: row.active,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

async function ready() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured")
  // Production schema changes are applied by scripts/migrate-database.mjs.
  // Running the full DDL from every serverless cold start can deadlock when
  // concurrent functions initialize against the same PostgreSQL database.
  if (process.env.NODE_ENV !== "production") await ensureSchema()
}

export async function getContentList(type: string, includeInactive = false): Promise<ContentItem[]> {
  await ready()
  const rows = includeInactive
    ? await sql`SELECT * FROM content WHERE type = ${type} ORDER BY sort_order ASC`
    : await sql`SELECT * FROM content WHERE type = ${type} AND active = true ORDER BY sort_order ASC`
  return rows.map(fromContent)
}

export async function getContentById(id: string): Promise<ContentItem | null> {
  await ready()
  const rows = await sql`SELECT * FROM content WHERE id = ${id} LIMIT 1`
  if (rows.length) return fromContent(rows[0])
  const numeric = Number(id)
  if (!Number.isNaN(numeric)) {
    const fallback = await sql`SELECT * FROM content WHERE numeric_id = ${String(numeric)} LIMIT 1`
    return fallback.length ? fromContent(fallback[0]) : null
  }
  return null
}

export async function createContentItem(itemData: Partial<ContentItem>): Promise<ContentItem> {
  await ready()
  const now = new Date().toISOString()
  const title = itemData.title || "Untitled"
  const slug = itemData.slug || title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `item-${Date.now()}`
  const id = idOf(itemData._id)
  const rows = await sql`
    INSERT INTO content (id, numeric_id, type, title, slug, description, body, icon, image_id, image_mime, document_id, document_name, document_mime, meta, sort_order, active, created_at, updated_at)
    VALUES (${id}, ${itemData.id == null ? null : String(itemData.id)}, ${itemData.type || "service"}, ${title}, ${slug}, ${itemData.description || ""}, ${itemData.body || ""}, ${itemData.icon || "briefcase"}, ${itemData.image_id || null}, ${itemData.image_mime || null}, ${itemData.document_id || null}, ${itemData.document_name || null}, ${itemData.document_mime || null}, ${sql.json((itemData.meta || {}) as any)}, ${Number(itemData.sort_order || 0)}, ${itemData.active !== false}, ${now}, ${now})
    RETURNING *
  `
  return fromContent(rows[0])
}

export async function updateContentItem(id: string, updates: Partial<ContentItem>): Promise<ContentItem | null> {
  await ready()
  const existing = await getContentById(id)
  if (!existing?._id) return null
  const values: Record<string, unknown> = { ...updates, updated_at: new Date().toISOString() }
  if (updates.title && !updates.slug) {
    values.slug = updates.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  }
  delete values._id
  delete values.id
  const allowed = ["type", "title", "slug", "description", "body", "icon", "image_id", "image_mime", "document_id", "document_name", "document_mime", "sort_order", "active", "updated_at"]
  for (const key of allowed) {
    if (!(key in values)) continue
    const value = values[key]
    await sql.unsafe(`UPDATE content SET ${key} = $1 WHERE id = $2`, [value as any, existing._id])
  }
  if ("meta" in values) await sql`UPDATE content SET meta = ${sql.json((values.meta || {}) as any)} WHERE id = ${existing._id}`
  return getContentById(existing._id)
}

export async function deleteContentItem(id: string): Promise<boolean> {
  await ready()
  const result = await sql`DELETE FROM content WHERE id = ${id} RETURNING id`
  return result.length > 0
}

export async function getApplications(): Promise<Application[]> {
  await ready()
  return (await sql`SELECT * FROM applications ORDER BY created_at DESC`).map((row) => ({ ...row, _id: row.id })) as Application[]
}

export async function getApplicationById(id: string): Promise<Application | null> {
  await ready()
  const rows = await sql`SELECT * FROM applications WHERE id = ${id} LIMIT 1`
  if (!rows.length) return null
  return { ...rows[0]!, _id: rows[0]!.id } as Application
}

export async function createApplication(data: {
  career_id?: string | number
  career_title?: string
  form_id?: string | null
  form_title?: string | null
  custom_answers?: Record<string, any>
  full_name: string
  email: string
  phone?: string
  link?: string
  cover_note: string
  resume_id?: string | null
  resume_name?: string | null
  resume_mime?: string | null
}): Promise<Application> {
  await ready()
  const id = idOf(undefined)
  const rows = await sql`
    INSERT INTO applications (id, career_id, career_title, form_id, form_title, custom_answers, full_name, email, phone, link, cover_note, resume_id, resume_name, resume_mime, status, created_at)
    VALUES (${id}, ${data.career_id == null ? null : String(data.career_id)}, ${data.career_title || null}, ${data.form_id || null}, ${data.form_title || null}, ${sql.json(data.custom_answers || {})}, ${data.full_name}, ${data.email}, ${data.phone || ""}, ${data.link || ""}, ${data.cover_note}, ${data.resume_id || null}, ${data.resume_name || null}, ${data.resume_mime || null}, 'new', ${new Date().toISOString()})
    RETURNING *
  `
  return { ...rows[0]!, _id: rows[0]!.id } as Application
}

export async function updateApplicationStatus(id: string, status: Application["status"]): Promise<boolean> {
  await ready()
  return (await sql`UPDATE applications SET status = ${status} WHERE id = ${id} RETURNING id`).length > 0
}

export async function deleteApplication(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM applications WHERE id = ${id} RETURNING id`).length > 0
}

export async function getContacts(): Promise<Contact[]> {
  await ready()
  return (await sql`SELECT * FROM contacts ORDER BY created_at DESC`).map((row) => ({ ...row, _id: row.id })) as Contact[]
}

export async function createContact(data: {
  name: string
  organization?: string
  email: string
  phone?: string
  topic?: string
  message: string
}): Promise<Contact> {
  await ready()
  const rows = await sql`
    INSERT INTO contacts (id, name, organization, email, phone, topic, message, status, created_at)
    VALUES (${idOf(undefined)}, ${data.name}, ${data.organization || ""}, ${data.email}, ${data.phone || ""}, ${data.topic || ""}, ${data.message}, 'new', ${new Date().toISOString()})
    RETURNING *
  `
  return { ...rows[0]!, _id: rows[0]!.id } as Contact
}

export async function updateContactStatus(id: string, status: Contact["status"]): Promise<boolean> {
  await ready()
  return (await sql`UPDATE contacts SET status = ${status} WHERE id = ${id} RETURNING id`).length > 0
}

export async function deleteContact(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM contacts WHERE id = ${id} RETURNING id`).length > 0
}

export async function getStaffList(): Promise<Omit<Staff, "password_hash">[]> {
  await ready()
  const rows = await sql`SELECT * FROM staff ORDER BY created_at DESC`
  return rows.map(({ password_hash, ...staff }) => ({ ...staff, _id: staff.id })) as Omit<Staff, "password_hash">[]
}

export async function getStaffByUsername(username: string): Promise<Staff | null> {
  await ready()
  const rows = await sql`SELECT * FROM staff WHERE lower(username) = ${username.toLowerCase().trim()} OR lower(email) = ${username.toLowerCase().trim()} LIMIT 1`
  return (rows[0] ? { ...rows[0], _id: rows[0].id } : null) as Staff | null
}

export async function getStaffById(id: string): Promise<Staff | null> {
  await ready()
  const rows = await sql`SELECT * FROM staff WHERE id = ${id} LIMIT 1`
  return (rows[0] ? { ...rows[0], _id: rows[0].id } : null) as Staff | null
}

export async function createStaffMember(data: {
  username: string
  email: string
  full_name: string
  password: string
  role?: "admin" | "staff"
  permissions?: Partial<StaffPermissions>
}): Promise<Omit<Staff, "password_hash">> {
  await ready()
  const username = data.username.toLowerCase().trim()
  if (await getStaffByUsername(username)) throw new Error(`Username "${username}" already exists`)
  const role = data.role || "staff"
  const permissions: StaffPermissions = role === "admin"
    ? { create: true, read: true, update: true, delete: true }
    : { create: Boolean(data.permissions?.create), read: data.permissions?.read !== false, update: Boolean(data.permissions?.update), delete: Boolean(data.permissions?.delete) }
  const now = new Date().toISOString()
  const rows = await sql`
    INSERT INTO staff (id, username, email, full_name, password_hash, role, permissions, active, created_at, updated_at)
    VALUES (${idOf(undefined)}, ${username}, ${data.email.trim()}, ${data.full_name.trim()}, ${await argon2.hash(data.password, { type: argon2.argon2id })}, ${role}, ${sql.json(permissions as any)}, true, ${now}, ${now})
    RETURNING *
  `
  const { password_hash, ...safeStaff } = { ...rows[0]!, _id: rows[0]!.id } as Staff
  return safeStaff
}

export async function updateStaffMember(id: string, updates: {
  email?: string
  full_name?: string
  password?: string
  role?: "admin" | "staff"
  permissions?: Partial<StaffPermissions>
  active?: boolean
}): Promise<Omit<Staff, "password_hash"> | null> {
  await ready()
  const staff = await getStaffById(id)
  if (!staff) return null
  const values: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (updates.email) values.email = updates.email.trim()
  if (updates.full_name) values.full_name = updates.full_name.trim()
  if (updates.active !== undefined) values.active = updates.active
  if (updates.role) values.role = updates.role
  if (updates.password?.trim()) values.password_hash = await argon2.hash(updates.password.trim(), { type: argon2.argon2id })
  if (updates.permissions) values.permissions = { ...staff.permissions, ...updates.permissions }
  for (const [key, value] of Object.entries(values)) {
    if (key === "permissions") await sql`UPDATE staff SET permissions = ${sql.json(value as any)} WHERE id = ${id}`
    else await sql.unsafe(`UPDATE staff SET ${key} = $1 WHERE id = $2`, [value as any, id])
  }
  const fresh = await getStaffById(id)
  if (!fresh) return null
  const { password_hash, ...safeStaff } = fresh
  return safeStaff
}

export async function deleteStaffMember(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM staff WHERE id = ${id} RETURNING id`).length > 0
}

export type BioDataFingerprintEnrollment = {
  id: string
  biodata_id: string
  finger_slot: number
  label: string
  created_at: string
  updated_at: string
}

function biometricKey() {
  const encoded = process.env.BIOMETRIC_DATA_ENCRYPTION_KEY || process.env.PAYROLL_DATA_ENCRYPTION_KEY
  if (!encoded) throw new Error("Fingerprint storage is not configured. Set BIOMETRIC_DATA_ENCRYPTION_KEY.")
  const masterKey = Buffer.from(encoded, "base64")
  if (masterKey.length !== 32) throw new Error("BIOMETRIC_DATA_ENCRYPTION_KEY must be a base64 encoded 32-byte key")
  return crypto.createHash("sha256").update("tr3g-staff-biometric-encryption:v1\0").update(masterKey).digest()
}

function encryptFingerprintSample(biodataId: string, slot: number, sample: string) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv("aes-256-gcm", biometricKey(), iv)
  cipher.setAAD(Buffer.from(`${biodataId}:${slot}`, "utf8"))
  const encrypted = Buffer.concat([cipher.update(sample, "utf8"), cipher.final()])
  return JSON.stringify({ iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: encrypted.toString("base64") })
}

function decryptFingerprintSample(biodataId: string, slot: number, ciphertext: string) {
  const payload = JSON.parse(ciphertext) as { iv?: string; tag?: string; data?: string }
  if (!payload.iv || !payload.tag || !payload.data) throw new Error("Stored fingerprint sample is malformed")
  const decipher = crypto.createDecipheriv("aes-256-gcm", biometricKey(), Buffer.from(payload.iv, "base64"))
  decipher.setAAD(Buffer.from(`${biodataId}:${slot}`, "utf8"))
  decipher.setAuthTag(Buffer.from(payload.tag, "base64"))
  return Buffer.concat([decipher.update(Buffer.from(payload.data, "base64")), decipher.final()]).toString("utf8")
}

export async function getBioDataFingerprintEnrollments(biodataId: string): Promise<BioDataFingerprintEnrollment[]> {
  await ready()
  const rows = await sql`
    SELECT id, biodata_id, finger_slot, label, created_at, updated_at
    FROM biodata_fingerprint_enrollments
    WHERE biodata_id = ${biodataId}
    ORDER BY finger_slot ASC
  `
  return rows.map((row) => ({
    id: row.id,
    biodata_id: row.biodata_id,
    finger_slot: Number(row.finger_slot),
    label: row.label,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }))
}

export async function getBioDataFingerprintSamples(biodataId: string): Promise<Array<{ finger_slot: number; label: string; sample: string }>> {
  await ready()
  const rows = await sql`
    SELECT finger_slot, label, sample_ciphertext
    FROM biodata_fingerprint_enrollments
    WHERE biodata_id = ${biodataId}
    ORDER BY finger_slot ASC
  `
  return rows.map((row) => {
    const fingerSlot = Number(row.finger_slot)
    return {
      finger_slot: fingerSlot,
      label: row.label,
      sample: decryptFingerprintSample(biodataId, fingerSlot, row.sample_ciphertext),
    }
  })
}

export async function saveBioDataFingerprintEnrollment(biodataId: string, fingerSlot: number, label: string, sample: string): Promise<BioDataFingerprintEnrollment> {
  await ready()
  if (!Number.isInteger(fingerSlot) || fingerSlot < 1 || fingerSlot > 4) throw new Error("Finger slot must be between 1 and 4")
  const now = new Date().toISOString()
  const id = crypto.randomUUID()
  const sampleCiphertext = encryptFingerprintSample(biodataId, fingerSlot, sample)
  const rows = await sql`
    INSERT INTO biodata_fingerprint_enrollments (id, biodata_id, finger_slot, label, sample_ciphertext, created_at, updated_at)
    VALUES (${id}, ${biodataId}, ${fingerSlot}, ${label.trim()}, ${sampleCiphertext}, ${now}, ${now})
    ON CONFLICT (biodata_id, finger_slot) DO UPDATE
      SET label = EXCLUDED.label,
          sample_ciphertext = EXCLUDED.sample_ciphertext,
          updated_at = EXCLUDED.updated_at
    RETURNING id, biodata_id, finger_slot, label, created_at, updated_at
  `
  const row = rows[0]!
  return { ...row, finger_slot: Number(row.finger_slot), created_at: iso(row.created_at), updated_at: iso(row.updated_at) } as BioDataFingerprintEnrollment
}

export async function deleteBioDataFingerprintEnrollment(biodataId: string, fingerSlot: number): Promise<boolean> {
  await ready()
  return (await sql`
    DELETE FROM biodata_fingerprint_enrollments
    WHERE biodata_id = ${biodataId} AND finger_slot = ${fingerSlot}
    RETURNING id
  `).length > 0
}

export async function saveImageBytes(filename: string, mime: string, buffer: Buffer): Promise<string> {
  await ready()
  const id = idOf(undefined)
  await sql`INSERT INTO images (id, filename, mime, size, bytes, created_at) VALUES (${id}, ${filename}, ${mime}, ${buffer.length}, ${buffer}, ${new Date().toISOString()})`
  return id
}

export async function getImageBytes(id: string): Promise<{ buffer: Buffer; mime: string; filename: string; size: number } | null> {
  await ready()
  const rows = await sql`SELECT filename, mime, size, bytes FROM images WHERE id = ${id} LIMIT 1`
  if (!rows.length) return null
  const row = rows[0]!
  return { buffer: Buffer.from(row.bytes), mime: row.mime || "image/jpeg", filename: row.filename || "image", size: row.size || 0 }
}

export async function getRecruitmentForms(includeInactive = false): Promise<RecruitmentForm[]> {
  await ready()
  const rows = includeInactive
    ? await sql`SELECT * FROM recruitment_forms ORDER BY created_at DESC`
    : await sql`SELECT * FROM recruitment_forms WHERE active = true ORDER BY created_at DESC`
  return rows.map((row) => ({ ...row, _id: row.id, career_ids: row.career_ids, fields: row.fields, created_at: iso(row.created_at), updated_at: iso(row.updated_at) })) as RecruitmentForm[]
}

export async function getRecruitmentFormById(id: string): Promise<RecruitmentForm | null> {
  await ready()
  const rows = await sql`SELECT * FROM recruitment_forms WHERE id = ${id} LIMIT 1`
  return rows.length ? ({ ...rows[0]!, _id: rows[0]!.id, career_ids: rows[0]!.career_ids, fields: rows[0]!.fields, created_at: iso(rows[0]!.created_at), updated_at: iso(rows[0]!.updated_at) } as RecruitmentForm) : null
}

export async function createRecruitmentForm(formData: Partial<RecruitmentForm>): Promise<RecruitmentForm> {
  await ready()
  const now = new Date().toISOString()
  const rows = await sql`
    INSERT INTO recruitment_forms (id, title, code, description, category, career_ids, fields, active, created_at, updated_at)
    VALUES (${idOf(undefined)}, ${formData.title || "Untitled Recruitment Form"}, ${(formData.code || `FORM-${Date.now().toString().slice(-4)}`).toUpperCase().trim()}, ${formData.description || ""}, ${formData.category || "General"}, ${sql.json((formData.career_ids || []) as any)}, ${sql.json((formData.fields || []) as any)}, ${formData.active !== false}, ${now}, ${now})
    RETURNING *
  `
  return { ...rows[0]!, _id: rows[0]!.id } as RecruitmentForm
}

export async function updateRecruitmentForm(id: string, updates: Partial<RecruitmentForm>): Promise<RecruitmentForm | null> {
  await ready()
  const existing = await getRecruitmentFormById(id)
  if (!existing) return null
  const values = { ...updates, updated_at: new Date().toISOString() } as Record<string, unknown>
  delete values._id
  delete values.id

  if ("current_address" in values && !("current_residence_address" in values)) {
    values.current_residence_address = values.current_address
  }
  if ("current_state" in values && !("current_state_of_residence" in values)) {
    values.current_state_of_residence = values.current_state
  }
  if ("current_lga" in values && !("current_lga_of_residence" in values)) {
    values.current_lga_of_residence = values.current_lga
  }
  if ("passport" in values && !("passport_url" in values)) {
    values.passport_url = values.passport
  }
  if ("id_card_front" in values && !("id_card_front_url" in values)) {
    values.id_card_front_url = values.id_card_front
  }
  if ("id_card_back" in values && !("id_card_back_url" in values)) {
    values.id_card_back_url = values.id_card_back
  }
  for (const key of ["title", "description", "category", "active", "updated_at"]) {
    if (key in values) await sql.unsafe(`UPDATE recruitment_forms SET ${key} = $1 WHERE id = $2`, [values[key] as any, id])
  }
  if (values.code) await sql`UPDATE recruitment_forms SET code = ${String(values.code).toUpperCase().trim()} WHERE id = ${id}`
  if (values.career_ids) await sql`UPDATE recruitment_forms SET career_ids = ${sql.json(values.career_ids as any)} WHERE id = ${id}`
  if (values.fields) await sql`UPDATE recruitment_forms SET fields = ${sql.json(values.fields as any)} WHERE id = ${id}`
  return getRecruitmentFormById(id)
}

export async function deleteRecruitmentForm(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM recruitment_forms WHERE id = ${id} RETURNING id`).length > 0
}

function fromGallery(row: any): GalleryItem {
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    description: row.description,
    media_url: row.media_url,
    media_type: row.media_type,
    public_id: row.public_id,
    is_public: row.is_public,
    file_size: row.file_size,
    mime_type: row.mime_type,
    category: row.category || "General",
    uploaded_by: row.uploaded_by || "",
    sort_order: row.sort_order,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export async function getGalleryItems(includePrivate = false): Promise<GalleryItem[]> {
  await ready()
  const rows = includePrivate
    ? await sql`SELECT * FROM gallery ORDER BY sort_order ASC, created_at DESC`
    : await sql`SELECT * FROM gallery WHERE is_public = true ORDER BY sort_order ASC, created_at DESC`
  return rows.map(fromGallery)
}

export async function getGalleryItemById(id: string): Promise<GalleryItem | null> {
  await ready()
  const rows = await sql`SELECT * FROM gallery WHERE id = ${id} LIMIT 1`
  return rows.length ? fromGallery(rows[0]) : null
}

export async function createGalleryItem(data: Partial<GalleryItem>): Promise<GalleryItem> {
  await ready()
  const now = new Date().toISOString()
  const id = idOf(data._id || data.id)
  const rows = await sql`
    INSERT INTO gallery (id, title, description, media_url, media_type, public_id, is_public, file_size, mime_type, category, uploaded_by, sort_order, created_at, updated_at)
    VALUES (
      ${id},
      ${data.title || "Untitled Media"},
      ${data.description || ""},
      ${data.media_url || ""},
      ${data.media_type || "image"},
      ${data.public_id || null},
      ${data.is_public !== false},
      ${Number(data.file_size || 0)},
      ${data.mime_type || ""},
      ${data.category || "General"},
      ${data.uploaded_by || ""},
      ${Number(data.sort_order || 0)},
      ${now},
      ${now}
    )
    RETURNING *
  `
  return fromGallery(rows[0])
}

export async function updateGalleryItem(id: string, updates: Partial<GalleryItem>): Promise<GalleryItem | null> {
  await ready()
  const existing = await getGalleryItemById(id)
  if (!existing) return null
  const values = { ...updates, updated_at: new Date().toISOString() } as Record<string, unknown>
  delete values._id
  delete values.id

  for (const key of ["title", "description", "media_url", "media_type", "public_id", "is_public", "file_size", "mime_type", "category", "uploaded_by", "sort_order", "updated_at"]) {
    if (key in values) {
      await sql.unsafe(`UPDATE gallery SET ${key} = $1 WHERE id = $2`, [values[key] as any, id])
    }
  }
  return getGalleryItemById(id)
}

export async function deleteGalleryItem(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM gallery WHERE id = ${id} RETURNING id`).length > 0
}

export function generateStaffUid(): string {
  const randomSuffix = Math.floor(100000 + Math.random() * 900000)
  return `TR3G-STF-${randomSuffix}`
}

function fromBioData(row: any): BioData {
  return {
    _id: row.id,
    id: row.id,
    fingerprint_count: Number(row.fingerprint_count || 0),
    staff_uid: row.staff_uid,
    first_name: row.first_name,
    last_name: row.last_name,
    other_name: row.other_name,
    email: row.email,
    phone_number: row.phone_number,
    phone_number_2: row.phone_number_2,
    marital_status: row.marital_status,
    ethnicity: row.ethnicity || "",
    religion: row.religion || "",
    date_of_birth: row.date_of_birth,
    gender: row.gender,
    passport_url: row.passport_url,
    passport: row.passport_url || "",
    signature_url: row.signature_url || "",
    state_of_origin: row.state_of_origin,
    lga_of_origin: row.lga_of_origin,
    current_state_of_residence: row.current_state_of_residence,
    current_state: row.current_state_of_residence || "",
    current_lga_of_residence: row.current_lga_of_residence,
    current_lga: row.current_lga_of_residence || "",
    current_residence_address: row.current_residence_address,
    current_address: row.current_residence_address || "",
    country: row.country,
    disability: row.disability,
    guarantor_1: row.guarantor_1 ? {
      ...row.guarantor_1,
      passport: row.guarantor_1.passport_url || row.guarantor_1.passport || "",
      passport_url: row.guarantor_1.passport_url || row.guarantor_1.passport || "",
      signature_url: row.guarantor_1.signature_url || "",
      id_card_url: row.guarantor_1.id_card_url || "",
    } : ({} as any),
    guarantor_2: row.guarantor_2 ? {
      ...row.guarantor_2,
      passport: row.guarantor_2.passport_url || row.guarantor_2.passport || "",
      passport_url: row.guarantor_2.passport_url || row.guarantor_2.passport || "",
      signature_url: row.guarantor_2.signature_url || "",
      id_card_url: row.guarantor_2.id_card_url || "",
    } : ({} as any),
    identification_nin: row.identification_nin,
    id_card_front_url: row.id_card_front_url,
    id_card_front: row.id_card_front_url || "",
    id_card_back_url: row.id_card_back_url,
    id_card_back: row.id_card_back_url || "",
    designation: row.designation,
    company_email: row.company_email,
    department: row.department,
    idcard: Boolean(row.idcard),
    reference: row.reference,
    workstation: row.workstation,
    highest_education_level: row.highest_education_level || "",
    school_name: row.school_name || "",
    education_state: row.education_state || "",
    education_lga: row.education_lga || "",
    education_address: row.education_address || "",
    years_spent: row.years_spent || "",
    consent_attestation: Boolean(row.consent_attestation),
    bank_name: row.bank_name || "",
    bank_code: row.bank_code || "",
    account_number: row.account_number || "",
    account_name: row.account_name || "",
    status: row.status,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

async function hydrateGuarantors(bio: BioData): Promise<BioData> {
  try {
    const list = await getGuarantorsByStaffUid(bio.staff_uid)
    const g1 = list[0]
    if (g1) {
      bio.guarantor_1 = {
        ...bio.guarantor_1,
        full_name: bio.guarantor_1?.full_name || `${g1.first_name} ${g1.last_name}`.trim(),
        first_name: bio.guarantor_1?.first_name || g1.first_name,
        last_name: bio.guarantor_1?.last_name || g1.last_name,
        other_names: bio.guarantor_1?.other_names || g1.other_names,
        email: bio.guarantor_1?.email || g1.email,
        phone: bio.guarantor_1?.phone || g1.phone,
        alternate_phone: bio.guarantor_1?.alternate_phone || g1.alternate_phone,
        relationship: bio.guarantor_1?.relationship || g1.relationship,
        occupation: bio.guarantor_1?.occupation || g1.occupation,
        organization: bio.guarantor_1?.organization || g1.organization,
        state: bio.guarantor_1?.state || g1.state,
        lga: bio.guarantor_1?.lga || g1.lga,
        address: bio.guarantor_1?.address || g1.address,
        passport: bio.guarantor_1?.passport_url || bio.guarantor_1?.passport || g1.passport_url || "",
        passport_url: bio.guarantor_1?.passport_url || bio.guarantor_1?.passport || g1.passport_url || "",
        signature_url: bio.guarantor_1?.signature_url || g1.signature_url || "",
        id_card_url: bio.guarantor_1?.id_card_url || g1.id_card_url || "",
        consent_attestation: bio.guarantor_1?.consent_attestation ?? g1.consent_attestation,
      }
    }
    const g2 = list[1]
    if (g2) {
      bio.guarantor_2 = {
        ...bio.guarantor_2,
        full_name: bio.guarantor_2?.full_name || `${g2.first_name} ${g2.last_name}`.trim(),
        first_name: bio.guarantor_2?.first_name || g2.first_name,
        last_name: bio.guarantor_2?.last_name || g2.last_name,
        other_names: bio.guarantor_2?.other_names || g2.other_names,
        email: bio.guarantor_2?.email || g2.email,
        phone: bio.guarantor_2?.phone || g2.phone,
        alternate_phone: bio.guarantor_2?.alternate_phone || g2.alternate_phone,
        relationship: bio.guarantor_2?.relationship || g2.relationship,
        occupation: bio.guarantor_2?.occupation || g2.occupation,
        organization: bio.guarantor_2?.organization || g2.organization,
        state: bio.guarantor_2?.state || g2.state,
        lga: bio.guarantor_2?.lga || g2.lga,
        address: bio.guarantor_2?.address || g2.address,
        passport: bio.guarantor_2?.passport_url || bio.guarantor_2?.passport || g2.passport_url || "",
        passport_url: bio.guarantor_2?.passport_url || bio.guarantor_2?.passport || g2.passport_url || "",
        signature_url: bio.guarantor_2?.signature_url || g2.signature_url || "",
        id_card_url: bio.guarantor_2?.id_card_url || g2.id_card_url || "",
        consent_attestation: bio.guarantor_2?.consent_attestation ?? g2.consent_attestation,
      }
    }
  } catch (err) {
    console.warn("Failed to hydrate guarantors:", err)
  }
  return bio
}

export async function getBioDataList(): Promise<BioData[]> {
  await ready()
  const rows = await sql`
    SELECT biodata.*,
      (SELECT COUNT(*)::integer FROM biodata_fingerprint_enrollments AS fingerprints WHERE fingerprints.biodata_id = biodata.id) AS fingerprint_count
    FROM biodata
    ORDER BY biodata.created_at DESC
  `
  return rows.map(fromBioData)
}

export async function getBioDataById(id: string): Promise<BioData | null> {
  await ready()
  const rows = await sql`SELECT * FROM biodata WHERE id = ${id} LIMIT 1`
  if (!rows.length) return null
  const bio = fromBioData(rows[0])
  return hydrateGuarantors(bio)
}

export async function getBioDataByUid(staffUid: string): Promise<BioData | null> {
  await ready()
  const rows = await sql`SELECT * FROM biodata WHERE lower(staff_uid) = ${staffUid.toLowerCase().trim()} LIMIT 1`
  if (!rows.length) return null
  const bio = fromBioData(rows[0])
  return hydrateGuarantors(bio)
}

export async function createBioData(data: Partial<BioData>): Promise<BioData> {
  await ready()
  const now = new Date().toISOString()
  const id = idOf(data._id || data.id)
  const staffUid = data.staff_uid || generateStaffUid()

  const rows = await sql`
    INSERT INTO biodata (
      id, staff_uid, first_name, last_name, other_name, email, phone_number, phone_number_2,
      marital_status, ethnicity, religion, date_of_birth, gender, passport_url, signature_url,
      state_of_origin, lga_of_origin, current_state_of_residence, current_lga_of_residence,
      current_residence_address, country, disability,
      guarantor_1, guarantor_2,
      identification_nin, id_card_front_url, id_card_back_url,
      designation, company_email, department, idcard, reference, workstation,
      highest_education_level, school_name, education_state, education_lga, education_address, years_spent,
      consent_attestation,
      bank_name, bank_code, account_number, account_name,
      status, created_at, updated_at
    ) VALUES (
      ${id},
      ${staffUid},
      ${data.first_name || ""},
      ${data.last_name || ""},
      ${data.other_name || ""},
      ${data.email || ""},
      ${data.phone_number || ""},
      ${data.phone_number_2 || ""},
      ${data.marital_status || "Single"},
      ${data.ethnicity || ""},
      ${data.religion || ""},
      ${data.date_of_birth || ""},
      ${data.gender || "Male"},
      ${data.passport_url || ""},
      ${data.signature_url || ""},
      ${data.state_of_origin || ""},
      ${data.lga_of_origin || ""},
      ${data.current_state_of_residence || ""},
      ${data.current_lga_of_residence || ""},
      ${data.current_residence_address || ""},
      ${data.country || "Nigeria"},
      ${data.disability || "None"},
      ${sql.json((data.guarantor_1 || {}) as any)},
      ${sql.json((data.guarantor_2 || {}) as any)},
      ${data.identification_nin || ""},
      ${data.id_card_front_url || ""},
      ${data.id_card_back_url || ""},
      ${data.designation || ""},
      ${data.company_email || ""},
      ${data.department || ""},
      ${Boolean(data.idcard)},
      ${data.reference || ""},
      ${data.workstation || ""},
      ${data.highest_education_level || ""},
      ${data.school_name || ""},
      ${data.education_state || ""},
      ${data.education_lga || ""},
      ${data.education_address || ""},
      ${data.years_spent || ""},
      ${Boolean(data.consent_attestation)},
      ${data.bank_name || ""},
      ${data.bank_code || ""},
      ${data.account_number || ""},
      ${data.account_name || ""},
      ${data.status || "pending"},
      ${now},
      ${now}
    )
    RETURNING *
  `
  return fromBioData(rows[0])
}

export async function updateBioData(id: string, updates: Partial<BioData>): Promise<BioData | null> {
  await ready()
  const existing = await getBioDataById(id)
  if (!existing) return null
  const values = { ...updates, updated_at: new Date().toISOString() } as Record<string, unknown>
  delete values._id
  delete values.id

  if ("current_address" in values && !("current_residence_address" in values)) {
    values.current_residence_address = values.current_address
  }
  if ("current_state" in values && !("current_state_of_residence" in values)) {
    values.current_state_of_residence = values.current_state
  }
  if ("current_lga" in values && !("current_lga_of_residence" in values)) {
    values.current_lga_of_residence = values.current_lga
  }
  if ("passport" in values && !("passport_url" in values)) {
    values.passport_url = values.passport
  }
  if ("id_card_front" in values && !("id_card_front_url" in values)) {
    values.id_card_front_url = values.id_card_front
  }
  if ("id_card_back" in values && !("id_card_back_url" in values)) {
    values.id_card_back_url = values.id_card_back
  }

  for (const key of [
    "first_name", "last_name", "other_name", "email", "phone_number", "phone_number_2",
    "marital_status", "ethnicity", "religion", "date_of_birth", "gender", "passport_url", "signature_url",
    "state_of_origin", "lga_of_origin", "current_state_of_residence", "current_lga_of_residence",
    "current_residence_address", "country", "disability",
    "identification_nin", "id_card_front_url", "id_card_back_url",
    "designation", "company_email", "department", "idcard", "reference", "workstation",
    "highest_education_level", "school_name", "education_state", "education_lga", "education_address", "years_spent",
    "consent_attestation",
    "bank_name", "bank_code", "account_number", "account_name",
    "status", "updated_at"
  ]) {
    if (key in values) {
      await sql.unsafe(`UPDATE biodata SET ${key} = $1 WHERE id = $2`, [values[key] as any, id])
    }
  }

  if ("guarantor_1" in values) {
    await sql`UPDATE biodata SET guarantor_1 = ${sql.json((values.guarantor_1 || {}) as any)} WHERE id = ${id}`
  }
  if ("guarantor_2" in values) {
    await sql`UPDATE biodata SET guarantor_2 = ${sql.json((values.guarantor_2 || {}) as any)} WHERE id = ${id}`
  }

  return getBioDataById(id)
}

export async function deleteBioData(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM biodata WHERE id = ${id} RETURNING id`).length > 0
}

export function fromGuarantorRecord(row: any): GuarantorRecord {
  return {
    _id: row.id,
    id: row.id,
    staff_uid: row.staff_uid,
    first_name: row.first_name,
    last_name: row.last_name,
    other_names: row.other_names || "",
    email: row.email,
    phone: row.phone,
    alternate_phone: row.alternate_phone || "",
    relationship: row.relationship || "",
    occupation: row.occupation || "",
    organization: row.organization || "",
    state: row.state || "",
    lga: row.lga || "",
    address: row.address,
    passport_url: row.passport_url || "",
    signature_url: row.signature_url || "",
    id_card_url: row.id_card_url || "",
    consent_attestation: Boolean(row.consent_attestation),
    status: row.status || "submitted",
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export async function createGuarantorRecord(data: {
  staff_uid: string
  first_name: string
  last_name: string
  other_names?: string
  email: string
  phone: string
  alternate_phone?: string
  relationship?: string
  occupation?: string
  organization?: string
  state: string
  lga: string
  address: string
  passport_url?: string
  signature_url?: string
  id_card_url?: string
  consent_attestation: boolean
  status?: string
}): Promise<GuarantorRecord> {
  await ready()
  const now = new Date().toISOString()
  const id = idOf(undefined)

  const rows = await sql`
    INSERT INTO guarantors (
      id, staff_uid, first_name, last_name, other_names, email, phone, alternate_phone,
      relationship, occupation, organization, state, lga, address, passport_url, signature_url,
      id_card_url, consent_attestation, status, created_at, updated_at
    )
    VALUES (
      ${id},
      ${data.staff_uid.trim().toUpperCase()},
      ${data.first_name.trim()},
      ${data.last_name.trim()},
      ${(data.other_names || "").trim()},
      ${data.email.trim().toLowerCase()},
      ${data.phone.trim()},
      ${(data.alternate_phone || "").trim()},
      ${(data.relationship || "").trim()},
      ${(data.occupation || "").trim()},
      ${(data.organization || "").trim()},
      ${(data.state || "").trim()},
      ${(data.lga || "").trim()},
      ${data.address.trim()},
      ${data.passport_url || ""},
      ${data.signature_url || ""},
      ${data.id_card_url || ""},
      ${Boolean(data.consent_attestation)},
      ${data.status || "submitted"},
      ${now},
      ${now}
    )
    RETURNING *
  `

  // Link to staff biodata record if it exists
  try {
    const staff = await lookupStaffForAttendance(data.staff_uid)
    if (staff && staff.id) {
      const gObj = {
        full_name: `${data.first_name.trim()} ${data.last_name.trim()}`,
        first_name: data.first_name.trim(),
        last_name: data.last_name.trim(),
        other_names: (data.other_names || "").trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        alternate_phone: (data.alternate_phone || "").trim(),
        address: data.address.trim(),
        state: data.state.trim(),
        lga: data.lga.trim(),
        passport: data.passport_url || "",
        passport_url: data.passport_url || "",
        signature_url: data.signature_url || "",
        id_card_url: data.id_card_url || "",
        relationship: data.relationship || "",
        occupation: data.occupation || "",
        organization: data.organization || "",
        consent_attestation: Boolean(data.consent_attestation),
      }

      const g1HasData = staff.guarantor_1?.first_name || staff.guarantor_1?.full_name
      const g2HasData = staff.guarantor_2?.first_name || staff.guarantor_2?.full_name

      if (!g1HasData) {
        await sql`UPDATE biodata SET guarantor_1 = ${sql.json(gObj as any)} WHERE id = ${staff.id}`
      } else if (!g2HasData) {
        await sql`UPDATE biodata SET guarantor_2 = ${sql.json(gObj as any)} WHERE id = ${staff.id}`
      } else if (staff.guarantor_1?.first_name && data.first_name.toLowerCase().includes(staff.guarantor_1.first_name.toLowerCase())) {
        await sql`UPDATE biodata SET guarantor_1 = ${sql.json(gObj as any)} WHERE id = ${staff.id}`
      } else if (staff.guarantor_2?.first_name && data.first_name.toLowerCase().includes(staff.guarantor_2.first_name.toLowerCase())) {
        await sql`UPDATE biodata SET guarantor_2 = ${sql.json(gObj as any)} WHERE id = ${staff.id}`
      }
    }
  } catch (err) {
    console.warn("Failed to auto-sync guarantor to biodata table:", err)
  }

  return fromGuarantorRecord(rows[0])
}

export async function getGuarantorsByStaffUid(staffUid: string): Promise<GuarantorRecord[]> {
  await ready()
  const upper = staffUid.trim().toUpperCase()
  const prefixed = upper.startsWith("TR3G-STF-") ? upper : `TR3G-STF-${upper}`
  const rows = await sql`
    SELECT * FROM guarantors 
    WHERE UPPER(TRIM(staff_uid)) = ${upper} OR UPPER(TRIM(staff_uid)) = ${prefixed}
    ORDER BY created_at ASC
  `
  return rows.map(fromGuarantorRecord)
}

export async function getGuarantorById(id: string): Promise<GuarantorRecord | null> {
  await ready()
  const rows = await sql`SELECT * FROM guarantors WHERE id = ${id} LIMIT 1`
  if (!rows.length) return null
  return fromGuarantorRecord(rows[0])
}

function fromAttendance(row: any): AttendanceRecord {
  return {
    id: row.id,
    _id: row.id,
    staff_id: row.staff_id || "",
    staff_uid: row.staff_uid || "",
    staff_name: row.staff_name || "",
    designation: row.designation || "",
    department: row.department || "",
    passport: row.passport || "",
    date: row.date,
    check_in_time: row.check_in_time ? new Date(row.check_in_time).toISOString() : "",
    check_out_time: row.check_out_time ? new Date(row.check_out_time).toISOString() : null,
    duration_minutes: row.duration_minutes || 0,
    status: row.status || "checked_in",
    notes: row.notes || "",
    workstation: row.workstation || "",
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export function getTodayDateString(d: Date = new Date()): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    return formatter.format(d)
  } catch {
    return d.toISOString().slice(0, 10)
  }
}

export async function lookupStaffForAttendance(query: string): Promise<BioData | null> {
  await ready()
  const raw = query.trim()
  if (!raw) return null
  const upper = raw.toUpperCase()
  const prefixed = upper.startsWith("TR3G-STF-") ? upper : `TR3G-STF-${upper}`

  const rows = await sql`
    SELECT * FROM biodata 
    WHERE UPPER(TRIM(staff_uid)) = ${upper}
       OR UPPER(TRIM(staff_uid)) = ${prefixed}
       OR UPPER(TRIM(email)) = ${upper}
       OR UPPER(TRIM(company_email)) = ${upper}
       OR TRIM(identification_nin) = ${raw}
       OR id = ${raw}
    ORDER BY created_at DESC
    LIMIT 1
  `
  if (rows.length > 0) {
    return fromBioData(rows[0])
  }
  return null
}

export async function getAttendanceStaffList(): Promise<Array<Pick<BioData, "id" | "staff_uid" | "first_name" | "last_name" | "other_name" | "designation" | "department">>> {
  await ready()
  const rows = await sql`
    SELECT id, staff_uid, first_name, last_name, other_name, designation, department
    FROM biodata
    WHERE COALESCE(TRIM(staff_uid), '') <> ''
    ORDER BY first_name ASC, last_name ASC
  `
  return rows.map((row: any) => ({
    id: row.id,
    staff_uid: row.staff_uid,
    first_name: row.first_name || "",
    last_name: row.last_name || "",
    other_name: row.other_name || "",
    designation: row.designation || "",
    department: row.department || "",
  }))
}

export async function getTodayAttendance(staffUid: string, dateStr?: string): Promise<AttendanceRecord | null> {
  await ready()
  const targetDate = dateStr || getTodayDateString()
  const upper = staffUid.trim().toUpperCase()
  const prefixed = upper.startsWith("TR3G-STF-") ? upper : `TR3G-STF-${upper}`

  const rows = await sql`
    SELECT * FROM attendance
    WHERE (UPPER(TRIM(staff_uid)) = ${upper} OR UPPER(TRIM(staff_uid)) = ${prefixed})
      AND date = ${targetDate}
    ORDER BY created_at DESC
    LIMIT 1
  `
  if (rows.length > 0) {
    return fromAttendance(rows[0])
  }
  return null
}

export async function checkInStaff(params: {
  staff_uid: string
  staff_id?: string
  staff_name?: string
  designation?: string
  department?: string
  passport?: string
  workstation?: string
  notes?: string
}): Promise<{ attendance: AttendanceRecord; alreadyCheckedIn: boolean }> {
  await ready()
  const todayStr = getTodayDateString()
  const existing = await getTodayAttendance(params.staff_uid, todayStr)
  if (existing) {
    return { attendance: existing, alreadyCheckedIn: true }
  }

  let { staff_id, staff_name, designation, department, passport, workstation } = params
  if (!staff_name || !passport) {
    const bio = await lookupStaffForAttendance(params.staff_uid)
    if (bio) {
      staff_id = staff_id || bio.id
      staff_name = staff_name || `${bio.first_name} ${bio.last_name} ${bio.other_name || ""}`.trim()
      designation = designation || bio.designation
      department = department || bio.department
      passport = passport || bio.passport_url
      workstation = workstation || bio.workstation
    }
  }

  const id = crypto.randomUUID()
  const now = new Date()

  const rows = await sql`
    INSERT INTO attendance (
      id, staff_id, staff_uid, staff_name, designation, department, passport,
      date, check_in_time, check_out_time, duration_minutes, status, notes, workstation,
      created_at, updated_at
    ) VALUES (
      ${id},
      ${staff_id || ""},
      ${params.staff_uid.trim().toUpperCase()},
      ${staff_name || "Staff Member"},
      ${designation || "Staff"},
      ${department || "General"},
      ${passport || ""},
      ${todayStr},
      ${now},
      NULL,
      0,
      'checked_in',
      ${params.notes || ""},
      ${workstation || ""},
      ${now},
      ${now}
    )
    RETURNING *
  `
  return { attendance: fromAttendance(rows[0]), alreadyCheckedIn: false }
}

export async function checkOutStaff(attendanceId: string, notes?: string, approvalId?: string): Promise<AttendanceRecord | null> {
  await ready()
  const rows = await sql`SELECT * FROM attendance WHERE id = ${attendanceId} LIMIT 1`
  if (rows.length === 0) return null

  const record = rows[0]
  if (!record) return null
  const checkIn = new Date(record.check_in_time)
  const now = new Date()
  const durationMinutes = Math.max(0, Math.round((now.getTime() - checkIn.getTime()) / 60000))
  const checkoutAlreadyHandled = "ATTENDANCE_CHECKOUT_ALREADY_HANDLED"
  try {
    const updated = await sql.begin(async (transaction) => {
      if (approvalId) {
        const consumed = await transaction`
          UPDATE attendance_checkout_approvals
          SET used_at = ${now}, updated_at = ${now}
          WHERE id = ${approvalId}
            AND UPPER(staff_uid) = ${String(record.staff_uid).toUpperCase()}
            AND attendance_date = ${String(record.date).slice(0, 10)}::date
            AND used_at IS NULL
            AND approved_checkout_at <= ${now}
          RETURNING id
        `
        if (!consumed.length) throw new Error(checkoutAlreadyHandled)
      }
      const updatedRows = await transaction`
        UPDATE attendance
        SET check_out_time = ${now},
            duration_minutes = ${durationMinutes},
            status = 'completed',
            notes = CASE WHEN ${notes || ""} != '' THEN ${notes || ""} ELSE notes END,
            updated_at = ${now}
        WHERE id = ${attendanceId} AND check_out_time IS NULL
        RETURNING *
      `
      if (!updatedRows.length) throw new Error(checkoutAlreadyHandled)
      return updatedRows[0]
    })
    return fromAttendance(updated)
  } catch (error) {
    if (error instanceof Error && error.message === checkoutAlreadyHandled) return null
    throw error
  }
}

export interface AttendanceCheckoutApproval {
  id: string
  staff_uid: string
  attendance_date: string
  approved_checkout_at: string
  reason: string
  approved_by_id: string
  approved_by_name: string
  used_at: string | null
  created_at: string
  updated_at: string
}

export async function getAttendanceCheckoutApprovals(date?: string): Promise<AttendanceCheckoutApproval[]> {
  await ready()
  const targetDate = date || getTodayDateString()
  const rows = await sql`
    SELECT * FROM attendance_checkout_approvals
    WHERE attendance_date = ${targetDate}::date
    ORDER BY approved_checkout_at ASC, staff_uid ASC
  `
  return rows.map((row: any) => ({
    id: row.id,
    staff_uid: row.staff_uid,
    attendance_date: String(row.attendance_date).slice(0, 10),
    approved_checkout_at: iso(row.approved_checkout_at),
    reason: row.reason || "",
    approved_by_id: row.approved_by_id || "",
    approved_by_name: row.approved_by_name || "",
    used_at: row.used_at ? iso(row.used_at) : null,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }))
}

export async function upsertAttendanceCheckoutApproval(input: {
  staff_uid: string
  attendance_date: string
  approved_checkout_at: Date
  reason: string
  approved_by_id: string
  approved_by_name: string
}): Promise<AttendanceCheckoutApproval> {
  await ready()
  const rows = await sql`
    INSERT INTO attendance_checkout_approvals (
      id, staff_uid, attendance_date, approved_checkout_at, reason, approved_by_id, approved_by_name, created_at, updated_at
    ) VALUES (
      ${crypto.randomUUID()}, ${input.staff_uid.toUpperCase()}, ${input.attendance_date}::date, ${input.approved_checkout_at},
      ${input.reason}, ${input.approved_by_id}, ${input.approved_by_name}, NOW(), NOW()
    )
    ON CONFLICT (staff_uid, attendance_date) DO UPDATE SET
      approved_checkout_at = EXCLUDED.approved_checkout_at,
      reason = EXCLUDED.reason,
      approved_by_id = EXCLUDED.approved_by_id,
      approved_by_name = EXCLUDED.approved_by_name,
      used_at = NULL,
      updated_at = NOW()
    RETURNING *
  `
  const row = rows[0]
  if (!row) throw new Error("Checkout approval could not be saved")
  return {
    id: row.id,
    staff_uid: row.staff_uid,
    attendance_date: String(row.attendance_date).slice(0, 10),
    approved_checkout_at: iso(row.approved_checkout_at),
    reason: row.reason || "",
    approved_by_id: row.approved_by_id || "",
    approved_by_name: row.approved_by_name || "",
    used_at: row.used_at ? iso(row.used_at) : null,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export async function consumeAttendanceCheckoutApproval(staffUid: string, date: string, now: Date): Promise<boolean> {
  await ready()
  const rows = await sql`
    UPDATE attendance_checkout_approvals
    SET used_at = ${now}, updated_at = ${now}
    WHERE UPPER(staff_uid) = ${staffUid.toUpperCase()}
      AND attendance_date = ${date}::date
      AND used_at IS NULL
      AND approved_checkout_at <= ${now}
    RETURNING id
  `
  return rows.length > 0
}

export async function deleteAttendanceCheckoutApproval(id: string): Promise<boolean> {
  await ready()
  const rows = await sql`DELETE FROM attendance_checkout_approvals WHERE id = ${id} RETURNING id`
  return rows.length > 0
}

export async function getAttendanceLogs(filters?: {
  date?: string
  staff_uid?: string
  department?: string
  status?: string
  limit?: number
}): Promise<AttendanceRecord[]> {
  await ready()
  const limit = filters?.limit || 200

  let rows
  if (filters?.date && filters?.date !== "all") {
    rows = await sql`
      SELECT * FROM attendance
      WHERE date = ${filters.date}
      ORDER BY check_in_time DESC
      LIMIT ${limit}
    `
  } else {
    rows = await sql`
      SELECT * FROM attendance
      ORDER BY check_in_time DESC
      LIMIT ${limit}
    `
  }

  let list = rows.map(fromAttendance)
  if (filters?.staff_uid) {
    const q = filters.staff_uid.trim().toLowerCase()
    list = list.filter((r) =>
      r.staff_uid.toLowerCase().includes(q) ||
      r.staff_name.toLowerCase().includes(q)
    )
  }
  if (filters?.department && filters.department !== "all") {
    list = list.filter((r) => r.department === filters.department)
  }
  if (filters?.status && filters.status !== "all") {
    list = list.filter((r) => r.status === filters.status)
  }

  return list
}

export async function getAttendanceStats(dateStr?: string) {
  await ready()
  const targetDate = dateStr || getTodayDateString()
  const rows = await sql`
    SELECT
      COUNT(*)::int as total,
      COUNT(CASE WHEN check_out_time IS NULL THEN 1 END)::int as currently_checked_in,
      COUNT(CASE WHEN check_out_time IS NOT NULL THEN 1 END)::int as checked_out
    FROM attendance
    WHERE date = ${targetDate}
  `
  return {
    date: targetDate,
    totalToday: rows[0]?.total || 0,
    currentlyCheckedIn: rows[0]?.currently_checked_in || 0,
    checkedOut: rows[0]?.checked_out || 0,
  }
}

export async function deleteAttendance(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM attendance WHERE id = ${id} RETURNING id`).length > 0
}

function fromReport(row: any): StaffReport {
  return {
    id: row.id,
    _id: row.id,
    staff_uid: row.staff_uid || "",
    staff_name: row.staff_name || "",
    workstation: row.workstation || "",
    email: row.email || "",
    title: row.title || "",
    body: row.body || "",
    file_url: row.file_url || "",
    file_name: row.file_name || "",
    file_type: row.file_type || "",
    status: row.status || "pending",
    approved_by: row.approved_by || "",
    approved_by_id: row.approved_by_id || "",
    approved_at: row.approved_at ? new Date(row.approved_at).toISOString() : null,
    admin_notes: row.admin_notes || "",
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export async function createReport(data: {
  staff_uid: string
  staff_name?: string
  workstation: string
  email: string
  title: string
  body: string
  file_url?: string
  file_name?: string
  file_type?: string
}): Promise<StaffReport> {
  await ready()
  const id = crypto.randomUUID()
  const now = new Date()

  let staffName = data.staff_name || ""
  if (!staffName) {
    const bio = await lookupStaffForAttendance(data.staff_uid)
    if (bio) {
      staffName = `${bio.first_name} ${bio.last_name} ${bio.other_name || ""}`.trim()
    }
  }

  const rows = await sql`
    INSERT INTO reports (
      id, staff_uid, staff_name, workstation, email, title, body,
      file_url, file_name, file_type, status,
      approved_by, approved_by_id, approved_at, admin_notes,
      created_at, updated_at
    ) VALUES (
      ${id},
      ${data.staff_uid.trim().toUpperCase()},
      ${staffName || "Staff Member"},
      ${data.workstation.trim()},
      ${data.email.trim().toLowerCase()},
      ${data.title.trim()},
      ${data.body.trim()},
      ${data.file_url || ""},
      ${data.file_name || ""},
      ${data.file_type || ""},
      'pending',
      '',
      '',
      NULL,
      '',
      ${now},
      ${now}
    )
    RETURNING *
  `
  return fromReport(rows[0])
}

export interface AssetRequest {
  id: string
  staff_uid: string
  staff_name: string
  designation: string
  department: string
  device_name: string
  description: string
  image_urls: string[]
  collection_date: string
  device_condition: string
  collector_name: string
  collector_signature: string
  admin_signature: string
  admin_signed_by: string
  admin_signed_at: string | null
  status: string
  created_at: string
  updated_at: string
}

function fromAssetRequest(row: any): AssetRequest {
  return {
    id: row.id,
    staff_uid: row.staff_uid || "",
    staff_name: row.staff_name || "",
    designation: row.designation || "",
    department: row.department || "",
    device_name: row.device_name || "",
    description: row.description || "",
    image_urls: Array.isArray(row.image_urls) ? row.image_urls : [],
    collection_date: row.collection_date instanceof Date ? row.collection_date.toISOString().slice(0, 10) : String(row.collection_date || "").slice(0, 10),
    device_condition: row.device_condition || "",
    collector_name: row.collector_name || "",
    collector_signature: row.collector_signature || "",
    admin_signature: row.admin_signature || "",
    admin_signed_by: row.admin_signed_by || "",
    admin_signed_at: row.admin_signed_at ? new Date(row.admin_signed_at).toISOString() : null,
    status: row.status || "pending_admin_signature",
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export async function createAssetRequest(data: {
  staff_uid: string
  staff_name: string
  designation: string
  department: string
  device_name: string
  description: string
  image_urls: string[]
  collection_date: string
  device_condition: string
  collector_name: string
  collector_signature: string
}): Promise<AssetRequest> {
  await ready()
  const staff = await lookupStaffForAttendance(data.staff_uid)
  if (!staff) throw new Error("Staff record not found")
  const staffName = `${staff.first_name} ${staff.last_name} ${staff.other_name || ""}`.trim()
  const now = new Date()
  const rows = await sql`
    INSERT INTO asset_requests (
      id, staff_uid, staff_name, designation, department, device_name, description,
      image_urls, collection_date, device_condition, collector_name, collector_signature,
      status, created_at, updated_at
    ) VALUES (
      ${crypto.randomUUID()}, ${staff.staff_uid}, ${staffName}, ${staff.designation || ""},
      ${staff.department || ""}, ${data.device_name.trim()}, ${data.description.trim()},
      ${sql.json(data.image_urls as any)}, ${data.collection_date}, ${data.device_condition},
      ${data.collector_name.trim()}, ${data.collector_signature}, 'pending_admin_signature', ${now}, ${now}
    ) RETURNING *
  `
  return fromAssetRequest(rows[0])
}

export async function getAssetRequests(): Promise<AssetRequest[]> {
  await ready()
  const rows = await sql`SELECT * FROM asset_requests ORDER BY created_at DESC LIMIT 500`
  return rows.map(fromAssetRequest)
}

export async function getAssetRequest(id: string): Promise<AssetRequest | null> {
  await ready()
  const rows = await sql`SELECT * FROM asset_requests WHERE id = ${id} LIMIT 1`
  return rows.length ? fromAssetRequest(rows[0]) : null
}

export async function signAssetRequest(id: string, signature: string, signedBy: string): Promise<AssetRequest | null> {
  await ready()
  const rows = await sql`
    UPDATE asset_requests
    SET admin_signature = ${signature}, admin_signed_by = ${signedBy}, admin_signed_at = ${new Date()},
        status = 'signed', updated_at = ${new Date()}
    WHERE id = ${id} AND admin_signature = ''
    RETURNING *
  `
  return rows.length ? fromAssetRequest(rows[0]) : getAssetRequest(id)
}

export type PayrollApplicationData = {
  full_name: string
  personal_email: string
  bvn: string
  salary_plus_tax: string
  home_address: string
  housing_status: "renting" | "owner"
  date_moved_in: string
  date_of_birth: string
  marital_status: string
  phone: string
  salary_bank_name: string
  account_type: "savings" | "current"
  salary_account_number: string
  salary_pay_date: string
  alert_phone: string
  employer_name: string
  employer_address: string
  employment_date: string
  job_role: string
  official_email: string
  next_of_kin_name: string
  next_of_kin_phone: string
  next_of_kin_email: string
  next_of_kin_relationship: string
  monthly_net: string
}

export type PayrollDocumentInput = { kind: "passport" | "government_id"; filename: string; mime: string; bytes: Buffer }
export type PayrollApplicationSummary = { id: string; full_name: string; personal_email: string; salary_plus_tax: string; status: string; created_at: string }

function payrollKey() {
  const encoded = process.env.PAYROLL_DATA_ENCRYPTION_KEY
  if (!encoded) throw new Error("Payroll encryption is not configured")
  const key = Buffer.from(encoded, "base64")
  if (key.length !== 32) throw new Error("PAYROLL_DATA_ENCRYPTION_KEY must be a base64 encoded 32-byte key")
  return key
}

function encryptPayrollPayload(value: string) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv("aes-256-gcm", payrollKey(), iv)
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()])
  return JSON.stringify({ iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: encrypted.toString("base64") })
}

function decryptPayrollPayload(payload: string) {
  const envelope = JSON.parse(payload) as { iv: string; tag: string; data: string }
  const decipher = crypto.createDecipheriv("aes-256-gcm", payrollKey(), Buffer.from(envelope.iv, "base64"))
  decipher.setAuthTag(Buffer.from(envelope.tag, "base64"))
  return Buffer.concat([decipher.update(Buffer.from(envelope.data, "base64")), decipher.final()])
}

export async function createPayrollApplication(data: PayrollApplicationData, documents: PayrollDocumentInput[]) {
  await ready()
  const id = crypto.randomUUID()
  const createdAt = new Date()
  await sql.begin(async (tx) => {
    await tx`
      INSERT INTO payroll_applications (id, payload_ciphertext, status, created_at)
      VALUES (${id}, ${encryptPayrollPayload(JSON.stringify(data))}, 'new', ${createdAt})
    `
    for (const document of documents) {
      await tx`
        INSERT INTO payroll_application_documents (id, application_id, kind, filename, mime, size, payload_ciphertext, created_at)
        VALUES (${crypto.randomUUID()}, ${id}, ${document.kind}, ${document.filename}, ${document.mime}, ${document.bytes.length}, ${encryptPayrollPayload(document.bytes.toString("base64"))}, ${createdAt})
      `
    }
  })
  return { id, created_at: createdAt.toISOString() }
}

export async function getPayrollApplicationSummaries(): Promise<PayrollApplicationSummary[]> {
  await ready()
  const rows = await sql`SELECT id, payload_ciphertext, status, created_at FROM payroll_applications ORDER BY created_at DESC LIMIT 500`
  return rows.map((row) => {
    const data = JSON.parse(decryptPayrollPayload(row.payload_ciphertext).toString("utf8")) as PayrollApplicationData
    return { id: row.id as string, full_name: data.full_name, personal_email: data.personal_email, salary_plus_tax: data.salary_plus_tax, status: row.status as string, created_at: iso(row.created_at) }
  })
}

export async function getPayrollApplication(id: string) {
  await ready()
  const rows = await sql`SELECT * FROM payroll_applications WHERE id = ${id} LIMIT 1`
  if (!rows.length) return null
  const row = rows[0]!
  const documents = await sql`SELECT kind, filename, mime, size FROM payroll_application_documents WHERE application_id = ${id} ORDER BY kind`
  return {
    id: row.id as string,
    data: JSON.parse(decryptPayrollPayload(row.payload_ciphertext).toString("utf8")) as PayrollApplicationData,
    status: row.status as string,
    created_at: iso(row.created_at),
    documents: documents.map((document) => ({ kind: document.kind as string, filename: document.filename as string, mime: document.mime as string, size: Number(document.size) })),
  }
}

export async function getPayrollDocument(applicationId: string, kind: string) {
  await ready()
  const rows = await sql`SELECT filename, mime, size, payload_ciphertext FROM payroll_application_documents WHERE application_id = ${applicationId} AND kind = ${kind} LIMIT 1`
  if (!rows.length) return null
  const row = rows[0]!
  const base64 = decryptPayrollPayload(row.payload_ciphertext).toString("utf8")
  return {
    filename: row.filename as string,
    mime: row.mime as string,
    size: Number(row.size),
    bytes: Buffer.from(base64, "base64"),
  }
}

export async function getReportsList(filters?: {
  status?: string
  staff_uid?: string
  search?: string
  limit?: number
}): Promise<StaffReport[]> {
  await ready()
  const limit = filters?.limit || 200

  let rows
  if (filters?.status && filters.status !== "all") {
    rows = await sql`
      SELECT * FROM reports
      WHERE status = ${filters.status}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `
  } else {
    rows = await sql`
      SELECT * FROM reports
      ORDER BY created_at DESC
      LIMIT ${limit}
    `
  }

  let list = rows.map(fromReport)
  if (filters?.staff_uid) {
    const q = filters.staff_uid.trim().toLowerCase()
    list = list.filter((r) => r.staff_uid.toLowerCase().includes(q))
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase()
    list = list.filter((r) =>
      r.title.toLowerCase().includes(q) ||
      r.staff_name.toLowerCase().includes(q) ||
      r.staff_uid.toLowerCase().includes(q) ||
      r.workstation.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q)
    )
  }

  return list
}

export async function getReportById(id: string): Promise<StaffReport | null> {
  await ready()
  const rows = await sql`SELECT * FROM reports WHERE id = ${id} LIMIT 1`
  if (rows.length === 0) return null
  return fromReport(rows[0])
}

export async function approveReport(
  id: string,
  adminName: string,
  adminId?: string,
  notes?: string
): Promise<StaffReport | null> {
  await ready()
  const now = new Date()
  const rows = await sql`
    UPDATE reports
    SET status = 'approved',
        approved_by = ${adminName.trim()},
        approved_by_id = ${adminId || ""},
        approved_at = ${now},
        admin_notes = CASE WHEN ${notes || ""} != '' THEN ${notes || ""} ELSE admin_notes END,
        updated_at = ${now}
    WHERE id = ${id}
    RETURNING *
  `
  if (rows.length === 0) return null
  return fromReport(rows[0])
}

export async function updateReportStatus(
  id: string,
  status: string,
  notes?: string
): Promise<StaffReport | null> {
  await ready()
  const now = new Date()
  const rows = await sql`
    UPDATE reports
    SET status = ${status},
        admin_notes = CASE WHEN ${notes || ""} != '' THEN ${notes || ""} ELSE admin_notes END,
        updated_at = ${now}
    WHERE id = ${id}
    RETURNING *
  `
  if (rows.length === 0) return null
  return fromReport(rows[0])
}

export async function deleteReport(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM reports WHERE id = ${id} RETURNING id`).length > 0
}

function fromAuditLog(row: any): AuditLogEntry {
  return {
    id: row.id,
    _id: row.id,
    actor_id: row.actor_id || "",
    actor_name: row.actor_name || "",
    actor_role: row.actor_role || "admin",
    action: row.action || "UPDATE",
    resource: row.resource || "system",
    resource_id: row.resource_id || "",
    details: row.details || "",
    ip_address: row.ip_address || "",
    user_agent: row.user_agent || "",
    status: row.status || "success",
    created_at: iso(row.created_at),
  }
}

export async function logAudit(entry: {
  actor_id?: string
  actor_name?: string
  actor_role?: string
  action: string
  resource: string
  resource_id?: string
  details: string
  ip_address?: string
  user_agent?: string
  status?: string
}): Promise<AuditLogEntry> {
  await ready()
  const id = crypto.randomUUID()
  const now = new Date()

  const rows = await sql`
    INSERT INTO audit_logs (
      id, actor_id, actor_name, actor_role, action, resource,
      resource_id, details, ip_address, user_agent, status, created_at
    ) VALUES (
      ${id},
      ${entry.actor_id || ""},
      ${entry.actor_name || "System"},
      ${entry.actor_role || "admin"},
      ${entry.action.toUpperCase()},
      ${entry.resource.toLowerCase()},
      ${entry.resource_id || ""},
      ${entry.details},
      ${entry.ip_address || ""},
      ${entry.user_agent || ""},
      ${entry.status || "success"},
      ${now}
    )
    RETURNING *
  `
  return fromAuditLog(rows[0])
}

export const recordAuditLog = logAudit

export async function getAuditLogs(filters?: {
  action?: string
  resource?: string
  actor?: string
  status?: string
  search?: string
  limit?: number
}): Promise<AuditLogEntry[]> {
  await ready()
  const limit = filters?.limit || 250

  let rows
  if (filters?.action && filters.action !== "all") {
    rows = await sql`
      SELECT * FROM audit_logs
      WHERE action = ${filters.action.toUpperCase()}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `
  } else if (filters?.resource && filters.resource !== "all") {
    rows = await sql`
      SELECT * FROM audit_logs
      WHERE resource = ${filters.resource.toLowerCase()}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `
  } else {
    rows = await sql`
      SELECT * FROM audit_logs
      ORDER BY created_at DESC
      LIMIT ${limit}
    `
  }

  let list = rows.map(fromAuditLog)
  if (filters?.actor) {
    const q = filters.actor.trim().toLowerCase()
    list = list.filter((r) => r.actor_name.toLowerCase().includes(q))
  }
  if (filters?.status && filters.status !== "all") {
    list = list.filter((r) => r.status.toLowerCase() === filters.status?.toLowerCase())
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase()
    list = list.filter((r) =>
      r.details.toLowerCase().includes(q) ||
      r.actor_name.toLowerCase().includes(q) ||
      r.action.toLowerCase().includes(q) ||
      r.resource.toLowerCase().includes(q) ||
      (r.resource_id || "").toLowerCase().includes(q)
    )
  }

  return list
}

export async function getAuditStats() {
  await ready()
  const rows = await sql`
    SELECT
      COUNT(*)::int as total,
      COUNT(CASE WHEN action = 'LOGIN' THEN 1 END)::int as logins,
      COUNT(CASE WHEN action = 'APPROVE' THEN 1 END)::int as approvals,
      COUNT(CASE WHEN action = 'DELETE' THEN 1 END)::int as deletions,
      COUNT(CASE WHEN created_at >= NOW() - INTERVAL '24 hours' THEN 1 END)::int as today_count
    FROM audit_logs
  `
  return {
    total: rows[0]?.total || 0,
    logins: rows[0]?.logins || 0,
    approvals: rows[0]?.approvals || 0,
    deletions: rows[0]?.deletions || 0,
    todayCount: rows[0]?.today_count || 0,
  }
}

export async function clearAuditLogs(): Promise<boolean> {
  await ready()
  await sql`DELETE FROM audit_logs`
  return true
}

export interface SystemConfigItem {
  key: string
  value: any
  description: string
  updated_at: string
  updated_by: string
}

export function parseConfigValue<T = any>(val: any, defaultValue: T): T {
  if (val === null || val === undefined) return defaultValue
  if (typeof val === "boolean") return val as unknown as T
  if (typeof val === "string") {
    const trimmed = val.trim()
    if (trimmed === "true") return true as unknown as T
    if (trimmed === "false") return false as unknown as T
    try {
      const parsed = JSON.parse(trimmed)
      return parseConfigValue(parsed, defaultValue)
    } catch {
      return trimmed as unknown as T
    }
  }
  return val as T
}

export async function getSystemConfig<T = any>(key: string, defaultValue: T): Promise<T> {
  await ready()
  try {
    const rows = await sql`SELECT value FROM system_config WHERE key = ${key} LIMIT 1`
    const first = rows[0]
    if (!first) return defaultValue
    return parseConfigValue<T>(first.value, defaultValue)
  } catch (err) {
    console.warn(`Failed to fetch system_config for key "${key}":`, err)
    return defaultValue
  }
}

export async function getAllSystemConfigs(): Promise<Record<string, any>> {
  await ready()
  try {
    const rows = await sql`SELECT key, value, description, updated_at, updated_by FROM system_config ORDER BY key ASC`
    const configs: Record<string, any> = {}
    for (const r of rows) {
      configs[r.key] = parseConfigValue(r.value, r.value)
    }
    return configs
  } catch (err) {
    console.warn("Failed to fetch all system_config records:", err)
    return {
      public_biodata_create_enabled: true,
      public_biodata_edit_enabled: true,
      public_biodata_create_notice: "Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator.",
      public_biodata_edit_notice: "BioData self-service portal is currently unavailable at the moment. Please contact the administrator.",
      public_recruitment_enabled: true,
      public_recruitment_notice: "Recruitment and open application submissions are currently unavailable or paused at the moment. Please check back later.",
      public_careers_enabled: true,
      public_careers_notice: "Our careers portal is currently undergoing updates and not accepting open applications at the moment. Please check back soon.",
      public_attendance_enabled: true,
      public_attendance_notice: "Staff attendance clock-in and clock-out is currently unavailable or closed at the moment. Please contact your Operations supervisor.",
      public_reports_enabled: true,
      public_reports_notice: "Staff incident and handover report submission is currently unavailable at the moment. Please reach out to administrative dispatch directly.",
      public_guarantor_enabled: true,
      public_guarantor_notice: "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator.",
    }
  }
}

export async function setSystemConfig(key: string, value: any, description = "", updatedBy = ""): Promise<void> {
  await ready()
  const now = new Date().toISOString()
  const normalizedValue = typeof value === "boolean" ? value : typeof value === "string" ? value.trim() : value
  const jsonValue = JSON.stringify(normalizedValue)
  await sql`
    INSERT INTO system_config (key, value, description, updated_at, updated_by)
    VALUES (${key}, ${jsonValue}::jsonb, ${description}, ${now}, ${updatedBy})
    ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      description = CASE WHEN EXCLUDED.description <> '' THEN EXCLUDED.description ELSE system_config.description END,
      updated_at = EXCLUDED.updated_at,
      updated_by = EXCLUDED.updated_by
  `
}

// ============================================================================
// MEDIA STAFF CRUD
// ============================================================================

const DEFAULT_MEDIA_PERMISSIONS: MediaStaffPermissions = {
  blog: { create: true, read: true, update: true, delete: false },
  gallery: { create: true, read: true, update: true, delete: false },
}

function normalizeMediaPermissions(raw: any): MediaStaffPermissions {
  let parsed = raw
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw)
    } catch {
      parsed = {}
    }
  }
  const blog = parsed?.blog || {}
  const gallery = parsed?.gallery || {}
  return {
    blog: {
      create: Boolean(blog.create),
      read: blog.read !== false,
      update: Boolean(blog.update),
      delete: Boolean(blog.delete),
    },
    gallery: {
      create: Boolean(gallery.create),
      read: gallery.read !== false,
      update: Boolean(gallery.update),
      delete: Boolean(gallery.delete),
    },
  }
}

function fromMediaStaff(row: any): MediaStaff {
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    password_hash: row.password_hash || "",
    permissions: normalizeMediaPermissions(row.permissions),
    active: row.active !== false,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export async function getMediaStaffList(): Promise<MediaStaff[]> {
  await ready()
  const rows = await sql`SELECT * FROM media_staff ORDER BY created_at DESC`
  return rows.map(fromMediaStaff)
}

export async function getMediaStaffById(id: string): Promise<MediaStaff | null> {
  await ready()
  const rows = await sql`SELECT * FROM media_staff WHERE id = ${id} LIMIT 1`
  return rows.length ? fromMediaStaff(rows[0]) : null
}

export async function getMediaStaffByEmail(email: string): Promise<MediaStaff | null> {
  await ready()
  const rows = await sql`SELECT * FROM media_staff WHERE lower(email) = ${email.trim().toLowerCase()} LIMIT 1`
  return rows.length ? fromMediaStaff(rows[0]) : null
}

export async function createMediaStaff(data: {
  name: string
  email: string
  password_hash?: string
  permissions?: Partial<MediaStaffPermissions>
  active?: boolean
}): Promise<MediaStaff> {
  await ready()
  const now = new Date().toISOString()
  const id = crypto.randomUUID()
  const perms = normalizeMediaPermissions(data.permissions || DEFAULT_MEDIA_PERMISSIONS)
  const rows = await sql`
    INSERT INTO media_staff (id, name, email, password_hash, permissions, active, created_at, updated_at)
    VALUES (
      ${id},
      ${data.name.trim()},
      ${data.email.trim().toLowerCase()},
      ${data.password_hash || ""},
      ${sql.json(perms as any)},
      ${data.active !== false},
      ${now},
      ${now}
    )
    RETURNING *
  `
  return fromMediaStaff(rows[0])
}

export async function updateMediaStaff(
  id: string,
  updates: Partial<{
    name: string
    email: string
    password_hash: string
    permissions: MediaStaffPermissions
    active: boolean
  }>
): Promise<MediaStaff | null> {
  await ready()
  const existing = await getMediaStaffById(id)
  if (!existing) return null
  const now = new Date().toISOString()

  if (updates.name !== undefined) {
    await sql`UPDATE media_staff SET name = ${updates.name.trim()}, updated_at = ${now} WHERE id = ${id}`
  }
  if (updates.email !== undefined) {
    await sql`UPDATE media_staff SET email = ${updates.email.trim().toLowerCase()}, updated_at = ${now} WHERE id = ${id}`
  }
  if (updates.password_hash !== undefined) {
    await sql`UPDATE media_staff SET password_hash = ${updates.password_hash}, updated_at = ${now} WHERE id = ${id}`
  }
  if (updates.permissions !== undefined) {
    const perms = normalizeMediaPermissions(updates.permissions)
    await sql`UPDATE media_staff SET permissions = ${sql.json(perms as any)}, updated_at = ${now} WHERE id = ${id}`
  }
  if (updates.active !== undefined) {
    await sql`UPDATE media_staff SET active = ${Boolean(updates.active)}, updated_at = ${now} WHERE id = ${id}`
  }

  return getMediaStaffById(id)
}

export async function deleteMediaStaff(id: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM media_staff WHERE id = ${id} RETURNING id`).length > 0
}

// ============================================================================
// BLOG POSTS & COMMENTS CRUD
// ============================================================================

export const OFFICIAL_TR3G_LOGO = "/img/tr3-g.webp"
export const DEFAULT_BLOG_AUTHOR = "Tr3-G Innovations Media"

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
  return base || `post-${Date.now()}`
}

function fromBlog(row: any): BlogPost {
  let tags: string[] = []
  if (Array.isArray(row.tags)) {
    tags = row.tags.map(String)
  } else if (typeof row.tags === "string") {
    try {
      const parsed = JSON.parse(row.tags)
      if (Array.isArray(parsed)) tags = parsed.map(String)
    } catch {
      tags = []
    }
  }

  // Always resolve author name to mapped media_staff name when author_id matches, otherwise stored/default
  const resolvedAuthorName =
    (row.mapped_author_name && String(row.mapped_author_name).trim()) ||
    (row.author_name && String(row.author_name).trim()) ||
    DEFAULT_BLOG_AUTHOR

  return {
    _id: row.id,
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || "",
    content: row.content || "",
    cover_image: row.cover_image || "",
    category: row.category || "Insights",
    tags,
    author_id: row.author_id || "",
    author_name: resolvedAuthorName,
    // Official company logo is ALWAYS the author image irrespective of staff member
    author_image: OFFICIAL_TR3G_LOGO,
    status: (row.status || "draft") as BlogStatus,
    views_count: Number(row.views_count || 0),
    upvotes: Number(row.upvotes || 0),
    downvotes: Number(row.downvotes || 0),
    comments_count: Number(row.comments_count || 0),
    published_at: row.published_at ? iso(row.published_at) : null,
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

export async function getBlogs(options?: { status?: string; includeAll?: boolean }): Promise<BlogPost[]> {
  await ready()
  if (options?.includeAll) {
    if (options.status && options.status !== "all") {
      const rows = await sql`
        SELECT b.*, ms.name AS mapped_author_name,
          (SELECT count(*)::int FROM blog_comments c WHERE c.blog_id = b.id AND c.status = 'approved') AS comments_count
        FROM blogs b
        LEFT JOIN media_staff ms ON ms.id = b.author_id
        WHERE b.status = ${options.status}
        ORDER BY COALESCE(b.published_at, b.created_at) DESC
      `
      return rows.map(fromBlog)
    }
    const rows = await sql`
      SELECT b.*, ms.name AS mapped_author_name,
        (SELECT count(*)::int FROM blog_comments c WHERE c.blog_id = b.id AND c.status = 'approved') AS comments_count
      FROM blogs b
      LEFT JOIN media_staff ms ON ms.id = b.author_id
      ORDER BY b.created_at DESC
    `
    return rows.map(fromBlog)
  }

  const rows = await sql`
    SELECT b.*, ms.name AS mapped_author_name,
      (SELECT count(*)::int FROM blog_comments c WHERE c.blog_id = b.id AND c.status = 'approved') AS comments_count
    FROM blogs b
    LEFT JOIN media_staff ms ON ms.id = b.author_id
    WHERE b.status = 'published'
    ORDER BY COALESCE(b.published_at, b.created_at) DESC
  `
  return rows.map(fromBlog)
}

export async function getBlogByIdOrSlug(idOrSlug: string, includeUnpublished = false): Promise<BlogPost | null> {
  await ready()
  const rows = includeUnpublished
    ? await sql`
        SELECT b.*, ms.name AS mapped_author_name,
          (SELECT count(*)::int FROM blog_comments c WHERE c.blog_id = b.id AND c.status = 'approved') AS comments_count
        FROM blogs b
        LEFT JOIN media_staff ms ON ms.id = b.author_id
        WHERE b.id = ${idOrSlug} OR b.slug = ${idOrSlug}
        LIMIT 1
      `
    : await sql`
        SELECT b.*, ms.name AS mapped_author_name,
          (SELECT count(*)::int FROM blog_comments c WHERE c.blog_id = b.id AND c.status = 'approved') AS comments_count
        FROM blogs b
        LEFT JOIN media_staff ms ON ms.id = b.author_id
        WHERE (b.id = ${idOrSlug} OR b.slug = ${idOrSlug}) AND b.status = 'published'
        LIMIT 1
      `
  return rows.length ? fromBlog(rows[0]) : null
}

export async function createBlog(data: Partial<BlogPost>): Promise<BlogPost> {
  await ready()
  const now = new Date().toISOString()
  const id = idOf(data._id || data.id)
  const title = (data.title || "Untitled Post").trim()
  let slug = (data.slug || "").trim() || slugifyTitle(title)

  // Ensure unique slug
  const existingSlug = await sql`SELECT id FROM blogs WHERE slug = ${slug} LIMIT 1`
  if (existingSlug.length > 0) {
    slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`
  }

  const status = (data.status || "draft") as BlogStatus
  const publishedAt =
    data.published_at !== undefined && data.published_at !== ""
      ? data.published_at
      : status === "published"
      ? now
      : null

  const authorId = (data.author_id || "").trim()
  let authorName = (data.author_name || "").trim() || DEFAULT_BLOG_AUTHOR
  if (authorId) {
    const ms = await getMediaStaffById(authorId)
    if (ms) authorName = ms.name
  }

  const tags = Array.isArray(data.tags) ? data.tags : []

  await sql`
    INSERT INTO blogs (
      id, slug, title, excerpt, content, cover_image, category, tags,
      author_id, author_name, author_image, status,
      views_count, upvotes, downvotes,
      published_at, created_at, updated_at
    ) VALUES (
      ${id},
      ${slug},
      ${title},
      ${data.excerpt || ""},
      ${data.content || ""},
      ${data.cover_image || ""},
      ${data.category || "Insights"},
      ${sql.json(tags as any)},
      ${authorId},
      ${authorName},
      ${OFFICIAL_TR3G_LOGO},
      ${status},
      ${Number(data.views_count || 0)},
      ${Number(data.upvotes || 0)},
      ${Number(data.downvotes || 0)},
      ${publishedAt},
      ${data.created_at || now},
      ${data.updated_at || now}
    )
  `
  const created = await getBlogByIdOrSlug(id, true)
  return created!
}

export async function updateBlog(id: string, updates: Partial<BlogPost>): Promise<BlogPost | null> {
  await ready()
  const existing = await getBlogByIdOrSlug(id, true)
  if (!existing) return null
  const now = updates.updated_at || new Date().toISOString()

  const values: Record<string, any> = { ...updates, updated_at: now }
  delete values._id
  delete values.id
  delete values.comments_count

  // Always enforce official TR3-G logo as author image
  values.author_image = OFFICIAL_TR3G_LOGO

  if (values.author_id !== undefined) {
    const aid = String(values.author_id || "").trim()
    if (aid) {
      const ms = await getMediaStaffById(aid)
      values.author_name = ms ? ms.name : values.author_name || DEFAULT_BLOG_AUTHOR
    } else {
      values.author_name = values.author_name || DEFAULT_BLOG_AUTHOR
    }
  }

  if (values.status === "published" && !existing.published_at && !values.published_at) {
    values.published_at = now
  }

  const targetId = existing.id || existing._id || id
  for (const key of [
    "slug",
    "title",
    "excerpt",
    "content",
    "cover_image",
    "category",
    "author_id",
    "author_name",
    "author_image",
    "status",
    "views_count",
    "upvotes",
    "downvotes",
    "published_at",
    "created_at",
    "updated_at",
  ]) {
    if (key in values) {
      await sql.unsafe(`UPDATE blogs SET ${key} = $1 WHERE id = $2`, [values[key], targetId])
    }
  }

  if ("tags" in values && Array.isArray(values.tags)) {
    await sql`UPDATE blogs SET tags = ${sql.json(values.tags as any)} WHERE id = ${targetId}`
  }

  return getBlogByIdOrSlug(targetId, true)
}

export async function deleteBlog(id: string): Promise<boolean> {
  await ready()
  await sql`DELETE FROM blog_comments WHERE blog_id = ${id}`
  return (await sql`DELETE FROM blogs WHERE id = ${id} RETURNING id`).length > 0
}

export async function incrementBlogViews(idOrSlug: string): Promise<number> {
  await ready()
  const rows = await sql`
    UPDATE blogs
    SET views_count = COALESCE(views_count, 0) + 1
    WHERE id = ${idOrSlug} OR slug = ${idOrSlug}
    RETURNING views_count
  `
  return Number(rows[0]?.views_count || 0)
}

export async function voteBlog(
  idOrSlug: string,
  direction: "up" | "down" | "remove",
  previous?: "up" | "down" | null
): Promise<{ upvotes: number; downvotes: number } | null> {
  await ready()
  let upDelta = 0
  let downDelta = 0

  if (previous === "up") upDelta -= 1
  if (previous === "down") downDelta -= 1

  if (direction === "up") upDelta += 1
  if (direction === "down") downDelta += 1

  const rows = await sql`
    UPDATE blogs
    SET
      upvotes = GREATEST(0, COALESCE(upvotes, 0) + ${upDelta}),
      downvotes = GREATEST(0, COALESCE(downvotes, 0) + ${downDelta})
    WHERE id = ${idOrSlug} OR slug = ${idOrSlug}
    RETURNING upvotes, downvotes
  `
  if (!rows.length) return null
  return {
    upvotes: Number(rows[0]?.upvotes || 0),
    downvotes: Number(rows[0]?.downvotes || 0),
  }
}

function fromBlogComment(row: any): BlogComment {
  return {
    _id: row.id,
    id: row.id,
    blog_id: row.blog_id,
    author_name: row.author_name,
    author_email: row.author_email || "",
    content: row.content,
    status: row.status || "approved",
    created_at: iso(row.created_at),
  }
}

export async function getBlogComments(blogId: string, includeAll = false): Promise<BlogComment[]> {
  await ready()
  const rows = includeAll
    ? await sql`SELECT * FROM blog_comments WHERE blog_id = ${blogId} ORDER BY created_at DESC`
    : await sql`SELECT * FROM blog_comments WHERE blog_id = ${blogId} AND status = 'approved' ORDER BY created_at DESC`
  return rows.map(fromBlogComment)
}

export async function createBlogComment(data: {
  blog_id: string
  author_name: string
  author_email?: string
  content: string
}): Promise<BlogComment> {
  await ready()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const rows = await sql`
    INSERT INTO blog_comments (id, blog_id, author_name, author_email, content, status, created_at)
    VALUES (
      ${id},
      ${data.blog_id},
      ${data.author_name.trim()},
      ${(data.author_email || "").trim()},
      ${data.content.trim()},
      'approved',
      ${now}
    )
    RETURNING *
  `
  return fromBlogComment(rows[0])
}

export async function deleteBlogComment(commentId: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM blog_comments WHERE id = ${commentId} RETURNING id`).length > 0
}

export interface Quiz {
  id: string
  title: string
  slug: string
  description: string
  active: boolean
  created_at: string
  updated_at: string
  question_count: number
  submission_count: number
}

export interface QuizQuestion {
  id: string
  quiz_id: string
  question_type: "objective" | "theory"
  prompt: string
  options: string[]
  correct_option_index: number
  points: number
  position: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface QuizSubmission {
  id: string
  quiz_id: string
  full_name: string
  email: string
  phone: string
  score: number
  total_points: number
  percentage: number
  grading_status: "graded" | "pending_review"
  answers: Record<string, unknown>[]
  submitted_at: string
}

function fromQuiz(row: any): Quiz {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description || "",
    active: Boolean(row.active),
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
    question_count: Number(row.question_count || 0),
    submission_count: Number(row.submission_count || 0),
  }
}

function fromQuizQuestion(row: any): QuizQuestion {
  return {
    id: row.id,
    quiz_id: row.quiz_id,
    question_type: row.question_type === "theory" ? "theory" : "objective",
    prompt: row.prompt,
    options: Array.isArray(row.options) ? row.options : [],
    correct_option_index: Number(row.correct_option_index),
    points: Number(row.points),
    position: Number(row.position),
    active: Boolean(row.active),
    created_at: iso(row.created_at),
    updated_at: iso(row.updated_at),
  }
}

const quizSelect = sql`
  SELECT q.*,
    (SELECT count(*)::int FROM quiz_questions qq WHERE qq.quiz_id = q.id) AS question_count,
    (SELECT count(*)::int FROM quiz_submissions qs WHERE qs.quiz_id = q.id) AS submission_count
  FROM quizzes q
`

export async function getQuizzes(): Promise<Quiz[]> {
  await ready()
  const rows = await sql`${quizSelect} ORDER BY q.created_at DESC`
  return rows.map(fromQuiz)
}

export async function getQuizById(id: string): Promise<Quiz | null> {
  await ready()
  const rows = await sql`${quizSelect} WHERE q.id = ${id} LIMIT 1`
  return rows.length ? fromQuiz(rows[0]) : null
}

export async function getQuizBySlug(slug: string, activeOnly = true): Promise<Quiz | null> {
  await ready()
  const rows = activeOnly
    ? await sql`${quizSelect} WHERE q.slug = ${slug} AND q.active = true LIMIT 1`
    : await sql`${quizSelect} WHERE q.slug = ${slug} LIMIT 1`
  return rows.length ? fromQuiz(rows[0]) : null
}

export async function createQuiz(data: { title: string; description?: string }): Promise<Quiz> {
  await ready()
  const id = crypto.randomUUID()
  const slugBase = data.title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "quiz"
  const slug = `${slugBase}-${id.slice(0, 8)}`
  const now = new Date().toISOString()
  await sql`
    INSERT INTO quizzes (id, title, slug, description, active, created_at, updated_at)
    VALUES (${id}, ${data.title.trim()}, ${slug}, ${(data.description || "").trim()}, false, ${now}, ${now})
  `
  return (await getQuizById(id))!
}

export async function setQuizActive(id: string, active: boolean): Promise<Quiz | null> {
  await ready()
  const rows = await sql`UPDATE quizzes SET active = ${active}, updated_at = ${new Date().toISOString()} WHERE id = ${id} RETURNING id`
  return rows.length ? getQuizById(id) : null
}

export async function getQuizQuestions(quizId: string, activeOnly = false): Promise<QuizQuestion[]> {
  await ready()
  const rows = activeOnly
    ? await sql`SELECT * FROM quiz_questions WHERE quiz_id = ${quizId} AND active = true ORDER BY position, created_at`
    : await sql`SELECT * FROM quiz_questions WHERE quiz_id = ${quizId} ORDER BY position, created_at`
  return rows.map(fromQuizQuestion)
}

export async function createQuizQuestion(quizId: string, data: {
  question_type: "objective" | "theory"
  prompt: string
  options: string[]
  correct_option_index: number
  points: number
}): Promise<QuizQuestion> {
  await ready()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const rows = await sql`SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM quiz_questions WHERE quiz_id = ${quizId}`
  const position = Number(rows[0]?.next_position || 0)
  const created = await sql`
    INSERT INTO quiz_questions (id, quiz_id, question_type, prompt, options, correct_option_index, points, position, active, created_at, updated_at)
    VALUES (${id}, ${quizId}, ${data.question_type}, ${data.prompt.trim()}, ${sql.json(data.options)}, ${data.correct_option_index}, ${data.points}, ${position}, true, ${now}, ${now})
    RETURNING *
  `
  return fromQuizQuestion(created[0])
}

export async function setQuizQuestionActive(quizId: string, questionId: string, active: boolean): Promise<QuizQuestion | null> {
  await ready()
  const rows = await sql`
    UPDATE quiz_questions SET active = ${active}, updated_at = ${new Date().toISOString()}
    WHERE id = ${questionId} AND quiz_id = ${quizId} RETURNING *
  `
  return rows.length ? fromQuizQuestion(rows[0]) : null
}

export async function deleteQuizQuestion(quizId: string, questionId: string): Promise<boolean> {
  await ready()
  return (await sql`DELETE FROM quiz_questions WHERE id = ${questionId} AND quiz_id = ${quizId} RETURNING id`).length > 0
}

export async function getQuizSubmissions(quizId: string): Promise<QuizSubmission[]> {
  await ready()
  const rows = await sql`SELECT * FROM quiz_submissions WHERE quiz_id = ${quizId} ORDER BY submitted_at DESC`
  return rows.map((row) => ({
    id: row.id,
    quiz_id: row.quiz_id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone || "",
    score: Number(row.score),
    total_points: Number(row.total_points),
    percentage: Number(row.percentage),
    grading_status: row.grading_status,
    answers: Array.isArray(row.answers) ? row.answers : [],
    submitted_at: iso(row.submitted_at),
  }))
}

export async function getPublicQuiz(slug: string) {
  const quiz = await getQuizBySlug(slug, true)
  if (!quiz) return null
  const questions = await getQuizQuestions(quiz.id, true)
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    questions: questions.map(({ id, question_type, prompt, options, points }) => ({ id, question_type, prompt, options, points })),
  }
}

export async function submitQuiz(slug: string, participant: { full_name: string; email: string; phone?: string }, answers: Record<string, unknown>) {
  await ready()
  const quiz = await getQuizBySlug(slug, true)
  if (!quiz) return null
  const questions = await getQuizQuestions(quiz.id, true)
  if (!questions.length) throw new Error("This quiz has no active questions yet.")

  let score = 0
  const totalPoints = questions.reduce((total, question) => total + question.points, 0)
  const hasTheory = questions.some((question) => question.question_type === "theory")
  const savedAnswers = questions.map((question) => {
    const rawAnswer = answers[question.id]
    const selectedIndex = question.question_type === "objective" && rawAnswer !== null && rawAnswer !== undefined && rawAnswer !== "" && Number.isInteger(Number(rawAnswer)) ? Number(rawAnswer) : -1
    const textAnswer = question.question_type === "theory" && typeof rawAnswer === "string" ? rawAnswer.slice(0, 10000) : ""
    const isCorrect = question.question_type === "objective" && selectedIndex === question.correct_option_index
    const pointsAwarded = isCorrect ? question.points : 0
    score += pointsAwarded
    return {
      question_id: question.id,
      question_type: question.question_type,
      prompt: question.prompt,
      options: question.options,
      correct_option_index: question.correct_option_index,
      selected_option_index: selectedIndex,
      theory_answer: textAnswer,
      points: question.points,
      points_awarded: pointsAwarded,
      is_correct: isCorrect,
    }
  })
  const percentage = totalPoints > 0 ? Number(((score / totalPoints) * 100).toFixed(2)) : 0
  const id = crypto.randomUUID()
  const submittedAt = new Date().toISOString()
  await sql`
    INSERT INTO quiz_submissions (id, quiz_id, full_name, email, phone, score, total_points, percentage, grading_status, answers, submitted_at)
    VALUES (${id}, ${quiz.id}, ${participant.full_name.trim()}, ${participant.email.trim().toLowerCase()}, ${(participant.phone || "").trim()}, ${score}, ${totalPoints}, ${percentage}, ${hasTheory ? "pending_review" : "graded"}, ${sql.json(savedAnswers)}, ${submittedAt})
  `
  return { id, score, total_points: totalPoints, percentage, grading_status: hasTheory ? "pending_review" : "graded" }
}

export default { ready }
