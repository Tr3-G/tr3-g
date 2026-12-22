import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { getQuizById, getQuizQuestions, getQuizSubmissions, setQuizActive } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

async function isAdmin() {
  return (await getCurrentUser())?.role === "admin"
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const { id } = await params
    const quiz = await getQuizById(id)
    if (!quiz) return NextResponse.json({ error: "Quiz not found." }, { status: 404 })
    const [questions, submissions] = await Promise.all([getQuizQuestions(id), getQuizSubmissions(id)])
    return NextResponse.json({ quiz, questions, submissions }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "Unable to load this quiz." }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const { id } = await params
    const body = await request.json()
    if (typeof body.active !== "boolean") return NextResponse.json({ error: "Active must be true or false." }, { status: 400 })
    if (body.active && (await getQuizQuestions(id, true)).length === 0) {
      return NextResponse.json({ error: "Add at least one active question before publishing this quiz." }, { status: 400 })
    }
    const quiz = await setQuizActive(id, body.active)
    return quiz ? NextResponse.json(quiz) : NextResponse.json({ error: "Quiz not found." }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "Unable to update this quiz." }, { status: 500 })
  }
}
