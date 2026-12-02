"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useMediaAuth } from "@/hooks/use-media-auth"
import { BlogEditorForm } from "@/components/blog-editor-form"

export default function MediaNewBlogPage() {
  const { user, canBlogCreate } = useMediaAuth()

  if (!canBlogCreate) {
    return (
      <div className="space-y-4">
        <Link
          href="/media/blogs"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Blogs</span>
        </Link>
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-xs text-red-400">
          Access Denied: Your Media Staff permissions do not allow creating new blogs.
        </div>
      </div>
    )
  }

  return (
    <BlogEditorForm
      mode="create"
      portal="media"
      canSubmit={canBlogCreate}
      defaultAuthorId={user?.id || ""}
    />
  )
}
