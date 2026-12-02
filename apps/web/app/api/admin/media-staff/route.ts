import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, hasPermission, hashPassword } from "@/lib/auth"
import {
  getMediaStaffList,
  getMediaStaffByEmail,
  createMediaStaff,
  recordAuditLog,
} from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  try {
    const list = await getMediaStaffList()
    // Strip password_hash before returning
    return NextResponse.json(
      list.map(({ password_hash, ...rest }) => ({
        ...rest,
        has_passcode: Boolean(password_hash && password_hash.trim().length > 0),
      }))
    )
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load media staff" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  if (!hasPermission(user, "create")) {
    return NextResponse.json({ error: "Permission denied (create)" }, { status: 403 })
  }

  try {
    const body = await request.json()
    const name = String(body.name || "").trim()
    const email = String(body.email || "").trim().toLowerCase()

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 })
    }

    const existing = await getMediaStaffByEmail(email)
    if (existing) {
      return NextResponse.json(
        { error: `A media staff member with email "${email}" already exists.` },
        { status: 409 }
      )
    }

    let passwordHash = ""
    if (body.passcode && String(body.passcode).trim().length > 0) {
      passwordHash = await hashPassword(String(body.passcode).trim())
    }

    const created = await createMediaStaff({
      name,
      email,
      password_hash: passwordHash,
      permissions: body.permissions,
      active: body.active !== false,
    })

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "CREATE",
        resource: "media_staff",
        resource_id: created.id || "",
        details: `Created media staff ${created.name} (${created.email})`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    const { password_hash: _ph, ...safe } = created
    return NextResponse.json({ ...safe, has_passcode: Boolean(_ph) }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create media staff" }, { status: 500 })
  }
}
