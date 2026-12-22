"use client"

import * as React from "react"
import Link from "next/link"
import { Check, Copy, ExternalLink, Plus, RefreshCw, Trash2 } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

type Quiz = { id: string; title: string; slug: string; description: string; active: boolean; question_count: number; submission_count: number }
type Question = { id: string; question_type: "objective" | "theory"; prompt: string; options: string[]; correct_option_index: number; points: number; active: boolean }
type Submission = { id: string; full_name: string; email: string; score: number; total_points: number; percentage: number; grading_status: "graded" | "pending_review"; submitted_at: string }

const inputClass = "w-full rounded-md border rule bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"

export default function AdminQuizzesPage() {
  const { isAdmin, loading: authLoading } = useAdminAuth()
  const [quizzes, setQuizzes] = React.useState<Quiz[]>([])
  const [selected, setSelected] = React.useState<Quiz | null>(null)
  const [questions, setQuestions] = React.useState<Question[]>([])
  const [submissions, setSubmissions] = React.useState<Submission[]>([])
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [questionType, setQuestionType] = React.useState<"objective" | "theory">("objective")
  const [prompt, setPrompt] = React.useState("")
  const [optionsText, setOptionsText] = React.useState("Option A\nOption B")
  const [correctIndex, setCorrectIndex] = React.useState("0")
  const [points, setPoints] = React.useState("1")
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const [notice, setNotice] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [origin, setOrigin] = React.useState("")

  React.useEffect(() => setOrigin(window.location.origin), [])

  async function loadQuizzes() {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/admin/quizzes", { cache: "no-store" })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to load quizzes.")
      setQuizzes(Array.isArray(body) ? body : [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load quizzes.")
    } finally {
      setLoading(false)
    }
  }

  async function openQuiz(quiz: Quiz) {
    setSelected(quiz)
    setError("")
    try {
      const response = await fetch("/api/admin/quizzes/" + quiz.id, { cache: "no-store" })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to load this quiz.")
      setSelected(body.quiz)
      setQuestions(body.questions || [])
      setSubmissions(body.submissions || [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load this quiz.")
    }
  }

  React.useEffect(() => { if (isAdmin) void loadQuizzes(); else if (!authLoading) setLoading(false) }, [isAdmin, authLoading])

  async function createQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setNotice("")
    try {
      const response = await fetch("/api/admin/quizzes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, description }) })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to create quiz.")
      setTitle("")
      setDescription("")
      setNotice("Quiz created as a separate draft. Its questions and submissions stay separate from other quizzes.")
      await loadQuizzes()
      await openQuiz(body)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create quiz.")
    } finally {
      setSaving(false)
    }
  }

  async function addQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const options = questionType === "objective" ? optionsText.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) : []
    setSaving(true)
    setError("")
    try {
      const response = await fetch("/api/admin/quizzes/" + selected.id + "/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question_type: questionType, prompt, options, correct_option_index: Number(correctIndex), points: Number(points) }) })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to add question.")
      setPrompt("")
      setQuestions((current) => [...current, body])
      setNotice("Question added to this quiz only.")
      await loadQuizzes()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add question.")
    } finally {
      setSaving(false)
    }
  }

  async function toggleQuiz() {
    if (!selected) return
    setSaving(true)
    setError("")
    try {
      const response = await fetch("/api/admin/quizzes/" + selected.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !selected.active }) })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to update quiz.")
      setSelected(body)
      setQuizzes((current) => current.map((quiz) => quiz.id === body.id ? { ...quiz, ...body } : quiz))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update quiz.")
    } finally {
      setSaving(false)
    }
  }

  async function toggleQuestion(question: Question) {
    if (!selected) return
    const response = await fetch("/api/admin/quizzes/" + selected.id + "/questions/" + question.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !question.active }) })
    const body = await response.json()
    if (!response.ok) { setError(body.error || "Unable to update question."); return }
    setQuestions((current) => current.map((item) => item.id === question.id ? body : item))
    await loadQuizzes()
  }

  async function removeQuestion(question: Question) {
    if (!selected || !window.confirm("Remove this question from this quiz? Existing submissions will remain saved.")) return
    const response = await fetch("/api/admin/quizzes/" + selected.id + "/questions/" + question.id, { method: "DELETE" })
    const body = await response.json()
    if (!response.ok) { setError(body.error || "Unable to remove question."); return }
    setQuestions((current) => current.filter((item) => item.id !== question.id))
    await loadQuizzes()
  }

  async function copyPublicLink() {
    if (!selected) return
    try {
      await navigator.clipboard.writeText(origin + "/quiz/" + selected.slug)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setError("Unable to copy the public quiz link.")
    }
  }

  if (!authLoading && !isAdmin) return <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">Quiz administration is restricted to administrators.</div>

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b rule pb-5">
        <div><p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)]">ASSESSMENTS</p><h1 className="mt-1 font-display text-3xl font-bold">Forms &amp; Quizzes</h1><p className="mt-1 text-sm text-[var(--muted-custom)]">Create separate quizzes with their own questions, public links, and submissions.</p></div>
        <button onClick={() => void loadQuizzes()} disabled={loading} className="inline-flex items-center gap-2 rounded-md border rule px-3 py-2 text-xs disabled:opacity-50"><RefreshCw className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />Refresh</button>
      </header>
      {error && <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
      {notice && <p role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">{notice}</p>}

      <section className="rounded-xl border rule bg-[var(--surface)] p-4 sm:p-5">
        <h2 className="font-display text-lg font-semibold">Create a new quiz</h2>
        <p className="mt-1 text-xs text-[var(--muted-custom)]">Each quiz has its own question set and submissions. Creating a quiz won’t change an existing quiz.</p>
        <form onSubmit={createQuiz} className="mt-4 grid gap-3 md:grid-cols-[1fr_2fr_auto]">
          <input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={120} placeholder="Quiz title" className={inputClass} />
          <input value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} placeholder="Description and instructions" className={inputClass} />
          <button disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--brass)] px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"><Plus className="h-4 w-4" />Create quiz</button>
        </form>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(240px,0.75fr)_minmax(0,1.7fr)]">
        <section className="overflow-hidden rounded-xl border rule bg-[var(--surface)]">
          <div className="border-b rule px-4 py-3"><h2 className="font-display font-semibold">Your quizzes</h2></div>
          {loading ? <p className="p-5 text-sm text-[var(--muted-custom)]">Loading quizzes…</p> : quizzes.length === 0 ? <p className="p-5 text-sm text-[var(--muted-custom)]">No quizzes yet. Create one above.</p> : <div className="divide-y divide-[var(--border)]">{quizzes.map((quiz) => <button key={quiz.id} onClick={() => void openQuiz(quiz)} className={"w-full p-4 text-left transition hover:bg-[var(--surface-2)] " + (selected?.id === quiz.id ? "bg-[var(--surface-2)]" : "")}><div className="flex items-start justify-between gap-2"><span className="font-semibold">{quiz.title}</span><span className={quiz.active ? "rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] uppercase text-emerald-400" : "rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] uppercase text-amber-400"}>{quiz.active ? "Published" : "Draft"}</span></div><p className="mt-2 text-xs text-[var(--muted-custom)]">{quiz.question_count} questions · {quiz.submission_count} submissions</p></button>)}</div>}
        </section>

        <section className="min-w-0 rounded-xl border rule bg-[var(--surface)] p-4 sm:p-5">
          {!selected ? <div className="py-12 text-center text-sm text-[var(--muted-custom)]">Select a quiz to manage its questions and submissions.</div> : <>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b rule pb-4">
              <div><p className="font-mono text-[10px] uppercase tracking-widest text-[var(--brass)]">Separate quiz</p><h2 className="mt-1 font-display text-2xl font-bold">{selected.title}</h2><p className="mt-1 text-sm text-[var(--muted-custom)]">{selected.description || "No description."}</p></div>
              <button onClick={() => void toggleQuiz()} disabled={saving || (!selected.active && !questions.some((question) => question.active))} className="rounded-md border rule px-3 py-2 text-xs disabled:opacity-50">{selected.active ? "Unpublish" : "Publish"}</button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border rule bg-[var(--bg)] p-3"><ExternalLink className="h-4 w-4 text-[var(--brass)]" /><Link href={"/quiz/" + selected.slug} target="_blank" className="min-w-0 flex-1 break-all font-mono text-xs text-[var(--ink)]">{origin}/quiz/{selected.slug}</Link><button onClick={() => void copyPublicLink()} className="inline-flex items-center gap-1.5 rounded border rule px-2.5 py-1.5 text-xs">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "Copied" : "Copy link"}</button></div>

            <form onSubmit={addQuestion} className="mt-5 space-y-3 rounded-lg border rule p-4">
              <h3 className="font-semibold">Add a question to {selected.title}</h3>
              <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} required maxLength={2000} rows={3} placeholder="Question prompt" className={inputClass} />
              <div className="grid gap-3 sm:grid-cols-3">
                <select value={questionType} onChange={(event) => setQuestionType(event.target.value as "objective" | "theory")} className={inputClass}><option value="objective">Objective</option><option value="theory">Theory</option></select>
                <input type="number" min="1" max="100" value={points} onChange={(event) => setPoints(event.target.value)} aria-label="Points" className={inputClass} />
                {questionType === "objective" && <input type="number" min="0" max="7" value={correctIndex} onChange={(event) => setCorrectIndex(event.target.value)} aria-label="Correct option number, starting from zero" title="Correct option number, starting from zero" className={inputClass} />}
              </div>
              {questionType === "objective" && <><textarea value={optionsText} onChange={(event) => setOptionsText(event.target.value)} rows={4} placeholder="One answer option per line" className={inputClass} /><p className="text-xs text-[var(--muted-custom)]">Correct option is zero-based: 0 is the first option, 1 is the second.</p></>}
              <button disabled={saving} className="inline-flex items-center gap-2 rounded-md bg-[var(--brass)] px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"><Plus className="h-4 w-4" />Add question</button>
            </form>

            <div className="mt-5 space-y-2">
              <h3 className="font-semibold">Questions ({questions.length})</h3>
              {questions.length === 0 ? <p className="rounded-lg border rule p-4 text-sm text-[var(--muted-custom)]">This quiz has no questions yet.</p> : questions.map((question, index) => <article key={question.id} className="rounded-lg border rule p-3"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs text-[var(--muted-custom)]">Question {index + 1} · {question.question_type} · {question.points} point(s)</p><p className="mt-1 whitespace-pre-wrap text-sm">{question.prompt}</p>{question.question_type === "objective" && <ol className="mt-2 list-inside list-[upper-alpha] text-xs text-[var(--muted-custom)]">{question.options.map((option, optionIndex) => <li key={question.id + "-" + optionIndex} className={optionIndex === question.correct_option_index ? "font-semibold text-emerald-400" : ""}>{option}</li>)}</ol>}</div><div className="flex shrink-0 gap-1"><button onClick={() => void toggleQuestion(question)} className="rounded border rule px-2 py-1 text-[10px]">{question.active ? "Active" : "Hidden"}</button><button onClick={() => void removeQuestion(question)} aria-label="Delete question" className="rounded border rule p-1.5 text-red-400"><Trash2 className="h-3.5 w-3.5" /></button></div></div></article>)}
            </div>

            <div className="mt-6 border-t rule pt-5">
              <h3 className="font-semibold">Submissions ({submissions.length})</h3>
              {submissions.length === 0 ? <p className="mt-2 text-sm text-[var(--muted-custom)]">No submissions for this quiz yet.</p> : <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead><tr className="border-b rule text-[var(--muted-custom)]"><th className="p-2">Participant</th><th className="p-2">Email</th><th className="p-2">Score</th><th className="p-2">Result</th><th className="p-2">Submitted</th></tr></thead><tbody>{submissions.map((submission) => <tr key={submission.id} className="border-b rule"><td className="p-2">{submission.full_name}</td><td className="p-2">{submission.email}</td><td className="p-2">{submission.score}/{submission.total_points}</td><td className="p-2">{submission.grading_status === "pending_review" ? "Pending theory review" : submission.percentage + "%"}</td><td className="p-2">{new Date(submission.submitted_at).toLocaleString()}</td></tr>)}</tbody></table></div>}
            </div>
          </>}
        </section>
      </div>
    </div>
  )
}
