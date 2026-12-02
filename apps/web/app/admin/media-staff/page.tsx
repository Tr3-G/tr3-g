"use client"

import * as React from "react"
import Link from "next/link"
import {
  Plus,
  Pencil,
  Trash2,
  UserCog,
  ExternalLink,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { ConfirmModal } from "@/components/confirm-modal"

interface MediaStaffItem {
  id: string
  name: string
  email: string
  active: boolean
  has_passcode?: boolean
  permissions: {
    blog: { create: boolean; read: boolean; update: boolean; delete: boolean }
    gallery: { create: boolean; read: boolean; update: boolean; delete: boolean }
  }
  created_at: string
}

export default function AdminMediaStaffListPage() {
  const { canCreate, canUpdate, canDelete } = useAdminAuth()
  const [staffList, setStaffList] = React.useState<MediaStaffItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [deleteTarget, setDeleteTarget] = React.useState<MediaStaffItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  const loadList = React.useCallback(async () => {
    try {
      setLoading(true)
      setError("")
      const res = await fetch("/api/admin/media-staff", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load media staff")
      setStaffList(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadList()
  }, [loadList])

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/media-staff/${deleteTarget.id}`, { method: "DELETE" })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || "Failed to delete media staff")
      }
      setStaffList((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const PermPills = ({ perms }: { perms: { create: boolean; read: boolean; update: boolean; delete: boolean } }) => (
    <div className="flex gap-1 font-mono text-[10px]">
      <span className={`px-1.5 py-0.5 rounded ${perms.create ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"}`}>C</span>
      <span className={`px-1.5 py-0.5 rounded ${perms.read ? "bg-blue-500/20 text-blue-400" : "bg-zinc-800 text-zinc-500"}`}>R</span>
      <span className={`px-1.5 py-0.5 rounded ${perms.update ? "bg-amber-500/20 text-amber-400" : "bg-zinc-800 text-zinc-500"}`}>U</span>
      <span className={`px-1.5 py-0.5 rounded ${perms.delete ? "bg-red-500/20 text-red-400" : "bg-zinc-800 text-zinc-500"}`}>D</span>
    </div>
  )

  return (
    <div className="space-y-6">
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Confirm Remove Media Staff"
        description={`Remove "${deleteTarget?.name || ""}" (${deleteTarget?.email || ""})? They will immediately lose access to the /media portal.`}
        confirmLabel="Remove Staff"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text">MEDIA PORTAL ACCESS</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Media Staff Management</h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Authorize staff by name and email with granular Blog and Gallery CRUD permissions for the dedicated <code className="text-[var(--brass)]">/media</code> studio portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/media/login"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-md border rule bg-[var(--surface)] px-3.5 py-2 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open /media Login</span>
          </Link>
          {canCreate && (
            <Link
              href="/admin/media-staff/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Add Media Staff</span>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 font-mono text-xs text-[var(--muted-custom)]">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--brass)]" />
          Loading media staff...
        </div>
      ) : staffList.length === 0 ? (
        <div className="rounded-xl border rule bg-[var(--surface)] p-12 text-center space-y-2">
          <UserCog className="mx-auto h-10 w-10 text-[var(--muted-custom)] opacity-50" />
          <h3 className="font-display text-lg font-bold">No Media Staff Registered Yet</h3>
          <p className="font-mono text-xs text-[var(--muted-custom)] max-w-md mx-auto">
            Add staff members with their name, email, and Blog/Gallery CRUD permissions so they can log in at /media.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border rule bg-[var(--surface)]">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b rule bg-[var(--surface-2)] text-[11px] uppercase text-[var(--muted-custom)]">
                <th className="py-3.5 px-4">Staff Member</th>
                <th className="py-3.5 px-4">Blog CRUD</th>
                <th className="py-3.5 px-4">Gallery CRUD</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y rule">
              {staffList.map((s) => (
                <tr key={s.id} className="hover:bg-[var(--surface-2)]/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src="/img/tr3-g.webp"
                        alt="TR3-G"
                        className="h-8 w-8 rounded-full border rule bg-[var(--bg)] p-1 object-contain"
                      />
                      <div>
                        <p className="font-display text-sm font-bold text-[var(--ink)]">{s.name}</p>
                        <p className="text-[11px] text-[var(--muted-custom)]">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <PermPills perms={s.permissions.blog} />
                  </td>
                  <td className="py-3.5 px-4">
                    <PermPills perms={s.permissions.gallery} />
                  </td>
                  <td className="py-3.5 px-4">
                    {s.active ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/15 px-2.5 py-0.5 text-[10px] text-red-400">
                        <XCircle className="h-3 w-3" /> Inactive
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {canUpdate && (
                        <Link
                          href={`/admin/media-staff/${s.id}/edit`}
                          className="inline-flex items-center gap-1 rounded border rule bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </Link>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="rounded border border-red-500/30 bg-red-500/10 p-1.5 text-red-400 hover:bg-red-500/20"
                          title="Delete Media Staff"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
