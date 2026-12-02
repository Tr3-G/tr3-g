"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Save, Trash2, UserCog } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { ConfirmModal } from "@/components/confirm-modal"

export default function AdminEditMediaStaffPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { canUpdate, canDelete } = useAdminAuth()

  const [loading, setLoading] = React.useState(true)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [passcode, setPasscode] = React.useState("")
  const [hasPasscode, setHasPasscode] = React.useState(false)
  const [clearPasscode, setClearPasscode] = React.useState(false)
  const [active, setActive] = React.useState(true)
  const [permissions, setPermissions] = React.useState({
    blog: { create: true, read: true, update: true, delete: false },
    gallery: { create: true, read: true, update: true, delete: false },
  })

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [confirmMode, setConfirmMode] = React.useState<null | "save" | "delete">(null)

  React.useEffect(() => {
    if (!id) return
    async function load() {
      try {
        setLoading(true)
        const res = await fetch(`/api/admin/media-staff/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Media staff not found")
        setName(data.name || "")
        setEmail(data.email || "")
        setActive(data.active !== false)
        setHasPasscode(Boolean(data.has_passcode))
        if (data.permissions) {
          setPermissions(data.permissions)
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const togglePerm = (resource: "blog" | "gallery", action: "create" | "read" | "update" | "delete") => {
    setPermissions((prev) => ({
      ...prev,
      [resource]: {
        ...prev[resource],
        [action]: !prev[resource][action],
      },
    }))
  }

  const executeConfirm = async () => {
    if (confirmMode === "save") {
      setSubmitting(true)
      setError("")
      setSuccess("")
      try {
        const res = await fetch(`/api/admin/media-staff/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passcode: passcode.trim() || undefined,
            clear_passcode: clearPasscode,
            permissions,
            active,
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Update failed")
        setSuccess("Media staff permissions & profile updated!")
        setPasscode("")
        setHasPasscode(Boolean(data.has_passcode))
        setClearPasscode(false)
        setConfirmMode(null)
      } catch (err: any) {
        setError(err.message)
        setConfirmMode(null)
      } finally {
        setSubmitting(false)
      }
    } else if (confirmMode === "delete") {
      setSubmitting(true)
      try {
        const res = await fetch(`/api/admin/media-staff/${id}`, { method: "DELETE" })
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d.error || "Delete failed")
        }
        router.push("/admin/media-staff")
      } catch (err: any) {
        setError(err.message)
        setConfirmMode(null)
        setSubmitting(false)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--brass)]" />
        Loading media staff record...
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6 pb-16">
      <ConfirmModal
        open={confirmMode !== null}
        title={confirmMode === "delete" ? "Confirm Remove Media Staff" : "Confirm Update Media Staff"}
        description={
          confirmMode === "delete"
            ? `Permanently remove "${name}" (${email}) from Media Staff?`
            : `Save updated details and permissions for "${name}" (${email})?`
        }
        confirmLabel={confirmMode === "delete" ? "Remove Staff" : "Save Changes"}
        variant={confirmMode === "delete" ? "danger" : "primary"}
        loading={submitting}
        onConfirm={executeConfirm}
        onCancel={() => !submitting && setConfirmMode(null)}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b rule pb-5">
        <div>
          <Link
            href="/admin/media-staff"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Media Staff</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <UserCog className="h-6 w-6 text-[var(--brass)]" />
            <span>Edit Media Staff</span>
          </h1>
        </div>

        {canDelete && (
          <button
            type="button"
            onClick={() => setConfirmMode("delete")}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-500/35 bg-red-500/10 px-4 py-2 font-mono text-xs text-red-400 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove Staff</span>
          </button>
        )}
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

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setConfirmMode("save")
        }}
        className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-6 font-mono text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Full Name *</label>
            <input
              type="text"
              required
              disabled={!canUpdate}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm font-sans text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div>
            <label className="block text-[var(--muted-custom)] mb-1">Email Address *</label>
            <input
              type="email"
              required
              disabled={!canUpdate}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-sm font-sans text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <label className="block text-[var(--muted-custom)]">
              {hasPasscode
                ? "Replace Access Passcode (leave blank to keep current)"
                : "Set Optional Access Passcode"}
            </label>
            <input
              type="password"
              disabled={!canUpdate}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="New passcode (optional)"
              className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
            {hasPasscode && (
              <label className="flex items-center gap-2 text-[11px] text-amber-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clearPasscode}
                  onChange={(e) => setClearPasscode(e.target.checked)}
                  className="h-3.5 w-3.5 accent-amber-400"
                />
                <span>Clear passcode (revert to Email + Full Name login)</span>
              </label>
            )}
          </div>
        </div>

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
                        disabled={!canUpdate}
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
            disabled={!canUpdate}
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 accent-[var(--brass)]"
          />
          <span className="text-[var(--ink)]">Account Active</span>
        </label>

        {canUpdate && (
          <div className="flex justify-end border-t rule pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn-brass inline-flex items-center gap-2 rounded-md px-5 py-2 font-bold disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
