"use client"

import * as React from "react"

type QuizQuestion = { id: string; question_type: "objective" | "theory"; prompt: string; options: string[]; points: number }
type PublicQuiz = { id: string; title: string; description: string; questions: QuizQuestion[] }
type QuizResult = { score: number; total_points: number; percentage: number; grading_status: "graded" | "pending_review" }
const inputClass = "w-full rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"

export default function PublicQuizForm({ slug }: { slug: string }) {
  const [quiz, setQuiz] = React.useState<PublicQuiz | null>(null)
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const [result, setResult] = React.useState<QuizResult | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    let alive = true
    fetch("/api/public/quizzes/" + encodeURIComponent(slug), { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.error || "This quiz is unavailable.")
        if (alive) setQuiz(body)
      })
      .catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : "Unable to load this quiz.") })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [slug])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!quiz) return
    setSubmitting(true)
    setError("")
    const formData = new FormData(event.currentTarget)
    try {
      const response = await fetch("/api/public/quizzes/" + encodeURIComponent(slug) + "/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: formData.get("full_name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          answers,
        }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to submit this quiz.")
      setResult(body.result)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit this quiz.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-10 text-[var(--ink)] sm:px-6">
      <div className="mx-auto max-w-3xl">
        {loading ? <p className="p-8 text-center text-sm text-[var(--muted-custom)]">Loading quiz…</p> : error && !quiz ? <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">{error}</div> : quiz && <>
          <header className="mb-7 border-b rule pb-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)]">TR3-G ASSESSMENT</p>
            <h1 className="mt-2 font-display text-3xl font-bold">{quiz.title}</h1>
            {quiz.description && <p className="mt-2 text-sm leading-6 text-[var(--muted-custom)]">{quiz.description}</p>}
            {!result && <p className="mt-3 text-xs text-[var(--muted-custom)]">{quiz.questions.length} questions · Objective questions are marked automatically; theory responses are reviewed by an administrator.</p>}
          </header>
          {result ? <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6"><h2 className="font-display text-xl font-semibold">Your submission was received</h2>{result.grading_status === "pending_review" ? <p className="mt-2 text-sm text-[var(--muted-custom)]">Your score is pending review of written responses.</p> : <p className="mt-2 text-sm text-[var(--muted-custom)]">Score: {result.score} / {result.total_points} ({result.percentage}%).</p>}</section> : <form onSubmit={submit} className="space-y-5">
            <section className="grid gap-4 rounded-xl border rule bg-[var(--surface)] p-5 sm:grid-cols-2">
              <label className="block text-sm">Full name <span className="text-red-400">*</span><input name="full_name" required maxLength={160} className={inputClass} /></label>
              <label className="block text-sm">Email address <span className="text-red-400">*</span><input name="email" type="email" required maxLength={254} className={inputClass} /></label>
              <label className="block text-sm sm:col-span-2">Phone number<input name="phone" type="tel" maxLength={40} className={inputClass} /></label>
            </section>
            {quiz.questions.map((question, index) => <fieldset key={question.id} className="rounded-xl border rule bg-[var(--surface)] p-5">
              <legend className="px-2 font-mono text-xs text-[var(--muted-custom)]">QUESTION {index + 1} · {question.points} POINT{question.points === 1 ? "" : "S"}</legend>
              <p className="mb-4 whitespace-pre-wrap font-medium">{question.prompt}</p>
              {question.question_type === "objective" ? <div className="space-y-2">{question.options.map((option, optionIndex) => <label key={question.id + "-" + optionIndex} className="flex cursor-pointer items-start gap-3 rounded-md border rule p-3 text-sm hover:border-[var(--brass)]"><input type="radio" name={"required-" + question.id} value={String(optionIndex)} required checked={answers[question.id] === String(optionIndex)} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} className="mt-1 accent-[var(--brass)]" /><span>{option}</span></label>)}</div> : <textarea required rows={5} value={answers[question.id] || ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} placeholder="Write your response…" className={inputClass} />}
            </fieldset>)}
            {error && <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
            <button disabled={submitting} className="rounded-md bg-[var(--brass)] px-5 py-3 text-sm font-semibold text-black disabled:opacity-50">{submitting ? "Submitting…" : "Submit quiz"}</button>
          </form>}
        </>}
      </div>
    </main>
  )
}
