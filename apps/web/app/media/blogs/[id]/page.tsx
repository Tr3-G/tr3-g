"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useMediaAuth } from "@/hooks/use-media-auth"
import { BlogEditorForm } from "@/components/blog-editor-form"

export default function MediaBlogDetailEditPage() {
  const params = useParams()
  const id = params?.id as string
  const { canBlogRead, canBlogUpdate, canBlogDelete } = useMediaAuth()

  if (!canBlogRead) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-xs text-red-400">
        Access Denied: You do not have permission to view this blog post.
      </div>
    )
  }

  return (
    <BlogEditorForm
      mode="edit"
      blogId={id}
      portal="media"
      canSubmit={canBlogUpdate}
      canDelete={canBlogDelete}
    />
  )
}
