"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Briefcase,
  Code,
  Shield,
  Cpu,
  BarChart3,
  Smartphone,
  Database,
  Terminal,
  Globe,
  Layers,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

const COMMON_ICONS = [
  { name: "code", label: "Software / Code", icon: Code },
  { name: "shield", label: "Cybersecurity / Armor", icon: Shield },
  { name: "cpu", label: "Embedded / Hardware", icon: Cpu },
  { name: "bar-chart", label: "Analytics / Intelligence", icon: BarChart3 },
  { name: "smartphone", label: "Mobile Apps", icon: Smartphone },
  { name: "database", label: "Data / Cloud", icon: Database },
  { name: "terminal", label: "DevOps / Infrastructure", icon: Terminal },
  { name: "globe", label: "Enterprise Web / Portal", icon: Globe },
  { name: "layers", label: "Systems Architecture", icon: Layers },
]

export default function AdminNewServicePage() {
  const router = useRouter()
  const { canCreate, loading: authLoading } = useAdminAuth()

  const [form, setForm] = React.useState({
    title: "",
    icon: "code",
    description: "",
    sort_order: 0,
    active: true,
  })

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  React.useEffect(() => {
    async function fetchNextOrder() {
      try {
        const res = await fetch("/api/admin/content/service")
        if (res.ok) {
          const items = await res.json()
          if (Array.isArray(items)) {
            setForm((prev) => ({
              ...prev,
              sort_order: items.length,
            }))
          }
        }
      } catch {
        // Non-blocking fallback
      }
    }
    fetchNextOrder()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError("Service title is required.")
      return
    }

    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        title: form.title.trim(),
        icon: form.icon.trim() || "code",
        description: form.description.trim(),
        sort_order: Number(form.sort_order) || 0,
        active: form.active,
      }

      const res = await fetch("/api/admin/content/service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to create service")
      }

      setSuccess(`Service "${form.title}" registered successfully!`)
      setTimeout(() => {
        router.push("/admin/services")
      }, 1000)
    } catch (err: any) {
      setError(err.message || "Failed to save service")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/services"
          className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Capabilities & Services</span>
        </Link>
        <span className="text-[var(--muted-custom)] text-xs">/</span>
        <span className="font-mono text-xs text-[var(--brass)] font-semibold">New Service</span>
      </div>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
                  Enterprise Offerings
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">
                  New Capability
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
                Add Enterprise Service
              </h1>
              <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
                Publish a new solution, engineering capability, or consulting offering to the public TR3-G portal.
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
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">Service Specifications</h2>
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              Configure service naming, representational iconography, and capabilities summary.
            </p>
          </div>

          {/* Service Title */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Service / Capability Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Bespoke Enterprise Software Architecture"
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>

          {/* Icon Selector / Custom Input */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Service Icon identifier
            </label>
            <p className="font-mono text-[11px] text-[var(--muted-custom)] mb-3">
              Choose from recommended presets or type any standard Lucide icon name below:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 mb-3">
              {COMMON_ICONS.map((preset) => {
                const IconComp = preset.icon
                const isSelected = form.icon.toLowerCase() === preset.name.toLowerCase()
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setForm({ ...form, icon: preset.name })}
                    className={`flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all ${
                      isSelected
                        ? "border-[var(--brass)] bg-[var(--brass)]/15 text-[var(--brass)]"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] hover:border-[var(--brass)]/50"
                    }`}
                  >
                    <IconComp className="h-4 w-4 shrink-0" />
                    <span className="font-mono text-[11px] truncate">{preset.name}</span>
                  </button>
                )
              })}
            </div>
            <input
              type="text"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="Custom icon identifier (e.g. cpu, shield, code)"
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Description & Value Proposition
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detail what this service delivers, engineering stack, compliance standards, and target clients..."
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none leading-relaxed"
            />
          </div>

          {/* Sort Order & Publication Status */}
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
                Determines positioning in the public capabilities showcase.
              </p>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Publication Status
              </label>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="activeServiceToggle"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)]"
                />
                <label htmlFor="activeServiceToggle" className="font-mono text-xs text-[var(--ink)] cursor-pointer select-none">
                  Published & Active (Live on website)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/services"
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
                <span>Publishing Service...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Save & Publish Service</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
