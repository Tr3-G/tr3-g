import { NextRequest, NextResponse } from "next/server"
import { submitQuiz } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const body = await request.json()
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : ""
    const email = typeof body.email === "string" ? body.email.trim() : ""
    const phone = typeof body.phone === "string" ? body.phone.trim() : ""
    if (!fullName || fullName.length > 160) return NextResponse.json({ error: "Enter your full name." }, { status: 400 })
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
    if (phone.length > 40) return NextResponse.json({ error: "Phone number is too long." }, { status: 400 })
    if (!body.answers || typeof body.answers !== "object" || Array.isArray(body.answers)) return NextResponse.json({ error: "Quiz answers are required." }, { status: 400 })
    const result = await submitQuiz((await params).slug, { full_name: fullName, email, phone }, body.answers as Record<string, unknown>)
    return result
      ? NextResponse.json({ success: true, result }, { status: 201, headers: { "Cache-Control": "no-store" } })
      : NextResponse.json({ error: "This quiz is unavailable." }, { status: 404 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit quiz."
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
