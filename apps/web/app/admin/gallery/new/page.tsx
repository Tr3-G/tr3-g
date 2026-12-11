"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Images,
  Upload,
  Image as ImageIcon,
  Film,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  ExternalLink,
  Plus,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

export default function AdminNewGalleryPage() {
  const router = useRouter()
  const { canCreate, loading: authLoading } = useAdminAuth()

  const [form, setForm] = React.useState({
    title: "",
    description: "",
    media_url: "",
    media_type: "image" as "image" | "video",
    category: "General",
    is_public: true,
    sort_order: 0,
  })

  const [uploading, setUploading] = React.useState(false)
  const [uploadProgress, setUploadProgress] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  React.useEffect(() => {
    async function fetchNextOrder() {
      try {
        const res = await fetch("/api/admin/gallery")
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadProgress("Uploading asset to Cloudinary...")
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", "tr3g/gallery")

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Upload failed")
      }

      const isVideo = file.type.startsWith("video/")
      const uploadedUrl = data.secure_url || data.url

      setForm((prev) => ({
        ...prev,
        media_url: uploadedUrl,
        media_type: isVideo ? "video" : "image",
        title: prev.title || file.name.replace(/\.[^/.]+$/, ""),
      }))
      setSuccess("Media file uploaded successfully.")
    } catch (err: any) {
      setError("Upload failed: " + err.message)
    } finally {
      setUploading(false)
      setUploadProgress("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.media_url.trim()) {
      setError("Please upload a media file or provide a valid media URL.")
      return
    }

    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const payload = {
        title: form.title.trim() || "Untitled Asset",
        description: form.description.trim(),
        media_url: form.media_url.trim(),
        media_type: form.media_type,
        category: form.category.trim() || "General",
        is_public: form.is_public,
        sort_order: Number(form.sort_order) || 0,
      }

      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to add gallery item")
      }

      setSuccess(`Media asset "${form.title || "Asset"}" added to gallery!`)
      setTimeout(() => {
        router.push("/admin/gallery")
      }, 1000)
    } catch (err: any) {
      setError(err.message || "Failed to save gallery item")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/gallery"
          className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Media Gallery</span>
        </Link>
        <span className="text-[var(--muted-custom)] text-xs">/</span>
        <span className="font-mono text-xs text-[var(--brass)] font-semibold">New Asset</span>
      </div>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
              <Images className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
                  Media Library & Showcase
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">
                  Cloudinary CDN
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
                Upload Gallery Media
              </h1>
              <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
                Add images, videos, system architecture diagrams, and institutional photographs to the TR3-G media vault.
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
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">Media Asset</h2>
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              Upload local image or video file, or directly paste a high-resolution media URL.
            </p>
          </div>

          {/* Upload Dropzone / Preview */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Media File (Image / Video) <span className="text-red-400">*</span>
            </label>

            {form.media_url ? (
              <div className="relative rounded-lg border rule bg-[var(--surface-2)] p-4">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-md border rule bg-black flex items-center justify-center">
                    {form.media_type === "video" ? (
                      <video
                        src={form.media_url}
                        className="h-full w-full object-cover"
                        muted
                        playsInline
                      />
                    ) : (
                      <img
                        src={form.media_url}
                        alt="Media Preview"
                        className="h-full w-full object-cover"
                      />
                    )}
                    <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 py-0.5 font-mono text-[9px] text-white uppercase">
                      {form.media_type}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2 min-w-0">
                    <p className="font-mono text-xs text-[var(--ink)] font-semibold truncate">
                      {form.title || "Uploaded Media"}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--muted-custom)] break-all line-clamp-2">
                      {form.media_url}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <a
                        href={form.media_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Preview Full Asset</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, media_url: "" })}
                        className="inline-flex items-center gap-1 font-mono text-xs text-red-400 hover:underline"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove / Replace</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border-2 border-dashed rule bg-[var(--surface-2)] p-8 text-center">
                {uploading ? (
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <Loader2 className="h-8 w-8 animate-spin text-[var(--brass)]" />
                    <p className="font-mono text-xs text-[var(--ink)] font-semibold">{uploadProgress}</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brass)]/10 text-[var(--brass)]">
                      <Upload className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-mono text-xs font-semibold text-[var(--ink)]">
                        Click to select image or video file
                      </p>
                      <p className="font-mono text-[11px] text-[var(--muted-custom)] mt-0.5">
                        Supported formats: JPG, PNG, WEBP, MP4, WebM (up to 50MB)
                      </p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[var(--brass)] px-4 py-2 font-mono text-xs font-semibold text-black hover:opacity-90 transition-opacity">
                      <span>Browse Local Files</span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleFileUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Direct URL input fallback */}
            <div className="mt-3">
              <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">
                Or enter direct Cloudinary / Media URL manually:
              </label>
              <input
                type="url"
                value={form.media_url}
                onChange={(e) => setForm({ ...form, media_url: e.target.value })}
                placeholder="https://res.cloudinary.com/... or https://..."
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3 py-2 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Title */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Asset Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. TR3-G Secure Operations Center 2026"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            {/* Media Type */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Media Type (Picture or Video) *
              </label>
              <select
                value={form.media_type}
                onChange={(e) => setForm({ ...form, media_type: e.target.value as "image" | "video" })}
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              >
                <option value="image">Picture / Image (PNG, JPG, WEBP)</option>
                <option value="video">Video (MP4, WebM)</option>
              </select>
            </div>

            {/* Category */}
            <div className="md:col-span-2">
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Gallery Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Events, Operations, Launches, Engineering, General"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Caption / Descriptive Context
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Provide event details, architectural context, project metadata..."
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none leading-relaxed"
            />
          </div>

          {/* Sort Order & Visibility */}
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
                Controls placement priority in gallery grid showcase.
              </p>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Visibility Status
              </label>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="activeGalleryToggle"
                  checked={form.is_public}
                  onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)]"
                />
                <label htmlFor="activeGalleryToggle" className="font-mono text-xs text-[var(--ink)] cursor-pointer select-none">
                  Publicly Visible (Shown in public gallery)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/gallery"
            className="rounded-md border rule bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-zinc-500 transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || uploading || (authLoading ? false : !canCreate)}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--brass)] px-5 py-2 font-mono text-xs font-semibold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Media...</span>
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                <span>Save to Gallery</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
