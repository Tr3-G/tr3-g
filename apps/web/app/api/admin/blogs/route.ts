import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, hasPermission } from "@/lib/auth"
import { getBlogs, createBlog, recordAuditLog } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  try {
    const status = request.nextUrl.searchParams.get("status") || "all"
    const blogs = await getBlogs({ includeAll: true, status })
    return NextResponse.json(blogs)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load blogs" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  if (!hasPermission(user, "create")) {
    return NextResponse.json({ error: "Permission denied (create)" }, { status: 403 })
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
      author_id: body.author_id || "",
      author_name: body.author_name || "",
      status: body.status || "draft",
      published_at: body.published_at || undefined,
      created_at: body.created_at || undefined,
      updated_at: body.updated_at || undefined,
    })

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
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
