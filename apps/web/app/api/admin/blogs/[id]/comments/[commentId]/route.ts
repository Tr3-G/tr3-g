import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, hasPermission } from "@/lib/auth"
import { deleteBlogComment } from "@/lib/db"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  if (!hasPermission(user, "update") && !hasPermission(user, "delete")) {
    return NextResponse.json({ error: "Permission denied" }, { status: 403 })
  }

  const { commentId } = await params
  const ok = await deleteBlogComment(commentId)
  if (!ok) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
