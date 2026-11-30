"use client"

import * as React from "react"
import Link from "next/link"
import {
  UserCheck,
  Clock,
  Search,
  Filter,
  Eye,
  Trash2,
  ExternalLink,
  Plus,
  RefreshCw,
  Building,
  CreditCard,
  Phone,
  Mail,
  Shield,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Send,
  Loader2,
  Pencil,
  X,
  Download,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { exportToCSV } from "@/lib/csv-export"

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
  current_lga?: string
  current_address?: string
  country?: string
  highest_education_level?: string
  school_name?: string
  education_state?: string
  education_lga?: string
  education_address?: string
  years_spent?: string
  bank_name?: string
  bank_code?: string
  account_number?: string
  account_name?: string
  guarantor_1?: any
  guarantor_2?: any
  staff_uid: string
  created_at: string
}

export default function AdminBioDataListPage() {
  const { canDelete, canUpdate } = useAdminAuth()
  const [items, setItems] = React.useState<BioDataRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [departmentFilter, setDepartmentFilter] = React.useState("all")
  const [idCardFilter, setIdCardFilter] = React.useState("all")
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [updatingId, setUpdatingId] = React.useState<string | null>(null)
  const [resendingId, setResendingId] = React.useState<string | null>(null)
  const [resendingGeneral, setResendingGeneral] = React.useState(false)
  const [confirmGeneralModal, setConfirmGeneralModal] = React.useState(false)

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = React.useState<{ id: string; name: string; staff_uid?: string } | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  // Edit Personnel Modal State
  const [editingRecord, setEditingRecord] = React.useState<BioDataRecord | null>(null)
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
  })
  const [savingEdit, setSavingEdit] = React.useState(false)

  // ID Card Toggle Confirmation Modal State
  const [toggleCardTarget, setToggleCardTarget] = React.useState<{ id: string; name: string; currentStatus: boolean } | null>(null)
  const [togglingCard, setTogglingCard] = React.useState(false)

  const loadData = async () => {
    try {
      setLoading(true)
      setError("")
      const res = await fetch("/api/admin/biodata")
      if (res.ok) {
        const data = await res.json()
        setItems(Array.isArray(data) ? data : [])
      } else {
        const d = await res.json()
        throw new Error(d.error || "Failed to load biodata records")
      }
    } catch (err: any) {
      setError(err.message || "Failed to load records")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadData()
  }, [])

  const executeToggleIdCard = async () => {
    if (!toggleCardTarget || !canUpdate) return
    try {
      setTogglingCard(true)
      const nextStatus = !toggleCardTarget.currentStatus
      const res = await fetch(`/api/admin/biodata/${toggleCardTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idcard: nextStatus }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to update ID card status")
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === toggleCardTarget.id ? { ...item, idcard: nextStatus } : item
        )
      )
      setSuccess(`Smart ID card status updated to ${nextStatus ? "Issued" : "Pending"} for ${toggleCardTarget.name}.`)
      setTimeout(() => setSuccess(""), 4000)
      setToggleCardTarget(null)
    } catch (err: any) {
      setError(err.message || "Failed to update ID card status")
    } finally {
      setTogglingCard(false)
    }
  }

  const executeDelete = async () => {
    if (!deleteTarget || !canDelete) return
    try {
      setDeleting(true)
      setError("")
      const res = await fetch(`/api/admin/biodata/${deleteTarget.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Failed to delete record")
      }
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      setSuccess(`BioData record for ${deleteTarget.name} deleted successfully.`)
      setTimeout(() => setSuccess(""), 4000)
      setDeleteTarget(null)
    } catch (err: any) {
      setError(err.message || "Failed to delete record")
    } finally {
      setDeleting(false)
    }
  }

  const startEdit = (rec: BioDataRecord) => {
    setEditingRecord(rec)
    setEditForm({
      first_name: rec.first_name || "",
      last_name: rec.last_name || "",
      other_name: rec.other_name || "",
      email: rec.email || "",
      phone_number: rec.phone_number || "",
      phone_number_2: rec.phone_number_2 || "",
      designation: rec.designation || "",
      department: rec.department || "",
      workstation: rec.workstation || "",
      marital_status: rec.marital_status || "Single",
      idcard: Boolean(rec.idcard),
    })
  }

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingRecord || !canUpdate) return
    try {
      setSavingEdit(true)
      setError("")
      const res = await fetch(`/api/admin/biodata/${editingRecord.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update record")
      }
      setItems((prev) =>
        prev.map((item) => (item.id === editingRecord.id ? { ...item, ...editForm } : item))
      )
      setSuccess(`BioData record for ${editForm.first_name} ${editForm.last_name} updated successfully.`)
      setTimeout(() => setSuccess(""), 4000)
      setEditingRecord(null)
    } catch (err: any) {
      setError(err.message || "Failed to save edits")
    } finally {
      setSavingEdit(false)
    }
  }

  const handleResendSingle = async (id: string, name: string, email: string) => {
    try {
      setResendingId(id)
      setError("")
      setSuccess("")
      const res = await fetch("/api/admin/biodata/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to resend confirmation email")
      }
      setSuccess(data.message || `Confirmation & guarantor form link resent to ${name} (${email})`)
      setTimeout(() => setSuccess(""), 5000)
    } catch (err: any) {
      setError(err.message || "Failed to resend confirmation email")
    } finally {
      setResendingId(null)
    }
  }

  const handleGeneralResend = async () => {
    setConfirmGeneralModal(false)
    try {
      setResendingGeneral(true)
      setError("")
      setSuccess("")
      const res = await fetch("/api/admin/biodata/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ general: true }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to complete general email resend")
      }
      setSuccess(data.message || `General email dispatch completed successfully.`)
      setTimeout(() => setSuccess(""), 6000)
    } catch (err: any) {
      setError(err.message || "General email resend failed")
    } finally {
      setResendingGeneral(false)
    }
  }

  // Derive unique departments
  const departments = React.useMemo(() => {
    const set = new Set<string>()
    items.forEach((item) => {
      if (item.department) set.add(item.department)
    })
    return Array.from(set).sort()
  }, [items])

  // Filter items
  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      const fullName = `${item.first_name} ${item.last_name} ${item.other_name || ""}`.toLowerCase()
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        fullName.includes(q) ||
        (item.staff_uid && item.staff_uid.toLowerCase().includes(q)) ||
        (item.email && item.email.toLowerCase().includes(q)) ||
        (item.company_email && item.company_email.toLowerCase().includes(q)) ||
        (item.phone_number && item.phone_number.includes(q)) ||
        (item.designation && item.designation.toLowerCase().includes(q)) ||
        (item.identification_nin && item.identification_nin.includes(q))

      const matchesDept =
        departmentFilter === "all" || item.department === departmentFilter

      const matchesIdCard =
        idCardFilter === "all" ||
        (idCardFilter === "issued" && item.idcard) ||
        (idCardFilter === "pending" && !item.idcard)

      return matchesSearch && matchesDept && matchesIdCard
    })
  }, [items, search, departmentFilter, idCardFilter])

  // Stats
  const totalCount = items.length
  const idCardsIssuedCount = items.filter((i) => i.idcard).length
  const pendingIdCards = totalCount - idCardsIssuedCount

  const handleDownloadCSV = () => {
    const dataToExport = filteredItems.length > 0 ? filteredItems : items
    if (dataToExport.length === 0) return

    const headers = [
      "Staff UID",
      "First Name",
      "Last Name",
      "Other Name",
      "Email",
      "Company Email",
      "Phone Number",
      "Alternate Phone",
      "Designation",
      "Department",
      "Workstation",
      "Smart ID Issued",
      "Marital Status",
      "Date of Birth",
      "Gender",
      "Disability",
      "NIN",
      "State of Origin",
      "LGA of Origin",
      "Current State",
      "Current LGA",
      "Current Residence Address",
      "Country",
      "Highest Education",
      "School Name",
      "Education State",
      "Education LGA",
      "Education Address",
      "Years Spent",
      "Bank Name",
      "Bank Code",
      "Account Number",
      "Account Name",
      "Guarantor 1 Name",
      "Guarantor 1 Phone",
      "Guarantor 1 Email",
      "Guarantor 1 Relationship",
      "Guarantor 1 Organization",
      "Guarantor 1 Address",
      "Guarantor 2 Name",
      "Guarantor 2 Phone",
      "Guarantor 2 Email",
      "Guarantor 2 Relationship",
      "Guarantor 2 Organization",
      "Guarantor 2 Address",
      "Passport URL",
      "ID Front URL",
      "ID Back URL",
      "Signature URL",
      "Enrolled Date",
    ]

    const rows = dataToExport.map((item) => [
      item.staff_uid || "",
      item.first_name || "",
      item.last_name || "",
      item.other_name || "",
      item.email || "",
      item.company_email || "",
      item.phone_number || "",
      item.phone_number_2 || "",
      item.designation || "",
      item.department || "",
      item.workstation || "",
      item.idcard ? "Issued" : "Pending",
      item.marital_status || "",
      item.date_of_birth || "",
      item.gender || "",
      item.disability || "",
      item.identification_nin || "",
      item.state_of_origin || "",
      item.lga_of_origin || "",
      item.current_state || "",
      item.current_lga || "",
      item.current_address || "",
      item.country || "",
      item.highest_education_level || "",
      item.school_name || "",
      item.education_state || "",
      item.education_lga || "",
      item.education_address || "",
      item.years_spent || "",
      item.bank_name || "",
      item.bank_code || "",
      item.account_number || "",
      item.account_name || "",
      item.guarantor_1?.full_name || `${item.guarantor_1?.first_name || ""} ${item.guarantor_1?.last_name || ""}`.trim(),
      item.guarantor_1?.phone || "",
      item.guarantor_1?.email || "",
      item.guarantor_1?.relationship || "",
      item.guarantor_1?.organization || "",
      item.guarantor_1?.address || "",
      item.guarantor_2?.full_name || `${item.guarantor_2?.first_name || ""} ${item.guarantor_2?.last_name || ""}`.trim(),
      item.guarantor_2?.phone || "",
      item.guarantor_2?.email || "",
      item.guarantor_2?.relationship || "",
      item.guarantor_2?.organization || "",
      item.guarantor_2?.address || "",
      item.passport_url || item.passport || "",
      item.id_card_front_url || item.id_card_front || "",
      item.id_card_back_url || item.id_card_back || "",
      item.signature_url || "",
      item.created_at || "",
    ])

    exportToCSV(`tr3g-biodata-records-${new Date().toISOString().slice(0, 10)}`, headers, rows)
  }

  return (
    <div className="space-y-6">
      {/* Top Banner & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[var(--ink)]">
            Personnel BioData Records
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
            Enrolled personnel database, background verification, NIN identification, and ID cards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={items.length === 0}
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)] hover:text-[var(--brass)] disabled:opacity-50"
            title="Download complete personnel biodata records (CSV)"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmGeneralModal(true)}
            disabled={resendingGeneral || items.length === 0}
            className="flex items-center gap-1.5 rounded border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3 py-2 font-mono text-xs text-[var(--brass)] transition-all hover:bg-[var(--brass)]/20 disabled:opacity-50"
            title="Resend confirmation and guarantor form link to all personnel"
          >
            {resendingGeneral ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Dispatching...</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>General Resend Emails</span>
              </>
            )}
          </button>

          <Link
            href="/admin/attendance"
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)]"
          >
            <Clock className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Attendance Logs</span>
          </Link>

          <Link
            href="/public/bio-data/create-new"
            target="_blank"
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Public Intake Form</span>
          </Link>

          <Link
            href="/bio-data/edit"
            target="_blank"
            className="flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--brass)]"
            title="Open Public Self-Service Edit Portal"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Public Edit Portal</span>
          </Link>

          <Link
            href="/admin/biodata/new"
            className="flex items-center gap-1.5 rounded bg-[var(--brass)] px-3.5 py-2 font-mono text-xs font-semibold text-black transition-opacity hover:opacity-90 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Enroll New Staff</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border rule bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[var(--muted-custom)] uppercase">
              Total Enrolled
            </span>
            <UserCheck className="h-4 w-4 text-[var(--brass)]" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-[var(--ink)]">
            {totalCount}
          </p>
        </div>

        <div className="rounded-lg border rule bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[var(--muted-custom)] uppercase">
              ID Cards Issued
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-emerald-500">
            {idCardsIssuedCount}
          </p>
        </div>

        <div className="rounded-lg border rule bg-[var(--surface)] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[var(--muted-custom)] uppercase">
              ID Cards Pending
            </span>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-amber-500">
            {pendingIdCards}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 p-3 font-mono text-xs text-red-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 font-mono text-xs text-emerald-500">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Search and Filter Controls */}
      <div className="flex flex-col gap-3 rounded-lg border rule bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted-custom)]" />
          <input
            type="text"
            placeholder="Search by name, Staff UID, email, NIN, designation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border rule bg-[var(--bg)] pl-9 pr-3 py-2 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border rule bg-[var(--bg)] px-2.5 py-1.5">
            <Building className="h-3.5 w-3.5 text-[var(--muted-custom)]" />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="bg-transparent font-mono text-xs text-[var(--ink)] focus:outline-none cursor-pointer"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 rounded-md border rule bg-[var(--bg)] px-2.5 py-1.5">
            <CreditCard className="h-3.5 w-3.5 text-[var(--muted-custom)]" />
            <select
              value={idCardFilter}
              onChange={(e) => setIdCardFilter(e.target.value)}
              className="bg-transparent font-mono text-xs text-[var(--ink)] focus:outline-none cursor-pointer"
            >
              <option value="all">All ID Statuses</option>
              <option value="issued">Issued Only</option>
              <option value="pending">Pending Only</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={filteredItems.length === 0}
            title="Download CSV of current list"
            className="flex items-center gap-1.5 rounded-md border rule bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] hover:text-[var(--brass)] hover:border-[var(--brass)] transition-colors disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-[var(--brass)]" />
            <span>Download CSV</span>
          </button>

          <button
            onClick={loadData}
            title="Refresh List"
            className="rounded-md border rule bg-[var(--bg)] p-2 text-[var(--muted-custom)] hover:text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Records Table */}
      <div className="overflow-hidden rounded-lg border rule bg-[var(--surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b rule bg-[var(--bg)] text-[var(--muted-custom)] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Personnel</th>
                <th className="px-4 py-3">Staff UID</th>
                <th className="px-4 py-3">Department & Role</th>
                <th className="px-4 py-3">NIN</th>
                <th className="px-4 py-3 text-center">ID Card</th>
                <th className="px-4 py-3">Enrolled</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y rule text-[var(--ink)]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[var(--muted-custom)]">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin text-[var(--brass)]" />
                      <span>Loading BioData records...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[var(--muted-custom)]">
                    {search || departmentFilter !== "all" || idCardFilter !== "all"
                      ? "No records matched your search filters."
                      : "No personnel biodata records enrolled yet."}
                  </td>
                </tr>
              ) : (
                filteredItems.map((rec) => {
                  const fullName = `${rec.first_name} ${rec.last_name} ${
                    rec.other_name ? rec.other_name : ""
                  }`.trim()

                  return (
                    <tr
                      key={rec.id}
                      className="transition-colors hover:bg-[var(--bg)]/50"
                    >
                      {/* Personnel */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {rec.passport ? (
                            <img
                              src={rec.passport}
                              alt={fullName}
                              className="h-10 w-10 shrink-0 rounded-full border rule object-cover bg-[var(--bg)]"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border rule bg-[var(--brass)]/10 text-[var(--brass)] font-bold">
                              {rec.first_name?.[0]}
                              {rec.last_name?.[0]}
                            </div>
                          )}
                          <div className="min-w-0">
                            <Link
                              href={`/admin/biodata/${rec.id}`}
                              className="font-semibold text-[var(--ink)] hover:text-[var(--brass)] hover:underline truncate block"
                            >
                              {fullName}
                            </Link>
                            <div className="flex flex-col text-[11px] text-[var(--muted-custom)] truncate">
                              <span className="flex items-center gap-1">
                                <Mail className="h-2.5 w-2.5" />
                                {rec.company_email || rec.email}
                              </span>
                              <span className="flex items-center gap-1">
                                <Phone className="h-2.5 w-2.5" />
                                {rec.phone_number}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Staff UID */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-block rounded bg-[var(--brass)]/15 px-2 py-0.5 font-bold text-[var(--brass)] border border-[var(--brass)]/30">
                          {rec.staff_uid || "PENDING"}
                        </span>
                      </td>

                      {/* Department & Role */}
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--ink)] truncate max-w-[160px]">
                          {rec.designation || "Staff Member"}
                        </div>
                        <div className="text-[11px] text-[var(--muted-custom)] truncate max-w-[160px]">
                          {rec.department || "General"}
                        </div>
                      </td>

                      {/* NIN */}
                      <td className="px-4 py-3 whitespace-nowrap text-[var(--muted-custom)]">
                        {rec.identification_nin ? (
                          <span className="font-mono">{rec.identification_nin}</span>
                        ) : (
                          <span className="text-[var(--muted-custom)]/50 italic">None</span>
                        )}
                      </td>

                      {/* ID Card Status & Toggle */}
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <button
                          onClick={() =>
                            setToggleCardTarget({
                              id: rec.id,
                              name: fullName,
                              currentStatus: rec.idcard,
                            })
                          }
                          disabled={!canUpdate}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-all ${
                            rec.idcard
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                              : "border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20"
                          }`}
                          title="Click to toggle ID Card issuance status"
                        >
                          {rec.idcard ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Issued</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3" />
                              <span>Pending</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Enrolled Date */}
                      <td className="px-4 py-3 whitespace-nowrap text-[var(--muted-custom)]">
                        {rec.created_at
                          ? new Date(rec.created_at).toLocaleDateString()
                          : "—"}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleResendSingle(rec.id, fullName, rec.email)}
                            disabled={resendingId === rec.id}
                            className="rounded p-1.5 text-[var(--brass)] hover:bg-[var(--brass)]/15 transition-colors disabled:opacity-50"
                            title={`Resend Confirmation & Guarantor Email to ${rec.email || fullName}`}
                          >
                            {resendingId === rec.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-[var(--brass)]" />
                            ) : (
                              <Mail className="h-4 w-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => startEdit(rec)}
                            disabled={!canUpdate}
                            className="rounded p-1.5 text-[var(--muted-custom)] hover:text-[var(--ink)] hover:bg-[var(--bg)] transition-colors disabled:opacity-40"
                            title="Edit Personnel Profile"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          <Link
                            href={`/admin/biodata/${rec.id}`}
                            className="rounded p-1.5 text-[var(--muted-custom)] hover:text-[var(--ink)] hover:bg-[var(--bg)]"
                            title="View Full Profile & ID Card"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>

                          <Link
                            href={`/bio-data/edit?staff_id=${encodeURIComponent(rec.staff_uid)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded p-1.5 text-[var(--muted-custom)] hover:text-[var(--brass)] hover:bg-[var(--bg)] transition-colors"
                            title="Open Public Self-Service Edit Form"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>

                          {canDelete && (
                            <button
                              onClick={() =>
                                setDeleteTarget({
                                  id: rec.id,
                                  name: fullName,
                                  staff_uid: rec.staff_uid,
                                })
                              }
                              className="rounded p-1.5 text-red-500/70 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                              title="Delete Record"
                            >
                              <Trash2 className="h-4 w-4" />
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

      {/* General Resend Confirmation Modal */}
      {confirmGeneralModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--brass)]/40 bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 border-b rule pb-3">
              <div className="p-2 rounded-full bg-[var(--brass)]/15 text-[var(--brass)]">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-[var(--ink)]">
                  General Email Dispatch
                </h3>
                <p className="font-mono text-xs text-[var(--muted-custom)]">
                  Bulk guarantor endorsement invitations
                </p>
              </div>
            </div>

            <p className="text-sm text-[var(--muted-custom)] leading-relaxed">
              Are you sure you want to resend the BioData confirmation and personal Guarantor Form link to all <strong className="text-[var(--ink)]">{items.length} enrolled personnel</strong> in the database?
            </p>

            <div className="rounded border rule bg-[var(--surface-2)] p-3 text-xs font-mono text-[var(--muted-custom)] space-y-1">
              <div>&bull; Recipient batch size: <span className="text-[var(--brass)] font-bold">{items.filter((i) => i.email).length} email addresses</span></div>
              <div>&bull; Includes personal Staff Reference ID & guarantor invitation link</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmGeneralModal(false)}
                className="btn-outline px-4 py-2 text-xs font-mono"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGeneralResend}
                className="btn-brass px-4 py-2 text-xs font-mono font-bold flex items-center gap-2"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Confirm & Send All</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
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
              <strong className="text-[var(--ink)]">{deleteTarget.name}</strong>
              {deleteTarget.staff_uid && (
                <>
                  {" "}
                  (Staff UID:{" "}
                  <span className="font-mono text-[var(--brass)]">{deleteTarget.staff_uid}</span>)
                </>
              )}
              ? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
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
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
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
                    Staff UID: {editingRecord.staff_uid}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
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
                  <label className="block text-[var(--muted-custom)] mb-1">Marital Status</label>
                  <select
                    value={editForm.marital_status}
                    onChange={(e) => setEditForm({ ...editForm, marital_status: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  >
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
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

              <div className="flex items-center justify-end gap-3 pt-4 border-t rule">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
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
      {toggleCardTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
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
              Are you sure you want to change the Smart ID Card status for{" "}
              <strong className="text-[var(--ink)]">{toggleCardTarget.name}</strong> from{" "}
              <strong className={toggleCardTarget.currentStatus ? "text-emerald-400" : "text-amber-400"}>
                {toggleCardTarget.currentStatus ? "Issued" : "Pending"}
              </strong>{" "}
              to{" "}
              <strong className={!toggleCardTarget.currentStatus ? "text-emerald-400" : "text-amber-400"}>
                {!toggleCardTarget.currentStatus ? "Issued" : "Pending"}
              </strong>
              ?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setToggleCardTarget(null)}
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
  )
}
