import { NextRequest, NextResponse } from "next/server"
import { createBlogComment, getBlogByIdOrSlug, getBlogComments } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const blog = await getBlogByIdOrSlug(id, false)
  if (!blog) {
    return NextResponse.json({ error: "Blog post not found" }, { status: 404 })
  }
  const comments = await getBlogComments(blog.id!, false)
  return NextResponse.json(comments)
}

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
    const authorName = String(body.author_name || "").trim()
    const authorEmail = String(body.author_email || "").trim()
    const content = String(body.content || "").trim()

    if (!authorName || !content) {
      return NextResponse.json(
        { error: "Your name and comment text are required." },
        { status: 400 }
      )
    }

    if (content.length > 2000) {
      return NextResponse.json(
        { error: "Comment must be 2,000 characters or fewer." },
        { status: 400 }
      )
    }

    const created = await createBlogComment({
      blog_id: blog.id!,
      author_name: authorName,
      author_email: authorEmail,
      content,
    })

    return NextResponse.json(created, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to post comment" }, { status: 500 })
  }
}
