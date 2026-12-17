import { NextResponse } from "next/server"
import { getCurrentUser, hasPermission } from "@/lib/auth"
import { createCloudinaryUploadConfig } from "@/lib/cloudinary-blog-upload"

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (!hasPermission(user, "create") && !hasPermission(user, "update")) {
    return NextResponse.json({ error: "Insufficient permissions to upload videos" }, { status: 403 })
  }

  let purpose: "blog-video" | "gallery" = "blog-video"
  let resourceType: "image" | "video" = "video"
  try {
    const body = await request.json()
    if (body?.purpose === "gallery") purpose = "gallery"
    if (body?.resource_type === "image") resourceType = "image"
  } catch {
    // An empty body keeps the original blog video upload behavior.
  }
  const config = createCloudinaryUploadConfig(purpose, resourceType)
  if (!config) {
    return NextResponse.json({ error: "Direct video upload is not configured. Set Cloudinary credentials or an unsigned upload preset." }, { status: 503 })
  }
  return NextResponse.json(config)
}
