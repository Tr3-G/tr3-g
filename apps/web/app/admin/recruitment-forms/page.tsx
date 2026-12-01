"use client"

import * as React from "react"
import Link from "next/link"
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Download,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { exportToCSV } from "@/lib/csv-export"

interface FormField {
  id: string
  label: string
  type: "text" | "textarea" | "email" | "tel" | "number" | "select" | "checkbox" | "file"
  placeholder?: string
  required: boolean
  options?: string[]
  helperText?: string
}

interface RecruitmentForm {
  _id: string
  title: string
  code: string
  description: string
  category?: string
  fields: FormField[]
  active: boolean
  created_at: string
}

export default function AdminRecruitmentFormsPage() {
  const { canCreate, canUpdate, canDelete } = useAdminAuth()
  const [forms, setForms] = React.useState<RecruitmentForm[]>([])
  const [loading, setLoading] = React.useState(true)
  const [previewForm, setPreviewForm] = React.useState<RecruitmentForm | null>(null)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const loadForms = async () => {
    try {
      setLoading(true)
      const res = await fetch("/api/admin/forms")
      if (res.ok) {
        setForms(await res.json())
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadForms()
  }, [])

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Are you sure you want to delete form "${code}"?`)) return
    setError("")
    setSuccess("")
    try {
      const res = await fetch(`/api/admin/forms/${id}`, { method: "DELETE" })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to delete")
      }
      setSuccess(`Form "${code}" deleted.`)
      await loadForms()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDownloadCSV = () => {
    if (forms.length === 0) return

    const headers = [
      "Form ID",
      "Form Code",
      "Title",
      "Category",
      "Description",
      "Field Count",
      "Field Labels",
      "Status",
      "Created At",
    ]

    const rows = forms.map((f) => [
      f._id,
      f.code || "",
      f.title || "",
      f.category || "",
      f.description || "",
      f.fields ? f.fields.length : 0,
      f.fields ? f.fields.map((fld) => `${fld.label} (${fld.type}${fld.required ? "*" : ""})`).join("; ") : "",
      f.active ? "Active" : "Draft/Archived",
      f.created_at || "",
    ])

    exportToCSV(`tr3g-recruitment-forms-${new Date().toISOString().slice(0, 10)}`, headers, rows)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide teal-text">APPLICATION ARCHITECTURE</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Recruitment Forms</h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Create and configure distinct application forms with custom questions, requirements, and field schemas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={forms.length === 0}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)] hover:text-[var(--brass)] disabled:opacity-50"
            title="Download recruitment forms (CSV)"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>
          {canCreate && (
            <Link
              href="/admin/recruitment-forms/new"
              className="btn-brass inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Create Recruitment Form</span>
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

      {/* Forms List Table */}
      <div className="rounded-lg border rule bg-[var(--surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b rule bg-[var(--surface-2)] font-mono text-xs text-[var(--muted-custom)] uppercase">
              <tr>
                <th className="px-6 py-3.5">Code</th>
                <th className="px-6 py-3.5">Form Name & Track</th>
                <th className="px-6 py-3.5">Description</th>
                <th className="px-6 py-3.5">Custom Fields</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y rule">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    Loading recruitment forms...
                  </td>
                </tr>
              ) : forms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-mono text-xs text-[var(--muted-custom)]">
                    No recruitment forms created yet.
                  </td>
                </tr>
              ) : (
                forms.map((f) => (
                  <tr key={f._id} className="hover:bg-[var(--surface-2)]/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-[var(--brass)]">
                      {f.code}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[var(--ink)]">{f.title}</div>
                      <div className="font-mono text-xs text-[var(--teal)] mt-0.5">{f.category || "General"}</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-[var(--muted-custom)] max-w-sm line-clamp-2">
                      {f.description}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 border rule">
                        {f.fields?.length || 0} fields
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      {f.active ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-zinc-500">
                          <XCircle className="h-3.5 w-3.5" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setPreviewForm(f)}
                          className="rounded border rule p-1.5 text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-[var(--brass)]"
                          title="Preview Form"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {canUpdate && (
                          <Link
                            href={`/admin/recruitment-forms/${f._id}/edit`}
                            className="rounded border rule p-1.5 text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)]"
                            title="Edit Form"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(f._id, f.code)}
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

      {/* Preview Modal */}
      {previewForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-lg border rule-strong bg-[var(--surface)] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b rule pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider teal-text font-bold">
                  Applicant Preview · {previewForm.code}
                </span>
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">{previewForm.title}</h3>
              </div>
              <button
                onClick={() => setPreviewForm(null)}
                className="text-[var(--muted-custom)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
                {previewForm.description || "No specific instructions provided."}
              </p>

              <div className="rounded border rule bg-[var(--bg)] p-4 space-y-4">
                <div className="border-b rule pb-3">
                  <span className="font-mono text-[11px] text-[var(--muted-custom)] uppercase font-semibold">
                    Core Applicant Data (Fixed)
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-[var(--muted-custom)]">
                    <div>• Full Name (required)</div>
                    <div>• Email Address (required)</div>
                    <div>• Phone Number</div>
                    <div>• Resume / CV File (required)</div>
                  </div>
                </div>

                <span className="font-mono text-[11px] text-[var(--brass)] uppercase font-semibold block">
                  Custom Form Questions ({previewForm.fields?.length || 0})
                </span>

                {previewForm.fields?.map((f, i) => (
                  <div key={f.id || i} className="space-y-1">
                    <label className="block text-xs font-medium text-[var(--ink)]">
                      {f.label} {f.required && <span className="text-red-400">*</span>}
                    </label>
                    {f.type === "textarea" ? (
                      <div className="rounded border rule bg-[var(--surface)] p-2 text-xs text-[var(--muted-custom)]">
                        {f.placeholder || "Paragraph response..."}
                      </div>
                    ) : f.type === "select" ? (
                      <div className="rounded border rule bg-[var(--surface)] p-2 font-mono text-xs text-[var(--muted-custom)]">
                        Options: {f.options?.join(" | ") || "Select choice"}
                      </div>
                    ) : f.type === "checkbox" ? (
                      <div className="flex items-center gap-2 text-xs text-[var(--muted-custom)]">
                        <input type="checkbox" disabled className="rounded" />
                        <span>I confirm / agree</span>
                      </div>
                    ) : (
                      <div className="rounded border rule bg-[var(--surface)] p-2 text-xs text-[var(--muted-custom)]">
                        {f.placeholder || `[${f.type} input]`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewForm(null)}
                className="btn-brass rounded px-5 py-2 text-xs font-semibold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
