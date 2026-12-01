"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Handshake,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Building2,
  Save,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

export default function AdminEditPartnerPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { canUpdate, loading: authLoading } = useAdminAuth()

  const [loading, setLoading] = React.useState(true)
  const [form, setForm] = React.useState({
    title: "",
    code: "ALL-01",
    category: "Strategic Alliance",
    featured: "no",
    description: "",
    image_id: "" as string | null,
    sort_order: 0,
    active: true,
  })

  const [uploadingImage, setUploadingImage] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  React.useEffect(() => {
    async function loadItem() {
      if (!id) return
      try {
        setLoading(true)
        const res = await fetch(`/api/admin/content/partner/${id}`)
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d.error || "Failed to load partner alliance")
        }
        const item = await res.json()
        setForm({
          title: item.title || "",
          code: item.meta?.code || "ALL-01",
          category: item.meta?.category || item.body || "Strategic Alliance",
          featured: item.meta?.featured === "yes" || item.meta?.featured === true ? "yes" : "no",
          description: item.description || "",
          image_id: item.image_id || null,
          sort_order: item.sort_order ?? 0,
          active: item.active !== false,
        })
      } catch (err: any) {
        setError(err.message || "Failed to load partner alliance")
      } finally {
        setLoading(false)
      }
    }
    loadItem()
  }, [id])

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", "tr3g/partners")

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload logo")
      }

      const imageUrl = data.secure_url || data.url || data.id
      setForm((prev) => ({
        ...prev,
        image_id: imageUrl,
      }))
    } catch (err: any) {
      setError("Logo upload failed: " + err.message)
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError("Organization / Partner Name is required.")
      return
    }

    setError("")
    setSuccess("")
    setSubmitting(true)

    try {
      const payload = {
        title: form.title.trim(),
        body: form.category,
        meta: {
          code: form.code.trim() || "ALL-01",
          category: form.category,
          featured: form.featured,
        },
        description: form.description.trim(),
        image_id: form.image_id,
        sort_order: Number(form.sort_order) || 0,
        active: Boolean(form.active),
      }

      const res = await fetch(`/api/admin/content/partner/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update partner alliance")
      }

      setSuccess("Partner alliance updated successfully. Redirecting to partners list...")
      setTimeout(() => {
        router.push("/admin/partners")
      }, 1000)
    } catch (err: any) {
      setError(err.message || "Failed to update partner alliance.")
      setSubmitting(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex h-96 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
          <span>Loading partner alliance details...</span>
        </div>
      </div>
    )
  }

  if (!canUpdate) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/partners"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Partners List</span>
        </Link>
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-sm text-red-400">
          Access Denied: You do not have permission to edit partner alliances.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl pb-16">
      <div>
        <Link
          href="/admin/partners"
          className="inline-flex items-center gap-2 rounded border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-[var(--brass)] transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Partners Directory</span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[var(--brass)]/15 text-[var(--brass)] border border-[var(--brass)]/30">
            <Handshake className="h-6 w-6" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brass)] font-bold">
              Institutional Alliances
            </span>
            <h1 className="font-heading text-2xl font-bold text-[var(--ink)]">
              Edit Partner & Strategic Alliance
            </h1>
            <p className="font-mono text-xs text-[var(--muted-custom)] mt-0.5">
              Update partner details, alliance category, showcase priority, and brand logo.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-6">
          <div className="border-b rule pb-3">
            <h2 className="font-heading text-base font-semibold text-[var(--ink)] flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[var(--brass)]" />
              <span>Partner Organization Details</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-mono text-xs">
            <div className="md:col-span-2">
              <label className="block text-[var(--muted-custom)] mb-1 font-semibold">
                Organization / Partner Name *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded border rule bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] transition-colors"
              />
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1">Alliance Tracking Code *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full rounded border rule bg-[var(--bg)] px-3.5 py-2.5 text-sm font-mono text-[var(--ink)] outline-none focus:border-[var(--brass)] transition-colors"
              />
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1">Alliance Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded border rule bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] transition-colors"
              >
                <option value="Strategic Alliance">Strategic Alliance</option>
                <option value="State Government Partner">State Government Partner</option>
                <option value="Federal Agency Partner">Federal Agency Partner</option>
                <option value="Technical Partnership">Technical Partnership</option>
                <option value="Financial Institution">Financial Institution</option>
                <option value="Enterprise Client">Enterprise Client</option>
                <option value="Civil Registry Authority">Civil Registry Authority</option>
                {form.category &&
                  ![
                    "Strategic Alliance",
                    "State Government Partner",
                    "Federal Agency Partner",
                    "Technical Partnership",
                    "Financial Institution",
                    "Enterprise Client",
                    "Civil Registry Authority",
                  ].includes(form.category) && <option value={form.category}>{form.category}</option>}
              </select>
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1">Featured on Website Showcase?</label>
              <select
                value={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.value })}
                className="w-full rounded border rule bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] transition-colors"
              >
                <option value="no">No (Standard Directory Listing)</option>
                <option value="yes">Yes (Featured Logo Grid & Carousel)</option>
              </select>
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1">Display Sort Order</label>
              <input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full rounded border rule bg-[var(--bg)] px-3.5 py-2.5 text-sm font-mono text-[var(--ink)] outline-none focus:border-[var(--brass)] transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[var(--muted-custom)] mb-1 font-semibold">
                Partnership Scope & Overview
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded border rule bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Brand Logo Upload */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
          <div className="border-b rule pb-3">
            <h2 className="font-heading text-base font-semibold text-[var(--ink)] flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[var(--brass)]" />
              <span>Partner Logo & Brand Mark</span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="h-28 w-28 shrink-0 rounded-xl border-2 border-dashed rule bg-[var(--bg)] flex items-center justify-center overflow-hidden p-2">
              {form.image_id ? (
                <img
                  src={form.image_id.startsWith("http") || form.image_id.startsWith("/") ? form.image_id : `/api/images/${form.image_id}`}
                  alt="Partner Logo Preview"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="text-center text-[var(--muted-custom)] font-mono text-[10px]">
                  <ImageIcon className="h-6 w-6 mx-auto mb-1 opacity-40" />
                  <span>No Logo</span>
                </div>
              )}
            </div>

            <div className="space-y-3 font-mono text-xs flex-1">
              <div>
                <label className="btn-outline inline-flex cursor-pointer items-center gap-2 rounded px-4 py-2 font-mono text-xs hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors">
                  {uploadingImage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[var(--brass)]" />
                      <span>Uploading Logo...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>{form.image_id ? "Replace Logo" : "Choose Logo File"}</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>

                {form.image_id && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, image_id: null })}
                    className="ml-3 inline-flex items-center gap-1.5 rounded border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading text-sm font-semibold text-[var(--ink)]">Alliance Status</h3>
              <p className="text-xs text-[var(--muted-custom)] mt-0.5 font-mono">
                Active partnerships are visible on public pages.
              </p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-mono text-xs">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="h-4 w-4 rounded border rule accent-[var(--brass)]"
              />
              <span className={form.active ? "text-emerald-400 font-bold" : "text-slate-400"}>
                {form.active ? "Active Alliance" : "Archived / Inactive"}
              </span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t rule">
          <Link href="/admin/partners" className="btn-outline px-5 py-2.5 text-xs font-mono rounded">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="btn-brass px-6 py-2.5 text-xs font-mono font-semibold flex items-center gap-2 rounded shadow transition-all disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Partner Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
