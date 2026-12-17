import { NextResponse } from "next/server"
import { getCurrentUser, hasPermission } from "@/lib/auth"
import { createBlogVideoUploadConfig } from "@/lib/cloudinary-blog-upload"

export async function POST() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (!hasPermission(user, "create") && !hasPermission(user, "update")) {
    return NextResponse.json({ error: "Insufficient permissions to upload videos" }, { status: 403 })
  }

  const config = createBlogVideoUploadConfig()
  if (!config) {
    return NextResponse.json({ error: "Direct video upload is not configured. Set Cloudinary credentials or an unsigned upload preset." }, { status: 503 })
  }
  return NextResponse.json(config)
}
