import { NextRequest, NextResponse } from "next/server"
import { lookupStaffForAttendance, getGuarantorsByStaffUid, getSystemConfig } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const guarantorEnabled = await getSystemConfig<boolean>("public_guarantor_enabled", true)
    if (!guarantorEnabled) {
      const notice = await getSystemConfig<string>(
        "public_guarantor_notice",
        "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."
      )
      return NextResponse.json({ exists: false, error: notice }, { status: 403 })
    }

    const searchParams = request.nextUrl.searchParams
    const staffUid = (searchParams.get("staff_uid") || searchParams.get("staff_id") || "").trim()

    if (!staffUid) {
      return NextResponse.json({ exists: false, error: "Staff ID is required" }, { status: 400 })
    }

    const staff = await lookupStaffForAttendance(staffUid)
    if (!staff) {
      return NextResponse.json({
        exists: false,
        message: "No staff record found matching this Staff ID",
      })
    }

    const guarantors = await getGuarantorsByStaffUid(staff.staff_uid)

    return NextResponse.json({
      exists: true,
      staff_uid: staff.staff_uid,
      staff_name: `${staff.first_name} ${staff.last_name}`,
      designation: staff.designation || "Staff Member",
      department: staff.department || "Operations",
      workstation: staff.workstation || "",
      guarantors_count: guarantors.length,
    })
  } catch (error: any) {
    console.error("Guarantor lookup error:", error)
    return NextResponse.json({ error: error.message || "Failed to lookup staff" }, { status: 500 })
  }
}
