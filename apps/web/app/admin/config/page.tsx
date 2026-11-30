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
  ToggleLeft,
  ToggleRight,
  UserCheck,
  FileText,
  Info,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

interface ConfigState {
  public_biodata_create_enabled: boolean
  public_biodata_edit_enabled: boolean
  public_biodata_create_notice: string
  public_biodata_edit_notice: string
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
  })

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
        public_biodata_create_enabled:
          data.public_biodata_create_enabled !== false,
        public_biodata_edit_enabled:
          data.public_biodata_edit_enabled !== false,
        public_biodata_create_notice:
          data.public_biodata_create_notice ||
          "Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator.",
        public_biodata_edit_notice:
          data.public_biodata_edit_notice ||
          "BioData self-service portal is currently unavailable at the moment. Please contact the administrator.",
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

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!canUpdate) {
      setError("You do not have administrative permission to update system configuration.")
      return
    }

    try {
      setSaving(true)
      setError("")
      setSuccess("")

      const res = await fetch("/api/admin/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update configuration")
      }

      setSuccess("System configuration and portal toggles saved successfully.")
      setTimeout(() => setSuccess(""), 4500)
    } catch (err: any) {
      setError(err.message || "Failed to save configuration")
    } finally {
      setSaving(false)
    }
  }

  const toggleCreate = () => {
    setConfig((prev) => ({
      ...prev,
      public_biodata_create_enabled: !prev.public_biodata_create_enabled,
    }))
  }

  const toggleEdit = () => {
    setConfig((prev) => ({
      ...prev,
      public_biodata_edit_enabled: !prev.public_biodata_edit_enabled,
    }))
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>OPERATIONAL SWITCHES & GOVERNANCE</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            System Configuration
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Control public intake availability, self-service editing access, and custom downtime notices.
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
              Toggling a portal switch to <strong>OFF</strong> immediately restricts public access. Visitors will see the custom unavailable notice instead of form inputs, and backend API endpoints will automatically reject unauthorized POST/PATCH requests with HTTP 403 Forbidden.
            </p>
          </div>
        </div>
      </div>

      {/* Configuration Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* 1. Public BioData Intake Portal */}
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
              <h2 className="font-heading text-lg font-bold text-[var(--ink)]">
                Public BioData Intake Portal
              </h2>
              <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                Determines whether applicants and personnel can access the public form to submit fresh BioData and upload identification.
              </p>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              onClick={toggleCreate}
              disabled={!canUpdate || saving}
              className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                config.public_biodata_create_enabled
                  ? "bg-emerald-500"
                  : "bg-zinc-700"
              }`}
              title={
                config.public_biodata_create_enabled
                  ? "Click to disable public intake"
                  : "Click to enable public intake"
              }
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  config.public_biodata_create_enabled
                    ? "translate-x-7"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Downtime / Closure Notice */}
          <div className="space-y-2 pt-2 border-t rule">
            <label className="block font-mono text-xs font-medium text-[var(--ink)]">
              Unavailable Notice Message
            </label>
            <textarea
              rows={3}
              value={config.public_biodata_create_notice}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  public_biodata_create_notice: e.target.value,
                }))
              }
              placeholder="Message shown when the portal is closed or unavailable..."
              className="w-full rounded-md border rule bg-[var(--bg)] p-3 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
            <p className="font-mono text-[10px] text-[var(--muted-custom)]">
              Displayed to visitors when intake is closed, explaining why the form cannot collect data.
            </p>
          </div>

          {/* Direct Public Link */}
          <div className="flex items-center justify-between pt-2 border-t rule">
            <span className="font-mono text-xs text-[var(--muted-custom)]">
              Live Intake Route:
            </span>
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

        {/* 2. Public BioData Edit Portal */}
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
              <h2 className="font-heading text-lg font-bold text-[var(--ink)]">
                Public BioData Edit Portal
              </h2>
              <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                Determines whether enrolled personnel can retrieve their profile via Staff ID to update missing details or replace ID cards.
              </p>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              onClick={toggleEdit}
              disabled={!canUpdate || saving}
              className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                config.public_biodata_edit_enabled
                  ? "bg-emerald-500"
                  : "bg-zinc-700"
              }`}
              title={
                config.public_biodata_edit_enabled
                  ? "Click to disable public editing"
                  : "Click to enable public editing"
              }
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  config.public_biodata_edit_enabled
                    ? "translate-x-7"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Downtime / Closure Notice */}
          <div className="space-y-2 pt-2 border-t rule">
            <label className="block font-mono text-xs font-medium text-[var(--ink)]">
              Unavailable Notice Message
            </label>
            <textarea
              rows={3}
              value={config.public_biodata_edit_notice}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  public_biodata_edit_notice: e.target.value,
                }))
              }
              placeholder="Message shown when editing is closed or unavailable..."
              className="w-full rounded-md border rule bg-[var(--bg)] p-3 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
            <p className="font-mono text-[10px] text-[var(--muted-custom)]">
              Displayed to visitors when self-service editing is closed, explaining why modifications are disabled.
            </p>
          </div>

          {/* Direct Public Link */}
          <div className="flex items-center justify-between pt-2 border-t rule">
            <span className="font-mono text-xs text-[var(--muted-custom)]">
              Live Edit Route:
            </span>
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
      </div>

      {/* Save Action Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-lg border rule bg-[var(--surface)] p-5">
        <div>
          <h3 className="font-heading font-semibold text-sm text-[var(--ink)]">
            Ready to commit portal configurations?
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
            <span>{saving ? "Committing..." : "Save Configuration"}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
