"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  User,
  Shield,
  CreditCard,
  MapPin,
  Building,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Printer,
  Copy,
  ExternalLink,
  Users,
  FileText,
  Trash2,
  GraduationCap,
  ShieldCheck,
  Landmark,
  Loader2,
  Pencil,
  Upload,
  X,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { DossierDocument } from "./dossier-document"

interface Guarantor {
  full_name: string
  first_name?: string
  last_name?: string
  other_names?: string
  email: string
  phone: string
  alternate_phone?: string
  passport?: string
  passport_url?: string
  signature_url?: string
  id_card_url?: string
  address: string
  state?: string
  lga?: string
  relationship?: string
  occupation?: string
  organization?: string
  consent_attestation?: boolean
}

interface BioDataRecord {
  id: string
  first_name: string
  last_name: string
  other_name?: string
  email: string
  phone_number: string
  phone_number_2?: string
  marital_status?: string
  date_of_birth?: string
  gender?: string
  disability?: string
  passport?: string
  passport_url?: string
  signature_url?: string
  guarantor_1?: Guarantor
  guarantor_2?: Guarantor
  identification_nin?: string
  id_card_front?: string
  id_card_front_url?: string
  id_card_back?: string
  id_card_back_url?: string
  designation?: string
  company_email?: string
  department?: string
  idcard: boolean
  reference?: string
  workstation?: string
  state_of_origin?: string
  lga_of_origin?: string
  current_state?: string
  current_state_of_residence?: string
  current_lga?: string
  current_lga_of_residence?: string
  current_address?: string
  current_residence_address?: string
  country?: string
  highest_education_level?: string
  school_name?: string
  education_state?: string
  education_lga?: string
  education_address?: string
  years_spent?: string
  consent_attestation?: boolean
  bank_name?: string
  bank_code?: string
  account_number?: string
  account_name?: string
  staff_uid: string
  created_at: string
}

