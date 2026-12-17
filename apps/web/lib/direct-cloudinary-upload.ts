type UploadConfig = {
  cloud_name: string
  folder: string
  resource_type: "image" | "video"
  upload_preset?: string
  api_key?: string
  timestamp?: number
  signature?: string
}

async function readUploadResponse(response: Response): Promise<any> {
  const body = await response.text()
  if (!body) return {}
  try {
    return JSON.parse(body)
  } catch {
    return { error: body.slice(0, 300) }
  }
}

const APP_UPLOAD_FALLBACK_LIMIT = 4 * 1024 * 1024
const CLOUDINARY_CHUNKED_UPLOAD_THRESHOLD = 100 * 1024 * 1024
const CLOUDINARY_CHUNK_SIZE = 6_000_000

async function uploadViaApp(file: File, endpoint: string) {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("folder", "tr3g/gallery")
  const response = await fetch(endpoint, { method: "POST", body: formData })
  const data = await readUploadResponse(response)
  if (!response.ok) {
    throw new Error(data.error || `Upload failed (${response.status})`)
  }
  return data
}

async function uploadChunkedToCloudinary(file: File, config: UploadConfig) {
  const uploadId = globalThis.crypto.randomUUID()
  const url = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloud_name!)}/${config.resource_type}/upload`
  let result: any

  for (let start = 0; start < file.size; start += CLOUDINARY_CHUNK_SIZE) {
    const end = Math.min(start + CLOUDINARY_CHUNK_SIZE, file.size) - 1
    const formData = new FormData()
    formData.append("file", file.slice(start, end + 1), file.name)
    formData.append("folder", config.folder!)
    if (config.upload_preset) {
      formData.append("upload_preset", config.upload_preset)
    } else {
      formData.append("api_key", config.api_key || "")
      formData.append("timestamp", String(config.timestamp || ""))
      formData.append("signature", config.signature || "")
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Range": `bytes ${start}-${end}/${file.size}`,
        "X-Unique-Upload-Id": uploadId,
      },
      body: formData,
    })
    result = await readUploadResponse(response)
    if (!response.ok) {
      throw new Error(result.error?.message || result.error || `Cloudinary chunk upload failed (${response.status})`)
    }
  }

  return result
}

export async function uploadGalleryFile(file: File, endpoint: string) {
  const resourceType = file.type.startsWith("video/") ? "video" : "image"
  let signatureResponse: Response
  try {
    signatureResponse = await fetch(`${endpoint}/signature`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purpose: "gallery", resource_type: resourceType }),
    })
  } catch {
    throw new Error("Could not reach the upload setup service. Check your connection and try again.")
  }
  const config = (await readUploadResponse(signatureResponse)) as UploadConfig & { error?: string }

  if (signatureResponse.ok) {
    if (resourceType === "video" && file.size > CLOUDINARY_CHUNKED_UPLOAD_THRESHOLD) {
      try {
        return await uploadChunkedToCloudinary(file, config)
      } catch (error) {
        if (error instanceof TypeError) {
          throw new Error(
            `The browser could not reach Cloudinary while uploading this ${(file.size / 1024 / 1024).toFixed(1)} MB video in 6 MB chunks. Vercel cannot proxy files over 4 MB, so check access to api.cloudinary.com or retry from another network.`
          )
        }
        throw error
      }
    }

    const formData = new FormData()
    formData.append("file", file)
    formData.append("folder", config.folder)
    if (config.upload_preset) {
      formData.append("upload_preset", config.upload_preset)
    } else {
      formData.append("api_key", config.api_key || "")
      formData.append("timestamp", String(config.timestamp || ""))
      formData.append("signature", config.signature || "")
    }

    let response: Response
    try {
      response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloud_name)}/${config.resource_type}/upload`,
        { method: "POST", body: formData }
      )
    } catch {
      if (file.size <= APP_UPLOAD_FALLBACK_LIMIT) {
        try {
          return await uploadViaApp(file, endpoint)
        } catch (fallbackError) {
          throw new Error(
            `The browser could not reach Cloudinary and the app upload fallback failed: ${fallbackError instanceof Error ? fallbackError.message : "Unknown upload error"}`
          )
        }
      }
      throw new Error(
        `The browser could not reach Cloudinary. This file is ${(file.size / 1024 / 1024).toFixed(1)} MB; files over 4 MB cannot be sent through the Vercel app fallback. Check access to api.cloudinary.com or retry from another network.`
      )
    }
    const data = await readUploadResponse(response)
    if (!response.ok) {
      throw new Error(data.error?.message || data.error || `Cloudinary upload failed (${response.status})`)
    }
    return data
  }

  // Preserve local development behavior for small files when Cloudinary is not configured.
  if (signatureResponse.status === 503 && file.size <= 3 * 1024 * 1024) {
    return uploadViaApp(file, endpoint)
  }

  throw new Error(config.error || `Upload setup failed (${signatureResponse.status})`)
}
