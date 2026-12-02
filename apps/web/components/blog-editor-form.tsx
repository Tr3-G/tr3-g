"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Eye,
  Loader2,
  MessageSquare,
  Save,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
  ExternalLink,
  FileText,
} from "lucide-react"
import { RichBlogEditor } from "@/components/rich-blog-editor"
import { ConfirmModal } from "@/components/confirm-modal"

export interface StaffAuthorOption {
  id: string
  name: string
  email: string
}

interface BlogCommentItem {
  id: string
  author_name: string
  author_email?: string
  content: string
  created_at: string
}

interface BlogEditorFormProps {
  mode: "create" | "edit"
  blogId?: string
  portal: "media" | "admin"
  canSubmit: boolean
  canDelete?: boolean
  defaultAuthorId?: string
}

const BLOG_STATUSES = [
  { value: "published", label: "Published (Live on Website)" },
  { value: "draft", label: "Draft (Work in Progress)" },
  { value: "pending", label: "Pending Review" },
  { value: "scheduled", label: "Scheduled" },
  { value: "archived", label: "Archived" },
]

function toDatetimeLocal(iso?: string | null): string {
  if (!iso) return ""
  try {
    const d = new Date(iso)
    if (isNaN(d.getTime())) return ""
    const pad = (n: number) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  } catch {
    return ""
  }
}

