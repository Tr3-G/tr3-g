import { NextResponse } from "next/server"
import { getBlogs } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const blogs = await getBlogs({ includeAll: false })
    return NextResponse.json(blogs)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load blogs" }, { status: 500 })
  }
}
