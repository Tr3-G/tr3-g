"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ShieldCheck,
  UserPlus,
  Key,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

export default function AdminNewStaffPage() {
  const router = useRouter()
  const { canCreate, isAdmin, loading: authLoading } = useAdminAuth()

  const [formData, setFormData] = React.useState({
    username: "",
    email: "",
    full_name: "",
    password: "",
    role: "staff" as "admin" | "staff",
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
    if (!formData.username.trim()) {
      setError("Username is required.")
      return
    }
    if (!formData.email.trim()) {
      setError("Email address is required.")
      return
    }
    if (!formData.full_name.trim()) {
      setError("Full name is required.")
      return
    }
    if (!formData.password || formData.password.length < 6) {
      setError("Password must be at least 6 characters long.")
      return
    }

    setSubmitting(true)
    setError("")
    setSuccess("")

    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to create staff account")
      }

      setSuccess(`Staff account "${formData.username}" created successfully with Argon2 encryption!`)
      setTimeout(() => {
        router.push("/admin/staff")
      }, 1000)
    } catch (err: any) {
      setError(err.message || "Failed to create staff member")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/staff"
          className="inline-flex items-center gap-2 rounded-md border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--muted-custom)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Staff Access Control</span>
        </Link>
        <span className="text-[var(--muted-custom)] text-xs">/</span>
        <span className="font-mono text-xs text-[var(--brass)] font-semibold">New Account</span>
      </div>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
                  Access Management & RBAC
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">
                  Argon2id Encrypted
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
                Create Staff Account
              </h1>
              <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
                Provision a verified administrative or operational staff login with granular CRUD permission scoping.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Alerts */}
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

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-6">
          <div className="border-b rule pb-4">
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">Credentials & Identity</h2>
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              Specify login credentials and institutional contact details for the staff member.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Username */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Username <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="e.g. jdoe"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            {/* Role Assignment */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Access Tier & Role
              </label>
              <select
                value={formData.role}
                onChange={(e) => handleRoleChange(e.target.value as "admin" | "staff")}
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              >
                <option value="staff">Staff Member (Granular scoping)</option>
                <option value="admin">Administrator (Full root access)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Full Name */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Full Legal Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="e.g. John Doe"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>

            {/* Email Address */}
            <div>
              <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
                Institutional Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="jdoe@tr3-g.com.ng"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
              />
            </div>
          </div>

          {/* Temporary Password */}
          <div>
            <label className="block font-mono text-xs text-[var(--ink)] mb-2 font-semibold">
              Temporary Initial Password <span className="text-red-400">*</span>
            </label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Minimum 6 characters (Argon2id hash applied before persistence)"
              className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
            />
          </div>

          {/* Permissions Scoping Box */}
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
              {/* Create */}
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
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)] accent-[var(--brass)]"
                />
                <span className="font-mono text-xs text-[var(--ink)]">Create (Add)</span>
              </label>

              {/* Read */}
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
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)] accent-[var(--brass)]"
                />
                <span className="font-mono text-xs text-[var(--ink)]">Read (View)</span>
              </label>

              {/* Update */}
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
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)] accent-[var(--brass)]"
                />
                <span className="font-mono text-xs text-[var(--ink)]">Update (Edit)</span>
              </label>

              {/* Delete */}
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
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-[var(--brass)] focus:ring-[var(--brass)] accent-[var(--brass)]"
                />
                <span className="font-mono text-xs text-[var(--ink)]">Delete (Remove)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/staff"
            className="rounded-md border rule bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-zinc-500 transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || (authLoading ? false : !canCreate && !isAdmin)}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--brass)] px-5 py-2 font-mono text-xs font-semibold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Create Staff Account</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
