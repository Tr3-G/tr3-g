/**
 * Client-side image downscaling and compression utility using HTML Canvas.
 * Compresses heavy smartphone/camera photos (e.g. 5MB - 20MB) to 150KB - 300KB
 * so multipart uploads never hit HTTP 413 "Request Entity Too Large" limits.
 */
export async function compressImage(
  file: File | null,
  maxWidth = 1280,
  maxHeight = 1280,
  quality = 0.82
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

  // If already under 350KB, no need to compress
  if (file.size <= 350 * 1024) {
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
