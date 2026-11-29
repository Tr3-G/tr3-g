"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Users,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Briefcase,
  UserCheck,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

export default function AdminNewTeamMemberPage() {
  const router = useRouter()
  const { canCreate, loading: authLoading } = useAdminAuth()

  const [form, setForm] = React.useState({
    title: "",
    role: "",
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
    async function fetchNextOrder() {
      try {
        const res = await fetch("/api/admin/content/team")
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

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", "tr3g/team")

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload image")
      }

      const imageUrl = data.secure_url || data.url || data.id
      setForm((prev) => ({
        ...prev,
        image_id: imageUrl,
      }))
    } catch (err: any) {
      setError("Image upload failed: " + err.message)
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError("Member name is required.")
      return
    }
    if (!form.role.trim()) {
      setError("Role / Position is required.")
      return
    }

    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        title: form.title.trim(),
        body: form.role.trim(),
        meta: { role: form.role.trim() },
        description: form.description.trim(),
        image_id: form.image_id,
        sort_order: Number(form.sort_order) || 0,
        active: form.active,
      }

      const res = await fetch("/api/admin/content/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to create team member")
      }

      setSuccess(`Team member "${form.title}" registered successfully!`)
      setTimeout(() => {
        router.push("/admin/team")
      }, 1000)
    } catch (err: any) {
      setError(err.message || "Failed to save team member")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/team"
          className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Leadership Team</span>
        </Link>
        <span className="text-[var(--muted-custom)] text-xs">/</span>
        <span className="font-mono text-xs text-[var(--brass)] font-semibold">New Member</span>
      </div>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
                  Leadership & Engineering
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">
                  Profile Editor
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
                Add Team Member
              </h1>
              <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
                Register an executive officer, engineer, or specialist on TR3-G public corporate profile.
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
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">Member Profile</h2>
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              Enter official naming, designation, executive bio, and portrait image.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Full Name */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Dr. Aliyu Bello"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            {/* Official Designation */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Official Designation / Role <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. Chief Executive Officer / Principal Security Architect"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>
          </div>

          {/* Biography */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Professional Biography
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Provide executive background, core specialization, and notable achievements..."
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none leading-relaxed"
            />
          </div>

          {/* Portrait Photo Upload */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Profile Portrait Photo
            </label>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6 rounded-lg border rule bg-[var(--surface-2)] p-4">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg border rule bg-[var(--surface)] flex items-center justify-center">
                {form.image_id ? (
                  <img
                    src={form.image_id.startsWith("http") ? form.image_id : `/api/images/${form.image_id}`}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-[var(--muted-custom)] opacity-40" />
                )}
                {uploadingImage && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-[var(--brass)]" />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <p className="font-mono text-xs text-[var(--ink)] font-semibold">
                  Upload Official Headshot (Cloudinary)
                </p>
                <p className="font-mono text-[11px] text-[var(--muted-custom)]">
                  Recommended: Square aspect ratio (1:1), minimum 600x600px. PNG or JPG accepted.
                </p>

                <div className="flex items-center gap-3 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--brass)] bg-[var(--brass)]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[var(--brass)] hover:bg-[var(--brass)]/20 transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImage ? "Uploading..." : form.image_id ? "Change Photo" : "Upload Photo"}</span>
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
                      className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 font-mono text-xs text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sort Order & Visibility Settings */}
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
                Lower numbers appear first on the public leadership section.
              </p>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Publication Status
              </label>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="activeToggle"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)]"
                />
                <label htmlFor="activeToggle" className="font-mono text-xs text-[var(--ink)] cursor-pointer select-none">
                  Publicly Active (Visible on Leadership list)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/team"
            className="rounded-md border rule bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-zinc-500 transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || uploadingImage || (authLoading ? false : !canCreate)}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--brass)] px-5 py-2 font-mono text-xs font-semibold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Registering Member...</span>
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4" />
                <span>Save & Publish Member</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
