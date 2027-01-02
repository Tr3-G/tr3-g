import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { logAudit } from "@/lib/db"
import {
  deleteAttendanceCheckoutApproval,
  getAttendanceCheckoutApprovals,
  getAttendanceStaffList,
  getTodayDateString,
  lookupStaffForAttendance,
  upsertAttendanceCheckoutApproval,
} from "@/lib/db"

function canManage(user: { role: string; permissions?: { update?: boolean } }) {
  return user.role === "admin" || user.role === "superadmin" || Boolean(user.permissions?.update)
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (!canManage(user)) return NextResponse.json({ error: "Permission denied" }, { status: 403 })
  try {
    const date = request.nextUrl.searchParams.get("date") || getTodayDateString()
    if (!isDate(date)) return NextResponse.json({ error: "Use a valid date." }, { status: 400 })
    const [staff, approvals] = await Promise.all([getAttendanceStaffList(), getAttendanceCheckoutApprovals(date)])
    return NextResponse.json({ staff, approvals })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load checkout approvals" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (!canManage(user)) return NextResponse.json({ error: "Permission denied" }, { status: 403 })
  try {
    const body = await request.json()
    const staffUid = typeof body.staff_uid === "string" ? body.staff_uid.trim() : ""
    const date = typeof body.attendance_date === "string" ? body.attendance_date : ""
    const time = typeof body.checkout_time === "string" ? body.checkout_time : ""
    const reason = typeof body.reason === "string" ? body.reason.trim() : ""
    if (!staffUid || !isDate(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      return NextResponse.json({ error: "Select a staff member, valid date, and checkout time." }, { status: 400 })
    }
    if (!reason || reason.length > 500) return NextResponse.json({ error: "Enter a reason of up to 500 characters." }, { status: 400 })
    const today = getTodayDateString()
    if (date < today) return NextResponse.json({ error: "Checkout approval date cannot be in the past." }, { status: 400 })
    const staff = await lookupStaffForAttendance(staffUid)
    if (!staff) return NextResponse.json({ error: "Staff member was not found." }, { status: 404 })

    // TR3-G attendance uses Africa/Lagos local time (WAT, UTC+01:00).
    const approvedCheckoutAt = new Date(`${date}T${time}:00+01:00`)
    const approval = await upsertAttendanceCheckoutApproval({
      staff_uid: staff.staff_uid,
      attendance_date: date,
      approved_checkout_at: approvedCheckoutAt,
      reason,
      approved_by_id: user.id || user.username,
      approved_by_name: user.full_name || user.username,
    })
    try {
      await logAudit({
        actor_id: user.id || user.username,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "CREATE",
        resource: "attendance_checkout_approval",
        resource_id: approval.id,
        details: `Approved one-time checkout for ${approval.staff_uid} on ${date} at ${time} WAT. Reason: ${reason}`,
        status: "success",
      })
    } catch (auditError) {
      console.warn("Failed to audit checkout approval:", auditError)
    }
    return NextResponse.json({ success: true, approval }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save checkout approval" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (!canManage(user)) return NextResponse.json({ error: "Permission denied" }, { status: 403 })
  const id = request.nextUrl.searchParams.get("id") || ""
  if (!id) return NextResponse.json({ error: "Approval ID is required." }, { status: 400 })
  try {
    const date = request.nextUrl.searchParams.get("date") || getTodayDateString()
    if (!isDate(date)) return NextResponse.json({ error: "Use a valid date." }, { status: 400 })
    const existing = (await getAttendanceCheckoutApprovals(date)).find((approval) => approval.id === id)
    const deleted = await deleteAttendanceCheckoutApproval(id)
    if (deleted && existing) {
      try {
        await logAudit({
          actor_id: user.id || user.username,
          actor_name: user.full_name || user.username,
          actor_role: user.role,
          action: "DELETE",
          resource: "attendance_checkout_approval",
          resource_id: id,
          details: `Removed checkout approval for ${existing.staff_uid} on ${existing.attendance_date}.`,
          status: "success",
        })
      } catch (auditError) {
        console.warn("Failed to audit checkout approval removal:", auditError)
      }
    }
    return deleted ? NextResponse.json({ success: true }) : NextResponse.json({ error: "Approval not found." }, { status: 404 })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete checkout approval" }, { status: 500 })
  }
}
