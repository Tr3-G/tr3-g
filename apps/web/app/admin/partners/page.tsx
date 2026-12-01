"use client"

import * as React from "react"
import Link from "next/link"
import { Handshake, Plus, Edit2, Trash2, CheckCircle2, XCircle, Download } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { exportToCSV } from "@/lib/csv-export"

export default function AdminPartnersPage() {
  const { canCreate, canUpdate, canDelete } = useAdminAuth()
  const [items, setItems] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/content/partner")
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
    if (!confirm("Are you sure you want to delete this partner alliance?")) return
    setError("")
    setSuccess("")
    try {
      const res = await fetch(`/api/admin/content/partner/${id}`, { method: "DELETE" })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to delete")
      }
      setSuccess("Partner alliance removed.")
      await loadData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDownloadCSV = () => {
    if (items.length === 0) return

    const headers = [
      "Partner ID",
      "Alliance Code",
      "Partner Name",
      "Category",
      "Featured",
      "Description",
      "Sort Order",
      "Status",
      "Created At",
    ]

    const rows = items.map((p) => [
      p._id,
      p.meta?.code || "ALL-01",
      p.title || "",
      p.meta?.category || p.body || "Strategic Alliance",
      p.meta?.featured === "yes" ? "Yes" : "No",
      p.description || "",
      p.sort_order || 0,
      p.active !== false ? "Active" : "Archived",
      p.created_at || "",
    ])

    exportToCSV(`tr3g-partners-${new Date().toISOString().slice(0, 10)}`, headers, rows)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text">INSTITUTIONAL ALLIANCES</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Partners Management</h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Manage public sector relationships, state revenue alliances, and technical partnerships.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)] hover:text-[var(--brass)] disabled:opacity-50"
            title="Download partners list (CSV)"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>
          {canCreate && (
            <Link
              href="/admin/partners/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Add Alliance</span>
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

      {/* Partners List */}
      <div className="rounded-lg border rule bg-[var(--surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b rule bg-[var(--surface-2)] font-mono text-xs text-[var(--muted-custom)] uppercase">
              <tr>
                <th className="px-6 py-3.5">Logo</th>
                <th className="px-6 py-3.5">Alliance Name</th>
                <th className="px-6 py-3.5">Code & Track</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y rule">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    Loading alliances...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    No alliances configured.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-[var(--surface-2)]/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="h-10 w-10 rounded border rule bg-[var(--surface-2)] flex items-center justify-center overflow-hidden">
                        {item.image_id ? (
                          <img
                            src={item.image_id.startsWith("http") || item.image_id.startsWith("/") ? item.image_id : `/api/images/${item.image_id}`}
                            alt={item.title}
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <Handshake className="h-5 w-5 brass-text opacity-70" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[var(--ink)]">{item.title}</div>
                      <div className="text-xs text-[var(--muted-custom)] mt-0.5 line-clamp-1 max-w-sm">
                        {item.description}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-[var(--teal)] font-semibold">{item.meta?.code || "ALL"}</div>
                      <div className="text-xs text-[var(--muted-custom)]">{item.meta?.category || item.body}</div>
                    </td>
                    <td className="px-6 py-4">
                      {item.meta?.featured === "yes" ? (
                        <span className="inline-flex rounded bg-[var(--brass)]/20 px-2 py-0.5 font-mono text-[10px] uppercase font-bold text-[var(--brass)] border border-[var(--brass)]/40">
                          Featured
                        </span>
                      ) : (
                        <span className="inline-flex rounded border rule px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--muted-custom)]">
                          Standard
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      {item.active ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-zinc-500">
                          <XCircle className="h-3.5 w-3.5" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {canUpdate && (
                          <Link
                            href={`/admin/partners/${item._id}/edit`}
                            className="rounded border rule p-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                            title="Edit Partner"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="rounded border rule p-1.5 text-red-400 hover:border-red-500 hover:bg-red-500/10"
                            title="Delete"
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
