import crypto from "node:crypto"

const BLOG_VIDEO_FOLDER = "tr3g/blogs/video"

export function createBlogVideoUploadConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET

  if (!cloudName) return null

  if (apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000)
    const signature = crypto
      .createHash("sha1")
      .update(`folder=${BLOG_VIDEO_FOLDER}&timestamp=${timestamp}${apiSecret}`)
      .digest("hex")

    return {
      cloud_name: cloudName,
      api_key: apiKey,
      folder: BLOG_VIDEO_FOLDER,
      timestamp,
      signature,
      resource_type: "video" as const,
    }
  }

  if (uploadPreset) {
    return {
      cloud_name: cloudName,
      upload_preset: uploadPreset,
      folder: BLOG_VIDEO_FOLDER,
      resource_type: "video" as const,
    }
  }

  return null
}
