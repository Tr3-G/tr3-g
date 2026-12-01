"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

export default function AdminEditStaffPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { user, canUpdate, isAdmin, loading: authLoading } = useAdminAuth()

  const [loading, setLoading] = React.useState(true)
  const [username, setUsername] = React.useState("")
  const [formData, setFormData] = React.useState({
    email: "",
    full_name: "",
    password: "",
    role: "staff" as "admin" | "staff",
    active: true,
    permissions: {
      create: false,
      read: true,
      update: false,
      delete: false,
    },
  })

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  React.useEffect(() => {
    async function loadStaff() {
      if (!id) return
      try {
        setLoading(true)
        const res = await fetch(`/api/admin/staff/${id}`)
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d.error || "Failed to load staff account")
        }
        const s = await res.json()
        setUsername(s.username || "")
        setFormData({
          email: s.email || "",
          full_name: s.full_name || "",
          password: "",
          role: s.role === "admin" || s.role === "superadmin" ? "admin" : "staff",
          active: s.active !== false,
          permissions: {
            create: Boolean(s.permissions?.create),
            read: s.permissions?.read !== false,
            update: Boolean(s.permissions?.update),
            delete: Boolean(s.permissions?.delete),
          },
        })
      } catch (err: any) {
        setError(err.message || "Failed to load staff account")
      } finally {
        setLoading(false)
      }
    }
    loadStaff()
  }, [id])

  const handleRoleChange = (newRole: "admin" | "staff") => {
    if (newRole === "admin") {
      setFormData((prev) => ({
        ...prev,
        role: "admin",
        permissions: {
          create: true,
          read: true,
          update: true,
          delete: true,
        },
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        role: "staff",
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.email.trim() || !formData.full_name.trim()) {
      setError("Full name and email address are required.")
      return
    }
    if (formData.password.trim() && formData.password.trim().length < 6) {
      setError("New password must be at least 6 characters long.")
      return
    }

    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const payload: any = {
        email: formData.email.trim(),
        full_name: formData.full_name.trim(),
        active: formData.active,
        role: formData.role,
        permissions: formData.permissions,
      }
      if (formData.password.trim()) {
        payload.password = formData.password.trim()
      }

      const res = await fetch(`/api/admin/staff/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update staff account")
      }

      setSuccess(`Staff account "@${username}" updated successfully!`)
      setTimeout(() => {
        router.push("/admin/staff")
      }, 900)
    } catch (err: any) {
      setError(err.message || "Failed to update staff member")
      setSubmitting(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex h-96 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
          <span>Loading staff account profile...</span>
        </div>
      </div>
    )
  }

  const canEditThisStaff = isAdmin || canUpdate || user?.id === id
  if (!canEditThisStaff) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/staff"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Staff Access Control</span>
        </Link>
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-sm text-red-400">
          Access Denied: You do not have permission to edit this staff account.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/staff"
          className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Staff Access Control</span>
        </Link>
        <span className="text-[var(--muted-custom)] text-xs">/</span>
        <span className="font-mono text-xs text-[var(--brass)] font-semibold">Edit Account</span>
      </div>

      <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
              Access Management & RBAC
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
              Edit Staff Account: @{username}
            </h1>
            <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
              Modify account details, reset password, toggle active status, and scope CRUD permissions.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="font-mono text-xs">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p className="font-mono text-xs font-semibold">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-6">
          <div className="border-b rule pb-4">
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">Credentials & Identity</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Username (Immutable)
              </label>
              <input
                type="text"
                value={username}
                disabled
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--muted-custom)] opacity-75 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Access Tier & Role
              </label>
              <select
                value={formData.role}
                disabled={!isAdmin}
                onChange={(e) => handleRoleChange(e.target.value as "admin" | "staff")}
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none disabled:opacity-60"
              >
                <option value="staff">Staff Member (Granular scoping)</option>
                <option value="admin">Administrator (Full root access)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Full Legal Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Institutional Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Reset Password (Optional)
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Leave blank to keep current password (min 6 characters to change)"
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>

          {/* Account Active Switch */}
          <div className="flex items-center gap-3 pt-2 border-t rule">
            <input
              type="checkbox"
              id="staffActiveToggle"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="h-4 w-4 rounded accent-[var(--brass)]"
            />
            <label htmlFor="staffActiveToggle" className="font-mono text-xs text-[var(--ink)] cursor-pointer select-none">
              Account Active (Allow login to control plane)
            </label>
          </div>

          {/* Permissions Scoping Box */}
          {isAdmin && (
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[var(--brass)]" />
                <label className="font-mono text-xs font-semibold text-[var(--ink)] uppercase tracking-wide">
                  Granular Permissions & Scope
                </label>
              </div>
              <p className="font-mono text-[11px] text-[var(--muted-custom)]">
                {formData.role === "admin"
                  ? "Administrators automatically possess full system-wide permissions across all resources."
                  : "Select specific operation rights granted to this staff member:"}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.permissions.create}
                    disabled={formData.role === "admin"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        permissions: { ...formData.permissions, create: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded accent-[var(--brass)]"
                  />
                  <span className="font-mono text-xs text-[var(--ink)]">Create (Add)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.permissions.read}
                    disabled={formData.role === "admin"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        permissions: { ...formData.permissions, read: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded accent-[var(--brass)]"
                  />
                  <span className="font-mono text-xs text-[var(--ink)]">Read (View)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.permissions.update}
                    disabled={formData.role === "admin"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        permissions: { ...formData.permissions, update: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded accent-[var(--brass)]"
                  />
                  <span className="font-mono text-xs text-[var(--ink)]">Update (Edit)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.permissions.delete}
                    disabled={formData.role === "admin"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        permissions: { ...formData.permissions, delete: e.target.checked },
                      })
                    }
                    className="h-4 w-4 rounded accent-[var(--brass)]"
                  />
                  <span className="font-mono text-xs text-[var(--ink)]">Delete (Remove)</span>
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/staff"
            className="rounded-md border rule bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)] transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--brass)] px-5 py-2 font-mono text-xs font-semibold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Account...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Account Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
