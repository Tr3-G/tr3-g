"use client"

import * as React from "react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { BlogEditorForm } from "@/components/blog-editor-form"

export default function AdminNewBlogPage() {
  const { canCreate } = useAdminAuth()
  return <BlogEditorForm mode="create" portal="admin" canSubmit={canCreate} />
}
