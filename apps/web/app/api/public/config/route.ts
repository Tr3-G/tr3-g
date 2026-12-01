import { NextResponse } from "next/server"
import { getSystemConfig } from "@/lib/db"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET() {
  try {
    const [
      createEnabled,
      editEnabled,
      createNotice,
      editNotice,
      recruitmentEnabled,
      recruitmentNotice,
      careersEnabled,
      careersNotice,
      attendanceEnabled,
      attendanceNotice,
      reportsEnabled,
      reportsNotice,
      guarantorEnabled,
      guarantorNotice,
    ] = await Promise.all([
      getSystemConfig<boolean>("public_biodata_create_enabled", true),
      getSystemConfig<boolean>("public_biodata_edit_enabled", true),
      getSystemConfig<string>(
        "public_biodata_create_notice",
        "Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator."
      ),
      getSystemConfig<string>(
        "public_biodata_edit_notice",
        "BioData self-service portal is currently unavailable at the moment. Please contact the administrator."
      ),
      getSystemConfig<boolean>("public_recruitment_enabled", true),
      getSystemConfig<string>(
        "public_recruitment_notice",
        "Recruitment and open application submissions are currently unavailable or paused at the moment. Please check back later."
      ),
      getSystemConfig<boolean>("public_careers_enabled", true),
      getSystemConfig<string>(
        "public_careers_notice",
        "Our careers portal is currently undergoing updates and not accepting open applications at the moment. Please check back soon."
      ),
      getSystemConfig<boolean>("public_attendance_enabled", true),
      getSystemConfig<string>(
        "public_attendance_notice",
        "Staff attendance clock-in and clock-out is currently unavailable or closed at the moment. Please contact your Operations supervisor."
      ),
      getSystemConfig<boolean>("public_reports_enabled", true),
      getSystemConfig<string>(
        "public_reports_notice",
        "Staff incident and handover report submission is currently unavailable at the moment. Please reach out to administrative dispatch directly."
      ),
      getSystemConfig<boolean>("public_guarantor_enabled", true),
      getSystemConfig<string>(
        "public_guarantor_notice",
        "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."
      ),
    ])

    const toBool = (val: any) => val === true || val === "true"

    return NextResponse.json({
      public_biodata_create_enabled: toBool(createEnabled),
      public_biodata_edit_enabled: toBool(editEnabled),
      public_biodata_create_notice: typeof createNotice === "string" ? createNotice : String(createNotice || ""),
      public_biodata_edit_notice: typeof editNotice === "string" ? editNotice : String(editNotice || ""),
      public_recruitment_enabled: toBool(recruitmentEnabled),
      public_recruitment_notice: typeof recruitmentNotice === "string" ? recruitmentNotice : String(recruitmentNotice || ""),
      public_careers_enabled: toBool(careersEnabled),
      public_careers_notice: typeof careersNotice === "string" ? careersNotice : String(careersNotice || ""),
      public_attendance_enabled: toBool(attendanceEnabled),
      public_attendance_notice: typeof attendanceNotice === "string" ? attendanceNotice : String(attendanceNotice || ""),
      public_reports_enabled: toBool(reportsEnabled),
      public_reports_notice: typeof reportsNotice === "string" ? reportsNotice : String(reportsNotice || ""),
      public_guarantor_enabled: toBool(guarantorEnabled),
      public_guarantor_notice: typeof guarantorNotice === "string" ? guarantorNotice : String(guarantorNotice || ""),
    })
  } catch (error: any) {
    console.error("Public config fetch error:", error)
    return NextResponse.json({
      public_biodata_create_enabled: true,
      public_biodata_edit_enabled: true,
      public_biodata_create_notice: "Public BioData enrollment is currently unavailable or closed at the moment.",
      public_biodata_edit_notice: "BioData self-service portal is currently unavailable at the moment.",
      public_recruitment_enabled: true,
      public_recruitment_notice: "Recruitment forms are currently unavailable at the moment.",
      public_careers_enabled: true,
      public_careers_notice: "Careers portal is currently unavailable at the moment.",
      public_attendance_enabled: true,
      public_attendance_notice: "Staff attendance clock-in is currently unavailable at the moment.",
      public_reports_enabled: true,
      public_reports_notice: "Staff report submission is currently unavailable at the moment.",
      public_guarantor_enabled: true,
      public_guarantor_notice: "Guarantor attestation form submission is currently unavailable at the moment.",
    })
  }
}
