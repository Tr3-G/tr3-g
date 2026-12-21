"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Loader2,
  Save,
  Upload,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { ConfirmModal } from "@/components/confirm-modal"
import { uploadGalleryFile } from "@/lib/direct-cloudinary-upload"

export default function AdminNewGalleryPage() {
  const router = useRouter()
  const { canCreate } = useAdminAuth()
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    media_type: "image" as "image" | "video",
    media_url: "",
    category: "General",
    is_public: true,
    sort_order: 0,
  })
  const [uploading, setUploading] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const pendingFileRef = React.useRef<File | null>(null)
  const [confirmState, setConfirmState] = React.useState<{
    open: boolean
    title: string
    description: string
    confirmLabel: string
    variant: "primary" | "danger" | "warning"
    action: () => Promise<void>
  } | null>(null)
  const [confirmLoading, setConfirmLoading] = React.useState(false)

  React.useEffect(() => {
    async function fetchNextOrder() {
      try {
        const res = await fetch("/api/admin/gallery", { cache: "no-store" })
        if (!res.ok) return
        const items = await res.json()
        if (Array.isArray(items)) setForm((prev) => ({ ...prev, sort_order: items.length }))
      } catch {
        // Keep the default order if gallery data is unavailable.
      }
    }
    void fetchNextOrder()
  }, [])

  const runConfirm = async () => {
    if (!confirmState) return
    setConfirmLoading(true)
    try {
      await confirmState.action()
      setConfirmState(null)
    } finally {
      setConfirmLoading(false)
    }
  }

  const doUpload = async (file: File) => {
    setUploading(true)
    setError("")
    try {
      const data = await uploadGalleryFile(file, "/api/admin/upload")

      setForm((prev) => ({
        ...prev,
        media_url: data.secure_url || data.url,
        media_type: file.type.startsWith("video/") ? "video" : "image",
        title: prev.title || file.name.replace(/\.[^/.]+$/, ""),
      }))
      setSuccess("Media asset uploaded and ready to publish.")
    } catch (err: any) {
      setError(err.message || "Failed to upload file")
    } finally {
      setUploading(false)
    }
  }

  const handleFilePick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    pendingFileRef.current = file
    setConfirmState({
      open: true,
      title: "Confirm Media Upload",
      description: `Upload "${file.name}" (${(file.size / 1024 / 1024).toFixed(2)} MB) to the TR3-G media gallery?`,
      confirmLabel: "Upload File",
      variant: "primary",
      action: async () => {
        if (pendingFileRef.current) {
          await doUpload(pendingFileRef.current)
          pendingFileRef.current = null
        }
      },
    })
  }

  const doSubmit = async () => {
    setSubmitting(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          media_url: form.media_url.trim(),
          category: form.category.trim() || "General",
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to add gallery item")
      setSuccess(`Gallery item "${data.title}" added successfully!`)
      setTimeout(() => router.push("/admin/gallery"), 800)
    } catch (err: any) {
      setError(err.message || "Failed to save gallery item")
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setError("")
    if (!form.title.trim() || !form.media_url.trim()) {
      setError("Please provide a title and upload or enter a media URL.")
      return
    }
    setConfirmState({
      open: true,
      title: "Confirm Publish Gallery Item",
      description: `Save "${form.title.trim()}" as a ${form.media_type === "video" ? "Video" : "Picture"} (${form.is_public ? "Public" : "Private"})?`,
      confirmLabel: "Publish to Gallery",
      variant: "primary",
      action: doSubmit,
    })
  }

  if (!canCreate) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-xs text-red-400">
        Access Denied: You do not have permission to add gallery items.
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6 pb-16">
      <ConfirmModal
        open={Boolean(confirmState?.open)}
        title={confirmState?.title || ""}
        description={confirmState?.description || ""}
        confirmLabel={confirmState?.confirmLabel || "Confirm"}
        variant={confirmState?.variant || "primary"}
        loading={confirmLoading}
        onConfirm={runConfirm}
        onCancel={() => !confirmLoading && setConfirmState(null)}
      />

      <div className="border-b rule pb-5">
        <Link
          href="/admin/gallery"
          className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Gallery</span>
        </Link>
        <h1 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Add Gallery Media
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
          Specify whether the asset is a picture or video, upload it, and publish it to the TR3-G showcase.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border rule bg-[var(--surface)] p-6 font-mono text-xs">
        <div>
          <label className="mb-2 block text-[var(--muted-custom)]">Media Type *</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, media_type: "image" }))}
              className={`flex items-center justify-center gap-2 rounded-lg border p-3 font-bold transition-all ${form.media_type === "image" ? "border-[var(--brass)] bg-[var(--brass)]/20 text-[var(--brass)]" : "rule bg-[var(--bg)] text-[var(--muted-custom)] hover:border-[var(--brass)]"}`}
            >
              <ImageIcon className="h-4 w-4" />
              <span>Picture / Image</span>
            </button>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, media_type: "video" }))}
              className={`flex items-center justify-center gap-2 rounded-lg border p-3 font-bold transition-all ${form.media_type === "video" ? "border-[var(--brass)] bg-[var(--brass)]/20 text-[var(--brass)]" : "rule bg-[var(--bg)] text-[var(--muted-custom)] hover:border-[var(--brass)]"}`}
            >
              <Film className="h-4 w-4" />
              <span>Video Clip</span>
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border-2 border-dashed rule bg-[var(--bg)] p-6 text-center">
          {form.media_url ? (
            <div className="mx-auto max-w-md overflow-hidden rounded-lg border rule">
              {form.media_type === "video" ? (
                <video src={form.media_url} controls className="max-h-64 w-full" />
              ) : (
                <img src={form.media_url} alt="Media preview" className="max-h-64 w-full object-contain" />
              )}
            </div>
          ) : (
            <p className="text-[var(--muted-custom)]">
              Upload a {form.media_type === "video" ? "video (MP4, WebM, MOV)" : "picture (JPG, PNG, WEBP)"}
            </p>
          )}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[var(--brass)] px-4 py-2 font-bold text-black hover:opacity-90">
            {uploading ? <><Loader2 className="h-4 w-4 animate-spin" /><span>Uploading...</span></> : <><Upload className="h-4 w-4" /><span>{form.media_url ? "Replace Media File" : "Select Media File"}</span></>}
            <input
              type="file"
              accept={form.media_type === "video" ? "video/*" : "image/*"}
              disabled={uploading}
              onChange={handleFilePick}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[var(--muted-custom)]">Media URL *</label>
            <input required type="text" value={form.media_url} onChange={(event) => setForm((prev) => ({ ...prev, media_url: event.target.value }))} placeholder="Uploaded automatically or paste direct URL" className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]" />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted-custom)]">Title *</label>
            <input required type="text" value={form.title} onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))} placeholder="e.g. Abuja Tech Summit Keynote" className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]" />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted-custom)]">Category</label>
            <input type="text" value={form.category} onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))} placeholder="e.g. Events, Engineering, Office, Launches" className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]" />
          </div>
          <div>
            <label className="mb-1 block text-[var(--muted-custom)]">Sort Order</label>
            <input type="number" value={form.sort_order} onChange={(event) => setForm((prev) => ({ ...prev, sort_order: Number(event.target.value) || 0 }))} className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[var(--muted-custom)]">Description</label>
          <textarea rows={3} value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} placeholder="Optional context or caption for this media item..." className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]" />
        </div>

        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={form.is_public} onChange={(event) => setForm((prev) => ({ ...prev, is_public: event.target.checked }))} className="h-4 w-4 accent-[var(--brass)]" />
          <span className="text-[var(--ink)]">Publish visibly on the public website gallery</span>
        </label>

        <div className="flex items-center justify-end gap-3 border-t rule pt-4">
          <Link href="/admin/gallery" className="rounded-md border rule px-4 py-2 text-[var(--muted-custom)] hover:text-[var(--ink)]">Cancel</Link>
          <button type="submit" disabled={submitting || uploading} className="btn-brass inline-flex items-center gap-2 rounded-md px-5 py-2 font-bold disabled:opacity-50">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Add to Gallery</span>
          </button>
        </div>
      </form>
    </div>
  )
}
