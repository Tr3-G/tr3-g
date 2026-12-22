import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { createQuizQuestion, getQuizById, getQuizQuestions } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

async function isAdmin() {
  return (await getCurrentUser())?.role === "admin"
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const { id } = await params
    if (!(await getQuizById(id))) return NextResponse.json({ error: "Quiz not found." }, { status: 404 })
    return NextResponse.json(await getQuizQuestions(id), { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "Unable to load quiz questions." }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const { id } = await params
    if (!(await getQuizById(id))) return NextResponse.json({ error: "Quiz not found." }, { status: 404 })
    const body = await request.json()
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : ""
    const questionType = body.question_type === "theory" ? "theory" : "objective"
    const options = Array.isArray(body.options) ? body.options.map((option: unknown) => typeof option === "string" ? option.trim() : "").filter(Boolean).slice(0, 8) : []
    const correctOptionIndex = Number(body.correct_option_index)
    const points = Number(body.points)
    if (!prompt || prompt.length > 2000) return NextResponse.json({ error: "Enter a question of 1 to 2,000 characters." }, { status: 400 })
    if (!Number.isInteger(points) || points < 1 || points > 100) return NextResponse.json({ error: "Points must be a whole number from 1 to 100." }, { status: 400 })
    if (questionType === "objective" && (options.length < 2 || !Number.isInteger(correctOptionIndex) || correctOptionIndex < 0 || correctOptionIndex >= options.length)) {
      return NextResponse.json({ error: "Objective questions need at least two options and one correct answer." }, { status: 400 })
    }
    return NextResponse.json(await createQuizQuestion(id, {
      question_type: questionType,
      prompt,
      options: questionType === "objective" ? options : [],
      correct_option_index: questionType === "objective" ? correctOptionIndex : -1,
      points,
    }), { status: 201 })
  } catch {
    return NextResponse.json({ error: "Unable to save question." }, { status: 500 })
  }
}
