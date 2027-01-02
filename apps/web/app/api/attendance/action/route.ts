import { NextRequest, NextResponse } from "next/server"
import {
  getAttendanceCheckoutApprovals,
  getBioDataFingerprintSamples,
  getSystemConfig,
  getTodayAttendance,
  getTodayDateString,
  lookupStaffForAttendance,
  checkInStaff,
  checkOutStaff,
} from "@/lib/db"

function lagosMinuteOfDay(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  const hour = Number(parts.find((part) => part.type === "hour")?.value || 0)
  const minute = Number(parts.find((part) => part.type === "minute")?.value || 0)
  return hour * 60 + minute
}

function configuredMinute(value: string, fallback: number) {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return fallback
  const hour = Number(match[1])
  const minute = Number(match[2])
  return hour <= 23 && minute <= 59 ? hour * 60 + minute : fallback
}

export async function POST(request: NextRequest) {
  try {
    const kioskEnabled = await getSystemConfig("public_attendance_enabled", true)
    if (!kioskEnabled) {
      const notice = await getSystemConfig(
        "public_attendance_notice",
        "Workforce Attendance Kiosk is currently unavailable or disabled at the moment. Please contact HR."
      )
      return NextResponse.json({ error: notice }, { status: 403 })
    }

    const body = await request.json()
    const staffUid = typeof body.staff_uid === "string" ? body.staff_uid.trim() : ""
    const action = body.action
    const sample = body.fingerprint_sample
    if (!staffUid || (action !== "check_in" && action !== "check_out")) {
      return NextResponse.json({ error: "Staff ID and a valid attendance action are required." }, { status: 400 })
    }
    if (typeof sample !== "string" || sample.length < 100 || sample.length > 1_500_000 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(sample)) {
      return NextResponse.json({ error: "Scan your fingerprint before requesting attendance." }, { status: 400 })
    }

    const staff = await lookupStaffForAttendance(staffUid)
    if (!staff) {
      return NextResponse.json({ error: `Staff profile for "${staffUid}" not found in personnel registry.` }, { status: 404 })
    }

    const now = new Date()
    const today = getTodayDateString(now)
    const currentMinute = lagosMinuteOfDay(now)
    const [clockInStartValue, clockInEndValue, clockOutStartValue, clockOutEndValue, minShiftValue] = await Promise.all([
      getSystemConfig("attendance_clock_in_start", "08:00"),
      getSystemConfig("attendance_clock_in_end", "11:00"),
      getSystemConfig("attendance_clock_out_start", "17:00"),
      getSystemConfig("attendance_clock_out_end", "23:59"),
      getSystemConfig("attendance_min_shift_minutes", 120),
    ])
    const clockInStart = configuredMinute(String(clockInStartValue), 8 * 60)
    const clockInEnd = configuredMinute(String(clockInEndValue), 11 * 60)
    const clockOutStart = configuredMinute(String(clockOutStartValue), 17 * 60)
    const clockOutEnd = configuredMinute(String(clockOutEndValue), 23 * 60 + 59)
    if (clockInStart > clockInEnd || clockOutStart > clockOutEnd) {
      return NextResponse.json({ error: "Attendance clock windows are misconfigured. Contact an administrator." }, { status: 503 })
    }
    const attendance = await getTodayAttendance(staff.staff_uid, today)

    if (action === "check_in" && (currentMinute < clockInStart || currentMinute > clockInEnd)) {
      return NextResponse.json({ error: `Clock-in is available between ${String(Math.floor(clockInStart / 60)).padStart(2, "0")}:${String(clockInStart % 60).padStart(2, "0")} and ${String(Math.floor(clockInEnd / 60)).padStart(2, "0")}:${String(clockInEnd % 60).padStart(2, "0")} Lagos time.` }, { status: 403 })
    }
    if (action === "check_in" && attendance) {
      return NextResponse.json({ error: "You already have a clock-in record for today." }, { status: 409 })
    }
    let checkoutApprovalToConsume: string | undefined
    if (action === "check_out") {
      if (!attendance) return NextResponse.json({ error: "No clock-in record was found for today." }, { status: 400 })
      if (attendance.check_out_time) return NextResponse.json({ error: "You have already clocked out today." }, { status: 409 })
      if (currentMinute > clockOutEnd) return NextResponse.json({ error: "The clock-out window is closed for today." }, { status: 403 })
      const approvals = await getAttendanceCheckoutApprovals(today)
      const approval = approvals.find((item) => item.staff_uid.toUpperCase() === staff.staff_uid.toUpperCase() && !item.used_at)
      const approvalReady = Boolean(approval && new Date(approval.approved_checkout_at) <= now)
      const checkInTime = new Date(attendance.check_in_time).getTime()
      const minShiftMs = Math.max(60, Math.min(720, Number(minShiftValue) || 120)) * 60_000
      const minimumShiftPassed = now.getTime() - checkInTime >= minShiftMs
      const regularWindowOpen = currentMinute >= clockOutStart
      if ((!minimumShiftPassed || !regularWindowOpen) && !approvalReady && approval) {
        return NextResponse.json({ error: `Your approved early checkout time is ${new Date(approval.approved_checkout_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })} Lagos time.` }, { status: 403 })
      }
      if (!minimumShiftPassed && !approvalReady) {
        const availableAt = new Date(checkInTime + minShiftMs)
        return NextResponse.json({ error: `Clock-out is locked until ${availableAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })} Lagos time, after the minimum shift.` }, { status: 403 })
      }
      if (!regularWindowOpen && !approvalReady) {
        return NextResponse.json({ error: `Regular clock-out opens at ${String(Math.floor(clockOutStart / 60)).padStart(2, "0")}:${String(clockOutStart % 60).padStart(2, "0")} Lagos time.` }, { status: 403 })
      }
      if (approvalReady && (!minimumShiftPassed || !regularWindowOpen)) checkoutApprovalToConsume = approval?.id
    }

    const matcherUrl = process.env.FINGERPRINT_MATCHER_URL?.replace(/\/+$/, "")
    const matcherKey = process.env.FINGERPRINT_MATCHER_API_KEY
    if (!matcherUrl || !matcherKey) {
      return NextResponse.json({ error: "Fingerprint matching is not configured. No attendance was recorded." }, { status: 503 })
    }

    if (!staff.id) {
      return NextResponse.json({ error: "Staff record is missing its internal identifier. Contact an administrator." }, { status: 503 })
    }
    const enrolledSamples = await getBioDataFingerprintSamples(staff.id)
    if (!enrolledSamples.length) {
      return NextResponse.json({ error: "No fingerprints are enrolled for this staff member. Ask an administrator to enroll a finger." }, { status: 403 })
    }

    let matcherResponse: Response
    try {
      matcherResponse = await fetch(`${matcherUrl}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Fingerprint-Matcher-Key": matcherKey,
        },
        body: JSON.stringify({
          probe: sample,
          candidates: enrolledSamples.map((enrollment) => ({ fingerSlot: enrollment.finger_slot, sample: enrollment.sample })),
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      })
    } catch {
      return NextResponse.json({ error: "The fingerprint matcher is unavailable. Attendance was not recorded." }, { status: 503 })
    }
    const matchResult = await matcherResponse.json().catch(() => ({})) as { matched?: boolean; score?: number; error?: string }
    if (!matcherResponse.ok || typeof matchResult.matched !== "boolean") {
      console.error("Fingerprint matcher rejected the request", matcherResponse.status, matchResult.error || "invalid response")
      return NextResponse.json({ error: "Fingerprint matching failed. Attendance was not recorded." }, { status: 503 })
    }
    if (!matchResult.matched) {
      return NextResponse.json({ error: "Fingerprint did not match this Staff ID. Try again or contact your administrator." }, { status: 401 })
    }

    const fullName = `${staff.first_name} ${staff.last_name} ${staff.other_name || ""}`.trim()
    if (action === "check_in") {
      const result = await checkInStaff({
        staff_uid: staff.staff_uid,
        staff_id: staff.id,
        staff_name: fullName,
        designation: staff.designation,
        department: staff.department,
        passport: staff.passport_url,
        workstation: staff.workstation,
      })
      if (result.alreadyCheckedIn) return NextResponse.json({ error: "You already have a clock-in record for today.", attendance: result.attendance }, { status: 409 })
      const time = new Date(result.attendance.check_in_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Africa/Lagos" })
      return NextResponse.json({
        success: true,
        action: "check_in",
        message: `Welcome, ${staff.first_name}! Check-in confirmed at ${time} WAT.`,
        attendance: result.attendance,
        staff: { staff_uid: staff.staff_uid, name: fullName, designation: staff.designation, passport: staff.passport_url },
      })
    }

    const updated = await checkOutStaff(attendance!.id, undefined, checkoutApprovalToConsume)
    if (!updated) return NextResponse.json({ error: "Checkout was already recorded or the approval is no longer available." }, { status: 409 })
    const time = updated.check_out_time
      ? new Date(updated.check_out_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Africa/Lagos" })
      : "now"
    const hours = Math.floor((updated.duration_minutes || 0) / 60)
    const minutes = (updated.duration_minutes || 0) % 60
    return NextResponse.json({
      success: true,
      action: "check_out",
      message: `Goodbye, ${staff.first_name}! Check-out confirmed at ${time} WAT. Total duration: ${hours}h ${minutes}m.`,
      attendance: updated,
      duration: `${hours}h ${minutes}m`,
      staff: { staff_uid: staff.staff_uid, name: fullName, designation: staff.designation, passport: staff.passport_url },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Attendance action processing failed." },
      { status: 500 }
    )
  }
}
