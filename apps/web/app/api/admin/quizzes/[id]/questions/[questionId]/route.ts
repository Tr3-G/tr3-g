import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { deleteQuizQuestion, setQuizQuestionActive } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

async function isAdmin() {
  return (await getCurrentUser())?.role === "admin"
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string; questionId: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const { id, questionId } = await params
    const body = await request.json()
    if (typeof body.active !== "boolean") return NextResponse.json({ error: "Active must be true or false." }, { status: 400 })
    const question = await setQuizQuestionActive(id, questionId, body.active)
    return question ? NextResponse.json(question) : NextResponse.json({ error: "Question not found." }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "Unable to update this question." }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; questionId: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
  try {
    const { id, questionId } = await params
    const deleted = await deleteQuizQuestion(id, questionId)
    return deleted ? NextResponse.json({ success: true }) : NextResponse.json({ error: "Question not found." }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "Unable to delete this question." }, { status: 500 })
  }
}
