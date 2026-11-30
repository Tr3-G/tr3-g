import { NextResponse } from "next/server"
import { getSystemConfig } from "@/lib/db"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function GET() {
  try {
    const [createEnabled, editEnabled, createNotice, editNotice] = await Promise.all([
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
    ])

    return NextResponse.json({
      public_biodata_create_enabled: Boolean(createEnabled),
      public_biodata_edit_enabled: Boolean(editEnabled),
      public_biodata_create_notice: createNotice,
      public_biodata_edit_notice: editNotice,
    })
  } catch (error: any) {
    console.error("Public config fetch error:", error)
    return NextResponse.json({
      public_biodata_create_enabled: true,
      public_biodata_edit_enabled: true,
      public_biodata_create_notice: "Public BioData enrollment is currently unavailable or closed at the moment.",
      public_biodata_edit_notice: "BioData self-service portal is currently unavailable at the moment.",
    })
  }
}
