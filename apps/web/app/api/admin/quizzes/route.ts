import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { createQuiz, getQuizzes } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

async function isAdmin() {
  return (await getCurrentUser())?.role === "admin"
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    return NextResponse.json(await getQuizzes(), { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "Unable to load quizzes." }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const body = await request.json()
    const title = typeof body.title === "string" ? body.title.trim() : ""
    const description = typeof body.description === "string" ? body.description.trim() : ""
    if (!title || title.length > 120) return NextResponse.json({ error: "Enter a quiz title of 1 to 120 characters." }, { status: 400 })
    if (description.length > 1000) return NextResponse.json({ error: "Quiz description must be 1,000 characters or fewer." }, { status: 400 })
    return NextResponse.json(await createQuiz({ title, description }), { status: 201 })
  } catch {
    return NextResponse.json({ error: "Unable to create quiz." }, { status: 500 })
  }
}
