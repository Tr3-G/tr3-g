"use client"

import * as React from "react"
import Link from "next/link"
import {
  Plus,
  Trash2,
  Edit2,
  Video,
  Image as ImageIcon,
  Eye,
  EyeOff,
  ExternalLink,
  Film,
  Download,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { exportToCSV } from "@/lib/csv-export"

interface GalleryMedia {
  _id: string
  id?: string
  title: string
  description?: string
  media_url: string
  media_type: "image" | "video"
  public_id?: string | null
  is_public: boolean
  file_size?: number
  mime_type?: string
  sort_order?: number
  created_at: string
}

export default function AdminGalleryPage() {
  const { canCreate, canUpdate, canDelete } = useAdminAuth()
  const [items, setItems] = React.useState<GalleryMedia[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/gallery")
      if (res.ok) {
        setItems(await res.json())
      }
    } catch (err: any) {
      setError(err.message || "Failed to load gallery")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const handleTogglePublic = async (item: GalleryMedia) => {
    if (!canUpdate) return
    const newStatus = !item.is_public
    try {
      const res = await fetch(`/api/admin/gallery/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_public: newStatus }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to update visibility")
      }
      setItems((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, is_public: newStatus } : i))
      )
      setSuccess(`Item is now ${newStatus ? "Public" : "Private"}.`)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}" from the gallery?`)) return
    setError("")
    setSuccess("")

    try {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to delete item")
      }
      setSuccess("Media item deleted.")
      setItems((prev) => prev.filter((i) => i._id !== id))
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDownloadCSV = () => {
    if (items.length === 0) return

    const headers = [
      "Media ID",
      "Title",
      "Description",
      "Media Type",
      "Media URL",
      "MIME Type",
      "File Size (Bytes)",
      "Is Public",
      "Sort Order",
      "Created At",
    ]

    const rows = items.map((m) => [
      m._id,
      m.title || "",
      m.description || "",
      m.media_type || "image",
      m.media_url || "",
      m.mime_type || "",
      m.file_size || 0,
      m.is_public !== false ? "Public" : "Hidden",
      m.sort_order || 0,
      m.created_at || "",
    ])

    exportToCSV(`tr3g-gallery-assets-${new Date().toISOString().slice(0, 10)}`, headers, rows)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text">MEDIA ASSETS</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Gallery Management</h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Upload institutional imagery, event recordings, architecture showcases, and manage their public visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)] hover:text-[var(--brass)] disabled:opacity-50"
            title="Download media catalog (CSV)"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>

          {canCreate && (
            <Link
              href="/admin/gallery/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Upload Media</span>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {success}
        </div>
      )}

      {/* Gallery Cards Grid */}
      {loading ? (
        <div className="py-16 text-center font-mono text-xs text-[var(--muted-custom)]">
          Loading gallery items...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border rule bg-[var(--surface)] p-12 text-center">
          <Film className="mx-auto h-10 w-10 text-[var(--muted-custom)] opacity-50" />
          <h3 className="mt-3 font-display text-lg font-bold">No gallery items uploaded yet</h3>
          <p className="mt-1 text-xs text-[var(--muted-custom)]">
            Upload photos, platform screencasts, or videos to your media library.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item._id}
              className="rounded-lg border rule bg-[var(--surface)] overflow-hidden shadow-sm flex flex-col justify-between hover:border-[var(--brass)] transition-colors"
            >
              <div>
                {/* Media Preview Box */}
                <div className="relative aspect-video w-full bg-[var(--bg)] border-b rule overflow-hidden flex items-center justify-center">
                  {item.media_type === "video" ? (
                    <video
                      src={item.media_url}
                      controls
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.media_url}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        item.media_type === "video"
                          ? "bg-purple-500/20 text-purple-400 border border-purple-500/40"
                          : "bg-blue-500/20 text-blue-400 border border-blue-500/40"
                      }`}
                    >
                      {item.media_type === "video" ? (
                        <Video className="h-3 w-3" />
                      ) : (
                        <ImageIcon className="h-3 w-3" />
                      )}
                      {item.media_type}
                    </span>
                  </div>

                  <div className="absolute top-2.5 right-2.5">
                    {canUpdate ? (
                      <button
                        onClick={() => handleTogglePublic(item)}
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase transition-colors shadow-sm ${
                          item.is_public
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30"
                            : "bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700"
                        }`}
                        title="Click to toggle Public / Private"
                      >
                        {item.is_public ? (
                          <>
                            <Eye className="h-3 w-3" /> Public
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Private
                          </>
                        )}
                      </button>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                          item.is_public ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      >
                        {item.is_public ? "Public" : "Private"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className="font-display text-base font-bold text-[var(--ink)] line-clamp-1">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1 text-xs text-[var(--muted-custom)] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[var(--muted-custom)] border-t rule pt-2.5">
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    <a
                      href={item.media_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 teal-text hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" /> Source
                    </a>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="border-t rule px-5 py-3 bg-[var(--surface-2)] flex items-center justify-between">
                <span className="font-mono text-[10px] text-[var(--muted-custom)]">
                  Visibility: <strong className={item.is_public ? "text-emerald-400" : "text-zinc-400"}>{item.is_public ? "Public (Live)" : "Private (Draft)"}</strong>
                </span>

                <div className="flex items-center gap-2">
                  {canUpdate && (
                    <Link
                      href={`/admin/gallery/${item._id}/edit`}
                      className="rounded border rule p-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                      title="Edit Media Asset"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(item._id, item.title)}
                      className="rounded border rule p-1.5 text-red-400 hover:border-red-500 hover:bg-red-500/10"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
