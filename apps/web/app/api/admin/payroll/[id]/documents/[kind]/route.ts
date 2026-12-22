import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getPayrollDocument } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const user = await getCurrentUser()
  if (!user) return new NextResponse("Authentication required", { status: 401 })
  if (user.role !== "admin") return new NextResponse("Administrator access required", { status: 403 })

  const { id, kind } = await params
  if (kind !== "passport" && kind !== "government_id") return new NextResponse("Document not found", { status: 404 })
  try {
    const document = await getPayrollDocument(id, kind)
    if (!document) return new NextResponse("Document not found", { status: 404 })
    const filename = document.filename.replace(/[\r\n"\\]/g, "_")
    return new NextResponse(new Uint8Array(document.bytes), {
      headers: {
        "Content-Type": document.mime,
        "Content-Length": String(document.bytes.length),
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch {
    return new NextResponse("Unable to retrieve document", { status: 500 })
  }
}