export default function AdminBioDataDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { canDelete, canUpdate } = useAdminAuth()

  const [record, setRecord] = React.useState<BioDataRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [copiedLink, setCopiedLink] = React.useState(false)
  const [updatingIdCard, setUpdatingIdCard] = React.useState(false)
  const [resendingEmail, setResendingEmail] = React.useState(false)
  const [uploadingDoc, setUploadingDoc] = React.useState<string | null>(null)

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  // Edit profile modal state
  const [showEditModal, setShowEditModal] = React.useState(false)
  const [savingEdit, setSavingEdit] = React.useState(false)
  const [editForm, setEditForm] = React.useState({
    first_name: "",
    last_name: "",
    other_name: "",
    email: "",
    phone_number: "",
    phone_number_2: "",
    designation: "",
    department: "",
    workstation: "",
    marital_status: "Single",
    idcard: false,
    identification_nin: "",
    state_of_origin: "",
    lga_of_origin: "",
    current_state_of_residence: "",
    current_lga_of_residence: "",
    current_residence_address: "",
    highest_education_level: "",
    school_name: "",
    bank_name: "",
    account_number: "",
    account_name: "",
    id_card_front_url: "",
    id_card_back_url: "",
    passport_url: "",
    signature_url: "",
  })

  // ID card toggle confirmation modal state
  const [showToggleCardModal, setShowToggleCardModal] = React.useState(false)
  const [togglingCard, setTogglingCard] = React.useState(false)

  const loadRecord = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/admin/biodata/${id}`)
      if (res.ok) {
        const data = await res.json()
        setRecord(data)
      } else {
        const d = await res.json()
        throw new Error(d.error || "Failed to load record")
      }
    } catch (err: any) {
      setError(err.message || "Failed to load biodata record")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    if (id) {
      loadRecord()
    }
  }, [id])

  const copyUid = () => {
    if (record?.staff_uid) {
      navigator.clipboard.writeText(record.staff_uid)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const copyEditLink = () => {
    if (record?.staff_uid) {
      const origin = typeof window !== "undefined" ? window.location.origin : ""
      const link = `${origin}/bio-data/edit?staff_id=${encodeURIComponent(record.staff_uid)}`
      navigator.clipboard.writeText(link)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  const executeToggleIdCard = async () => {
    if (!record || !canUpdate) return
    try {
      setTogglingCard(true)
      const newStatus = !record.idcard
      const res = await fetch(`/api/admin/biodata/${record.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idcard: newStatus }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to update ID card status")
      }
      setRecord({ ...record, idcard: newStatus })
      setSuccess(`ID Card status updated to ${newStatus ? "Issued" : "Pending"}`)
      setTimeout(() => setSuccess(""), 4000)
      setShowToggleCardModal(false)
    } catch (err: any) {
      setError(err.message || "Failed to update ID card status")
    } finally {
      setTogglingCard(false)
    }
  }

  const executeDelete = async () => {
    if (!record || !canDelete) return
    try {
      setDeleting(true)
      const res = await fetch(`/api/admin/biodata/${record.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to delete record")
      }
      router.push("/admin/biodata")
    } catch (err: any) {
      setError(err.message || "Failed to delete record")
    } finally {
      setDeleting(false)
    }
  }

  const handleQuickUploadDoc = async (
    field: "id_card_front_url" | "id_card_back_url" | "passport_url" | "signature_url",
    file: File | null
  ) => {
    if (!file || !record) return
    try {
      setUploadingDoc(field)
      setError("")
      setSuccess("")

      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", "tr3g/biodata")
      formData.append("prefix", field.replace("_url", ""))

      const uploadRes = await fetch("/api/public/upload", {
        method: "POST",
        body: formData,
      })
      const uploadData = await uploadRes.json()
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || "Failed to upload document")
      }

      const url = uploadData.url || uploadData.secure_url
      if (!url) {
        throw new Error("No URL returned from upload")
      }

      const patchRes = await fetch(`/api/admin/biodata/${record.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: url }),
      })
      const patchData = await patchRes.json()
      if (!patchRes.ok) {
        throw new Error(patchData.error || "Failed to save document to personnel record")
      }

      setRecord((prev) => (prev ? { ...prev, [field]: url } : null))
      setSuccess(`${field.replace(/_/g, " ").toUpperCase()} updated successfully.`)
      setTimeout(() => setSuccess(""), 4000)
    } catch (err: any) {
      setError(err.message || "Failed to upload and save document")
    } finally {
      setUploadingDoc(null)
    }
  }

  const startEdit = () => {
    if (!record) return
    setEditForm({
      first_name: record.first_name || "",
      last_name: record.last_name || "",
      other_name: record.other_name || "",
      email: record.email || "",
      phone_number: record.phone_number || "",
      phone_number_2: record.phone_number_2 || "",
      designation: record.designation || "",
      department: record.department || "",
      workstation: record.workstation || "",
      marital_status: record.marital_status || "Single",
      idcard: Boolean(record.idcard),
      identification_nin: record.identification_nin || "",
      state_of_origin: record.state_of_origin || "",
      lga_of_origin: record.lga_of_origin || "",
      current_state_of_residence: record.current_state_of_residence || record.current_state || "",
      current_lga_of_residence: record.current_lga_of_residence || record.current_lga || "",
      current_residence_address: record.current_residence_address || record.current_address || "",
      highest_education_level: record.highest_education_level || "",
      school_name: record.school_name || "",
      bank_name: record.bank_name || "",
      account_number: record.account_number || "",
      account_name: record.account_name || "",
      id_card_front_url: record.id_card_front_url || record.id_card_front || "",
      id_card_back_url: record.id_card_back_url || record.id_card_back || "",
      passport_url: record.passport_url || record.passport || "",
      signature_url: record.signature_url || "",
    })
    setShowEditModal(true)
  }

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!record || !canUpdate) return
    try {
      setSavingEdit(true)
      setError("")
      const res = await fetch(`/api/admin/biodata/${record.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update record")
      }
      setRecord({ ...record, ...editForm })
      setSuccess("Personnel profile updated successfully.")
      setTimeout(() => setSuccess(""), 4000)
      setShowEditModal(false)
    } catch (err: any) {
      setError(err.message || "Failed to save edits")
    } finally {
      setSavingEdit(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleResendEmail = async () => {
    if (!record) return
    try {
      setResendingEmail(true)
      setError("")
      setSuccess("")
      const res = await fetch("/api/admin/biodata/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: record.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to resend confirmation email")
      }
      setSuccess(data.message || `Confirmation email and guarantor link resent to ${record.email}`)
      setTimeout(() => setSuccess(""), 5000)
    } catch (err: any) {
      setError(err.message || "Failed to resend confirmation email")
    } finally {
      setResendingEmail(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--brass)] border-t-transparent" />
          <span>Retrieving personnel record...</span>
        </div>
      </div>
    )
  }

  if (error && !record) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/biodata"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Records</span>
        </Link>
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-500">
          {error}
        </div>
      </div>
    )
  }

  if (!record) return null

  const fullName = `${record.first_name} ${record.last_name} ${
    record.other_name ? record.other_name : ""
  }`.trim()

  return (
    <>
      <div className="space-y-6 pb-12 print:hidden">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/biodata"
            className="rounded border rule bg-[var(--surface)] p-2 text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-xl font-bold text-[var(--ink)]">
                {fullName}
              </h1>
              <span className="rounded bg-[var(--brass)]/15 px-2 py-0.5 font-mono text-xs font-bold text-[var(--brass)] border border-[var(--brass)]/30">
                {record.staff_uid}
              </span>
            </div>
            <p className="font-mono text-xs text-[var(--muted-custom)]">
              Enrolled on {new Date(record.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleResendEmail}
            disabled={resendingEmail}
            className="flex items-center gap-1.5 rounded border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3 py-1.5 font-mono text-xs text-[var(--brass)] hover:bg-[var(--brass)]/20 transition-colors disabled:opacity-50"
            title="Resend enrollment confirmation and guarantor form link via email"
          >
            {resendingEmail ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Resending...</span>
              </>
            ) : (
              <>
                <Mail className="h-3.5 w-3.5" />
                <span>Resend Email</span>
              </>
            )}
          </button>

          <button
            onClick={copyUid}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
          >
            <Copy className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>{copied ? "Copied!" : "Copy Staff UID"}</span>
          </button>

          <button
            onClick={copyEditLink}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
            title="Copy Public Edit Link for this staff member"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>{copiedLink ? "Link Copied!" : "Copy Edit Link"}</span>
          </button>

          <Link
            href={`/bio-data/edit?staff_id=${encodeURIComponent(record.staff_uid)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
            title="Open Public Edit Form in a new tab"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Open Edit Form</span>
          </Link>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
          >
            <Printer className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Print Dossier</span>
          </button>

          {canUpdate && (
            <button
              onClick={startEdit}
              className="flex items-center gap-1.5 rounded border border-[var(--brass)]/40 bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] hover:text-[var(--brass)] transition-colors"
              title="Edit Personnel Profile"
            >
              <Pencil className="h-3.5 w-3.5 text-[var(--brass)]" />
              <span>Edit Profile</span>
            </button>
          )}

          {canDelete && (
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center gap-1.5 rounded border border-red-500/30 bg-red-500/10 px-3 py-1.5 font-mono text-xs text-red-500 hover:bg-red-500/20 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 font-mono text-xs text-emerald-500 print:hidden">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Header Profile Card */}
      <div className="rounded-xl border rule bg-[var(--surface)] p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {record.passport_url || record.passport ? (
              <img
                src={record.passport_url || record.passport}
                alt={fullName}
                className="h-28 w-28 shrink-0 rounded-xl border-2 border-[var(--brass)]/40 object-cover shadow-md bg-[var(--bg)]"
              />
            ) : (
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border rule bg-[var(--brass)]/15 text-3xl font-bold text-[var(--brass)]">
                {record.first_name[0]}
                {record.last_name[0]}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-2xl font-bold text-[var(--ink)]">
                  {fullName}
                </h2>
                <button
                  onClick={() => setShowToggleCardModal(true)}
                  disabled={!canUpdate}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border transition-all ${
                    record.idcard
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                      : "border-amber-500/30 bg-amber-500/15 text-amber-500 hover:bg-amber-500/25"
                  }`}
                  title="Toggle ID card issuance status"
                >
                  {record.idcard ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>ID Card Issued</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      <span>ID Card Pending</span>
                    </>
                  )}
                </button>
              </div>

              <div className="font-mono text-sm text-[var(--brass)]">
                {record.designation || "Staff Member"} • {record.department || "General Operations"}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-2 font-mono text-xs text-[var(--muted-custom)]">
                <span className="flex items-center gap-2">
                  <Building className="h-3.5 w-3.5 text-[var(--brass)]" />
                  Workstation: <strong className="text-[var(--ink)]">{record.workstation || "Headquarters"}</strong>
                </span>
                <span className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[var(--brass)]" />
                  Official: <strong className="text-[var(--ink)]">{record.company_email || "N/A"}</strong>
                </span>
                <span className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[var(--muted-custom)]" />
                  Personal: <strong className="text-[var(--ink)]">{record.email}</strong>
                </span>
                <span className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[var(--muted-custom)]" />
                  Contact: <strong className="text-[var(--ink)]">{record.phone_number}</strong>
                  {record.phone_number_2 ? ` / ${record.phone_number_2}` : ""}
                </span>
              </div>
            </div>
          </div>

          {/* ID Badge Quick Card preview */}
          <div className="shrink-0 rounded-lg border-2 border-dashed rule p-4 bg-[var(--bg)] w-full md:w-64 font-mono text-xs">
            <div className="text-[10px] uppercase font-bold text-[var(--brass)] tracking-widest text-center border-b rule pb-2">
              TR3-G INNOVATIONS ID
            </div>
            <div className="mt-2 space-y-1 text-center">
              <p className="font-semibold text-[var(--ink)]">{fullName}</p>
              <p className="text-[11px] text-[var(--muted-custom)]">{record.designation || "Personnel"}</p>
              <div className="mt-2 rounded bg-[var(--brass)]/15 py-1 px-2 font-bold text-[var(--brass)]">
                {record.staff_uid}
              </div>
              <div className="text-[9px] text-[var(--muted-custom)] pt-1">
                STATUS: {record.idcard ? "VALID & ACTIVE" : "ISSUANCE PENDING"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Personal & Demographics */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-center gap-2 border-b rule pb-3">
            <User className="h-4 w-4 text-[var(--brass)]" />
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
              Personal Information & Origin
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 font-mono text-xs">
            <div>
              <span className="text-[var(--muted-custom)] block">Date of Birth</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.date_of_birth || "Not specified"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Gender</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.gender || "Not specified"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Marital Status</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.marital_status || "Not specified"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Disability Status</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.disability || "None"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Nationality</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.country || "Nigeria"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">State of Origin</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.state_of_origin || "N/A"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">LGA of Origin</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.lga_of_origin || "N/A"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Current State</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.current_state_of_residence || record.current_state || "N/A"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Current LGA</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.current_lga_of_residence || record.current_lga || "N/A"}
              </span>
            </div>

            <div className="col-span-2">
              <span className="text-[var(--muted-custom)] block">Current Residence Address</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.current_residence_address || record.current_address || "N/A"}
              </span>
            </div>
          </div>
        </div>

        {/* Institutional & Verification */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-center gap-2 border-b rule pb-3">
            <Building className="h-4 w-4 text-[var(--brass)]" />
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
              Institutional Placement & Reference
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 font-mono text-xs">
            <div>
              <span className="text-[var(--muted-custom)] block">Staff UID</span>
              <span className="font-bold text-[var(--brass)]">{record.staff_uid}</span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Department</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.department || "General"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Designation</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.designation || "Staff Member"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Workstation</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.workstation || "Headquarters"}
              </span>
            </div>

            <div className="col-span-2">
              <span className="text-[var(--muted-custom)] block">Company Email</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.company_email || "N/A"}
              </span>
            </div>

            <div className="col-span-2">
              <span className="text-[var(--muted-custom)] block">Professional Reference</span>
              <span className="font-semibold text-[var(--ink)]">
                {record.reference || "None provided"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">ID Card Issued</span>
              <span
                className={`font-bold ${
                  record.idcard ? "text-emerald-500" : "text-amber-500"
                }`}
              >
                {record.idcard ? "Yes (Active)" : "No (Pending)"}
              </span>
            </div>

            <div>
              <span className="text-[var(--muted-custom)] block">Enrolled At</span>
              <span className="text-[var(--ink)]">
                {new Date(record.created_at).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Official Identification (NIN & Physical ID Photos) */}
      <div className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-4">
        <div className="flex items-center justify-between border-b rule pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--brass)]" />
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
              National Identification (NIN) & Documents
            </h3>
          </div>
          {record.identification_nin && (
            <span className="font-mono text-xs font-bold text-[var(--ink)] bg-[var(--bg)] px-3 py-1 rounded border rule">
              NIN: {record.identification_nin}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {/* ID Front */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--muted-custom)] block">
                Identity Document (Front)
              </span>
              {canUpdate && (
                <label className="cursor-pointer inline-flex items-center gap-1 font-mono text-[10px] text-[var(--brass)] hover:underline">
                  <Upload className="h-2.5 w-2.5" />
                  <span>{record.id_card_front_url || record.id_card_front ? "Replace" : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    disabled={uploadingDoc === "id_card_front_url"}
                    onChange={(e) => handleQuickUploadDoc("id_card_front_url", e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>

            {uploadingDoc === "id_card_front_url" ? (
              <div className="flex h-40 flex-col items-center justify-center rounded-lg border rule bg-[var(--bg)] gap-2 font-mono text-xs text-[var(--muted-custom)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--brass)]" />
                <span>Uploading front document...</span>
              </div>
            ) : record.id_card_front_url || record.id_card_front ? (
              <div className="overflow-hidden rounded-lg border rule bg-[var(--bg)]">
                {(record.id_card_front_url || record.id_card_front || "").toLowerCase().endsWith(".pdf") ||
                (record.id_card_front_url || record.id_card_front || "").includes(".pdf") ? (
                  <div className="p-8 text-center space-y-2 bg-black/5">
                    <FileText className="h-10 w-10 text-[var(--brass)] mx-auto" />
                    <p className="font-semibold text-xs text-[var(--ink)]">National ID Document (PDF)</p>
                    <p className="text-[10px] text-[var(--muted-custom)]">Government-issued credential</p>
                  </div>
                ) : (
                  <img
                    src={record.id_card_front_url || record.id_card_front}
                    alt="Identity Card Front"
                    className="w-full max-h-72 object-contain bg-black/5"
                  />
                )}
                <div className="p-2 text-right">
                  <a
                    href={record.id_card_front_url || record.id_card_front}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--brass)] hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>View Full Size / Download</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 gap-2 rounded-lg border-2 border-dashed rule bg-[var(--bg)] font-mono text-xs text-[var(--muted-custom)]">
                <span>No front document uploaded</span>
                {canUpdate && (
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded bg-[var(--brass)]/15 border border-[var(--brass)]/40 px-2.5 py-1 text-[11px] text-[var(--brass)] hover:bg-[var(--brass)]/25 transition-colors">
                    <Upload className="h-3 w-3" />
                    <span>Upload Front ID</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={(e) => handleQuickUploadDoc("id_card_front_url", e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
            )}
          </div>

          {/* ID Back */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--muted-custom)] block">
                Identity Document (Back)
              </span>
              {canUpdate && (
                <label className="cursor-pointer inline-flex items-center gap-1 font-mono text-[10px] text-[var(--brass)] hover:underline">
                  <Upload className="h-2.5 w-2.5" />
                  <span>{record.id_card_back_url || record.id_card_back ? "Replace" : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    disabled={uploadingDoc === "id_card_back_url"}
                    onChange={(e) => handleQuickUploadDoc("id_card_back_url", e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>

            {uploadingDoc === "id_card_back_url" ? (
              <div className="flex h-40 flex-col items-center justify-center rounded-lg border rule bg-[var(--bg)] gap-2 font-mono text-xs text-[var(--muted-custom)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--brass)]" />
                <span>Uploading back document...</span>
              </div>
            ) : record.id_card_back_url || record.id_card_back ? (
              <div className="overflow-hidden rounded-lg border rule bg-[var(--bg)]">
                {(record.id_card_back_url || record.id_card_back || "").toLowerCase().endsWith(".pdf") ||
                (record.id_card_back_url || record.id_card_back || "").includes(".pdf") ? (
                  <div className="p-8 text-center space-y-2 bg-black/5">
                    <FileText className="h-10 w-10 text-[var(--brass)] mx-auto" />
                    <p className="font-semibold text-xs text-[var(--ink)]">National ID Back Document (PDF)</p>
                    <p className="text-[10px] text-[var(--muted-custom)]">Government-issued credential</p>
                  </div>
                ) : (
                  <img
                    src={record.id_card_back_url || record.id_card_back}
                    alt="Identity Card Back"
                    className="w-full max-h-72 object-contain bg-black/5"
                  />
                )}
                <div className="p-2 text-right">
                  <a
                    href={record.id_card_back_url || record.id_card_back}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--brass)] hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>View Full Size / Download</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 gap-2 rounded-lg border-2 border-dashed rule bg-[var(--bg)] font-mono text-xs text-[var(--muted-custom)]">
                <span>No back document uploaded</span>
                {canUpdate && (
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded bg-[var(--brass)]/15 border border-[var(--brass)]/40 px-2.5 py-1 text-[11px] text-[var(--brass)] hover:bg-[var(--brass)]/25 transition-colors">
                    <Upload className="h-3 w-3" />
                    <span>Upload Back ID</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={(e) => handleQuickUploadDoc("id_card_back_url", e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Official Signature */}
          <div className="space-y-2 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--muted-custom)] block">
                Applicant Official Signature
              </span>
              {canUpdate && (
                <label className="cursor-pointer inline-flex items-center gap-1 font-mono text-[10px] text-[var(--brass)] hover:underline">
                  <Upload className="h-2.5 w-2.5" />
                  <span>{record.signature_url ? "Replace" : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingDoc === "signature_url"}
                    onChange={(e) => handleQuickUploadDoc("signature_url", e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>

            {uploadingDoc === "signature_url" ? (
              <div className="flex h-40 flex-col items-center justify-center rounded-lg border rule bg-[var(--bg)] gap-2 font-mono text-xs text-[var(--muted-custom)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--brass)]" />
                <span>Uploading signature...</span>
              </div>
            ) : record.signature_url ? (
              <div className="overflow-hidden rounded-lg border rule bg-[var(--bg)]">
                <img
                  src={record.signature_url}
                  alt="Applicant Official Signature"
                  className="w-full max-h-72 object-contain bg-white/5 p-2"
                />
                <div className="p-2 text-right">
                  <a
                    href={record.signature_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--brass)] hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>View Full Size</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 gap-2 rounded-lg border-2 border-dashed rule bg-[var(--bg)] font-mono text-xs text-[var(--muted-custom)]">
                <span>No signature uploaded</span>
                {canUpdate && (
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded bg-[var(--brass)]/15 border border-[var(--brass)]/40 px-2.5 py-1 text-[11px] text-[var(--brass)] hover:bg-[var(--brass)]/25 transition-colors">
                    <Upload className="h-3 w-3" />
                    <span>Upload Signature</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleQuickUploadDoc("signature_url", e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Guarantors Section (Note two guarantors) */}
      <div className="rounded-xl border rule bg-[var(--surface)] p-5 space-y-4">
        <div className="flex items-center gap-2 border-b rule pb-3">
          <Users className="h-4 w-4 text-[var(--brass)]" />
          <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
            Guarantors (Optional)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Guarantor 1 */}
          <div className="rounded-lg border rule bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between border-b rule pb-2">
              <span className="font-mono text-xs font-bold text-[var(--brass)] uppercase">
                First Guarantor
              </span>
              <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                Primary
              </span>
            </div>

            <div className="flex items-start gap-3">
              {record.guarantor_1?.passport_url || record.guarantor_1?.passport ? (
                <img
                  src={record.guarantor_1.passport_url || record.guarantor_1.passport}
                  alt={record.guarantor_1.full_name || "Guarantor 1"}
                  className="h-16 w-16 shrink-0 rounded-lg border rule object-cover bg-[var(--surface)]"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border rule bg-[var(--surface)] font-mono text-xs text-[var(--muted-custom)]">
                  No Photo
                </div>
              )}

              <div className="space-y-1 font-mono text-xs min-w-0">
                <p className="font-semibold text-sm text-[var(--ink)] truncate">
                  {record.guarantor_1?.full_name || "Not provided"}
                </p>
                <p className="text-[var(--muted-custom)] flex items-center gap-1 truncate">
                  <Mail className="h-3 w-3 shrink-0" />
                  {record.guarantor_1?.email || "N/A"}
                </p>
                <p className="text-[var(--muted-custom)] flex items-center gap-1">
                  <Phone className="h-3 w-3 shrink-0" />
                  {record.guarantor_1?.phone || "N/A"}
                </p>
              </div>
            </div>

            <div className="font-mono text-xs pt-1 border-t rule space-y-1">
              {(record.guarantor_1?.relationship || record.guarantor_1?.occupation) && (
                <p className="text-[var(--brass)] text-[11px]">
                  {record.guarantor_1.occupation ? `${record.guarantor_1.occupation} • ` : ""}
                  {record.guarantor_1.relationship || ""}
                </p>
              )}
              {record.guarantor_1?.organization && (
                <p className="text-[var(--muted-custom)] text-[11px]">
                  Organization: {record.guarantor_1.organization}
                </p>
              )}
              {(record.guarantor_1?.state || record.guarantor_1?.lga) && (
                <p className="text-[var(--muted-custom)] text-[11px]">
                  Location: {record.guarantor_1.lga ? `${record.guarantor_1.lga}, ` : ""}{record.guarantor_1.state || ""}
                </p>
              )}
              <span className="text-[var(--muted-custom)] block text-[11px]">Address:</span>
              <p className="text-[var(--ink)] text-xs">
                {record.guarantor_1?.address || "Not provided"}
              </p>
            </div>

            {/* Guarantor 1 ID Document */}
            {record.guarantor_1?.id_card_url && (
              <div className="font-mono text-xs pt-2 border-t rule space-y-1.5">
                <span className="text-[var(--muted-custom)] block text-[11px] font-semibold">
                  Guarantor Identity Document:
                </span>
                {record.guarantor_1.id_card_url.toLowerCase().endsWith(".pdf") ||
                record.guarantor_1.id_card_url.includes(".pdf") ? (
                  <div className="flex items-center justify-between rounded border rule bg-[var(--surface)] p-2.5">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[var(--brass)]" />
                      <div>
                        <span className="text-[11px] font-bold text-[var(--ink)] block">
                          ID Document (PDF)
                        </span>
                        <span className="text-[10px] text-[var(--muted-custom)]">
                          Attestation credential
                        </span>
                      </div>
                    </div>
                    <a
                      href={record.guarantor_1.id_card_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-[var(--brass)]/15 border border-[var(--brass)]/40 px-2 py-1 font-mono text-[11px] text-[var(--brass)] hover:bg-[var(--brass)]/25"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>View PDF</span>
                    </a>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-lg border rule bg-[var(--surface)] p-1">
                    <img
                      src={record.guarantor_1.id_card_url}
                      alt="Guarantor 1 ID Document"
                      className="w-full max-h-48 object-contain bg-black/5 rounded"
                    />
                    <div className="pt-1 px-1 text-right">
                      <a
                        href={record.guarantor_1.id_card_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--brass)] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>View Full Size ID</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {record.guarantor_1?.signature_url && (
              <div className="font-mono text-xs pt-1 border-t rule">
                <span className="text-[var(--muted-custom)] block text-[11px] mb-1">
                  Guarantor Signature:
                </span>
                <div className="rounded border rule bg-[var(--surface)] p-1 inline-block">
                  <img
                    src={record.guarantor_1.signature_url}
                    alt="Guarantor 1 Signature"
                    className="h-9 max-w-[130px] object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Guarantor 2 */}
          <div className="rounded-lg border rule bg-[var(--bg)] p-4 space-y-3">
            <div className="flex items-center justify-between border-b rule pb-2">
              <span className="font-mono text-xs font-bold text-[var(--brass)] uppercase">
                Second Guarantor
              </span>
              <span className="font-mono text-[11px] text-[var(--muted-custom)]">
                Secondary
              </span>
            </div>

            <div className="flex items-start gap-3">
              {record.guarantor_2?.passport_url || record.guarantor_2?.passport ? (
                <img
                  src={record.guarantor_2.passport_url || record.guarantor_2.passport}
                  alt={record.guarantor_2.full_name || "Guarantor 2"}
                  className="h-16 w-16 shrink-0 rounded-lg border rule object-cover bg-[var(--surface)]"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border rule bg-[var(--surface)] font-mono text-xs text-[var(--muted-custom)]">
                  No Photo
                </div>
              )}

              <div className="space-y-1 font-mono text-xs min-w-0">
                <p className="font-semibold text-sm text-[var(--ink)] truncate">
                  {record.guarantor_2?.full_name || "Not provided"}
                </p>
                <p className="text-[var(--muted-custom)] flex items-center gap-1 truncate">
                  <Mail className="h-3 w-3 shrink-0" />
                  {record.guarantor_2?.email || "N/A"}
                </p>
                <p className="text-[var(--muted-custom)] flex items-center gap-1">
                  <Phone className="h-3 w-3 shrink-0" />
                  {record.guarantor_2?.phone || "N/A"}
                </p>
              </div>
            </div>

            <div className="font-mono text-xs pt-1 border-t rule space-y-1">
              {(record.guarantor_2?.relationship || record.guarantor_2?.occupation) && (
                <p className="text-[var(--brass)] text-[11px]">
                  {record.guarantor_2.occupation ? `${record.guarantor_2.occupation} • ` : ""}
                  {record.guarantor_2.relationship || ""}
                </p>
              )}
              {record.guarantor_2?.organization && (
                <p className="text-[var(--muted-custom)] text-[11px]">
                  Organization: {record.guarantor_2.organization}
                </p>
              )}
              {(record.guarantor_2?.state || record.guarantor_2?.lga) && (
                <p className="text-[var(--muted-custom)] text-[11px]">
                  Location: {record.guarantor_2.lga ? `${record.guarantor_2.lga}, ` : ""}{record.guarantor_2.state || ""}
                </p>
              )}
              <span className="text-[var(--muted-custom)] block text-[11px]">Address:</span>
              <p className="text-[var(--ink)] text-xs">
                {record.guarantor_2?.address || "Not provided"}
              </p>
            </div>

            {/* Guarantor 2 ID Document */}
            {record.guarantor_2?.id_card_url && (
              <div className="font-mono text-xs pt-2 border-t rule space-y-1.5">
                <span className="text-[var(--muted-custom)] block text-[11px] font-semibold">
                  Guarantor Identity Document:
                </span>
                {record.guarantor_2.id_card_url.toLowerCase().endsWith(".pdf") ||
                record.guarantor_2.id_card_url.includes(".pdf") ? (
                  <div className="flex items-center justify-between rounded border rule bg-[var(--surface)] p-2.5">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[var(--brass)]" />
                      <div>
                        <span className="text-[11px] font-bold text-[var(--ink)] block">
                          ID Document (PDF)
                        </span>
                        <span className="text-[10px] text-[var(--muted-custom)]">
                          Attestation credential
                        </span>
                      </div>
                    </div>
                    <a
                      href={record.guarantor_2.id_card_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-[var(--brass)]/15 border border-[var(--brass)]/40 px-2 py-1 font-mono text-[11px] text-[var(--brass)] hover:bg-[var(--brass)]/25"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>View PDF</span>
                    </a>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-lg border rule bg-[var(--surface)] p-1">
                    <img
                      src={record.guarantor_2.id_card_url}
                      alt="Guarantor 2 ID Document"
                      className="w-full max-h-48 object-contain bg-black/5 rounded"
                    />
                    <div className="pt-1 px-1 text-right">
                      <a
                        href={record.guarantor_2.id_card_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--brass)] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>View Full Size ID</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {record.guarantor_2?.signature_url && (
              <div className="font-mono text-xs pt-1 border-t rule">
                <span className="text-[var(--muted-custom)] block text-[11px] mb-1">
                  Guarantor Signature:
                </span>
                <div className="rounded border rule bg-[var(--surface)] p-1 inline-block">
                  <img
                    src={record.guarantor_2.signature_url}
                    alt="Guarantor 2 Signature"
                    className="h-9 max-w-[130px] object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Educational Background */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center justify-between border-b rule pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-[var(--brass)]" />
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
                Educational Background
              </h3>
            </div>
            {record.highest_education_level && (
              <span className="rounded-full bg-[var(--brass)]/15 border border-[var(--brass)]/30 px-3 py-0.5 font-mono text-[11px] font-semibold text-[var(--brass)]">
                {record.highest_education_level}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">School / Institution</span>
              <p className="font-semibold text-[var(--ink)] text-sm">
                {record.school_name || "Not provided"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Highest Level Attained</span>
              <p className="font-semibold text-[var(--ink)] text-sm">
                {record.highest_education_level || "Not specified"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Years Spent / Duration</span>
              <p className="font-semibold text-[var(--ink)] text-sm">
                {record.years_spent || "Not specified"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Institution State</span>
              <p className="text-[var(--ink)] font-medium">
                {record.education_state || "N/A"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Institution LGA</span>
              <p className="text-[var(--ink)] font-medium">
                {record.education_lga || "N/A"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1 md:col-span-2 lg:col-span-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Institution Physical Address</span>
              <p className="text-[var(--ink)] font-medium truncate">
                {record.education_address || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Bank & Settlement Information */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-4">
          <div className="flex items-center gap-2 border-b rule pb-3">
            <Landmark className="h-5 w-5 text-[var(--brass)]" />
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
              Bank & Settlement Details
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Bank Name</span>
              <p className="font-semibold text-[var(--ink)] text-sm">
                {record.bank_name || "Not provided"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Bank Code</span>
              <p className="font-semibold text-[var(--brass)] text-sm tracking-wider">
                {record.bank_code || "N/A"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Account Number</span>
              <p className="font-semibold text-[var(--ink)] text-sm tracking-widest">
                {record.account_number || "Not provided"}
              </p>
            </div>

            <div className="rounded-lg border rule bg-[var(--bg)] p-3 space-y-1">
              <span className="text-[var(--muted-custom)] text-[11px] block">Account Name</span>
              <p className="font-semibold text-[var(--ink)] text-sm">
                {record.account_name || "Not provided"}
              </p>
            </div>
          </div>
        </div>

        {/* Attestation & Consent Status */}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Data Consent & Attestation
                </span>
                <span className="rounded bg-emerald-500/20 text-emerald-300 px-2 py-0.5 font-mono text-[10px] font-semibold">
                  {record.consent_attestation ? "VERIFIED & ATTESTED" : "PENDING ATTESTATION"}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--muted-custom)] leading-relaxed">
                Staff member consented to personal and educational background data verification and attested that all supplied records are authentic.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 print:hidden">
          <div className="w-full max-w-md rounded-xl border border-red-500/40 bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 border-b rule pb-3">
              <div className="p-2.5 rounded-full bg-red-500/15 text-red-500">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  Delete Personnel Record
                </h3>
                <p className="font-mono text-xs text-[var(--muted-custom)]">
                  Permanent removal confirmation
                </p>
              </div>
            </div>

            <p className="text-sm text-[var(--muted-custom)] leading-relaxed">
              Are you sure you want to permanently delete the BioData record for{" "}
              <strong className="text-[var(--ink)]">{fullName}</strong> (Staff UID:{" "}
              <span className="font-mono text-[var(--brass)]">{record.staff_uid}</span>)? This action cannot be reversed.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="btn-outline px-4 py-2 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDelete}
                disabled={deleting}
                className="rounded bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-mono font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Record</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit BioData Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto print:hidden">
          <div className="my-8 w-full max-w-2xl rounded-xl border border-[var(--brass)]/40 bg-[var(--surface)] p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b rule pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-[var(--brass)]/15 text-[var(--brass)]">
                  <Pencil className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                    Edit Personnel Profile
                  </h3>
                  <p className="font-mono text-xs text-[var(--muted-custom)]">
                    Staff UID: {record.staff_uid}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="rounded p-1 text-[var(--muted-custom)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveEdit} className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.first_name}
                    onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.last_name}
                    onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Other Name</label>
                  <input
                    type="text"
                    value={editForm.other_name}
                    onChange={(e) => setEditForm({ ...editForm, other_name: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={13}
                    required
                    value={editForm.phone_number}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        phone_number: e.target.value.replace(/\D/g, "").slice(0, 13),
                      })
                    }
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Designation</label>
                  <input
                    type="text"
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Department</label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Workstation</label>
                  <input
                    type="text"
                    value={editForm.workstation}
                    onChange={(e) => setEditForm({ ...editForm, workstation: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">National ID Number (NIN)</label>
                  <input
                    type="text"
                    maxLength={11}
                    value={editForm.identification_nin}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        identification_nin: e.target.value.replace(/\D/g, "").slice(0, 11),
                      })
                    }
                    placeholder="11-digit NIN"
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)] font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Smart ID Card</label>
                  <select
                    value={editForm.idcard ? "true" : "false"}
                    onChange={(e) => setEditForm({ ...editForm, idcard: e.target.value === "true" })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  >
                    <option value="false">Pending Issuance</option>
                    <option value="true">Issued & Active</option>
                  </select>
                </div>
              </div>

              {/* Residential & Origin Fields */}
              <div className="border-t rule pt-3 space-y-3">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brass)]">
                  Residence & Origin Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">State of Origin</label>
                    <input
                      type="text"
                      value={editForm.state_of_origin}
                      onChange={(e) => setEditForm({ ...editForm, state_of_origin: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">LGA of Origin</label>
                    <input
                      type="text"
                      value={editForm.lga_of_origin}
                      onChange={(e) => setEditForm({ ...editForm, lga_of_origin: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Current State of Residence</label>
                    <input
                      type="text"
                      value={editForm.current_state_of_residence}
                      onChange={(e) => setEditForm({ ...editForm, current_state_of_residence: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Current LGA of Residence</label>
                    <input
                      type="text"
                      value={editForm.current_lga_of_residence}
                      onChange={(e) => setEditForm({ ...editForm, current_lga_of_residence: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[var(--muted-custom)] mb-1">Current Residence Address</label>
                  <textarea
                    rows={2}
                    value={editForm.current_residence_address}
                    onChange={(e) => setEditForm({ ...editForm, current_residence_address: e.target.value })}
                    placeholder="Residential street address..."
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
              </div>

              {/* Education & Banking */}
              <div className="border-t rule pt-3 space-y-3">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brass)]">
                  Education & Bank Settlement
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">School / Institution</label>
                    <input
                      type="text"
                      value={editForm.school_name}
                      onChange={(e) => setEditForm({ ...editForm, school_name: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Highest Qualification</label>
                    <input
                      type="text"
                      value={editForm.highest_education_level}
                      onChange={(e) => setEditForm({ ...editForm, highest_education_level: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={editForm.bank_name}
                      onChange={(e) => setEditForm({ ...editForm, bank_name: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Account Number</label>
                    <input
                      type="text"
                      value={editForm.account_number}
                      onChange={(e) => setEditForm({ ...editForm, account_number: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)] font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Account Name</label>
                    <input
                      type="text"
                      value={editForm.account_name}
                      onChange={(e) => setEditForm({ ...editForm, account_name: e.target.value })}
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                </div>
              </div>

              {/* Document Attachments */}
              <div className="border-t rule pt-3 space-y-3">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--brass)]">
                  Identity Documents & Media Credentials
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Passport Photo URL</label>
                    <input
                      type="text"
                      value={editForm.passport_url}
                      onChange={(e) => setEditForm({ ...editForm, passport_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">Official Signature URL</label>
                    <input
                      type="text"
                      value={editForm.signature_url}
                      onChange={(e) => setEditForm({ ...editForm, signature_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">ID Document Front URL</label>
                    <input
                      type="text"
                      value={editForm.id_card_front_url}
                      onChange={(e) => setEditForm({ ...editForm, id_card_front_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[var(--muted-custom)] mb-1">ID Document Back URL</label>
                    <input
                      type="text"
                      value={editForm.id_card_back_url}
                      onChange={(e) => setEditForm({ ...editForm, id_card_back_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t rule">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  disabled={savingEdit}
                  className="btn-outline px-4 py-2 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="btn-brass px-5 py-2 text-xs font-mono font-semibold flex items-center gap-2"
                >
                  {savingEdit ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Saving Updates...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ID Card Toggle Confirmation Modal */}
      {showToggleCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 print:hidden">
          <div className="w-full max-w-md rounded-xl border border-[var(--brass)]/40 bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 border-b rule pb-3">
              <div className="p-2.5 rounded-full bg-[var(--brass)]/15 text-[var(--brass)]">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  Confirm ID Card Status Change
                </h3>
                <p className="font-mono text-xs text-[var(--muted-custom)]">
                  Physical and digital smart badge authorization
                </p>
              </div>
            </div>

            <p className="text-sm text-[var(--muted-custom)] leading-relaxed">
              Are you sure you want to change the Smart ID Card status for <strong className="text-[var(--ink)]">{fullName}</strong> from{" "}
              <strong className={record.idcard ? "text-emerald-400" : "text-amber-400"}>
                {record.idcard ? "Issued" : "Pending"}
              </strong>{" "}
              to{" "}
              <strong className={!record.idcard ? "text-emerald-400" : "text-amber-400"}>
                {!record.idcard ? "Issued" : "Pending"}
              </strong>
              ?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowToggleCardModal(false)}
                disabled={togglingCard}
                className="btn-outline px-4 py-2 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeToggleIdCard}
                disabled={togglingCard}
                className="btn-brass px-4 py-2 text-xs font-mono font-semibold flex items-center gap-2"
              >
                {togglingCard ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Confirm Status Change</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Dedicated TR3-G Official Letterhead Dossier for Browser Print Engine */}
      <div className="hidden print:block">
        <DossierDocument record={record} />
      </div>
    </>
  )
}