export function BlogEditorForm({
  mode,
  blogId,
  portal,
  canSubmit,
  canDelete = false,
  defaultAuthorId = "",
}: BlogEditorFormProps) {
  const router = useRouter()
  const apiBase = portal === "media" ? "/api/media" : "/api/admin"
  const backHref = portal === "media" ? "/media/blogs" : "/admin/blogs"
  const uploadEndpoint = `${apiBase}/upload`

  const [loading, setLoading] = React.useState(mode === "edit")
  const [authors, setAuthors] = React.useState<StaffAuthorOption[]>([])

  // Blog fields
  const [title, setTitle] = React.useState("")
  const [slug, setSlug] = React.useState("")
  const [excerpt, setExcerpt] = React.useState("")
  const [content, setContent] = React.useState("")
  const [coverImage, setCoverImage] = React.useState("")
  const [category, setCategory] = React.useState("Insights")
  const [tagsText, setTagsText] = React.useState("")
  const [authorId, setAuthorId] = React.useState(defaultAuthorId)
  const [status, setStatus] = React.useState("draft")
  const [publishedAt, setPublishedAt] = React.useState(() => toDatetimeLocal(new Date().toISOString()))
  const [updatedAt, setUpdatedAt] = React.useState(() => toDatetimeLocal(new Date().toISOString()))

  // Metrics & comments (edit mode)
  const [viewsCount, setViewsCount] = React.useState(0)
  const [upvotes, setUpvotes] = React.useState(0)
  const [downvotes, setDownvotes] = React.useState(0)
  const [comments, setComments] = React.useState<BlogCommentItem[]>([])

  // UI feedback
  const [uploadingCover, setUploadingCover] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  // Confirmation modal state
  const [confirmState, setConfirmState] = React.useState<{
    open: boolean
    title: string
    description: string
    confirmLabel: string
    variant: "primary" | "danger" | "warning"
    action: () => Promise<void>
  } | null>(null)
  const [confirmLoading, setConfirmLoading] = React.useState(false)

  // Pending cover file waiting for confirmation
  const pendingFileRef = React.useRef<File | null>(null)

  React.useEffect(() => {
    async function loadAuthors() {
      try {
        const endpoint =
          portal === "media" ? "/api/media/staff-list" : "/api/admin/media-staff"
        const res = await fetch(endpoint, { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data)) {
            setAuthors(
              data.map((a: any) => ({
                id: a.id || a._id,
                name: a.name,
                email: a.email,
              }))
            )
          }
        }
      } catch {
        // non-blocking
      }
    }
    loadAuthors()
  }, [portal])

  React.useEffect(() => {
    if (mode !== "edit" || !blogId) return
    async function loadBlog() {
      try {
        setLoading(true)
        setError("")
        const res = await fetch(`${apiBase}/blogs/${blogId}`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || "Failed to load blog post")
        }
        setTitle(data.title || "")
        setSlug(data.slug || "")
        setExcerpt(data.excerpt || "")
        setContent(data.content || "")
        setCoverImage(data.cover_image || "")
        setCategory(data.category || "Insights")
        setTagsText(Array.isArray(data.tags) ? data.tags.join(", ") : "")
        setAuthorId(data.author_id || "")
        setStatus(data.status || "draft")
        setPublishedAt(toDatetimeLocal(data.published_at || data.created_at))
        setUpdatedAt(toDatetimeLocal(data.updated_at))
        setViewsCount(Number(data.views_count || 0))
        setUpvotes(Number(data.upvotes || 0))
        setDownvotes(Number(data.downvotes || 0))
        setComments(Array.isArray(data.comments) ? data.comments : [])
      } catch (err: any) {
        setError(err.message || "Failed to load blog post")
      } finally {
        setLoading(false)
      }
    }
    loadBlog()
  }, [mode, blogId, apiBase])

  const executeConfirm = async () => {
    if (!confirmState) return
    setConfirmLoading(true)
    try {
      await confirmState.action()
      setConfirmState(null)
    } finally {
      setConfirmLoading(false)
    }
  }

  const performCoverUpload = async (file: File) => {
    setUploadingCover(true)
    setError("")
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("folder", "tr3g/blogs/covers")
      const res = await fetch(uploadEndpoint, {
        method: "POST",
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Cover image upload failed")
      setCoverImage(data.secure_url || data.url)
      setSuccess("Cover image uploaded successfully.")
    } catch (err: any) {
      setError(err.message || "Cover upload failed")
    } finally {
      setUploadingCover(false)
    }
  }

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    pendingFileRef.current = file
    setConfirmState({
      open: true,
      title: "Confirm Cover Image Upload",
      description: `Upload "${file.name}" as the cover image for this blog post?`,
      confirmLabel: "Upload Cover",
      variant: "primary",
      action: async () => {
        if (pendingFileRef.current) {
          await performCoverUpload(pendingFileRef.current)
          pendingFileRef.current = null
        }
      },
    })
  }

  const performSave = async () => {
    setSubmitting(true)
    setError("")
    setSuccess("")
    try {
      const selectedAuthor = authors.find((a) => a.id === authorId)
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)

      const payload: Record<string, any> = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        excerpt: excerpt.trim(),
        content,
        cover_image: coverImage.trim(),
        category: category.trim() || "Insights",
        tags,
        author_id: authorId || "",
        author_name: selectedAuthor ? selectedAuthor.name : "Tr3-G Innovations Media",
        status,
        published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
        updated_at: updatedAt ? new Date(updatedAt).toISOString() : new Date().toISOString(),
      }

      const url = mode === "create" ? `${apiBase}/blogs` : `${apiBase}/blogs/${blogId}`
      const method = mode === "create" ? "POST" : "PATCH"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to save blog post")

      setSuccess(
        mode === "create"
          ? `Blog post "${data.title}" created successfully!`
          : `Blog post "${data.title}" updated successfully!`
      )
      window.scrollTo({ top: 0, behavior: "smooth" })

      if (mode === "create" && data.id) {
        setTimeout(() => {
          router.push(`${backHref}/${data.id}`)
        }, 900)
      }
    } catch (err: any) {
      setError(err.message || "Failed to save blog post")
      window.scrollTo({ top: 0, behavior: "smooth" })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!title.trim()) {
      setError("Please enter a blog title before saving.")
      return
    }
    setConfirmState({
      open: true,
      title: mode === "create" ? "Confirm Create Blog Post" : "Confirm Update Blog Post",
      description:
        mode === "create"
          ? `Create "${title.trim()}" with status "${status.toUpperCase()}"?`
          : `Save your edits to "${title.trim()}" (status: ${status.toUpperCase()})?`,
      confirmLabel: mode === "create" ? "Create Post" : "Save Changes",
      variant: "primary",
      action: performSave,
    })
  }

  const requestDeleteBlog = () => {
    if (!blogId) return
    setConfirmState({
      open: true,
      title: "Confirm Permanent Blog Deletion",
      description: `Are you sure you want to permanently delete "${title}" and all of its comments? This action cannot be undone.`,
      confirmLabel: "Delete Blog",
      variant: "danger",
      action: async () => {
        const res = await fetch(`${apiBase}/blogs/${blogId}`, { method: "DELETE" })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          setError(data.error || "Failed to delete blog")
          return
        }
        router.push(backHref)
      },
    })
  }

  const requestDeleteComment = (comment: BlogCommentItem) => {
    if (!blogId) return
    setConfirmState({
      open: true,
      title: "Confirm Delete Comment",
      description: `Remove comment by "${comment.author_name}" from this blog post?`,
      confirmLabel: "Delete Comment",
      variant: "danger",
      action: async () => {
        const res = await fetch(`${apiBase}/blogs/${blogId}/comments/${comment.id}`, {
          method: "DELETE",
        })
        if (res.ok) {
          setComments((prev) => prev.filter((c) => c.id !== comment.id))
          setSuccess("Comment deleted.")
        }
      },
    })
  }

  const selectedAuthorName =
    authors.find((a) => a.id === authorId)?.name || "Tr3-G Innovations Media"

  if (loading) {
    return (
      <div className="flex h-80 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--brass)]" />
        Loading blog article...
      </div>
    )
  }

  return (
    <div className="max-w-5xl space-y-6 pb-16">
      <ConfirmModal
        open={Boolean(confirmState?.open)}
        title={confirmState?.title || ""}
        description={confirmState?.description || ""}
        confirmLabel={confirmState?.confirmLabel || "Confirm"}
        variant={confirmState?.variant || "primary"}
        loading={confirmLoading}
        onConfirm={executeConfirm}
        onCancel={() => !confirmLoading && setConfirmState(null)}
      />

      {/* Top Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b rule pb-5">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to All Blogs</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            {mode === "create" ? "Create New Blog Article" : "Blog Details & Editor"}
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
            {mode === "create"
              ? "Compose rich editorial posts with images, audio tracks, videos, and links."
              : `Article ID: ${blogId}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "edit" && status === "published" && (
            <Link
              href={`/blog/${slug || blogId}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md border rule bg-[var(--surface)] px-3.5 py-2 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Public Post</span>
            </Link>
          )}
          {mode === "edit" && canDelete && (
            <button
              type="button"
              onClick={requestDeleteBlog}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-500/35 bg-red-500/10 px-3.5 py-2 font-mono text-xs text-red-400 hover:bg-red-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Post</span>
            </button>
          )}
        </div>
      </div>

      {/* Edit Mode Live Engagement Stats */}
      {mode === "edit" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="rounded-lg border rule bg-[var(--surface)] p-4">
            <span className="text-[var(--muted-custom)] flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 text-[var(--brass)]" /> Views
            </span>
            <p className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">{viewsCount}</p>
          </div>
          <div className="rounded-lg border rule bg-[var(--surface)] p-4">
            <span className="text-[var(--muted-custom)] flex items-center gap-1.5">
              <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" /> Upvotes
            </span>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-400">{upvotes}</p>
          </div>
          <div className="rounded-lg border rule bg-[var(--surface)] p-4">
            <span className="text-[var(--muted-custom)] flex items-center gap-1.5">
              <ThumbsDown className="h-3.5 w-3.5 text-red-400" /> Downvotes
            </span>
            <p className="mt-1 font-display text-2xl font-bold text-red-400">{downvotes}</p>
          </div>
          <div className="rounded-lg border rule bg-[var(--surface)] p-4">
            <span className="text-[var(--muted-custom)] flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-[var(--brass)]" /> Comments
            </span>
            <p className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">{comments.length}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cover Image Section */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--ink)] border-b rule pb-3">
            Cover Image
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border rule bg-[var(--bg)] flex items-center justify-center">
              {coverImage ? (
                <img
                  src={coverImage}
                  alt="Cover Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center p-4 font-mono text-[11px] text-[var(--muted-custom)]">
                  No cover image selected
                </div>
              )}
            </div>

            <div className="md:col-span-2 space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[var(--muted-custom)] mb-1">
                  Upload Cover Image
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[var(--brass)] px-4 py-2 font-bold text-black hover:opacity-90">
                    {uploadingCover ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" />
                        <span>Choose Cover Photo</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={!canSubmit || uploadingCover}
                      onChange={handleCoverSelect}
                      className="hidden"
                    />
                  </label>
                  {coverImage && canSubmit && (
                    <button
                      type="button"
                      onClick={() => setCoverImage("")}
                      className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-400 hover:bg-red-500/20"
                    >
                      Remove Cover
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[var(--muted-custom)] mb-1">
                  Or Direct Cover Image URL
                </label>
                <input
                  type="text"
                  disabled={!canSubmit}
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                  className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Core Metadata, Author Mapping & Dates */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[var(--ink)] border-b rule pb-3 flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--brass)]" />
            <span>Article Details, Author & Status</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
            <div className="sm:col-span-2">
              <label className="block text-[var(--muted-custom)] mb-1">Blog Title *</label>
              <input
                type="text"
                required
                disabled={!canSubmit}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Architecting Sovereign Enterprise Platforms in West Africa"
                className="w-full rounded-md border rule bg-[var(--bg)] px-3.5 py-2.5 text-sm font-sans font-semibold text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1">
                URL Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                disabled={!canSubmit}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="architecting-sovereign-platforms"
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1">Publication Status *</label>
              <select
                disabled={!canSubmit}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                {BLOG_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Author Selector (Maps by Media Staff ID; Avatar ALWAYS Official Company Logo) */}
            <div>
              <label className="block text-[var(--muted-custom)] mb-1">
                Author (Mapped by Staff ID)
              </label>
              <select
                disabled={!canSubmit}
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">Tr3-G Innovations Media (Default Official)</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.email})
                  </option>
                ))}
              </select>
              <div className="mt-2 flex items-center gap-2 rounded border rule bg-[var(--bg)] px-2.5 py-1.5">
                <img
                  src="/img/tr3-g.webp"
                  alt="Official TR3-G Logo"
                  className="h-6 w-6 rounded-full border rule object-contain p-0.5 bg-[var(--surface)]"
                />
                <span className="text-[11px] text-[var(--muted-custom)]">
                  Displayed as: <strong className="text-[var(--ink)]">{selectedAuthorName}</strong> (Official TR3-G Logo avatar)
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1">Category & Tags</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  disabled={!canSubmit}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Insights"
                  className="rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
                <input
                  type="text"
                  disabled={!canSubmit}
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="cloud, ai, security"
                  className="rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1 flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[var(--brass)]" /> Publish / Article Date
              </label>
              <input
                type="datetime-local"
                disabled={!canSubmit}
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block text-[var(--muted-custom)] mb-1 flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[var(--brass)]" /> Update Date
              </label>
              <input
                type="datetime-local"
                disabled={!canSubmit}
                value={updatedAt}
                onChange={(e) => setUpdatedAt(e.target.value)}
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[var(--muted-custom)] mb-1">
                Short Summary / Excerpt
              </label>
              <textarea
                rows={2}
                disabled={!canSubmit}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief preview shown on the blog listing page..."
                className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm font-sans text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>
        </section>

        {/* Rich Markdown / Tiptap Body Editor */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b rule pb-3">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--ink)]">
                Blog Content (Rich Tiptap & Markdown Editor)
              </h2>
              <p className="font-mono text-[11px] text-[var(--muted-custom)]">
                Supports Markdown shortcuts, image uploads, audio player embeds, video uploads, YouTube embeds, and hyperlinks.
              </p>
            </div>
          </div>

          <RichBlogEditor
            value={content}
            onChange={setContent}
            uploadEndpoint={uploadEndpoint}
            readOnly={!canSubmit}
          />
        </section>

        {/* Submit Bar */}
        {canSubmit && (
          <div className="flex items-center justify-between gap-4 border-t rule pt-4">
            <Link
              href={backHref}
              className="font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
            >
              Cancel & return
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn-brass inline-flex items-center gap-2 rounded-md px-6 py-2.5 font-mono text-xs font-bold disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>{mode === "create" ? "Publish / Save Blog" : "Save Blog Changes"}</span>
            </button>
          </div>
        )}
      </form>

      {/* Comments Moderation (Edit Mode Only) */}
      {mode === "edit" && (
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center gap-2 border-b rule pb-3">
            <MessageSquare className="h-4 w-4 text-[var(--brass)]" />
            <h2 className="font-display text-base font-bold text-[var(--ink)]">
              Reader Comments ({comments.length})
            </h2>
          </div>

          {comments.length === 0 ? (
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              No reader comments on this blog post yet.
            </p>
          ) : (
            <div className="space-y-3">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start justify-between gap-4 rounded-lg border rule bg-[var(--bg)] p-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <strong className="text-[var(--ink)]">{c.author_name}</strong>
                      {c.author_email && (
                        <span className="text-[var(--muted-custom)]">({c.author_email})</span>
                      )}
                      <span className="text-[10px] text-[var(--muted-custom)]">
                        • {new Date(c.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--ink)]/90 whitespace-pre-wrap">{c.content}</p>
                  </div>
                  {(canSubmit || canDelete) && (
                    <button
                      type="button"
                      onClick={() => requestDeleteComment(c)}
                      className="shrink-0 rounded border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20"
                      title="Delete comment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
