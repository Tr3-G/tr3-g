import { NextRequest, NextResponse } from "next/server"
import { getImageBytes } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!id) {
    return new NextResponse("Image ID is required", { status: 400 })
  }

  const image = await getImageBytes(id)
  if (!image || !image.buffer) {
    return new NextResponse("Image not found", { status: 404 })
  }

  const size = image.buffer.length
  const range = request.headers.get("range")
  const headers = new Headers({
    "Content-Type": image.mime || "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Content-Disposition": `inline; filename="${encodeURIComponent(image.filename || "media")}"`,
    "Cache-Control": "public, max-age=31536000, immutable",
  })

  // Browsers request byte ranges when loading and seeking video. Return a
  // partial response for a valid single range, as required by media playback.
  const match = range?.match(/^bytes=(\d*)-(\d*)$/)
  if (match && size > 0) {
    const [, startText, endText] = match
    let start = startText ? Number(startText) : NaN
    let end = endText ? Number(endText) : NaN

    if (Number.isNaN(start)) {
      const suffixLength = end
      if (Number.isInteger(suffixLength) && suffixLength > 0) {
        start = Math.max(size - suffixLength, 0)
        end = size - 1
      }
    } else if (Number.isNaN(end) || end >= size) {
      end = size - 1
    }

    if (
      Number.isInteger(start) &&
      Number.isInteger(end) &&
      start >= 0 &&
      start < size &&
      end >= start
    ) {
      const chunk = image.buffer.subarray(start, end + 1)
      headers.set("Content-Length", String(chunk.length))
      headers.set("Content-Range", `bytes ${start}-${end}/${size}`)
      return new Response(new Uint8Array(chunk), { status: 206, headers })
    }

    headers.set("Content-Range", `bytes */${size}`)
    return new Response(null, { status: 416, headers })
  }

  headers.set("Content-Length", String(size))
  return new Response(new Uint8Array(image.buffer), { status: 200, headers })
}
