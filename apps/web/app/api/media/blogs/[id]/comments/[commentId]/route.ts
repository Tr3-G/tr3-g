import { NextRequest, NextResponse } from "next/server"
import { getCurrentMediaUser, hasMediaPermission } from "@/lib/media-auth"
import { deleteBlogComment } from "@/lib/db"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "blog", "update") && !hasMediaPermission(user, "blog", "delete")) {
    return NextResponse.json({ error: "Permission denied" }, { status: 403 })
  }

  const { commentId } = await params
  const ok = await deleteBlogComment(commentId)
  if (!ok) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
