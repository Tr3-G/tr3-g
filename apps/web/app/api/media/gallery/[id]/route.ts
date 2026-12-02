import { NextRequest, NextResponse } from "next/server"
import { getCurrentMediaUser, hasMediaPermission } from "@/lib/media-auth"
import { getGalleryItemById, updateGalleryItem, deleteGalleryItem, recordAuditLog } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "gallery", "read")) {
    return NextResponse.json({ error: "Permission denied (gallery:read)" }, { status: 403 })
  }

  const { id } = await params
  const item = await getGalleryItemById(id)
  if (!item) {
    return NextResponse.json({ error: "Gallery item not found" }, { status: 404 })
  }
  return NextResponse.json(item)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "gallery", "update")) {
    return NextResponse.json({ error: "Permission denied (gallery:update)" }, { status: 403 })
  }

  const { id } = await params
  try {
    const body = await request.json()
    const updated = await updateGalleryItem(id, body)
    if (!updated) {
      return NextResponse.json({ error: "Gallery item not found" }, { status: 404 })
    }

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.name,
        actor_role: "media_staff",
        action: "UPDATE",
        resource: "gallery",
        resource_id: id,
        details: `Updated gallery item "${updated.title}"`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    return NextResponse.json(updated)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update gallery item" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "gallery", "delete")) {
    return NextResponse.json({ error: "Permission denied (gallery:delete)" }, { status: 403 })
  }

  const { id } = await params
  try {
    const ok = await deleteGalleryItem(id)
    if (!ok) {
      return NextResponse.json({ error: "Gallery item not found" }, { status: 404 })
    }

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.name,
        actor_role: "media_staff",
        action: "DELETE",
        resource: "gallery",
        resource_id: id,
        details: `Deleted gallery item ${id}`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete gallery item" }, { status: 500 })
  }
}
