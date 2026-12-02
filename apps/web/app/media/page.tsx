"use client"

import * as React from "react"
import Link from "next/link"
import {
  BookOpen,
  Eye,
  FilePlus2,
  ImagePlus,
  Images,
  MessageSquare,
  ThumbsUp,
  ArrowUpRight,
  Loader2,
} from "lucide-react"
import { useMediaAuth } from "@/hooks/use-media-auth"

export default function MediaDashboardPage() {
  const {
    user,
    canBlogCreate,
    canBlogRead,
    canGalleryCreate,
    canGalleryRead,
  } = useMediaAuth()

  const [blogs, setBlogs] = React.useState<any[]>([])
  const [gallery, setGallery] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const [bRes, gRes] = await Promise.all([
          canBlogRead ? fetch("/api/media/blogs", { cache: "no-store" }) : Promise.resolve(null),
          canGalleryRead ? fetch("/api/media/gallery", { cache: "no-store" }) : Promise.resolve(null),
        ])
        if (bRes && bRes.ok) {
          const bData = await bRes.json()
          setBlogs(Array.isArray(bData) ? bData : [])
        }
        if (gRes && gRes.ok) {
          const gData = await gRes.json()
          setGallery(Array.isArray(gData) ? gData : [])
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [canBlogRead, canGalleryRead])

  const publishedCount = blogs.filter((b) => b.status === "published").length
  const draftCount = blogs.filter((b) => b.status === "draft").length
  const pendingCount = blogs.filter((b) => b.status === "pending").length
  const totalViews = blogs.reduce((acc, b) => acc + Number(b.views_count || 0), 0)
  const totalUpvotes = blogs.reduce((acc, b) => acc + Number(b.upvotes || 0), 0)
  const totalComments = blogs.reduce((acc, b) => acc + Number(b.comments_count || 0), 0)

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)] font-semibold">
            MEDIA STAFF WORKSPACE
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-1">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
            Manage editorial blog posts, multimedia uploads, and visual gallery showcases.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canBlogCreate && (
            <Link
              href="/media/blogs/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 font-mono text-xs font-bold"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Add Blog</span>
            </Link>
          )}
          {canGalleryCreate && (
            <Link
              href="/media/gallery/new"
              className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-4 py-2 font-mono text-xs font-semibold text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Add Gallery</span>
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 font-mono text-xs text-[var(--muted-custom)]">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--brass)]" />
          Loading media analytics...
        </div>
      ) : (
        <>
          {/* Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border rule bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between font-mono text-xs text-[var(--muted-custom)]">
                <span>Total Blogs</span>
                <BookOpen className="h-4 w-4 text-[var(--brass)]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[var(--ink)]">{blogs.length}</p>
              <p className="mt-1 font-mono text-[11px] text-[var(--muted-custom)]">
                {publishedCount} live • {draftCount} draft • {pendingCount} pending
              </p>
            </div>

            <div className="rounded-xl border rule bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between font-mono text-xs text-[var(--muted-custom)]">
                <span>Gallery Assets</span>
                <Images className="h-4 w-4 text-[var(--brass)]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[var(--ink)]">{gallery.length}</p>
              <p className="mt-1 font-mono text-[11px] text-[var(--muted-custom)]">
                {gallery.filter((g) => g.media_type === "image").length} pictures •{" "}
                {gallery.filter((g) => g.media_type === "video").length} videos
              </p>
            </div>

            <div className="rounded-xl border rule bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between font-mono text-xs text-[var(--muted-custom)]">
                <span>Total Blog Views</span>
                <Eye className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[var(--ink)]">{totalViews}</p>
              <p className="mt-1 font-mono text-[11px] text-emerald-400 inline-flex items-center gap-1">
                <ThumbsUp className="h-3 w-3" /> {totalUpvotes} total upvotes
              </p>
            </div>

            <div className="rounded-xl border rule bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between font-mono text-xs text-[var(--muted-custom)]">
                <span>Reader Comments</span>
                <MessageSquare className="h-4 w-4 text-[var(--brass)]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[var(--ink)]">{totalComments}</p>
              <p className="mt-1 font-mono text-[11px] text-[var(--muted-custom)]">
                Across all published articles
              </p>
            </div>
          </div>

          {/* Recent Activity Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {canBlogRead && (
              <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
                <div className="flex items-center justify-between border-b rule pb-3">
                  <h2 className="font-display text-lg font-bold text-[var(--ink)]">Recent Blog Posts</h2>
                  <Link
                    href="/media/blogs"
                    className="font-mono text-xs text-[var(--brass)] hover:underline inline-flex items-center gap-1"
                  >
                    View all <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {blogs.length === 0 ? (
                  <p className="font-mono text-xs text-[var(--muted-custom)] py-4">
                    No blog posts created yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {blogs.slice(0, 5).map((b) => (
                      <Link
                        key={b.id}
                        href={`/media/blogs/${b.id}`}
                        className="flex items-center justify-between gap-3 rounded-lg border rule bg-[var(--bg)] p-3 hover:border-[var(--brass)] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[var(--ink)] truncate">
                            {b.title}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--muted-custom)]">
                            {b.author_name} • {b.views_count} views
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border rule px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--brass)]">
                          {b.status}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {canGalleryRead && (
              <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
                <div className="flex items-center justify-between border-b rule pb-3">
                  <h2 className="font-display text-lg font-bold text-[var(--ink)]">Recent Gallery Media</h2>
                  <Link
                    href="/media/gallery"
                    className="font-mono text-xs text-[var(--brass)] hover:underline inline-flex items-center gap-1"
                  >
                    View all <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {gallery.length === 0 ? (
                  <p className="font-mono text-xs text-[var(--muted-custom)] py-4">
                    No gallery items uploaded yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {gallery.slice(0, 4).map((g) => (
                      <Link
                        key={g.id || g._id}
                        href={`/media/gallery/${g.id || g._id}`}
                        className="group overflow-hidden rounded-lg border rule bg-[var(--bg)] hover:border-[var(--brass)] transition-colors"
                      >
                        <div className="aspect-video w-full overflow-hidden bg-black/40">
                          {g.media_type === "video" ? (
                            <video src={g.media_url} muted className="h-full w-full object-cover" />
                          ) : (
                            <img src={g.media_url} alt={g.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                          )}
                        </div>
                        <div className="p-2.5">
                          <p className="font-mono text-xs font-semibold text-[var(--ink)] truncate">
                            {g.title}
                          </p>
                          <p className="font-mono text-[10px] uppercase text-[var(--brass)]">
                            {g.media_type}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
