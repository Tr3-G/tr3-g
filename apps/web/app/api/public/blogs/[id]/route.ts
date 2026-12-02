import { NextRequest, NextResponse } from "next/server"
import { getBlogByIdOrSlug, getBlogComments, incrementBlogViews } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const blog = await getBlogByIdOrSlug(id, false)
    if (!blog) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 })
    }

    const track = request.nextUrl.searchParams.get("track") !== "0"
    let viewsCount = blog.views_count
    if (track) {
      viewsCount = await incrementBlogViews(blog.id!)
    }

    const comments = await getBlogComments(blog.id!, false)
    return NextResponse.json({
      ...blog,
      views_count: viewsCount,
      comments,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load blog" }, { status: 500 })
  }
}
