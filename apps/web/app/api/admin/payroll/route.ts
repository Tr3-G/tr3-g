import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getPayrollApplicationSummaries } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (user.role !== "admin") return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    return NextResponse.json(await getPayrollApplicationSummaries(), { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "Unable to load payroll applications." }, { status: 500 })
  }
}
