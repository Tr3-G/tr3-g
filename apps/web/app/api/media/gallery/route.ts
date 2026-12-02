import { NextRequest, NextResponse } from "next/server"
import { getCurrentMediaUser, hasMediaPermission } from "@/lib/media-auth"
import { getGalleryItems, createGalleryItem, recordAuditLog } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "gallery", "read")) {
    return NextResponse.json({ error: "Permission denied (gallery:read)" }, { status: 403 })
  }

  try {
    const items = await getGalleryItems(true)
    return NextResponse.json(items)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch gallery" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  if (!hasMediaPermission(user, "gallery", "create")) {
    return NextResponse.json({ error: "Permission denied (gallery:create)" }, { status: 403 })
  }

  try {
    const body = await request.json()
    if (!body.title?.trim() || !body.media_url?.trim()) {
      return NextResponse.json({ error: "Title and media URL are required" }, { status: 400 })
    }

    const item = await createGalleryItem({
      title: body.title.trim(),
      description: body.description?.trim() || "",
      media_url: body.media_url.trim(),
      media_type: body.media_type === "video" ? "video" : "image",
      category: body.category?.trim() || "General",
      uploaded_by: user.name,
      public_id: body.public_id || null,
      is_public: body.is_public !== false,
      file_size: Number(body.file_size || 0),
      mime_type: body.mime_type || "",
      sort_order: Number(body.sort_order || 0),
    })

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.name,
        actor_role: "media_staff",
        action: "CREATE",
        resource: "gallery",
        resource_id: item.id || "",
        details: `Added ${item.media_type} gallery item "${item.title}"`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    return NextResponse.json(item, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create gallery item" }, { status: 500 })
  }
}
