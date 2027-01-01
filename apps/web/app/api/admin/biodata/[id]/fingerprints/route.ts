import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser, hasPermission } from "@/lib/auth"
import {
  deleteBioDataFingerprintEnrollment,
  getBioDataById,
  getBioDataFingerprintEnrollments,
  saveBioDataFingerprintEnrollment,
} from "@/lib/db"

async function authorizeFingerprintManagement() {
  const user = await getCurrentUser()
  if (!user) return { error: NextResponse.json({ error: "Authentication required" }, { status: 401 }) }
  if (user.role !== "admin" && !hasPermission(user, "update")) {
    return { error: NextResponse.json({ error: "Permission denied" }, { status: 403 }) }
  }
  return { user }
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await authorizeFingerprintManagement()
  if (access.error) return access.error
  const { id } = await params
  try {
    const bio = await getBioDataById(id)
    if (!bio) return NextResponse.json({ error: "Personnel record not found" }, { status: 404 })
    return NextResponse.json(await getBioDataFingerprintEnrollments(id))
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to load fingerprints" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await authorizeFingerprintManagement()
  if (access.error) return access.error
  const { id } = await params
  try {
    const body = await request.json()
    const fingerSlot = Number(body?.finger_slot)
    const label = typeof body?.label === "string" ? body.label.trim() : ""
    const sample = typeof body?.sample === "string" ? body.sample : ""
    if (!Number.isInteger(fingerSlot) || fingerSlot < 1 || fingerSlot > 4) {
      return NextResponse.json({ error: "Choose a finger slot from 1 to 4" }, { status: 400 })
    }
    if (!label || label.length > 60) {
      return NextResponse.json({ error: "Finger label must be between 1 and 60 characters" }, { status: 400 })
    }
    if (sample.length < 100 || sample.length > 1_500_000 || !/^[A-Za-z0-9_-]+$/.test(sample)) {
      return NextResponse.json({ error: "Fingerprint capture is invalid or too large" }, { status: 400 })
    }
    const bio = await getBioDataById(id)
    if (!bio) return NextResponse.json({ error: "Personnel record not found" }, { status: 404 })
    const enrollment = await saveBioDataFingerprintEnrollment(id, fingerSlot, label, sample)
    return NextResponse.json(enrollment, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save fingerprint"
    return NextResponse.json({ error: message }, { status: message.includes("ENCRYPTION_KEY") || message.includes("storage is not configured") ? 503 : 400 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const access = await authorizeFingerprintManagement()
  if (access.error) return access.error
  const { id } = await params
  const fingerSlot = Number(request.nextUrl.searchParams.get("slot"))
  if (!Number.isInteger(fingerSlot) || fingerSlot < 1 || fingerSlot > 4) {
    return NextResponse.json({ error: "Choose a finger slot from 1 to 4" }, { status: 400 })
  }
  try {
    const bio = await getBioDataById(id)
    if (!bio) return NextResponse.json({ error: "Personnel record not found" }, { status: 404 })
    const deleted = await deleteBioDataFingerprintEnrollment(id, fingerSlot)
    if (!deleted) return NextResponse.json({ error: "Fingerprint enrollment not found" }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to delete fingerprint" }, { status: 500 })
  }
}
