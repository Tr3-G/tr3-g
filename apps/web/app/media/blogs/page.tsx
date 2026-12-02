"use client"

import * as React from "react"
import Link from "next/link"
import {
  BookOpen,
  Eye,
  FilePlus2,
  Loader2,
  MessageSquare,
  Pencil,
  Search,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  ExternalLink,
} from "lucide-react"
import { useMediaAuth } from "@/hooks/use-media-auth"
import { ConfirmModal } from "@/components/confirm-modal"

const STATUS_BADGE: Record<string, string> = {
  published: "border-emerald-500/35 bg-emerald-500/15 text-emerald-400",
  draft: "border-zinc-500/35 bg-zinc-500/15 text-zinc-300",
  pending: "border-amber-500/35 bg-amber-500/15 text-amber-400",
  scheduled: "border-blue-500/35 bg-blue-500/15 text-blue-400",
  archived: "border-red-500/35 bg-red-500/15 text-red-400",
}

export default function MediaBlogsListPage() {
  const { canBlogCreate, canBlogRead, canBlogDelete } = useMediaAuth()
  const [blogs, setBlogs] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [search, setSearch] = React.useState("")
  const [error, setError] = React.useState("")
  const [deleteTarget, setDeleteTarget] = React.useState<any | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const loadBlogs = React.useCallback(async () => {
    try {
      setLoading(true)
      setError("")
      const res = await fetch("/api/media/blogs", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load blogs")
      setBlogs(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(err.message || "Failed to fetch blogs")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (canBlogRead) loadBlogs()
    else setLoading(false)
  }, [canBlogRead, loadBlogs])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return blogs.filter((b) => {
      const matchesStatus = statusFilter === "all" || b.status === statusFilter
      const matchesQ =
        !q ||
        (b.title || "").toLowerCase().includes(q) ||
        (b.author_name || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q)
      return matchesStatus && matchesQ
    })
  }, [blogs, statusFilter, search])

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/media/blogs/${deleteTarget.id}`, { method: "DELETE" })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || "Failed to delete blog")
      }
      setBlogs((prev) => prev.filter((b) => b.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  if (!canBlogRead) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-xs text-red-400">
        Access Denied: You do not have permission to view blogs.
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Confirm Blog Deletion"
        description={`Permanently delete "${deleteTarget?.title || ""}" and all of its reader comments? This action cannot be undone.`}
        confirmLabel="Delete Blog"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)] font-semibold">
            EDITORIAL DESK
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            All Blog Articles
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
            Click any article to open its dedicated detail and editing page.
          </p>
        </div>

        {canBlogCreate && (
          <Link
            href="/media/blogs/new"
            className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2.5 font-mono text-xs font-bold"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Add New Blog</span>
          </Link>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-custom)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, or category..."
            className="w-full rounded-md border rule bg-[var(--surface)] pl-9 pr-4 py-2 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {["all", "published", "draft", "pending", "scheduled", "archived"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md border px-3 py-2 capitalize transition-colors ${
                statusFilter === st
                  ? "border-[var(--brass)] bg-[var(--brass)] text-black font-bold"
                  : "rule bg-[var(--surface)] text-[var(--muted-custom)] hover:border-[var(--brass)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 font-mono text-xs text-[var(--muted-custom)]">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--brass)]" />
          Loading blog posts...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border rule bg-[var(--surface)] p-12 text-center space-y-2">
          <BookOpen className="mx-auto h-9 w-9 text-[var(--muted-custom)] opacity-50" />
          <h3 className="font-display text-lg font-bold text-[var(--ink)]">No blogs found</h3>
          <p className="font-mono text-xs text-[var(--muted-custom)]">
            Create your first article or adjust your status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="flex flex-col overflow-hidden rounded-xl border rule bg-[var(--surface)] hover:border-[var(--brass)]/60 transition-colors"
            >
              <div className="relative aspect-[16/9] w-full bg-[var(--bg)] border-b rule overflow-hidden">
                {post.cover_image ? (
                  <img
                    src={post.cover_image}
                    alt={post.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <img src="/img/tr3-g.webp" alt="TR3-G" className="h-10 opacity-25" />
                  </div>
                )}
                <span
                  className={`absolute top-3 left-3 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase backdrop-blur-md ${
                    STATUS_BADGE[post.status] || STATUS_BADGE.draft
                  }`}
                >
                  {post.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div>
                  <p className="font-mono text-[11px] text-[var(--brass)] uppercase">
                    {post.category || "Insights"}
                  </p>
                  <Link
                    href={`/media/blogs/${post.id}`}
                    className="mt-1 block font-display text-lg font-bold text-[var(--ink)] hover:text-[var(--brass)] transition-colors line-clamp-2"
                  >
                    {post.title}
                  </Link>
                  <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-[var(--muted-custom)]">
                    <img
                      src={post.author_image || "/img/tr3-g.webp"}
                      alt="TR3-G Logo"
                      className="h-5 w-5 rounded-full border rule bg-[var(--bg)] p-0.5 object-contain"
                    />
                    <span>{post.author_name}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t rule pt-3 font-mono text-[11px] text-[var(--muted-custom)]">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> {post.views_count || 0}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <ThumbsUp className="h-3.5 w-3.5" /> {post.upvotes || 0}
                    </span>
                    <span className="inline-flex items-center gap-1 text-red-400">
                      <ThumbsDown className="h-3.5 w-3.5" /> {post.downvotes || 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" /> {post.comments_count || 0}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {post.status === "published" && (
                      <Link
                        href={`/blog/${post.slug || post.id}`}
                        target="_blank"
                        className="rounded border rule p-1.5 hover:border-[var(--brass)] hover:text-[var(--brass)]"
                        title="Open Public Blog"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    <Link
                      href={`/media/blogs/${post.id}`}
                      className="inline-flex items-center gap-1 rounded border rule bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Open / Edit</span>
                    </Link>
                    {canBlogDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(post)}
                        className="rounded border border-red-500/30 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20"
                        title="Delete Blog"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
