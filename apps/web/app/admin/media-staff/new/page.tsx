"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Save, UserCog } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { ConfirmModal } from "@/components/confirm-modal"

export default function AdminNewMediaStaffPage() {
  const router = useRouter()
  const { canCreate } = useAdminAuth()

  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [passcode, setPasscode] = React.useState("")
  const [active, setActive] = React.useState(true)
  const [permissions, setPermissions] = React.useState({
    blog: { create: true, read: true, update: true, delete: false },
    gallery: { create: true, read: true, update: true, delete: false },
  })

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [showConfirm, setShowConfirm] = React.useState(false)

  const togglePerm = (resource: "blog" | "gallery", action: "create" | "read" | "update" | "delete") => {
    setPermissions((prev) => ({
      ...prev,
      [resource]: {
        ...prev[resource],
        [action]: !prev[resource][action],
      },
    }))
  }

  const executeCreate = async () => {
    setSubmitting(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch("/api/admin/media-staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          passcode: passcode.trim() || undefined,
          permissions,
          active,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to add media staff")
      setSuccess(`Media staff "${data.name}" registered successfully!`)
      setShowConfirm(false)
      setTimeout(() => router.push("/admin/media-staff"), 900)
    } catch (err: any) {
      setError(err.message)
      setShowConfirm(false)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!name.trim() || !email.trim()) {
      setError("Both staff name and email address are required.")
      return
    }
    setShowConfirm(true)
  }

  if (!canCreate) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-xs text-red-400">
        Access Denied: You do not have permission to register media staff.
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6 pb-16">
      <ConfirmModal
        open={showConfirm}
        title="Confirm Register Media Staff"
        description={`Authorize "${name.trim()}" (${email.trim()}) to sign into the /media portal with the selected Blog and Gallery CRUD permissions?`}
        confirmLabel="Register Staff"
        variant="primary"
        loading={submitting}
        onConfirm={executeCreate}
        onCancel={() => !submitting && setShowConfirm(false)}
      />

      <div className="border-b rule pb-5">
        <Link
          href="/admin/media-staff"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Media Staff</span>
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
          <UserCog className="h-6 w-6 text-[var(--brass)]" />
          <span>Add Media Staff</span>
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
          Provide the staff member&apos;s name, email, and Blog / Gallery CRUD permissions.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-6 font-mono text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amina Bello"
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm font-sans text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="amina.media@tr3-g.com.ng"
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm font-sans text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[var(--muted-custom)] mb-1">
              Optional Access Passcode (leave blank to allow Email + Name sign-in)
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Optional passcode..."
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>
        </div>

        {/* Granular CRUD Permission Matrix */}
        <div className="space-y-4 border-t rule pt-5">
          <h2 className="font-display text-base font-bold text-[var(--ink)]">
            Module CRUD Permissions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(["blog", "gallery"] as const).map((resource) => (
              <div key={resource} className="rounded-lg border rule bg-[var(--bg)] p-4 space-y-3">
                <p className="font-bold uppercase tracking-wider text-[var(--brass)]">
                  {resource === "blog" ? "Blog Permissions" : "Gallery Permissions"}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["create", "read", "update", "delete"] as const).map((action) => (
                    <label
                      key={action}
                      className="flex items-center gap-2 rounded border rule bg-[var(--surface)] px-3 py-2 cursor-pointer hover:border-[var(--brass)]"
                    >
                      <input
                        type="checkbox"
                        checked={permissions[resource][action]}
                        onChange={() => togglePerm(resource, action)}
                        className="h-4 w-4 accent-[var(--brass)]"
                      />
                      <span className="capitalize text-[var(--ink)]">{action}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 accent-[var(--brass)]"
          />
          <span className="text-[var(--ink)]">Account Active (permitted to sign in at /media/login)</span>
        </label>

        <div className="flex items-center justify-end gap-3 border-t rule pt-4">
          <Link
            href="/admin/media-staff"
            className="rounded-md border rule px-4 py-2 text-[var(--muted-custom)] hover:text-[var(--ink)]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="btn-brass inline-flex items-center gap-2 rounded-md px-5 py-2 font-bold disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Register Media Staff</span>
          </button>
        </div>
      </form>
    </div>
  )
}
