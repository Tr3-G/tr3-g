import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, hasPermission, hashPassword } from "@/lib/auth"
import {
  getMediaStaffById,
  updateMediaStaff,
  deleteMediaStaff,
  recordAuditLog,
} from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const { id } = await params
  const staff = await getMediaStaffById(id)
  if (!staff) {
    return NextResponse.json({ error: "Media staff not found" }, { status: 404 })
  }
  const { password_hash, ...safe } = staff
  return NextResponse.json({ ...safe, has_passcode: Boolean(password_hash) })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  if (!hasPermission(user, "update")) {
    return NextResponse.json({ error: "Permission denied (update)" }, { status: 403 })
  }

  const { id } = await params
  try {
    const body = await request.json()
    const updates: any = {}

    if (body.name !== undefined) updates.name = String(body.name).trim()
    if (body.email !== undefined) updates.email = String(body.email).trim().toLowerCase()
    if (body.permissions !== undefined) updates.permissions = body.permissions
    if (body.active !== undefined) updates.active = Boolean(body.active)
    if (body.clear_passcode === true) {
      updates.password_hash = ""
    } else if (body.passcode && String(body.passcode).trim().length > 0) {
      updates.password_hash = await hashPassword(String(body.passcode).trim())
    }

    const updated = await updateMediaStaff(id, updates)
    if (!updated) {
      return NextResponse.json({ error: "Media staff not found" }, { status: 404 })
    }

    try {
      await recordAuditLog({
        actor_id: user.id,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "UPDATE",
        resource: "media_staff",
        resource_id: id,
        details: `Updated media staff ${updated.name} (${updated.email})`,
        status: "success",
      })
    } catch {
      // non-blocking
    }

    const { password_hash, ...safe } = updated
    return NextResponse.json({ ...safe, has_passcode: Boolean(password_hash) })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update media staff" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }
  if (!hasPermission(user, "delete")) {
    return NextResponse.json({ error: "Permission denied (delete)" }, { status: 403 })
  }

  const { id } = await params
  const ok = await deleteMediaStaff(id)
  if (!ok) {
    return NextResponse.json({ error: "Media staff not found" }, { status: 404 })
  }

  try {
    await recordAuditLog({
      actor_id: user.id,
      actor_name: user.full_name || user.username,
      actor_role: user.role,
      action: "DELETE",
      resource: "media_staff",
      resource_id: id,
      details: `Deleted media staff ${id}`,
      status: "success",
    })
  } catch {
    // non-blocking
  }

  return NextResponse.json({ success: true })
}
