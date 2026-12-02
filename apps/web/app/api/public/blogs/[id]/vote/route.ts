import { NextRequest, NextResponse } from "next/server"
import { getBlogByIdOrSlug, voteBlog } from "@/lib/db"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const blog = await getBlogByIdOrSlug(id, false)
    if (!blog) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 })
    }

    const body = await request.json()
    const direction = body.direction
    const previous = body.previous || null

    if (direction !== "up" && direction !== "down" && direction !== "remove") {
      return NextResponse.json({ error: "Invalid vote direction" }, { status: 400 })
    }

    const counts = await voteBlog(blog.id!, direction, previous)
    if (!counts) {
      return NextResponse.json({ error: "Failed to record vote" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      upvotes: counts.upvotes,
      downvotes: counts.downvotes,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to vote" }, { status: 500 })
  }
}
