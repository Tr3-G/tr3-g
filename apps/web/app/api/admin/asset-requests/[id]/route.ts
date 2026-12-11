import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getAssetRequest, signAssetRequest } from "@/lib/db"

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (user.role !== "admin" && !user.permissions.read) return NextResponse.json({ error: "Read permission required" }, { status: 403 })
  try {
    const item = await getAssetRequest((await params).id)
    return item ? NextResponse.json(item) : NextResponse.json({ error: "Asset request not found" }, { status: 404 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load asset request" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (user.role !== "admin" && !user.permissions.update) return NextResponse.json({ error: "Update permission required" }, { status: 403 })
  try {
    const body = await request.json()
    if (typeof body.signature !== "string" || !body.signature.startsWith("data:image/png;base64,")) {
      return NextResponse.json({ error: "A valid administrator signature is required." }, { status: 400 })
    }
    if (body.signature.length > 500_000) return NextResponse.json({ error: "Signature image is too large." }, { status: 400 })
    const item = await signAssetRequest((await params).id, body.signature, user.full_name || user.username)
    if (!item) return NextResponse.json({ error: "Asset request not found" }, { status: 404 })
    if (item.admin_signature && item.admin_signed_by !== (user.full_name || user.username)) {
      return NextResponse.json({ error: "This asset request has already been signed." }, { status: 409 })
    }
    return NextResponse.json(item)
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to sign asset request" }, { status: 500 })
  }
}
