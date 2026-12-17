import { NextResponse } from "next/server"
import { getCurrentMediaUser, hasMediaPermission } from "@/lib/media-auth"
import { createCloudinaryUploadConfig } from "@/lib/cloudinary-blog-upload"

export async function POST(request: Request) {
  const user = await getCurrentMediaUser()
  if (!user) return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  let purpose: "blog-video" | "gallery" = "blog-video"
  let resourceType: "image" | "video" = "video"
  try {
    const body = await request.json()
    if (body?.purpose === "gallery") purpose = "gallery"
    if (body?.resource_type === "image") resourceType = "image"
  } catch {
    // An empty body keeps the original blog video upload behavior.
  }
  if (
    !hasMediaPermission(user, purpose === "gallery" ? "gallery" : "blog", "create") &&
    !hasMediaPermission(user, purpose === "gallery" ? "gallery" : "blog", "update")
  ) {
    return NextResponse.json({ error: "Insufficient media permissions to upload files" }, { status: 403 })
  }

  const config = createCloudinaryUploadConfig(purpose, resourceType)
  if (!config) {
    return NextResponse.json({ error: "Direct video upload is not configured. Set Cloudinary credentials or an unsigned upload preset." }, { status: 503 })
  }
  return NextResponse.json(config)
}
