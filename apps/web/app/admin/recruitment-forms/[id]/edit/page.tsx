"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  ClipboardList,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  Eye,
  GripVertical,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

interface FormField {
  id: string
  label: string
  type: "text" | "textarea" | "email" | "tel" | "number" | "select" | "checkbox" | "file"
  placeholder?: string
  required: boolean
  options?: string[]
  helperText?: string
}

export default function AdminEditRecruitmentFormPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { canUpdate, loading: authLoading } = useAdminAuth()

  const [loading, setLoading] = React.useState(true)
  const [formData, setFormData] = React.useState<{
    title: string
    code: string
    category: string
    description: string
    active: boolean
    fields: FormField[]
  }>({
    title: "",
    code: "FORM-01",
    category: "Engineering",
    description: "",
    active: true,
    fields: [],
  })

  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [previewMode, setPreviewMode] = React.useState(false)

  React.useEffect(() => {
    async function loadForm() {
      if (!id) return
      try {
        setLoading(true)
        const res = await fetch(`/api/admin/forms/${id}`)
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d.error || "Failed to load recruitment form")
        }
        const f = await res.json()
        setFormData({
          title: f.title || "",
          code: f.code || "FORM-01",
          category: f.category || "General",
          description: f.description || "",
          active: f.active !== false,
          fields: Array.isArray(f.fields) ? f.fields : [],
        })
      } catch (err: any) {
        setError(err.message || "Failed to load recruitment form")
      } finally {
        setLoading(false)
      }
    }
    loadForm()
  }, [id])

  const addField = () => {
    const newField: FormField = {
      id: `field_${Date.now()}`,
      label: "New Question / Field Label",
      type: "text",
      placeholder: "",
      required: false,
      options: [],
    }
    setFormData((prev) => ({
      ...prev,
      fields: [...prev.fields, newField],
    }))
  }

  const removeField = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index),
    }))
  }

  const updateField = (index: number, updates: Partial<FormField>) => {
    const updated = [...formData.fields]
    const current = updated[index]
    if (!current) return
    updated[index] = { ...current, ...updates }
    setFormData((prev) => ({ ...prev, fields: updated }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      setError("Form title is required.")
      return
    }
    if (!formData.code.trim()) {
      setError("Form code identifier is required.")
      return
    }

    try {
      setSubmitting(true)
      setError("")
      setSuccess("")

      const res = await fetch(`/api/admin/forms/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update recruitment form")
      }

      setSuccess("Recruitment form schema updated successfully! Redirecting...")
      setTimeout(() => {
        router.push("/admin/recruitment-forms")
      }, 900)
    } catch (err: any) {
      setError(err.message || "Failed to update recruitment form")
      setSubmitting(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex h-96 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
          <span>Loading recruitment form schema...</span>
        </div>
      </div>
    )
  }

  if (!canUpdate) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/recruitment-forms"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Recruitment Forms</span>
        </Link>
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 font-mono text-sm text-red-400">
          Access Denied: You do not have permission to edit recruitment forms.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex items-center justify-between border-b rule pb-4">
        <Link
          href="/admin/recruitment-forms"
          className="inline-flex items-center gap-2 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Recruitment Forms Register</span>
        </Link>

        <span className="font-mono text-xs uppercase tracking-wider text-[var(--brass)] font-semibold">
          FORM BUILDER ENGINE
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2 text-[var(--ink)]">
            <ClipboardList className="h-7 w-7 text-[var(--brass)]" />
            <span>Edit Recruitment Form</span>
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-custom)]">
            Update form identity, candidate instructions, custom question fields, and activation status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode(!previewMode)}
          className="inline-flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
        >
          <Eye className="h-3.5 w-3.5 text-[var(--brass)]" />
          <span>{previewMode ? "Exit Preview" : "Live Preview"}</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {previewMode ? (
        <div className="rounded-xl border border-[var(--brass)]/40 bg-[var(--surface)] p-6 space-y-6 shadow-md">
          <div className="border-b rule pb-4">
            <span className="font-mono text-xs text-[var(--brass)] uppercase font-semibold">
              PREVIEW: {formData.category} TRACK ({formData.code})
            </span>
            <h2 className="font-heading text-2xl font-bold mt-1 text-[var(--ink)]">
              {formData.title || "Untitled Application Form"}
            </h2>
            {formData.description && (
              <p className="text-sm text-[var(--muted-custom)] mt-2">{formData.description}</p>
            )}
          </div>

          <div className="space-y-4">
            {formData.fields.length === 0 ? (
              <p className="font-mono text-xs text-[var(--muted-custom)] py-8 text-center">
                No custom questions configured. Exit preview to add questions.
              </p>
            ) : (
              formData.fields.map((field, idx) => (
                <div key={field.id} className="space-y-1.5">
                  <label className="block font-mono text-xs font-medium text-[var(--ink)]">
                    {idx + 1}. {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      disabled
                      placeholder={field.placeholder || "Candidate answer..."}
                      className="w-full rounded border rule bg-[var(--bg)] p-2.5 font-mono text-xs opacity-70"
                      rows={3}
                    />
                  ) : field.type === "select" ? (
                    <select disabled className="w-full rounded border rule bg-[var(--bg)] p-2.5 font-mono text-xs opacity-70">
                      <option>Select an option...</option>
                      {field.options?.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      disabled
                      placeholder={field.placeholder || "Candidate input..."}
                      className="w-full rounded border rule bg-[var(--bg)] p-2.5 font-mono text-xs opacity-70"
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4 shadow-sm">
            <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-[var(--brass)] border-b rule pb-2">
              1. Form Identity & Classification
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block font-mono text-xs font-semibold text-[var(--ink)]">
                  Form Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-xs font-semibold text-[var(--ink)]">
                  System Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--ink)] uppercase focus:border-[var(--brass)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-xs font-semibold text-[var(--ink)]">
                  Professional Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                >
                  <option value="Engineering">Engineering & Development</option>
                  <option value="Security">Cyber & Physical Security</option>
                  <option value="Intelligence">Intelligence & Surveillance</option>
                  <option value="Operations">Operations & Infrastructure</option>
                  <option value="Governance">Legal, HR & Governance</option>
                  <option value="General">General Ingestion</option>
                  {formData.category &&
                    !["Engineering", "Security", "Intelligence", "Operations", "Governance", "General"].includes(
                      formData.category
                    ) && <option value={formData.category}>{formData.category}</option>}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block font-mono text-xs font-semibold text-[var(--ink)]">
                  Description / Instructions for Candidates
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-md border rule bg-[var(--bg)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 sm:col-span-2 pt-2">
                <input
                  type="checkbox"
                  id="active-edit-toggle"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="h-4 w-4 rounded accent-[var(--brass)]"
                />
                <label htmlFor="active-edit-toggle" className="font-mono text-xs font-medium text-[var(--ink)] cursor-pointer">
                  Form Active (Available for candidate applications)
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b rule pb-2">
              <h3 className="font-heading font-semibold text-sm uppercase tracking-wider text-[var(--brass)]">
                2. Custom Questions & Input Schema ({formData.fields.length})
              </h3>
              <button
                type="button"
                onClick={addField}
                className="btn-brass inline-flex items-center gap-1.5 rounded px-3 py-1 font-mono text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Question</span>
              </button>
            </div>

            {formData.fields.length === 0 ? (
              <div className="rounded-lg border border-dashed rule p-8 text-center space-y-2">
                <p className="font-mono text-xs text-[var(--muted-custom)]">
                  No custom questions configured.
                </p>
                <button
                  type="button"
                  onClick={addField}
                  className="inline-flex items-center gap-1 font-mono text-xs text-[var(--brass)] hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  <span>Click to add a question</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.fields.map((field, index) => (
                  <div
                    key={field.id || index}
                    className="rounded-lg border rule bg-[var(--surface-2)]/60 p-4 space-y-3 transition-colors hover:border-[var(--brass)]/50"
                  >
                    <div className="flex items-center justify-between gap-2 border-b rule pb-2">
                      <div className="flex items-center gap-2">
                        <GripVertical className="h-4 w-4 text-[var(--muted-custom)] shrink-0" />
                        <span className="font-mono text-xs font-bold text-[var(--brass)]">
                          Question #{index + 1}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeField(index)}
                        className="rounded p-1 text-[var(--muted-custom)] hover:text-red-400 transition-colors"
                        title="Remove question"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="space-y-1 sm:col-span-2">
                        <label className="block font-mono text-[11px] font-medium text-[var(--ink)]">
                          Question / Field Label <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={field.label}
                          onChange={(e) => updateField(index, { label: e.target.value })}
                          className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block font-mono text-[11px] font-medium text-[var(--ink)]">
                          Input Type
                        </label>
                        <select
                          value={field.type}
                          onChange={(e) => updateField(index, { type: e.target.value as any })}
                          className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                        >
                          <option value="text">Text (Single Line)</option>
                          <option value="textarea">Textarea (Multi-line paragraph)</option>
                          <option value="number">Numeric (e.g. years, count)</option>
                          <option value="email">Email Address</option>
                          <option value="tel">Telephone / Mobile</option>
                          <option value="select">Dropdown Select</option>
                          <option value="checkbox">Single Confirmation Checkbox</option>
                          <option value="file">File Attachment</option>
                        </select>
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="block font-mono text-[11px] font-medium text-[var(--ink)]">
                          Placeholder / Watermark
                        </label>
                        <input
                          type="text"
                          value={field.placeholder || ""}
                          onChange={(e) => updateField(index, { placeholder: e.target.value })}
                          className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-4">
                        <input
                          type="checkbox"
                          id={`req_edit_${field.id || index}`}
                          checked={field.required}
                          onChange={(e) => updateField(index, { required: e.target.checked })}
                          className="h-3.5 w-3.5 rounded accent-[var(--brass)]"
                        />
                        <label htmlFor={`req_edit_${field.id || index}`} className="font-mono text-xs text-[var(--ink)] cursor-pointer">
                          Mandatory Field
                        </label>
                      </div>

                      {field.type === "select" && (
                        <div className="space-y-1 sm:col-span-3 pt-2">
                          <label className="block font-mono text-[11px] font-medium text-[var(--ink)]">
                            Dropdown Options (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={field.options?.join(", ") || ""}
                            onChange={(e) =>
                              updateField(index, {
                                options: e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                            placeholder="Option A, Option B, Option C"
                            className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3 pt-4 border-t rule">
            <Link
              href="/admin/recruitment-forms"
              className="rounded-md border rule bg-[var(--surface)] px-5 py-2.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors text-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn-brass inline-flex items-center justify-center gap-2 rounded-md px-6 py-2.5 font-mono text-xs font-semibold disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save Form Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
