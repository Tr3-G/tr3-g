"use client"

import * as React from "react"
import Link from "next/link"
import {
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react"
import { useMediaAuth } from "@/hooks/use-media-auth"
import { ConfirmModal } from "@/components/confirm-modal"

export default function MediaGalleryListPage() {
  const { canGalleryCreate, canGalleryRead, canGalleryUpdate, canGalleryDelete } = useMediaAuth()
  const [items, setItems] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [typeFilter, setTypeFilter] = React.useState<"all" | "image" | "video">("all")
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const [confirmState, setConfirmState] = React.useState<{
    open: boolean
    title: string
    description: string
    confirmLabel: string
    variant: "primary" | "danger" | "warning"
    action: () => Promise<void>
  } | null>(null)
  const [confirmLoading, setConfirmLoading] = React.useState(false)

  const loadGallery = React.useCallback(async () => {
    try {
      setLoading(true)
      setError("")
      const res = await fetch("/api/media/gallery", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load gallery")
      setItems(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (canGalleryRead) loadGallery()
    else setLoading(false)
  }, [canGalleryRead, loadGallery])

  const filtered = React.useMemo(() => {
    if (typeFilter === "all") return items
    return items.filter((i) => i.media_type === typeFilter)
  }, [items, typeFilter])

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

  const requestTogglePublic = (item: any) => {
    const nextPublic = !item.is_public
    setConfirmState({
      open: true,
      title: nextPublic ? "Make Gallery Item Public?" : "Hide Gallery Item?",
      description: nextPublic
        ? `Publish "${item.title}" so visitors can see it on the website gallery?`
        : `Hide "${item.title}" from the public gallery?`,
      confirmLabel: nextPublic ? "Make Public" : "Make Private",
      variant: "warning",
      action: async () => {
        const res = await fetch(`/api/media/gallery/${item.id || item._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_public: nextPublic }),
        })
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          setError(d.error || "Failed to update visibility")
          return
        }
        setItems((prev) =>
          prev.map((g) => ((g.id || g._id) === (item.id || item._id) ? { ...g, is_public: nextPublic } : g))
        )
        setSuccess(`"${item.title}" is now ${nextPublic ? "Public" : "Hidden"}.`)
      },
    })
  }

  const requestDelete = (item: any) => {
    setConfirmState({
      open: true,
      title: "Confirm Permanent Deletion",
      description: `Permanently delete "${item.title}" from the gallery? This cannot be undone.`,
      confirmLabel: "Delete Item",
      variant: "danger",
      action: async () => {
        const id = item.id || item._id
        const res = await fetch(`/api/media/gallery/${id}`, { method: "DELETE" })
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          setError(d.error || "Failed to delete gallery item")
          return
        }
        setItems((prev) => prev.filter((g) => (g.id || g._id) !== id))
        setSuccess(`"${item.title}" deleted successfully.`)
      },
    })
  }

  if (!canGalleryRead) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-xs text-red-400">
        Access Denied: You do not have permission to view gallery media.
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-6xl">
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)] font-semibold">
            MEDIA VAULT
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            Gallery Assets
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
            Click any item to open its dedicated view & edit page.
          </p>
        </div>

        {canGalleryCreate && (
          <Link
            href="/media/gallery/new"
            className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2.5 font-mono text-xs font-bold"
          >
            <ImagePlus className="h-4 w-4" />
            <span>Add Gallery Item</span>
          </Link>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400">
          {success}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 font-mono text-xs">
        {(["all", "image", "video"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`rounded-md border px-3.5 py-1.5 transition-colors ${
              typeFilter === t
                ? "border-[var(--brass)] bg-[var(--brass)] text-black font-bold"
                : "rule bg-[var(--surface)] text-[var(--muted-custom)] hover:border-[var(--brass)]"
            }`}
          >
            {t === "all" ? `All (${items.length})` : t === "image" ? "Pictures" : "Videos"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 font-mono text-xs text-[var(--muted-custom)]">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--brass)]" />
          Loading gallery assets...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border rule bg-[var(--surface)] p-12 text-center space-y-2">
          <Film className="mx-auto h-9 w-9 text-[var(--muted-custom)] opacity-50" />
          <h3 className="font-display text-lg font-bold text-[var(--ink)]">No gallery items yet</h3>
          <p className="font-mono text-xs text-[var(--muted-custom)]">
            Add pictures or videos to activate the public website gallery feed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const itemId = item.id || item._id
            return (
              <div
                key={itemId}
                className="flex flex-col overflow-hidden rounded-xl border rule bg-[var(--surface)] hover:border-[var(--brass)]/70 transition-colors"
              >
                <Link
                  href={`/media/gallery/${itemId}`}
                  className="relative aspect-video w-full bg-[var(--bg)] border-b rule overflow-hidden block"
                >
                  {item.media_type === "video" ? (
                    <video src={item.media_url} muted className="h-full w-full object-cover" />
                  ) : (
                    <img src={item.media_url} alt={item.title} className="h-full w-full object-cover" />
                  )}
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white">
                    {item.media_type === "video" ? (
                      <Film className="h-3 w-3 text-[var(--brass)]" />
                    ) : (
                      <ImageIcon className="h-3 w-3 text-[var(--brass)]" />
                    )}
                    {item.media_type === "video" ? "Video" : "Picture"}
                  </span>
                  <span
                    className={`absolute top-2.5 right-2.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      item.is_public
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-zinc-800/80 text-zinc-400 border border-zinc-700"
                    }`}
                  >
                    {item.is_public ? "Public" : "Private"}
                  </span>
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <Link
                      href={`/media/gallery/${itemId}`}
                      className="font-display text-base font-bold text-[var(--ink)] hover:text-[var(--brass)] line-clamp-1"
                    >
                      {item.title}
                    </Link>
                    <p className="font-mono text-[11px] text-[var(--brass)] mt-0.5">
                      {item.category || "General"}
                    </p>
                    {item.description && (
                      <p className="mt-1.5 text-xs text-[var(--muted-custom)] line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t rule pt-3 font-mono text-xs">
                    <Link
                      href={`/media/gallery/${itemId}`}
                      className="inline-flex items-center gap-1 rounded border rule bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>View / Edit</span>
                    </Link>

                    <div className="flex items-center gap-1.5">
                      {canGalleryUpdate && (
                        <button
                          type="button"
                          onClick={() => requestTogglePublic(item)}
                          className="rounded border rule p-1.5 text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                          title={item.is_public ? "Make Private" : "Make Public"}
                        >
                          {item.is_public ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                      )}
                      {canGalleryDelete && (
                        <button
                          type="button"
                          onClick={() => requestDelete(item)}
                          className="rounded border border-red-500/30 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20"
                          title="Delete Item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
