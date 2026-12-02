"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowRight, Loader2, Lock, Mail, User } from "lucide-react"

export default function MediaPortalLoginPage() {
  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [name, setName] = React.useState("")
  const [passcode, setPasscode] = React.useState("")
  const [showPasscode, setShowPasscode] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/media/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim(),
          passcode: passcode.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.error?.toLowerCase().includes("passcode")) {
          setShowPasscode(true)
        }
        throw new Error(data.error || "Sign in failed")
      }
      router.push("/media")
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Unable to authenticate media staff")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-4 py-12 text-[var(--ink)]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link href="/" className="inline-flex items-center justify-center">
            <img src="/img/tr3-g.webp" alt="TR3-G Innovations" className="h-11 w-auto" />
          </Link>
          <div>
            <span className="inline-block rounded-full border border-[var(--brass)]/35 bg-[var(--brass)]/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[var(--brass)] font-bold">
              TR3-G Media Studio Portal
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-[var(--ink)]">
              Media Staff Sign In
            </h1>
            <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
              Restricted strictly to registered TR3-G Media Staff personnel.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border rule-strong bg-[var(--surface)] p-6 sm:p-8 shadow-2xl space-y-5"
        >
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 font-mono text-xs text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1.5">
              Registered Media Staff Email *
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-custom)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="media.editor@tr3-g.com.ng"
                className="w-full rounded-md border rule bg-[var(--bg)] pl-10 pr-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1.5">
              Registered Full Name *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-custom)]" />
              <input
                type="text"
                required={!showPasscode}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Exact name recorded by Admin"
                className="w-full rounded-md border rule bg-[var(--bg)] pl-10 pr-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          {showPasscode ? (
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1.5">
                Access Passcode (if assigned)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-custom)]" />
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter assigned passcode"
                  className="w-full rounded-md border rule bg-[var(--bg)] pl-10 pr-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowPasscode(true)}
              className="font-mono text-[11px] text-[var(--brass)] hover:underline"
            >
              Have an assigned passcode? Enter passcode
            </button>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-brass w-full inline-flex items-center justify-center gap-2 rounded-md py-2.5 font-mono text-xs font-bold disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying Media Staff...</span>
              </>
            ) : (
              <>
                <span>Access Media Studio</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)]"
          >
            &larr; Return to Main Website
          </Link>
        </div>
      </div>
    </div>
  )
}
