import crypto from "node:crypto"

const UPLOAD_FOLDERS = {
  "blog-video": "tr3g/blogs/video",
  gallery: "tr3g/gallery",
} as const

export function createCloudinaryUploadConfig(
  purpose: keyof typeof UPLOAD_FOLDERS = "blog-video",
  resourceType: "image" | "video" = "video"
) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET

  if (!cloudName) return null

  if (apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000)
    const signature = crypto
      .createHash("sha1")
      .update(`folder=${UPLOAD_FOLDERS[purpose]}&timestamp=${timestamp}${apiSecret}`)
      .digest("hex")

    return {
      cloud_name: cloudName,
      api_key: apiKey,
      folder: UPLOAD_FOLDERS[purpose],
      timestamp,
      signature,
      resource_type: resourceType,
    }
  }

  if (uploadPreset) {
    return {
      cloud_name: cloudName,
      upload_preset: uploadPreset,
      folder: UPLOAD_FOLDERS[purpose],
      resource_type: resourceType,
    }
  }

  return null
}

export function createBlogVideoUploadConfig() {
  return createCloudinaryUploadConfig("blog-video", "video")
}
