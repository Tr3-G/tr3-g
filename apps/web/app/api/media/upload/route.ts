import { NextRequest, NextResponse } from "next/server"
import { getCurrentMediaUser, hasMediaPermission } from "@/lib/media-auth"
import { saveImageBytes } from "@/lib/db"
import { uploadToCloudinary } from "@/lib/cloudinary"

export async function POST(request: NextRequest) {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }

  const canUpload =
    hasMediaPermission(user, "blog", "create") ||
    hasMediaPermission(user, "blog", "update") ||
    hasMediaPermission(user, "gallery", "create") ||
    hasMediaPermission(user, "gallery", "update")

  if (!canUpload) {
    return NextResponse.json({ error: "Insufficient media permissions to upload files" }, { status: 403 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const mime = file.type || "application/octet-stream"
    const filename = file.name || "upload"
    const folder = (formData.get("folder") as string) || "tr3g/media"

    // Cloudinary stores audio files under resource_type "video"
    let resourceType: "image" | "video" | "raw" | "auto" = "auto"
    if (mime.startsWith("video/") || mime.startsWith("audio/")) {
      resourceType = "video"
    } else if (mime.startsWith("image/")) {
      resourceType = "image"
    }

    let cldResult = null
    try {
      cldResult = await uploadToCloudinary(buffer, {
        folder,
        resourceType,
        filename,
        mime,
      })
    } catch (cldErr) {
      console.warn("Cloudinary upload failed in /api/media/upload, falling back to DB:", cldErr)
    }

    const id = await saveImageBytes(filename, mime, buffer)

    if (cldResult) {
      return NextResponse.json({
        success: true,
        id: cldResult.public_id || id,
        db_id: id,
        url: cldResult.secure_url || cldResult.url,
        secure_url: cldResult.secure_url || cldResult.url,
        public_id: cldResult.public_id,
        resource_type: cldResult.resource_type,
        format: cldResult.format,
        filename,
        mime,
        size: buffer.length,
      })
    }

    return NextResponse.json({
      success: true,
      id,
      url: `/api/images/${id}`,
      secure_url: `/api/images/${id}`,
      filename,
      mime,
      size: buffer.length,
    })
  } catch (error: any) {
    console.error("Media upload error:", error)
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 })
  }
}
