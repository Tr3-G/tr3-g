import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, hasPermission } from "@/lib/auth"
import { getBlogByIdOrSlug, updateBlog, deleteBlog, getBlogComments, recordAuditLog } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const { id } = await params
  const blog = await getBlogByIdOrSlug(id, true)
  if (!blog) {
    return NextResponse.json({ error: "Blog post not found" }, { status: 404 })
  }
  const comments = await getBlogComments(blog.id!, true)
  return NextResponse.json({ ...blog, comments })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  if (!hasPermission(user, "update")) {
    return NextResponse.json({ error: "Permission denied (update)" }, { status: 403 })
  }

  const { id } = await params
  try {
    const body = await request.json()
    const updated = await updateBlog(id, body)
    if (!updated) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 })
    }

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "UPDATE",
        resource: "blog",
        resource_id: updated.id || id,
        details: `Updated blog "${updated.title}" (${updated.status})`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    return NextResponse.json(updated)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update blog" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PATCH(request, context)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  if (!hasPermission(user, "delete")) {
    return NextResponse.json({ error: "Permission denied (delete)" }, { status: 403 })
  }

  const { id } = await params
  try {
    const deleted = await deleteBlog(id)
    if (!deleted) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 })
    }

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "DELETE",
        resource: "blog",
        resource_id: id,
        details: `Deleted blog ${id}`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete blog" }, { status: 500 })
  }
}
