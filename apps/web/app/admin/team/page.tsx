"use client"

import * as React from "react"
import Link from "next/link"
import { Users, Plus, Edit2, Trash2, Download } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { exportToCSV } from "@/lib/csv-export"

export default function AdminTeamPage() {
  const { canCreate, canUpdate, canDelete } = useAdminAuth()
  const [items, setItems] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/content/team")
      if (res.ok) {
        setItems(await res.json())
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this team member?")) return
    setError("")
    setSuccess("")
    try {
      const res = await fetch(`/api/admin/content/team/${id}`, { method: "DELETE" })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to delete")
      }
      setSuccess("Team member removed.")
      await loadData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDownloadCSV = () => {
    if (items.length === 0) return

    const headers = [
      "Member ID",
      "Full Name",
      "Role / Designation",
      "Biography / Description",
      "Photo ID",
      "Sort Order",
      "Status",
      "Created At",
    ]

    const rows = items.map((t) => [
      t._id,
      t.title || "",
      t.meta?.role || t.body || "",
      t.description || "",
      t.image_id || "",
      t.sort_order || 0,
      t.active !== false ? "Active" : "Archived",
      t.created_at || "",
    ])

    exportToCSV(`tr3g-team-members-${new Date().toISOString().slice(0, 10)}`, headers, rows)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text">ENGINEERING & LEADERSHIP</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Team Management</h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Manage executive leadership and principal engineers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)] hover:text-[var(--brass)] disabled:opacity-50"
            title="Download team roster (CSV)"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>
          {canCreate && (
            <Link
              href="/admin/team/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Add Team Member</span>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">{error}</div>
      )}
      {success && (
        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">{success}</div>
      )}

      {/* Grid of Team Members */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full py-12 text-center font-mono text-xs text-[var(--muted-custom)]">
            Loading team members...
          </div>
        ) : items.length === 0 ? (
          <div className="col-span-full py-12 text-center font-mono text-xs text-[var(--muted-custom)]">
            No team members added yet.
          </div>
        ) : (
          items.map((member) => (
            <div
              key={member._id}
              className="flex flex-col justify-between rounded-lg border rule bg-[var(--surface)] p-5 hover:border-[var(--brass)] transition-colors"
            >
              <div>
                <div className="aspect-square w-full rounded-md border rule bg-[var(--surface-2)] flex items-center justify-center overflow-hidden">
                  {member.image_id ? (
                    <img
                      src={member.image_id.startsWith("http") || member.image_id.startsWith("/") ? member.image_id : `/api/images/${member.image_id}`}
                      alt={member.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Users className="h-12 w-12 text-[var(--muted-custom)] opacity-50" />
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-[var(--ink)]">{member.title}</h3>
                    <span className="font-mono text-[10px] text-[var(--muted-custom)]">
                      {member.active ? (
                        <span className="text-emerald-400">ACTIVE</span>
                      ) : (
                        <span className="text-zinc-500">HIDDEN</span>
                      )}
                    </span>
                  </div>
                  <p className="font-mono text-xs teal-text mt-1">{member.meta?.role || member.body || "Engineer"}</p>
                  <p className="mt-2 text-xs text-[var(--muted-custom)] leading-relaxed line-clamp-3">
                    {member.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t rule pt-4 flex items-center justify-between">
                <span className="font-mono text-[10px] text-[var(--muted-custom)]">
                  Order: {member.sort_order || 0}
                </span>
                <div className="flex gap-2">
                  {canUpdate && (
                    <Link
                      href={`/admin/team/${member._id}/edit`}
                      className="rounded border rule p-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                      title="Edit Team Member"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(member._id)}
                      className="rounded border rule p-1.5 text-red-400 hover:border-red-500 hover:bg-red-500/10"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
