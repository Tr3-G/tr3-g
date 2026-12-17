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
      throw new Error("Could not reach Cloudinary. Check the browser connection or Cloudinary CORS/network settings, then retry.")
    }
    const data = await readUploadResponse(response)
    if (!response.ok) {
      throw new Error(data.error?.message || data.error || `Cloudinary upload failed (${response.status})`)
    }
    return data
  }

  // Preserve local development behavior for small files when Cloudinary is not configured.
  if (signatureResponse.status === 503 && file.size <= 3 * 1024 * 1024) {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("folder", "tr3g/gallery")
    const response = await fetch(endpoint, { method: "POST", body: formData })
    const data = await readUploadResponse(response)
    if (!response.ok) throw new Error(data.error || `Upload failed (${response.status})`)
    return data
  }

  throw new Error(config.error || `Upload setup failed (${signatureResponse.status})`)
}
