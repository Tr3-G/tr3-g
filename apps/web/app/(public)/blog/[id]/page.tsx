"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  MessageSquare,
  Send,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react"

interface BlogComment {
  id: string
  author_name: string
  author_email?: string
  content: string
  created_at: string
}

interface BlogDetail {
  id: string
  slug: string
  title: string
  excerpt?: string
  content: string
  cover_image?: string
  category?: string
  tags?: string[]
  author_name: string
  author_image: string
  views_count: number
  upvotes: number
  downvotes: number
  published_at?: string | null
  created_at: string
  updated_at: string
  comments: BlogComment[]
}

export default function PublicBlogDetailPage() {
  const params = useParams()
  const id = params?.id as string

  const [blog, setBlog] = React.useState<BlogDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")

  // Voting state
  const [userVote, setUserVote] = React.useState<"up" | "down" | null>(null)
  const [voting, setVoting] = React.useState(false)
  const [copiedShare, setCopiedShare] = React.useState(false)

  // Comment form state
  const [commentName, setCommentName] = React.useState("")
  const [commentEmail, setCommentEmail] = React.useState("")
  const [commentText, setCommentText] = React.useState("")
  const [submittingComment, setSubmittingComment] = React.useState(false)
  const [commentError, setCommentError] = React.useState("")
  const [commentSuccess, setCommentSuccess] = React.useState("")

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function load() {
      try {
        setLoading(true)
        setError("")
        const res = await fetch(`/api/public/blogs/${encodeURIComponent(id)}?track=1`, {
          cache: "no-store",
        })
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || "Article not found")
        }
        if (active) {
          setBlog(data)
          try {
            const saved = localStorage.getItem(`tr3g_blog_vote_${data.id}`)
            if (saved === "up" || saved === "down") setUserVote(saved)
          } catch {
            // ignore storage errors
          }
        }
      } catch (err: any) {
        if (active) setError(err.message || "Failed to load article")
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [id])

  const handleVote = async (dir: "up" | "down") => {
    if (!blog || voting) return
    const previous = userVote
    const nextDirection = previous === dir ? "remove" : dir

    setVoting(true)
    try {
      const res = await fetch(`/api/public/blogs/${blog.id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction: nextDirection, previous }),
      })
      const data = await res.json()
      if (res.ok) {
        setBlog((prev) =>
          prev
            ? {
                ...prev,
                upvotes: data.upvotes,
                downvotes: data.downvotes,
              }
            : null
        )
        const updatedVote = nextDirection === "remove" ? null : nextDirection
        setUserVote(updatedVote)
        try {
          if (updatedVote) {
            localStorage.setItem(`tr3g_blog_vote_${blog.id}`, updatedVote)
          } else {
            localStorage.removeItem(`tr3g_blog_vote_${blog.id}`)
          }
        } catch {
          // ignore
        }
      }
    } finally {
      setVoting(false)
    }
  }

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!blog) return
    setCommentError("")
    setCommentSuccess("")

    if (!commentName.trim() || !commentText.trim()) {
      setCommentError("Please enter your name and comment message.")
      return
    }

    setSubmittingComment(true)
    try {
      const res = await fetch(`/api/public/blogs/${blog.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: commentName.trim(),
          author_email: commentEmail.trim(),
          content: commentText.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to post comment")
      }
      setBlog((prev) =>
        prev ? { ...prev, comments: [data, ...(prev.comments || [])] } : null
      )
      setCommentName("")
      setCommentEmail("")
      setCommentText("")
      setCommentSuccess("Your comment has been published.")
    } catch (err: any) {
      setCommentError(err.message || "Failed to post comment")
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href)
      setCopiedShare(true)
      setTimeout(() => setCopiedShare(false), 2000)
    }
  }

  const formatDate = (iso?: string | null) => {
    if (!iso) return ""
    try {
      return new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    } catch {
      return iso
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 font-mono text-xs text-[var(--muted-custom)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
        <span>Loading article...</span>
      </div>
    )
  }

  if (error || !blog) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center space-y-4">
        <AlertCircle className="mx-auto h-10 w-10 text-red-400" />
        <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
          Article Not Found
        </h1>
        <p className="text-sm text-[var(--muted-custom)]">
          {error || "This blog post may have been removed or is not yet published."}
        </p>
        <Link
          href="/blog"
          className="btn-brass inline-flex items-center gap-2 rounded-sm px-5 py-2.5 font-mono text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Blog</span>
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-4xl px-6 py-14">
      {/* Top Breadcrumb */}
      <div className="mb-8 flex items-center justify-between border-b rule pb-4">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to All Articles</span>
        </Link>
        <span className="rounded-full border border-[var(--brass)]/35 bg-[var(--brass)]/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
          {blog.category || "Insights"}
        </span>
      </div>

      {/* Article Header */}
      <header className="space-y-5">
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.12] tracking-tight text-[var(--ink)]">
          {blog.title}
        </h1>

        {blog.excerpt && (
          <p className="text-base sm:text-lg text-[var(--muted-custom)] leading-relaxed">
            {blog.excerpt}
          </p>
        )}

        {/* Author + Meta Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border rule bg-[var(--surface)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--brass)]/40 bg-[var(--bg)] p-1.5 overflow-hidden">
              <img
                src={blog.author_image || "/img/tr3-g.webp"}
                alt="TR3-G Official Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[var(--ink)]">
                {blog.author_name || "Tr3-G Innovations Media"}
              </p>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--muted-custom)] mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-[var(--brass)]" />
                  Published: {formatDate(blog.published_at || blog.created_at)}
                </span>
                {blog.updated_at && blog.updated_at !== blog.created_at && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[var(--brass)]" />
                    Updated: {formatDate(blog.updated_at)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs text-[var(--muted-custom)]">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-[var(--brass)]" />
              <strong className="text-[var(--ink)]">{blog.views_count}</strong> views
            </span>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded border rule bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      {blog.cover_image && (
        <div className="my-8 overflow-hidden rounded-2xl border rule bg-[var(--surface)] shadow-xl">
          <img
            src={blog.cover_image}
            alt={blog.title}
            className="w-full max-h-[520px] object-cover"
          />
        </div>
      )}

      {/* Rich Blog Body */}
      <div
        className="blog-article-content my-10 text-base leading-relaxed text-[var(--ink)]"
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />

      {/* Tags */}
      {blog.tags && blog.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {blog.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border rule bg-[var(--surface)] px-3 py-1 font-mono text-[11px] text-[var(--muted-custom)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Upvote / Downvote Engagement Bar */}
      <div className="my-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border rule-strong bg-[var(--surface)] p-5">
        <div>
          <p className="font-display text-base font-bold text-[var(--ink)]">
            Found this article helpful?
          </p>
          <p className="font-mono text-xs text-[var(--muted-custom)]">
            Cast your upvote or downvote to help us improve TR3-G Innovations Media content.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={voting}
            onClick={() => handleVote("up")}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-xs font-bold transition-all ${
              userVote === "up"
                ? "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                : "rule bg-[var(--bg)] text-[var(--ink)] hover:border-emerald-500/60 hover:text-emerald-400"
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>Upvote</span>
            <span className="rounded bg-black/25 px-1.5 py-0.5">{blog.upvotes}</span>
          </button>

          <button
            type="button"
            disabled={voting}
            onClick={() => handleVote("down")}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-xs font-bold transition-all ${
              userVote === "down"
                ? "border-red-500 bg-red-500/20 text-red-400"
                : "rule bg-[var(--bg)] text-[var(--ink)] hover:border-red-500/60 hover:text-red-400"
            }`}
          >
            <ThumbsDown className="h-4 w-4" />
            <span>Downvote</span>
            <span className="rounded bg-black/25 px-1.5 py-0.5">{blog.downvotes}</span>
          </button>
        </div>
      </div>

      {/* Comments Section */}
      <section className="mt-12 border-t rule pt-10 space-y-8">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-[var(--brass)]" />
          <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
            Discussion & Comments ({blog.comments?.length || 0})
          </h2>
        </div>

        {/* Add Comment Form */}
        <form
          onSubmit={handlePostComment}
          className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4"
        >
          <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--brass)] font-semibold">
            Leave a Comment
          </h3>

          {commentError && (
            <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 font-mono text-xs text-red-400">
              {commentError}
            </div>
          )}
          {commentSuccess && (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 font-mono text-xs text-emerald-400">
              {commentSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={commentName}
                onChange={(e) => setCommentName(e.target.value)}
                placeholder="e.g. Chinedu Okafor"
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Email (Optional, not displayed publicly)
              </label>
              <input
                type="email"
                value={commentEmail}
                onChange={(e) => setCommentEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              Comment *
            </label>
            <textarea
              rows={4}
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Share your thoughts, feedback, or questions..."
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <button
            type="submit"
            disabled={submittingComment}
            className="btn-brass inline-flex items-center gap-2 rounded-md px-5 py-2.5 font-mono text-xs font-bold disabled:opacity-50"
          >
            {submittingComment ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>{submittingComment ? "Posting..." : "Post Comment"}</span>
          </button>
        </form>

        {/* Comments List */}
        {!blog.comments || blog.comments.length === 0 ? (
          <div className="rounded-xl border rule bg-[var(--surface)]/50 p-8 text-center font-mono text-xs text-[var(--muted-custom)]">
            No comments yet. Be the first to share your thoughts!
          </div>
        ) : (
          <div className="space-y-4">
            {blog.comments.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brass)]/15 border border-[var(--brass)]/35 font-mono text-xs font-bold text-[var(--brass)] uppercase">
                      {c.author_name?.[0] || "U"}
                    </div>
                    <span className="font-display text-sm font-bold text-[var(--ink)]">
                      {c.author_name}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                    {formatDate(c.created_at)}
                  </span>
                </div>
                <p className="text-sm text-[var(--ink)]/90 leading-relaxed whitespace-pre-wrap pl-10">
                  {c.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <style jsx global>{`
        .blog-article-content h1 {
          font-size: 2rem;
          font-weight: 800;
          line-height: 1.2;
          margin: 1.6rem 0 0.8rem;
        }
        .blog-article-content h2 {
          font-size: 1.55rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 1.4rem 0 0.7rem;
        }
        .blog-article-content h3 {
          font-size: 1.25rem;
          font-weight: 700;
          margin: 1.2rem 0 0.5rem;
        }
        .blog-article-content p {
          margin: 0.9rem 0;
        }
        .blog-article-content ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin: 0.9rem 0;
        }
        .blog-article-content ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin: 0.9rem 0;
        }
        .blog-article-content blockquote {
          border-left: 3px solid var(--brass);
          padding-left: 1rem;
          margin: 1.25rem 0;
          color: var(--muted-custom);
          font-style: italic;
        }
        .blog-article-content pre {
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid var(--rule);
          border-radius: 0.65rem;
          padding: 1rem;
          overflow-x: auto;
          font-family: monospace;
          font-size: 0.875rem;
          margin: 1.25rem 0;
        }
        .blog-article-content code {
          background: rgba(212, 175, 55, 0.14);
          padding: 0.12rem 0.35rem;
          border-radius: 0.25rem;
          font-family: monospace;
          font-size: 0.875em;
        }
        .blog-article-content pre code {
          background: transparent;
          padding: 0;
        }
        .blog-article-content a {
          color: var(--brass);
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .blog-article-content img {
          max-width: 100%;
          border-radius: 0.75rem;
          margin: 1.5rem auto;
          display: block;
        }
        .blog-article-content iframe {
          width: 100%;
          aspect-ratio: 16 / 9;
          border-radius: 0.75rem;
          margin: 1.5rem 0;
        }
      `}</style>
    </article>
  )
}
