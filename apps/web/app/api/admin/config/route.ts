import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getAllSystemConfigs, setSystemConfig, logAudit } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  try {
    const configs = await getAllSystemConfigs()
    return NextResponse.json(configs)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to load system configuration" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 })
  }

  const isAdmin = user.role === "admin" || (user.role as string) === "superadmin"
  if (!isAdmin && !user.permissions?.update) {
    return NextResponse.json(
      { error: "Access denied. Admin update permissions required." },
      { status: 403 }
    )
  }

  try {
    const body = await request.json()
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload format" }, { status: 400 })
    }

    const updatedKeys: string[] = []

    for (const [key, value] of Object.entries(body)) {
      await setSystemConfig(key, value, "", user.full_name || user.username)
      updatedKeys.push(key)
    }

    try {
      await logAudit({
        actor_id: user.id || user.username,
        actor_name: user.full_name || user.username,
        actor_role: user.role,
        action: "UPDATE",
        resource: "system_config",
        resource_id: updatedKeys.join(", "),
        details: `Updated system configuration keys: ${updatedKeys.join(", ")}`,
        status: "success",
      })
    } catch (auditErr) {
      console.warn("Failed to create audit log for config update:", auditErr)
    }

    const latest = await getAllSystemConfigs()
    return NextResponse.json({
      success: true,
      message: "System configuration updated successfully",
      configs: latest,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update system configuration" },
      { status: 500 }
    )
  }
}
