"use client"

import * as React from "react"
import Link from "next/link"
import { Plus, Edit2, Trash2, CheckCircle2, XCircle, ExternalLink, Download } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { exportToCSV } from "@/lib/csv-export"

export default function AdminSolutionsPage() {
  const { canCreate, canUpdate, canDelete } = useAdminAuth()
  const [items, setItems] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/content/solution")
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

  const handleToggleStatus = async (item: any) => {
    if (!canUpdate) return
    const currentStatus = item.meta?.status || "ACTIVE"
    const nextStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE"

    try {
      const payload = {
        meta: {
          ...item.meta,
          status: nextStatus,
        },
      }
      const res = await fetch(`/api/admin/content/solution/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to update status")
      }
      setItems((prev) =>
        prev.map((i) =>
          i._id === item._id ? { ...i, meta: { ...i.meta, status: nextStatus } } : i
        )
      )
      setSuccess(`Status for ${item.title} toggled to ${nextStatus}.`)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this solution?")) return
    setError("")
    setSuccess("")
    try {
      const res = await fetch(`/api/admin/content/solution/${id}`, { method: "DELETE" })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to delete")
      }
      setSuccess("Solution deleted.")
      await loadData()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDownloadCSV = () => {
    if (items.length === 0) return

    const headers = [
      "Solution ID",
      "Title",
      "Description",
      "Ecosystem Status",
      "Platform URL",
      "Sort Order",
      "Active",
      "Created At",
    ]

    const rows = items.map((s) => [
      s._id,
      s.title || "",
      s.description || "",
      s.meta?.status || "ACTIVE",
      s.meta?.link || s.meta?.url || "",
      s.sort_order || 0,
      s.active !== false ? "Active" : "Archived",
      s.created_at || "",
    ])

    exportToCSV(`tr3g-solutions-${new Date().toISOString().slice(0, 10)}`, headers, rows)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text">PRODUCTION ECOSYSTEMS</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Solutions Management</h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Manage deployed platforms, platform links/URLs, and toggle active deployment states.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)] hover:text-[var(--brass)] disabled:opacity-50"
            title="Download solutions list (CSV)"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>
          {canCreate && (
            <Link
              href="/admin/solutions/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Add Solution</span>
            </Link>
          )}
        </div>
      </div>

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

      {/* Solutions List Table */}
      <div className="rounded-lg border rule bg-[var(--surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b rule bg-[var(--surface-2)] font-mono text-xs text-[var(--muted-custom)] uppercase">
              <tr>
                <th className="px-6 py-3.5">Solution Name</th>
                <th className="px-6 py-3.5">Deployment Status (Toggle)</th>
                <th className="px-6 py-3.5">Platform Link / URL</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5">Visibility</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y rule">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    Loading solutions...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    No solutions configured.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isActiveStatus = (item.meta?.status || "ACTIVE") === "ACTIVE"
                  const itemLink = item.meta?.link || item.meta?.url

                  return (
                    <tr key={item._id} className="hover:bg-[var(--surface-2)]/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[var(--ink)] text-base">{item.title}</div>
                        <div className="font-mono text-[11px] text-[var(--muted-custom)] mt-0.5">
                          /{item.slug}
                        </div>
                      </td>

                      {/* Status Toggle */}
                      <td className="px-6 py-4">
                        {canUpdate ? (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-semibold uppercase transition-all shadow-sm ${
                              isActiveStatus
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30"
                                : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-700"
                            }`}
                            title="Click to toggle status"
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isActiveStatus ? "bg-emerald-400 animate-pulse" : "bg-zinc-500"
                              }`}
                            />
                            <span>{item.meta?.status || "ACTIVE"}</span>
                          </button>
                        ) : (
                          <span className="inline-flex rounded border rule px-2 py-0.5 font-mono text-xs text-[var(--teal)] bg-[var(--surface-2)]">
                            {item.meta?.status || "ACTIVE"}
                          </span>
                        )}
                      </td>

                      {/* Link / URL Field */}
                      <td className="px-6 py-4 font-mono text-xs">
                        {itemLink ? (
                          <a
                            href={itemLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 brass-text hover:underline max-w-xs truncate"
                          >
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{itemLink}</span>
                          </a>
                        ) : (
                          <span className="text-[var(--muted-custom)] italic">No URL set</span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs text-[var(--muted-custom)] max-w-xs line-clamp-2">
                        {item.description}
                      </td>

                      <td className="px-6 py-4 font-mono text-xs">
                        {item.active ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Live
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
                              href={`/admin/solutions/${item._id}/edit`}
                              className="rounded border rule p-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                              title="Edit Solution"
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
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
