import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getAssetRequests } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (user.role !== "admin" && !user.permissions.read) return NextResponse.json({ error: "Read permission required" }, { status: 403 })
  try {
    return NextResponse.json(await getAssetRequests())
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to load asset requests" }, { status: 500 })
  }
}
