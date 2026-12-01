"use client"

import * as React from "react"
import Link from "next/link"
import {
  Sliders,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Save,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  UserCheck,
  FileText,
  ClipboardList,
  GraduationCap,
  Clock,
  FileCheck,
  Info,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

interface ConfigState {
  public_biodata_create_enabled: boolean
  public_biodata_edit_enabled: boolean
  public_biodata_create_notice: string
  public_biodata_edit_notice: string
  public_guarantor_enabled: boolean
  public_guarantor_notice: string
  public_recruitment_enabled: boolean
  public_recruitment_notice: string
  public_careers_enabled: boolean
  public_careers_notice: string
  public_attendance_enabled: boolean
  public_attendance_notice: string
  public_reports_enabled: boolean
  public_reports_notice: string
}

export default function AdminConfigPage() {
  const { user, canUpdate } = useAdminAuth()

  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const [config, setConfig] = React.useState<ConfigState>({
    public_biodata_create_enabled: true,
    public_biodata_edit_enabled: true,
    public_biodata_create_notice:
      "Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator.",
    public_biodata_edit_notice:
      "BioData self-service portal is currently unavailable at the moment. Please contact the administrator.",
    public_guarantor_enabled: true,
    public_guarantor_notice:
      "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator.",
    public_recruitment_enabled: true,
    public_recruitment_notice:
      "Recruitment and open application submissions are currently unavailable or paused at the moment. Please check back later.",
    public_careers_enabled: true,
    public_careers_notice:
      "Our careers portal is currently undergoing updates and not accepting open applications at the moment. Please check back soon.",
    public_attendance_enabled: true,
    public_attendance_notice:
      "Staff attendance clock-in and clock-out is currently unavailable or closed at the moment. Please contact your Operations supervisor.",
    public_reports_enabled: true,
    public_reports_notice:
      "Staff incident and handover report submission is currently unavailable at the moment. Please reach out to administrative dispatch directly.",
  })

  const toBool = (val: any, fallback = true) => {
    if (val === undefined || val === null) return fallback
    return val === true || val === "true"
  }
  const cleanStr = (val: any, fallback: string) => {
    if (typeof val !== "string" || !val) return fallback
    let s = val.trim()
    if (s.startsWith('"') && s.endsWith('"')) {
      try {
        s = JSON.parse(s)
      } catch {}
    }
    return s || fallback
  }

  const loadConfig = async () => {
    try {
      setLoading(true)
      setError("")
      const res = await fetch("/api/admin/config")
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to load system configuration")
      }
      const data = await res.json()
      setConfig({
        public_biodata_create_enabled: toBool(data.public_biodata_create_enabled),
        public_biodata_edit_enabled: toBool(data.public_biodata_edit_enabled),
        public_biodata_create_notice: cleanStr(
          data.public_biodata_create_notice,
          "Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator."
        ),
        public_biodata_edit_notice: cleanStr(
          data.public_biodata_edit_notice,
          "BioData self-service portal is currently unavailable at the moment. Please contact the administrator."
        ),
        public_guarantor_enabled: toBool(data.public_guarantor_enabled),
        public_guarantor_notice: cleanStr(
          data.public_guarantor_notice,
          "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."
        ),
        public_recruitment_enabled: toBool(data.public_recruitment_enabled),
        public_recruitment_notice: cleanStr(
          data.public_recruitment_notice,
          "Recruitment and open application submissions are currently unavailable or paused at the moment. Please check back later."
        ),
        public_careers_enabled: toBool(data.public_careers_enabled),
        public_careers_notice: cleanStr(
          data.public_careers_notice,
          "Our careers portal is currently undergoing updates and not accepting open applications at the moment. Please check back soon."
        ),
        public_attendance_enabled: toBool(data.public_attendance_enabled),
        public_attendance_notice: cleanStr(
          data.public_attendance_notice,
          "Staff attendance clock-in and clock-out is currently unavailable or closed at the moment. Please contact your Operations supervisor."
        ),
        public_reports_enabled: toBool(data.public_reports_enabled),
        public_reports_notice: cleanStr(
          data.public_reports_notice,
          "Staff incident and handover report submission is currently unavailable at the moment. Please reach out to administrative dispatch directly."
        ),
      })
    } catch (err: any) {
      setError(err.message || "Failed to load settings")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadConfig()
  }, [])

  const handleSave = async (e?: React.FormEvent, customPayload?: Partial<ConfigState>) => {
    if (e) e.preventDefault()
    if (!canUpdate) {
      setError("You do not have administrative permission to update system configuration.")
      return
    }

    try {
      setSaving(true)
      setError("")
      setSuccess("")

      const payload = customPayload || config
      const res = await fetch("/api/admin/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update configuration")
      }

      setSuccess("System configuration updated successfully.")
      setTimeout(() => setSuccess(""), 4000)
    } catch (err: any) {
      setError(err.message || "Failed to save configuration")
    } finally {
      setSaving(false)
    }
  }

  const toggleKey = async (key: keyof ConfigState) => {
    const nextVal = !config[key]
    const nextConfig = {
      ...config,
      [key]: nextVal,
    }
    setConfig(nextConfig)

    // Automatically persist switch toggle immediately
    try {
      setSaving(true)
      const res = await fetch("/api/admin/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: nextVal }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to persist setting")
      }
      setSuccess("Toggle updated successfully.")
      setTimeout(() => setSuccess(""), 3000)
    } catch (err: any) {
      setError(err.message || "Failed to persist setting")
      // Revert if error
      setConfig((prev) => ({ ...prev, [key]: !nextVal }))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>OPERATIONAL SWITCHES & GOVERNANCE</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-[var(--ink)]">
            System Configuration
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Manage public form availability, portal downtime locks, custom notices, and operational switches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadConfig}
            disabled={loading || saving}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors disabled:opacity-50"
            title="Reload current settings from database"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving || loading || !canUpdate}
            className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 font-mono text-xs font-semibold disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Global Status Banner */}
      <div className="rounded-lg border rule bg-[var(--surface)] p-5">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-[var(--brass)] shrink-0 mt-0.5" />
          <div className="space-y-1 font-mono text-xs text-[var(--muted-custom)]">
            <p className="font-semibold text-[var(--ink)]">
              Portal Access Control Engine
            </p>
            <p>
              Toggling any portal switch to <strong>OFF</strong> immediately disables public submissions on that channel. Visitors will see the custom unavailable notice instead of form inputs, and backend API endpoints will automatically reject unauthorized POST/PATCH requests with HTTP 403 Forbidden.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 1: BioData Controls */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b rule pb-2">
          <UserCheck className="h-4 w-4 text-[var(--brass)]" />
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
            1. Personnel & BioData Portals
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Public BioData Intake Portal */}
          <div
            className={`rounded-xl border transition-all p-6 space-y-5 bg-[var(--surface)] ${
              config.public_biodata_create_enabled
                ? "border-emerald-500/40 shadow-sm"
                : "border-amber-500/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      config.public_biodata_create_enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {config.public_biodata_create_enabled ? (
                      <>
                        <ShieldCheck className="h-3 w-3" />
                        <span>INTAKE OPEN</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-3 w-3" />
                        <span>INTAKE CLOSED</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    /public/bio-data/create-new
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  BioData Enrollment Intake
                </h3>
                <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                  Controls whether applicants can submit fresh BioData, personal records, and ID credentials.
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleKey("public_biodata_create_enabled")}
                disabled={!canUpdate || saving}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  config.public_biodata_create_enabled ? "bg-emerald-500" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    config.public_biodata_create_enabled ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t rule">
              <label className="block font-mono text-xs font-medium text-[var(--ink)]">
                Unavailable Notice Message
              </label>
              <textarea
                rows={2}
                value={config.public_biodata_create_notice}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, public_biodata_create_notice: e.target.value }))
                }
                className="w-full rounded-md border rule bg-[var(--bg)] p-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t rule">
              <span className="font-mono text-xs text-[var(--muted-custom)]">Public Route:</span>
              <Link
                href="/public/bio-data/create-new"
                target="_blank"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
              >
                <span>Test Public URL</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Public BioData Edit Portal */}
          <div
            className={`rounded-xl border transition-all p-6 space-y-5 bg-[var(--surface)] ${
              config.public_biodata_edit_enabled
                ? "border-emerald-500/40 shadow-sm"
                : "border-amber-500/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      config.public_biodata_edit_enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {config.public_biodata_edit_enabled ? (
                      <>
                        <Unlock className="h-3 w-3" />
                        <span>EDITING OPEN</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>EDITING CLOSED</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    /public/bio-data/edit
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  BioData Self-Service Edit
                </h3>
                <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                  Controls whether staff can retrieve their profile via Staff ID to update incomplete fields.
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleKey("public_biodata_edit_enabled")}
                disabled={!canUpdate || saving}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  config.public_biodata_edit_enabled ? "bg-emerald-500" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    config.public_biodata_edit_enabled ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t rule">
              <label className="block font-mono text-xs font-medium text-[var(--ink)]">
                Unavailable Notice Message
              </label>
              <textarea
                rows={2}
                value={config.public_biodata_edit_notice}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, public_biodata_edit_notice: e.target.value }))
                }
                className="w-full rounded-md border rule bg-[var(--bg)] p-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t rule">
              <span className="font-mono text-xs text-[var(--muted-custom)]">Public Route:</span>
              <Link
                href="/public/bio-data/edit"
                target="_blank"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
              >
                <span>Test Public URL</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Public Guarantor Attestation Form */}
          <div
            className={`md:col-span-2 rounded-xl border transition-all p-6 space-y-5 bg-[var(--surface)] ${
              config.public_guarantor_enabled
                ? "border-emerald-500/40 shadow-sm"
                : "border-amber-500/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      config.public_guarantor_enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {config.public_guarantor_enabled ? (
                      <>
                        <ShieldCheck className="h-3 w-3" />
                        <span>GUARANTOR FORM OPEN</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>GUARANTOR FORM CLOSED</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    /guarantor-form
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  Public Guarantor Attestation Form
                </h3>
                <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                  Controls whether external guarantors can look up personnel Staff UIDs and submit guarantor attestation records and identity documents.
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleKey("public_guarantor_enabled")}
                disabled={!canUpdate || saving}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  config.public_guarantor_enabled ? "bg-emerald-500" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    config.public_guarantor_enabled ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-1.5 border-t rule pt-4">
              <label className="block font-mono text-xs text-[var(--muted-custom)]">
                Unavailable Notice Message (Displayed when OFF)
              </label>
              <textarea
                rows={2}
                value={config.public_guarantor_notice}
                onChange={(e) =>
                  setConfig({ ...config, public_guarantor_notice: e.target.value })
                }
                disabled={!canUpdate || saving}
                placeholder="Enter message to display when Guarantor form is closed..."
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)] disabled:opacity-60"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t rule">
              <span className="font-mono text-xs text-[var(--muted-custom)]">Public Route:</span>
              <Link
                href="/guarantor-form"
                target="_blank"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
              >
                <span>Test Public URL</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Talent & Recruitment Controls */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center gap-2 border-b rule pb-2">
          <GraduationCap className="h-4 w-4 text-[var(--brass)]" />
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
            2. Talent Acquisition, Careers & Recruitment Forms
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Recruitment Form Questionnaire Submissions */}
          <div
            className={`rounded-xl border transition-all p-6 space-y-5 bg-[var(--surface)] ${
              config.public_recruitment_enabled
                ? "border-emerald-500/40 shadow-sm"
                : "border-amber-500/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      config.public_recruitment_enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {config.public_recruitment_enabled ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        <span>FORMS ACCEPTING</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>FORMS PAUSED</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    /admin/recruitment-forms
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  Recruitment Forms Ingestion
                </h3>
                <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                  Controls candidate questionnaire submissions and custom application form ingestion.
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleKey("public_recruitment_enabled")}
                disabled={!canUpdate || saving}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  config.public_recruitment_enabled ? "bg-emerald-500" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    config.public_recruitment_enabled ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t rule">
              <label className="block font-mono text-xs font-medium text-[var(--ink)]">
                Unavailable Notice Message
              </label>
              <textarea
                rows={2}
                value={config.public_recruitment_notice}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, public_recruitment_notice: e.target.value }))
                }
                className="w-full rounded-md border rule bg-[var(--bg)] p-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t rule">
              <span className="font-mono text-xs text-[var(--muted-custom)]">Admin Register:</span>
              <Link
                href="/admin/recruitment-forms"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
              >
                <span>Manage Forms</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Public Careers Page */}
          <div
            className={`rounded-xl border transition-all p-6 space-y-5 bg-[var(--surface)] ${
              config.public_careers_enabled
                ? "border-emerald-500/40 shadow-sm"
                : "border-amber-500/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      config.public_careers_enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {config.public_careers_enabled ? (
                      <>
                        <ShieldCheck className="h-3 w-3" />
                        <span>CAREERS OPEN</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-3 w-3" />
                        <span>CAREERS CLOSED</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    /careers
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  Public Careers Job Board
                </h3>
                <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                  Controls whether visitors can view job listings and submit applications on the careers board.
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleKey("public_careers_enabled")}
                disabled={!canUpdate || saving}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  config.public_careers_enabled ? "bg-emerald-500" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    config.public_careers_enabled ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t rule">
              <label className="block font-mono text-xs font-medium text-[var(--ink)]">
                Unavailable Notice Message
              </label>
              <textarea
                rows={2}
                value={config.public_careers_notice}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, public_careers_notice: e.target.value }))
                }
                className="w-full rounded-md border rule bg-[var(--bg)] p-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t rule">
              <span className="font-mono text-xs text-[var(--muted-custom)]">Public Route:</span>
              <Link
                href="/careers"
                target="_blank"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
              >
                <span>Test Public URL</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Operations & Workforce Kiosks */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center gap-2 border-b rule pb-2">
          <Clock className="h-4 w-4 text-[var(--brass)]" />
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
            3. Workforce Attendance & Incident Reporting Kiosks
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Attendance Kiosk */}
          <div
            className={`rounded-xl border transition-all p-6 space-y-5 bg-[var(--surface)] ${
              config.public_attendance_enabled
                ? "border-emerald-500/40 shadow-sm"
                : "border-amber-500/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      config.public_attendance_enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {config.public_attendance_enabled ? (
                      <>
                        <ShieldCheck className="h-3 w-3" />
                        <span>KIOSK ACTIVE</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>KIOSK LOCKED</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    /attendance
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  Staff Attendance Clock-In Kiosk
                </h3>
                <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                  Controls whether staff can clock-in and clock-out daily on the operational kiosk portal.
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleKey("public_attendance_enabled")}
                disabled={!canUpdate || saving}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  config.public_attendance_enabled ? "bg-emerald-500" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    config.public_attendance_enabled ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t rule">
              <label className="block font-mono text-xs font-medium text-[var(--ink)]">
                Unavailable Notice Message
              </label>
              <textarea
                rows={2}
                value={config.public_attendance_notice}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, public_attendance_notice: e.target.value }))
                }
                className="w-full rounded-md border rule bg-[var(--bg)] p-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t rule">
              <span className="font-mono text-xs text-[var(--muted-custom)]">Public Route:</span>
              <Link
                href="/attendance"
                target="_blank"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
              >
                <span>Test Public URL</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* Staff Reports Submit */}
          <div
            className={`rounded-xl border transition-all p-6 space-y-5 bg-[var(--surface)] ${
              config.public_reports_enabled
                ? "border-emerald-500/40 shadow-sm"
                : "border-amber-500/40"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                      config.public_reports_enabled
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {config.public_reports_enabled ? (
                      <>
                        <FileCheck className="h-3 w-3" />
                        <span>REPORTS OPEN</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-3 w-3" />
                        <span>REPORTS PAUSED</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    /reports/submit
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  Staff Incident & Handover Reports
                </h3>
                <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                  Controls whether staff can file incident logs, daily activity reports, and shift handovers.
                </p>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => toggleKey("public_reports_enabled")}
                disabled={!canUpdate || saving}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                  config.public_reports_enabled ? "bg-emerald-500" : "bg-zinc-700"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    config.public_reports_enabled ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-2 border-t rule">
              <label className="block font-mono text-xs font-medium text-[var(--ink)]">
                Unavailable Notice Message
              </label>
              <textarea
                rows={2}
                value={config.public_reports_notice}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, public_reports_notice: e.target.value }))
                }
                className="w-full rounded-md border rule bg-[var(--bg)] p-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t rule">
              <span className="font-mono text-xs text-[var(--muted-custom)]">Public Route:</span>
              <Link
                href="/reports/submit"
                target="_blank"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
              >
                <span>Test Public URL</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Save Action Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-lg border rule bg-[var(--surface)] p-5">
        <div>
          <h3 className="font-heading font-semibold text-sm text-[var(--ink)]">
            Ready to commit all portal configurations?
          </h3>
          <p className="font-mono text-xs text-[var(--muted-custom)]">
            Changes will take effect instantly across all public and internal interfaces.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving || loading || !canUpdate}
            className="btn-brass inline-flex items-center gap-2 rounded-md px-5 py-2.5 font-mono text-xs font-semibold disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Committing..." : "Save All Configurations"}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
