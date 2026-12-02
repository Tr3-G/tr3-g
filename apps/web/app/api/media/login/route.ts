import { NextRequest, NextResponse } from "next/server"
import {
  authenticateMediaStaff,
  createMediaSessionToken,
  MEDIA_AUTH_COOKIE_NAME,
} from "@/lib/media-auth"
import { recordAuditLog } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = String(body.email || "").trim()
    const name = String(body.name || "").trim()
    const passcode = body.passcode ? String(body.passcode) : ""

    const { user, error } = await authenticateMediaStaff(email, name, passcode)
    if (!user) {
      return NextResponse.json({ error: error || "Authentication failed" }, { status: 401 })
    }

    const token = createMediaSessionToken(user)

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.name,
        actor_role: "media_staff",
        action: "LOGIN",
        resource: "media_portal",
        resource_id: user.id,
        details: `Media staff ${user.name} (${user.email}) signed into /media portal`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    const response = NextResponse.json({ success: true, user })
    response.cookies.set(MEDIA_AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    })
    return response
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Login failed" }, { status: 500 })
  }
}
