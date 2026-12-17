import { NextResponse } from "next/server"
import { getCurrentMediaUser, hasMediaPermission } from "@/lib/media-auth"
import { createBlogVideoUploadConfig } from "@/lib/cloudinary-blog-upload"

export async function POST() {
  const user = await getCurrentMediaUser()
  if (!user) return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  if (
    !hasMediaPermission(user, "blog", "create") &&
    !hasMediaPermission(user, "blog", "update")
  ) {
    return NextResponse.json({ error: "Insufficient media permissions to upload blog videos" }, { status: 403 })
  }

  const config = createBlogVideoUploadConfig()
  if (!config) {
    return NextResponse.json({ error: "Direct video upload is not configured. Set Cloudinary credentials or an unsigned upload preset." }, { status: 503 })
  }
  return NextResponse.json(config)
}
