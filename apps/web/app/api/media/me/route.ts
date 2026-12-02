import { NextResponse } from "next/server"
import { getCurrentMediaUser } from "@/lib/media-auth"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }
  return NextResponse.json({ user })
}
