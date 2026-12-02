"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  Calendar,
  Eye,
  MessageSquare,
  Search,
  ThumbsDown,
  ThumbsUp,
  BookOpen,
  Loader2,
} from "lucide-react"

interface PublicBlog {
  id: string
  slug: string
  title: string
  excerpt?: string
  cover_image?: string
  category?: string
  tags?: string[]
  author_name: string
  author_image: string
  views_count: number
  upvotes: number
  downvotes: number
  comments_count?: number
  published_at?: string | null
  created_at: string
  updated_at: string
}

export default function PublicBlogListPage() {
  const [blogs, setBlogs] = React.useState<PublicBlog[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState("all")

  React.useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const res = await fetch("/api/public/blogs", { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          setBlogs(Array.isArray(data) ? data : [])
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const categories = React.useMemo(() => {
    const set = new Set<string>()
    blogs.forEach((b) => {
      if (b.category) set.add(b.category)
    })
    return Array.from(set).sort()
  }, [blogs])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return blogs.filter((b) => {
      const matchesCat = category === "all" || b.category === category
      const matchesQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        (b.excerpt || "").toLowerCase().includes(q) ||
        (b.author_name || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q)
      return matchesCat && matchesQuery
    })
  }, [blogs, search, category])

  const formatDate = (iso?: string | null) => {
    if (!iso) return ""
    try {
      return new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="relative overflow-hidden border-b rule py-16 sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.1),transparent_60%)]" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest brass-text font-semibold mb-3">
            TR3-G INNOVATIONS MEDIA
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--ink)]">
            Editorial & Engineering Blog
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[var(--muted-custom)] leading-relaxed">
            Insights, product releases, security briefings, audio sessions, and dispatches from the TR3-G Innovations Media desk.
          </p>

          {/* Search & Category Filter */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-custom)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles, authors, topics..."
                className="w-full rounded-md border rule bg-[var(--surface)] pl-10 pr-4 py-2.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            {categories.length > 0 && (
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-md border rule bg-[var(--surface)] px-4 py-2.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="mx-auto max-w-7xl px-6 lg:px-8 py-14">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 font-mono text-xs text-[var(--muted-custom)]">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
            <span>Loading published articles...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border rule bg-[var(--surface)] p-16 text-center space-y-3">
            <BookOpen className="mx-auto h-10 w-10 text-[var(--muted-custom)] opacity-50" />
            <h2 className="font-display text-xl font-bold text-[var(--ink)]">
              No published blog posts yet
            </h2>
            <p className="text-sm text-[var(--muted-custom)] max-w-md mx-auto">
              Check back soon for engineering updates, thought leadership, and announcements from Tr3-G Innovations Media.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug || post.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border rule bg-[var(--surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--brass)] hover:shadow-xl"
              >
                {/* Cover Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-2)] border-b rule">
                  {post.cover_image ? (
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--surface-2)] to-[var(--bg)]">
                      <img
                        src="/img/tr3-g.webp"
                        alt="TR3-G Innovations"
                        className="h-12 w-auto opacity-30"
                      />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-black/75 border border-[var(--brass)]/40 px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--brass)] backdrop-blur-md">
                    {post.category || "Insights"}
                  </span>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--muted-custom)] mb-2">
                      <Calendar className="h-3.5 w-3.5 text-[var(--brass)]" />
                      <span>{formatDate(post.published_at || post.created_at)}</span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-[var(--ink)] group-hover:text-[var(--brass)] transition-colors line-clamp-2">
                      {post.title}
                    </h2>

                    {post.excerpt && (
                      <p className="mt-2.5 text-sm text-[var(--muted-custom)] line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    )}
                  </div>

                  {/* Author + Metrics Footer */}
                  <div className="mt-6 pt-4 border-t rule space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border rule bg-[var(--bg)] p-1 overflow-hidden">
                        <img
                          src={post.author_image || "/img/tr3-g.webp"}
                          alt="TR3-G Logo"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-[var(--ink)] truncate">
                          {post.author_name || "Tr3-G Innovations Media"}
                        </p>
                        <p className="font-mono text-[10px] text-[var(--muted-custom)]">
                          Official Author
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between font-mono text-[11px] text-[var(--muted-custom)]">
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

                      <span className="inline-flex items-center gap-1 text-[var(--brass)] font-semibold">
                        Read <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
