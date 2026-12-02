import { NextResponse } from "next/server"
import { getCurrentMediaUser } from "@/lib/media-auth"
import { getMediaStaffList } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentMediaUser()
  if (!user) {
    return NextResponse.json({ error: "Media authentication required" }, { status: 401 })
  }
  const staff = await getMediaStaffList()
  return NextResponse.json(
    staff
      .filter((s) => s.active)
      .map((s) => ({
        id: s.id || s._id,
        name: s.name,
        email: s.email,
      }))
  )
}
