import { NextRequest, NextResponse } from "next/server"
import { getCurrentMediaUser, hasMediaPermission } from "@/lib/media-auth"
import { getBlogs, createBlog, recordAuditLog } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "blog", "read")) {
    return NextResponse.json({ error: "Permission denied (blog:read)" }, { status: 403 })
  }

  try {
    const status = request.nextUrl.searchParams.get("status") || "all"
    const blogs = await getBlogs({ includeAll: true, status })
    return NextResponse.json(blogs)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch blogs" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "blog", "create")) {
    return NextResponse.json({ error: "Permission denied (blog:create)" }, { status: 403 })
  }

  try {
    const body = await request.json()
    if (!body.title?.trim()) {
      return NextResponse.json({ error: "Blog title is required" }, { status: 400 })
    }

    const created = await createBlog({
      title: body.title.trim(),
      slug: body.slug?.trim() || undefined,
      excerpt: body.excerpt?.trim() || "",
      content: body.content || "",
      cover_image: body.cover_image || "",
      category: body.category?.trim() || "Insights",
      tags: Array.isArray(body.tags) ? body.tags : [],
      author_id: body.author_id !== undefined ? body.author_id : user.id,
      author_name: body.author_name || "",
      status: body.status || "draft",
      published_at: body.published_at || undefined,
      created_at: body.created_at || undefined,
      updated_at: body.updated_at || undefined,
    })

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.name,
        actor_role: "media_staff",
        action: "CREATE",
        resource: "blog",
        resource_id: created.id || "",
        details: `Created blog "${created.title}" (${created.status})`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    return NextResponse.json(created, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create blog" }, { status: 500 })
  }
}
