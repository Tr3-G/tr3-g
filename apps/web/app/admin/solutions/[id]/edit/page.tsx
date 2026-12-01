"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Cpu,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

export default function AdminEditSolutionPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { canUpdate, loading: authLoading } = useAdminAuth()

  const [loading, setLoading] = React.useState(true)
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    status: "ACTIVE",
    link: "",
    sort_order: 0,
    active: true,
  })

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  React.useEffect(() => {
    async function loadItem() {
      if (!id) return
      try {
        setLoading(true)
        const res = await fetch(`/api/admin/content/solution/${id}`)
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d.error || "Failed to load solution")
        }
        const item = await res.json()
        setForm({
          title: item.title || "",
          description: item.description || "",
          status: item.meta?.status || "ACTIVE",
          link: item.meta?.link || item.meta?.url || "",
          sort_order: item.sort_order ?? 0,
          active: item.active !== false,
        })
      } catch (err: any) {
        setError(err.message || "Failed to load solution")
      } finally {
        setLoading(false)
      }
    }
    loadItem()
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError("Platform Name is required.")
      return
    }

    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        meta: {
          status: form.status,
          link: form.link.trim() || undefined,
          url: form.link.trim() || undefined,
        },
        sort_order: Number(form.sort_order) || 0,
        active: form.active,
      }

      const res = await fetch(`/api/admin/content/solution/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update solution")
      }

      setSuccess(`Solution "${form.title}" updated successfully!`)
      setTimeout(() => {
        router.push("/admin/solutions")
      }, 900)
    } catch (err: any) {
      setError(err.message || "Failed to update solution")
      setSubmitting(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex h-96 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
          <span>Loading solution configuration...</span>
        </div>
      </div>
    )
  }

  if (!canUpdate) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/solutions"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Solutions</span>
        </Link>
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-sm text-red-400">
          Access Denied: You do not have permission to edit solutions.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/solutions"
          className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Solutions</span>
        </Link>
        <span className="text-[var(--muted-custom)] text-xs">/</span>
        <span className="font-mono text-xs text-[var(--brass)] font-semibold">Edit Solution</span>
      </div>

      <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
            <Cpu className="h-6 w-6" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
              Production Ecosystems
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
              Edit Deployed Solution
            </h1>
            <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
              Update platform naming, live deployment status, URL, and architecture summary.
            </p>
          </div>
        </div>
      </div>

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

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-6">
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Platform Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Deployment Status
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, status: form.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" })
                }
                className={`inline-flex items-center gap-2 rounded px-4 py-2 font-mono text-xs font-semibold uppercase border transition-colors ${
                  form.status === "ACTIVE"
                    ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-400"
                    : "border-zinc-700 bg-zinc-800 text-zinc-400"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    form.status === "ACTIVE" ? "bg-emerald-400" : "bg-zinc-500"
                  }`}
                />
                <span>Status: {form.status}</span>
              </button>
              <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                Click to toggle between ACTIVE and INACTIVE
              </span>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Platform Link / URL (Optional)
            </label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-[var(--muted-custom)]" />
              <input
                type="url"
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                placeholder="https://access.tr3-g.com.ng"
                className="w-full rounded-md border rule bg-[var(--surface-2)] py-2.5 pl-9 pr-3 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Architecture Overview & Description <span className="text-red-400">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none leading-relaxed"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2 pt-2 border-t rule">
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Publication Status
              </label>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="activeSolEditToggle"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded accent-[var(--brass)]"
                />
                <label htmlFor="activeSolEditToggle" className="font-mono text-xs text-[var(--ink)] cursor-pointer select-none">
                  Published on Website
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/solutions"
            className="rounded-md border rule bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--brass)] px-5 py-2 font-mono text-xs font-semibold text-black hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Solution Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
