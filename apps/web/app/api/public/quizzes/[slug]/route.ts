import { NextResponse } from "next/server"
import { getPublicQuiz } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const quiz = await getPublicQuiz((await params).slug)
    return quiz
      ? NextResponse.json(quiz, { headers: { "Cache-Control": "no-store" } })
      : NextResponse.json({ error: "This quiz is unavailable." }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "Unable to load this quiz." }, { status: 500 })
  }
}
