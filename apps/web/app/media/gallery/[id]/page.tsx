"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Loader2,
  Save,
  Trash2,
  Upload,
} from "lucide-react"
import { useMediaAuth } from "@/hooks/use-media-auth"
import { ConfirmModal } from "@/components/confirm-modal"

export default function MediaGalleryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { canGalleryRead, canGalleryUpdate, canGalleryDelete } = useMediaAuth()

  const [loading, setLoading] = React.useState(true)
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    media_type: "image" as "image" | "video",
    media_url: "",
    category: "General",
    is_public: true,
    sort_order: 0,
    uploaded_by: "",
    created_at: "",
  })
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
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
    if (!id || !canGalleryRead) {
      setLoading(false)
      return
    }
    async function load() {
      try {
        setLoading(true)
        const res = await fetch(`/api/media/gallery/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Gallery item not found")
        setForm({
          title: data.title || "",
          description: data.description || "",
          media_type: data.media_type === "video" ? "video" : "image",
          media_url: data.media_url || "",
          category: data.category || "General",
          is_public: data.is_public !== false,
          sort_order: Number(data.sort_order || 0),
          uploaded_by: data.uploaded_by || "",
          created_at: data.created_at || "",
        })
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, canGalleryRead])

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

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    pendingFileRef.current = file
    setConfirmState({
      open: true,
      title: "Confirm Media Replacement Upload",
      description: `Upload "${file.name}" to replace the current media file?`,
      confirmLabel: "Upload Replacement",
      variant: "warning",
      action: async () => {
        if (!pendingFileRef.current) return
        setUploading(true)
        setError("")
        try {
          const fd = new FormData()
          fd.append("file", pendingFileRef.current)
          fd.append("folder", "tr3g/gallery")
          const res = await fetch("/api/media/upload", { method: "POST", body: fd })
          const data = await res.json()
          if (!res.ok) throw new Error(data.error || "Upload failed")
          const isVideo = pendingFileRef.current.type.startsWith("video/")
          setForm((prev) => ({
            ...prev,
            media_url: data.secure_url || data.url,
            media_type: isVideo ? "video" : "image",
          }))
          setSuccess("Replacement file uploaded. Click Save Changes to apply.")
        } catch (err: any) {
          setError(err.message)
        } finally {
          pendingFileRef.current = null
          setUploading(false)
        }
      },
    })
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setConfirmState({
      open: true,
      title: "Confirm Save Gallery Changes",
      description: `Update gallery item "${form.title}"?`,
      confirmLabel: "Save Changes",
      variant: "primary",
      action: async () => {
        setSaving(true)
        setError("")
        setSuccess("")
        try {
          const res = await fetch(`/api/media/gallery/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: form.title.trim(),
              description: form.description.trim(),
              media_type: form.media_type,
              media_url: form.media_url.trim(),
              category: form.category.trim() || "General",
              is_public: form.is_public,
              sort_order: form.sort_order,
            }),
          })
          const data = await res.json()
          if (!res.ok) throw new Error(data.error || "Update failed")
          setSuccess("Gallery asset updated successfully!")
        } catch (err: any) {
          setError(err.message)
        } finally {
          setSaving(false)
        }
      },
    })
  }

  const requestDelete = () => {
    setConfirmState({
      open: true,
      title: "Confirm Permanent Deletion",
      description: `Permanently delete "${form.title}" from the gallery?`,
      confirmLabel: "Delete Asset",
      variant: "danger",
      action: async () => {
        const res = await fetch(`/api/media/gallery/${id}`, { method: "DELETE" })
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          setError(d.error || "Failed to delete asset")
          return
        }
        router.push("/media/gallery")
      },
    })
  }

  if (!canGalleryRead) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-xs text-red-400">
        Access Denied: You do not have permission to view this gallery asset.
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--brass)]" />
        Loading gallery asset...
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b rule pb-5">
        <div>
          <Link
            href="/media/gallery"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Gallery</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            {form.title || "Gallery Asset"}
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
            Asset ID: {id} {form.uploaded_by ? `• Uploaded by ${form.uploaded_by}` : ""}
          </p>
        </div>

        {canGalleryDelete && (
          <button
            type="button"
            onClick={requestDelete}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-500/35 bg-red-500/10 px-4 py-2 font-mono text-xs text-red-400 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Asset</span>
          </button>
        )}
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

      {/* Full Media Preview Card */}
      <div className="overflow-hidden rounded-xl border rule bg-black/80 p-4 flex items-center justify-center min-h-[260px]">
        {form.media_url ? (
          form.media_type === "video" ? (
            <video src={form.media_url} controls className="max-h-[460px] w-auto max-w-full rounded-lg" />
          ) : (
            <img src={form.media_url} alt={form.title} className="max-h-[460px] w-auto max-w-full rounded-lg object-contain" />
          )
        ) : (
          <span className="font-mono text-xs text-zinc-400">No media preview available</span>
        )}
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5 font-mono text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Media Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!canGalleryUpdate}
                onClick={() => setForm((p) => ({ ...p, media_type: "image" }))}
                className={`flex items-center justify-center gap-1.5 rounded-md border py-2 font-bold ${
                  form.media_type === "image"
                    ? "border-[var(--brass)] bg-[var(--brass)]/20 text-[var(--brass)]"
                    : "rule bg-[var(--bg)] text-[var(--muted-custom)]"
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" /> Picture
              </button>
              <button
                type="button"
                disabled={!canGalleryUpdate}
                onClick={() => setForm((p) => ({ ...p, media_type: "video" }))}
                className={`flex items-center justify-center gap-1.5 rounded-md border py-2 font-bold ${
                  form.media_type === "video"
                    ? "border-[var(--brass)] bg-[var(--brass)]/20 text-[var(--brass)]"
                    : "rule bg-[var(--bg)] text-[var(--muted-custom)]"
                }`}
              >
                <Film className="h-3.5 w-3.5" /> Video
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Replace File</label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-4 py-2 font-bold text-[var(--brass)] hover:bg-[var(--brass)]/20">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              <span>{uploading ? "Uploading..." : "Upload Replacement"}</span>
              <input
                type="file"
                accept={form.media_type === "video" ? "video/*" : "image/*"}
                disabled={!canGalleryUpdate || uploading}
                onChange={handleFilePick}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Title *</label>
            <input
              type="text"
              required
              disabled={!canGalleryUpdate}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Category</label>
            <input
              type="text"
              disabled={!canGalleryUpdate}
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Media URL</label>
            <input
              type="text"
              disabled={!canGalleryUpdate}
              value={form.media_url}
              onChange={(e) => setForm((p) => ({ ...p, media_url: e.target.value }))}
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Sort Order</label>
            <input
              type="number"
              disabled={!canGalleryUpdate}
              value={form.sort_order}
              onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) || 0 }))}
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[var(--muted-custom)] mb-1">Description</label>
          <textarea
            rows={3}
            disabled={!canGalleryUpdate}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            disabled={!canGalleryUpdate}
            checked={form.is_public}
            onChange={(e) => setForm((p) => ({ ...p, is_public: e.target.checked }))}
            className="h-4 w-4 accent-[var(--brass)]"
          />
          <span className="text-[var(--ink)]">Visible in Public Gallery</span>
        </label>

        {canGalleryUpdate && (
          <div className="flex justify-end border-t rule pt-4">
            <button
              type="submit"
              disabled={saving || uploading}
              className="btn-brass inline-flex items-center gap-2 rounded-md px-5 py-2 font-bold disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Save Gallery Changes</span>
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
