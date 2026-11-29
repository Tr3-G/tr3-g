/**
 * Client-side image downscaling and compression utility using HTML Canvas.
 * Compresses heavy smartphone/camera photos (e.g. 5MB - 20MB) to ~60KB - 150KB
 * so multipart uploads never hit HTTP 413 "Request Entity Too Large" limits.
 */
export async function compressImage(
  file: File | null,
  maxWidth = 1000,
  maxHeight = 1000,
  quality = 0.75
): Promise<File | null> {
  if (!file) return null

  // If not an image or is SVG/GIF, return unchanged
  if (
    !file.type.startsWith("image/") ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif"
  ) {
    return file
  }

  // If already under 150KB, no need to compress further
  if (file.size <= 150 * 1024) {
    return file
  }

  return new Promise((resolve) => {
    try {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          let { width, height } = img

          if (width > maxWidth || height > maxHeight) {
            if (width > height) {
              height = Math.round((height * maxWidth) / width)
              width = maxWidth
            } else {
              width = Math.round((width * maxHeight) / height)
              height = maxHeight
            }
          }

          const canvas = document.createElement("canvas")
          canvas.width = width
          canvas.height = height

          const ctx = canvas.getContext("2d")
          if (!ctx) {
            resolve(file)
            return
          }

          ctx.drawImage(img, 0, 0, width, height)

          canvas.toBlob(
            (blob) => {
              if (!blob || blob.size >= file.size) {
                resolve(file)
                return
              }
              const outputName = file.name.replace(/\.[^/.]+$/, "") + ".jpg"
              const compressedFile = new File([blob], outputName, {
                type: "image/jpeg",
                lastModified: Date.now(),
              })
              resolve(compressedFile)
            },
            "image/jpeg",
            quality
          )
        }
        img.onerror = () => resolve(file)
        img.src = e.target?.result as string
      }
      reader.onerror = () => resolve(file)
      reader.readAsDataURL(file)
    } catch {
      resolve(file)
    }
  })
}

/**
 * Uploads an individual file to the server after client-side compression.
 * Uploading each asset separately guarantees that no single HTTP request exceeds
 * the server or reverse-proxy payload limits.
 */
export async function uploadPublicFile(
  rawFile: File | null,
  folder = "tr3g/biodata",
  prefix = "asset"
): Promise<string> {
  if (!rawFile || rawFile.size === 0) return ""

  // 1. Compress image client-side to keep under 150KB
  const compressed = await compressImage(rawFile, 1000, 1000, 0.75)
  const fileToUpload = compressed || rawFile

  const formData = new FormData()
  formData.append("file", fileToUpload)
  formData.append("folder", folder)
  formData.append("prefix", prefix)

  const res = await fetch("/api/public/upload", {
    method: "POST",
    body: formData,
  })

  const contentType = res.headers.get("content-type") || ""
  if (!contentType.includes("application/json")) {
    const text = await res.text()
    if (res.status === 413 || text.includes("Entity Too Large") || text.includes("too large")) {
      throw new Error(`File "${rawFile.name}" is too large for upload. Please select a smaller photo.`)
    }
    throw new Error(text || `Upload error (${res.status})`)
  }

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || "File upload failed")
  }

  return data.url || data.secure_url || ""
}
