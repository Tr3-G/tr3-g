"use client"

import * as React from "react"
import Link from "next/link"
import {
  UserPlus,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Download,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { exportToCSV } from "@/lib/csv-export"

interface StaffItem {
  _id: string
  username: string
  email: string
  full_name: string
  role: "admin" | "staff"
  permissions: {
    create: boolean
    read: boolean
    update: boolean
    delete: boolean
  }
  active: boolean
  created_at: string
}

export default function AdminStaffPage() {
  const { user, canCreate, canUpdate, canDelete } = useAdminAuth()
  const [staffList, setStaffList] = React.useState<StaffItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const loadStaff = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/staff")
      if (res.ok) {
        const data = await res.json()
        setStaffList(data)
      } else {
        const err = await res.json()
        setError(err.error || "Failed to load staff")
      }
    } catch (err: any) {
      setError(err.message || "Failed to load staff")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadStaff()
  }, [])

  const handleDeleteStaff = async (id: string, username: string) => {
    if (!confirm(`Are you sure you want to delete staff account "${username}"?`)) return
    setError("")
    setSuccess("")

    try {
      const res = await fetch(`/api/admin/staff/${id}`, {
        method: "DELETE",
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete staff member")
      }

      setSuccess(`Staff member "${username}" deleted.`)
      await loadStaff()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDownloadCSV = () => {
    if (staffList.length === 0) return

    const headers = [
      "ID",
      "Full Name",
      "Username",
      "Email",
      "Role",
      "Active Status",
      "Can Create",
      "Can Read",
      "Can Update",
      "Can Delete",
      "Created At",
    ]

    const rows = staffList.map((s) => [
      s._id,
      s.full_name || "",
      s.username || "",
      s.email || "",
      s.role || "",
      s.active ? "Active" : "Inactive",
      s.permissions?.create ? "Yes" : "No",
      s.permissions?.read ? "Yes" : "No",
      s.permissions?.update ? "Yes" : "No",
      s.permissions?.delete ? "Yes" : "No",
      s.created_at || "",
    ])

    exportToCSV(`tr3g-staff-accounts-${new Date().toISOString().slice(0, 10)}`, headers, rows)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text">
            ACCESS & IDENTITY CONTROL
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Staff Management
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Create staff accounts, configure logins, and assign granular permissions (Create, Read, Update, Delete) protected by Argon2.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={staffList.length === 0}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)] hover:text-[var(--brass)] disabled:opacity-50"
            title="Download staff accounts list (CSV)"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>
          {canCreate && (
            <Link
              href="/admin/staff/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Staff Member</span>
            </Link>
          )}
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {success}
        </div>
      )}

      {/* Staff Table */}
      <div className="rounded-lg border rule bg-[var(--surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b rule bg-[var(--surface-2)] font-mono text-xs text-[var(--muted-custom)] uppercase">
              <tr>
                <th className="px-6 py-3.5">Staff User</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Permissions (CRUD)</th>
                <th className="px-6 py-3.5">Created</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y rule">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    Loading staff accounts...
                  </td>
                </tr>
              ) : staffList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    No staff members found.
                  </td>
                </tr>
              ) : (
                staffList.map((s) => (
                  <tr key={s._id} className="hover:bg-[var(--surface-2)]/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[var(--ink)]">{s.full_name}</div>
                      <div className="font-mono text-xs text-[var(--muted-custom)]">
                        @{s.username} · {s.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] uppercase ${
                          s.role === "admin"
                            ? "bg-[var(--brass)]/20 text-[var(--brass)] border border-[var(--brass)]/30"
                            : "bg-[var(--surface-2)] text-[var(--muted-custom)] border rule"
                        }`}
                      >
                        {s.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs ${
                          s.active ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      >
                        {s.active ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-zinc-500" />
                        )}
                        <span>{s.active ? "Active" : "Disabled"}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 font-mono text-xs">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            s.role === "admin" || s.permissions?.create
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              : "bg-zinc-800/40 text-zinc-600 border-zinc-800"
                          }`}
                        >
                          Create
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            s.role === "admin" || s.permissions?.read
                              ? "bg-blue-500/15 text-blue-400 border-blue-500/30"
                              : "bg-zinc-800/40 text-zinc-600 border-zinc-800"
                          }`}
                        >
                          Read
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            s.role === "admin" || s.permissions?.update
                              ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                              : "bg-zinc-800/40 text-zinc-600 border-zinc-800"
                          }`}
                        >
                          Update
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            s.role === "admin" || s.permissions?.delete
                              ? "bg-red-500/15 text-red-400 border-red-500/30"
                              : "bg-zinc-800/40 text-zinc-600 border-zinc-800"
                          }`}
                        >
                          Delete
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-[var(--muted-custom)]">
                      {new Date(s.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {canUpdate && (
                          <Link
                            href={`/admin/staff/${s._id}/edit`}
                            className="rounded border rule p-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                            title="Edit Staff Account & Permissions"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {canDelete && user?.id !== s._id && (
                          <button
                            onClick={() => handleDeleteStaff(s._id, s.username)}
                            className="rounded border rule p-1.5 text-red-400 hover:border-red-500 hover:bg-red-500/10"
                            title="Delete Staff"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
