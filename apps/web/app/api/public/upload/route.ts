import { NextRequest, NextResponse } from "next/server"
import { saveImageBytes } from "@/lib/db"
import { uploadToCloudinary } from "@/lib/cloudinary"

export const dynamic = "force-dynamic"
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file || file.size === 0) {
      return NextResponse.json({ error: "No file provided for upload" }, { status: 400 })
    }

    const folder = (formData.get("folder") as string) || "tr3g/uploads"
    const prefix = (formData.get("prefix") as string) || "asset"
    const filename = `${prefix}_${Date.now()}_${file.name || "upload"}`

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const mime = file.type || "image/jpeg"

    // 1. Attempt Cloudinary upload
    try {
      const isPdf = mime.includes("pdf") || (file.name || "").toLowerCase().endsWith(".pdf")
      const cld = await uploadToCloudinary(buffer, {
        folder,
        resourceType: isPdf ? "auto" : "image",
        filename,
        mime,
      })
      if (cld && (cld.secure_url || cld.url)) {
        return NextResponse.json({
          success: true,
          url: cld.secure_url || cld.url,
          filename,
          size: buffer.length,
        })
      }
    } catch (cldErr) {
      console.warn("Cloudinary upload failed, persisting to internal store:", cldErr)
    }

    // 2. Fallback to database image bytes
    const id = await saveImageBytes(filename, mime, buffer)
    return NextResponse.json({
      success: true,
      url: `/api/images/${id}`,
      filename,
      size: buffer.length,
    })
  } catch (err: any) {
    console.error("Public upload error:", err)
    return NextResponse.json(
      { error: err.message || "Failed to process file upload" },
      { status: 500 }
    )
  }
}
