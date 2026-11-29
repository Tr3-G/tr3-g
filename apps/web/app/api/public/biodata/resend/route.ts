import { NextRequest, NextResponse } from "next/server"
import { lookupStaffForAttendance } from "@/lib/db"
import { sendBioDataSubmittedEmail } from "@/lib/brevo"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const staffUid = (body.staff_uid || body.staff_id || "").trim()
    const email = (body.email || "").trim().toLowerCase()

    if (!staffUid) {
      return NextResponse.json({ error: "Staff Reference ID is required." }, { status: 400 })
    }

    const record = await lookupStaffForAttendance(staffUid)
    if (!record) {
      return NextResponse.json({ error: "Personnel record not found matching this reference." }, { status: 404 })
    }

    if (email && record.email && record.email.toLowerCase() !== email) {
      return NextResponse.json({ error: "Provided email address does not match this personnel profile." }, { status: 400 })
    }

    const targetEmail = record.email || email
    if (!targetEmail) {
      return NextResponse.json({ error: "No email address found for this personnel." }, { status: 400 })
    }

    const origin = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || "https://tr3-g.com.ng"
    const res = await sendBioDataSubmittedEmail({
      toEmail: targetEmail,
      toName: `${record.first_name} ${record.last_name}`,
      staffUid: record.staff_uid,
      designation: record.designation,
      department: record.department,
      workstation: record.workstation,
      baseUrl: origin,
    })

    if (!res.success) {
      return NextResponse.json({ error: res.error || "Failed to dispatch email." }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: `Confirmation email with guarantor form link has been resent to ${targetEmail}`,
    })
  } catch (error: any) {
    console.error("Public BioData resend error:", error)
    return NextResponse.json({ error: error.message || "Failed to resend confirmation email." }, { status: 500 })
  }
}
