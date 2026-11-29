import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getBioDataById, getBioDataList, lookupStaffForAttendance } from "@/lib/db"
import { sendBioDataSubmittedEmail } from "@/lib/brevo"

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const origin = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || "https://tr3-g.com.ng"

    // 1. Single resend for one personnel
    if (body.id || body.staff_uid) {
      const record = body.id
        ? await getBioDataById(body.id)
        : await lookupStaffForAttendance(body.staff_uid)

      if (!record) {
        return NextResponse.json({ error: "BioData record not found" }, { status: 404 })
      }

      if (!record.email) {
        return NextResponse.json({ error: "No email address found for this personnel" }, { status: 400 })
      }

      const res = await sendBioDataSubmittedEmail({
        toEmail: record.email,
        toName: `${record.first_name} ${record.last_name}`,
        staffUid: record.staff_uid,
        designation: record.designation,
        department: record.department,
        workstation: record.workstation,
        baseUrl: origin,
      })

      if (!res.success) {
        return NextResponse.json({ error: res.error || "Failed to dispatch email via mail provider" }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        message: `Guarantor invitation & confirmation email resent successfully to ${record.email}`,
      })
    }

    // 2. General / Bulk resend (e.g. general: true, or array of specific ids)
    if (body.general || body.all || Array.isArray(body.ids)) {
      let list = await getBioDataList()
      if (Array.isArray(body.ids) && body.ids.length > 0) {
        list = list.filter((r) => body.ids.includes(r.id))
      }

      const targets = list.filter((r) => r.email && r.staff_uid)
      if (targets.length === 0) {
        return NextResponse.json({ error: "No personnel records with valid email addresses found." }, { status: 400 })
      }

      let sentCount = 0
      let failedCount = 0

      for (const rec of targets) {
        try {
          const res = await sendBioDataSubmittedEmail({
            toEmail: rec.email,
            toName: `${rec.first_name} ${rec.last_name}`,
            staffUid: rec.staff_uid,
            designation: rec.designation,
            department: rec.department,
            workstation: rec.workstation,
            baseUrl: origin,
          })
          if (res.success) {
            sentCount++
          } else {
            failedCount++
          }
        } catch {
          failedCount++
        }
      }

      return NextResponse.json({
        success: true,
        total: targets.length,
        sent: sentCount,
        failed: failedCount,
        message: `General resend completed: ${sentCount} email(s) sent successfully${failedCount > 0 ? `, ${failedCount} failed` : ""} out of ${targets.length} personnel.`,
      })
    }

    return NextResponse.json({ error: "Please provide a record 'id', 'staff_uid', or 'general: true'" }, { status: 400 })
  } catch (error: any) {
    console.error("Resend BioData email error:", error)
    return NextResponse.json({ error: error.message || "Failed to resend email" }, { status: 500 })
  }
}
