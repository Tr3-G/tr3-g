import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getPayrollApplication } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  if (user.role !== "admin") return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const application = await getPayrollApplication((await params).id)
    return application
      ? NextResponse.json(application, { headers: { "Cache-Control": "no-store" } })
      : NextResponse.json({ error: "Payroll application not found." }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "Unable to load payroll application." }, { status: 500 })
  }
}
