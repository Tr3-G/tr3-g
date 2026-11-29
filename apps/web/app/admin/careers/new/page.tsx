"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  GraduationCap,
  Briefcase,
  MapPin,
  Tag,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

export default function AdminNewCareerPage() {
  const router = useRouter()
  const { canCreate, loading: authLoading } = useAdminAuth()

  const [form, setForm] = React.useState({
    title: "",
    code: "ROLE-01",
    location: "Abuja Operations Hub",
    description: "",
    sort_order: 0,
    active: true,
  })

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  React.useEffect(() => {
    async function fetchNextCode() {
      try {
        const res = await fetch("/api/admin/content/career")
        if (res.ok) {
          const items = await res.json()
          if (Array.isArray(items)) {
            const nextIdx = items.length + 1
            setForm((prev) => ({
              ...prev,
              code: `ROLE-${String(nextIdx).padStart(2, "0")}`,
              sort_order: items.length,
            }))
          }
        }
      } catch {
        // Non-blocking fallback
      }
    }
    fetchNextCode()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError("Position title is required.")
      return
    }
    if (!form.description.trim()) {
      setError("Role specifications and requirements are required.")
      return
    }

    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        title: form.title.trim(),
        body: form.location.trim(),
        meta: {
          code: form.code.trim(),
          location: form.location.trim(),
        },
        description: form.description.trim(),
        sort_order: Number(form.sort_order) || 0,
        active: form.active,
      }

      const res = await fetch("/api/admin/content/career", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to create career opportunity")
      }

      setSuccess(`Career listing "${form.title}" published successfully!`)
      setTimeout(() => {
        router.push("/admin/careers")
      }, 1000)
    } catch (err: any) {
      setError(err.message || "Failed to save career listing")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/careers"
          className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Career Listings</span>
        </Link>
        <span className="text-[var(--muted-custom)] text-xs">/</span>
        <span className="font-mono text-xs text-[var(--brass)] font-semibold">New Vacancy</span>
      </div>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
                  Talent Acquisition
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">
                  New Opportunity
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
                Add Career Opportunity
              </h1>
              <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
                Post an open role position, location requirements, engineering expectations, and candidate qualifications.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="font-mono text-xs">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p className="font-mono text-xs font-semibold">{success}</p>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-6">
          <div className="border-b rule pb-4">
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">Role Details</h2>
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              Specify position title, internal tracking identifier, and operational workstation.
            </p>
          </div>

          {/* Position Title */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Position Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Principal Distributed Systems Engineer"
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Tracking Code */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Role Tracking Code <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. ROLE-01, ENG-SEC-04"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Operational Location / Workstation <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Abuja Operations Hub / Hybrid / Remote"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>
          </div>

          {/* Role Specifications */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Role Specifications & Expectations <span className="text-red-400">*</span>
            </label>
            <textarea
              required
              rows={6}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Outline institutional mission, key technical requirements, stack expertise, and expected deliverables..."
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none leading-relaxed"
            />
          </div>

          {/* Sort Order & Recruiting Status */}
          <div className="grid gap-6 md:grid-cols-2 pt-2 border-t rule">
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Display Order Sequence
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
              <p className="mt-1 font-mono text-[10px] text-[var(--muted-custom)]">
                Determines vacancy ordering in the public career recruitment index.
              </p>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Recruitment Status
              </label>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="activeCareerToggle"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)]"
                />
                <label htmlFor="activeCareerToggle" className="font-mono text-xs text-[var(--ink)] cursor-pointer select-none">
                  Recruiting & Active (Accepting applications)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/careers"
            className="rounded-md border rule bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-zinc-500 transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || (authLoading ? false : !canCreate)}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--brass)] px-5 py-2 font-mono text-xs font-semibold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Publishing Vacancy...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Save & Publish Vacancy</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
