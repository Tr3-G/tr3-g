"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { BlogEditorForm } from "@/components/blog-editor-form"

export default function AdminBlogDetailEditPage() {
  const params = useParams()
  const id = params?.id as string
  const { canUpdate, canDelete } = useAdminAuth()

  return (
    <BlogEditorForm
      mode="edit"
      blogId={id}
      portal="admin"
      canSubmit={canUpdate}
      canDelete={canDelete}
    />
  )
}
