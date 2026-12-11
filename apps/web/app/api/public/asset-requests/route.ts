import { NextRequest, NextResponse } from "next/server"
import { createAssetRequest, lookupStaffForAttendance } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const staffUid = request.nextUrl.searchParams.get("staff_uid")?.trim()
  if (!staffUid) return NextResponse.json({ error: "Staff ID is required" }, { status: 400 })
  try {
    const staff = await lookupStaffForAttendance(staffUid)
    if (!staff) return NextResponse.json({ error: "No staff record matches this Staff ID." }, { status: 404 })
    return NextResponse.json({
      staff: {
        staff_uid: staff.staff_uid,
        name: `${staff.first_name} ${staff.last_name} ${staff.other_name || ""}`.trim(),
        designation: staff.designation || "",
        department: staff.department || "",
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to look up staff" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (!body.staff_uid?.trim() || !body.device_name?.trim() || !body.collection_date || !body.device_condition || !body.collector_name?.trim()) {
      return NextResponse.json({ error: "Staff ID, device name, collection date, condition, and collecting person's name are required." }, { status: 400 })
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(body.collection_date)) || Number.isNaN(Date.parse(`${body.collection_date}T00:00:00Z`))) {
      return NextResponse.json({ error: "Please provide a valid collection date." }, { status: 400 })
    }
    if (!Array.isArray(body.image_urls) || body.image_urls.length !== 3 || body.image_urls.some((url: unknown) => typeof url !== "string" || !url.trim())) {
      return NextResponse.json({ error: "Please provide exactly three device images." }, { status: 400 })
    }
    if (typeof body.collector_signature !== "string" || !body.collector_signature.startsWith("data:image/png;base64,")) {
      return NextResponse.json({ error: "The collecting person's signature is required." }, { status: 400 })
    }
    if (body.collector_signature.length > 500_000) return NextResponse.json({ error: "Signature image is too large. Please sign again." }, { status: 400 })
    const item = await createAssetRequest({
      staff_uid: String(body.staff_uid), staff_name: "", designation: "", department: "",
      device_name: String(body.device_name), description: String(body.description || ""),
      image_urls: body.image_urls, collection_date: String(body.collection_date),
      device_condition: String(body.device_condition), collector_name: String(body.collector_name),
      collector_signature: body.collector_signature,
    })
    return NextResponse.json({ id: item.id, status: item.status }, { status: 201 })
  } catch (error: any) {
    const status = error.message === "Staff record not found" ? 404 : 500
    return NextResponse.json({ error: error.message || "Failed to submit asset request" }, { status })
  }
}
