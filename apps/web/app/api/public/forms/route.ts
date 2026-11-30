import { NextResponse } from "next/server"
import { getRecruitmentForms, getSystemConfig } from "@/lib/db"

export async function GET() {
  const recruitmentEnabled = await getSystemConfig("public_recruitment_enabled", true)
  if (!recruitmentEnabled) {
    return NextResponse.json([])
  }
  const forms = await getRecruitmentForms(false)
  return NextResponse.json(forms)
}
