"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  User,
  Shield,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  MapPin,
  Lock,
  Unlock,
  GraduationCap,
  Landmark,
  Loader2,
  Search,
  ExternalLink,
  Building,
  Briefcase,
  Phone,
  Mail,
  Copy,
  Check,
} from "lucide-react"
import { NIGERIA_STATES, getLgasForState } from "@/lib/nigeria-states"
import { NIGERIAN_BANKS } from "@/lib/nigeria-banks"
import { compressImage, uploadPublicFile } from "@/lib/client-compress"

function BioDataEditContent() {
  const searchParams = useSearchParams()
  const initialStaffUid = searchParams.get("staff_id") || searchParams.get("staff_uid") || searchParams.get("id") || ""

  const [configLoading, setConfigLoading] = React.useState(true)
  const [editPortalEnabled, setEditPortalEnabled] = React.useState(true)
  const [unavailableNotice, setUnavailableNotice] = React.useState("")

  const [lookupUid, setLookupUid] = React.useState(initialStaffUid)
  const [loadingRecord, setLoadingRecord] = React.useState(false)
  const [record, setRecord] = React.useState<any | null>(null)
  const [lookupError, setLookupError] = React.useState("")

  React.useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch("/api/public/config")
        if (res.ok) {
          const cfg = await res.json()
          const isEnabled = cfg.public_biodata_edit_enabled === true || cfg.public_biodata_edit_enabled === "true"
          setEditPortalEnabled(isEnabled)
          setUnavailableNotice(
            cfg.public_biodata_edit_notice ||
              "BioData self-service portal is currently unavailable at the moment. Please contact the administrator."
          )
        }
      } catch (err) {
        console.warn("Config check error:", err)
      } finally {
        setConfigLoading(false)
      }
    }
    checkStatus()
  }, [])

  // Form State
  const [formData, setFormData] = React.useState({
    first_name: "",
    last_name: "",
    other_name: "",
    email: "",
    phone_number: "",
    phone_number_2: "",
    marital_status: "Single",
    relationship_status: "",
    ethnicity: "",
    religion: "",
    date_of_birth: "",
    gender: "Male",
    disability: "None",

    state_of_origin: "",
    lga_of_origin: "",
    current_state_of_residence: "",
    current_lga_of_residence: "",
    current_residence_address: "",
    country: "Nigeria",

    identification_nin: "",
    highest_education_level: "",
    school_name: "",
    education_state: "",
    education_lga: "",
    education_address: "",
    years_spent: "",

    bank_name: "",
    bank_code: "",
    account_number: "",
    account_name: "",
    consent_attestation: false,
  })

  // Locked fields tracker (fields that already had a non-empty value when fetched)
  const [lockedFields, setLockedFields] = React.useState<Record<string, boolean>>({})

  // File uploads for missing documents
  const [passportFile, setPassportFile] = React.useState<File | null>(null)
  const [signatureFile, setSignatureFile] = React.useState<File | null>(null)
  const [idFrontFile, setIdFrontFile] = React.useState<File | null>(null)
  const [idBackFile, setIdBackFile] = React.useState<File | null>(null)

  const [submitting, setSubmitting] = React.useState(false)
  const [statusMessage, setStatusMessage] = React.useState("")
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [copiedUid, setCopiedUid] = React.useState(false)

  const isValuePresent = (val: any): boolean => {
    if (val === undefined || val === null) return false
    if (typeof val === "string") return val.trim().length > 0 && val.trim().toLowerCase() !== "null"
    if (typeof val === "boolean") return val === true
    if (typeof val === "number") return true
    return false
  }

  const handleLookup = React.useCallback(async (uid: string) => {
    const cleanUid = uid.trim()
    if (!cleanUid) {
      setLookupError("Please enter your Staff ID or Record ID.")
      return
    }

    setLoadingRecord(true)
    setLookupError("")
    setError("")
    setSuccess("")

    try {
      const res = await fetch(`/api/public/biodata?staff_uid=${encodeURIComponent(cleanUid)}`)
      const data = await res.json()

      if (!res.ok || !data.record) {
        throw new Error(data.error || `No record found matching "${cleanUid}". Please check your Staff ID.`)
      }

      const rec = data.record
      setRecord(rec)

      // Initialize form data
      const initialForm = {
        first_name: rec.first_name || "",
        last_name: rec.last_name || "",
        other_name: rec.other_name || "",
        email: rec.email || "",
        phone_number: rec.phone_number || "",
        phone_number_2: rec.phone_number_2 || "",
        marital_status: rec.marital_status || "Single",
        relationship_status: rec.relationship_status || "",
        ethnicity: rec.ethnicity || "",
        religion: rec.religion || "",
        date_of_birth: rec.date_of_birth || "",
        gender: rec.gender || "Male",
        disability: rec.disability || "None",

        state_of_origin: rec.state_of_origin || "",
        lga_of_origin: rec.lga_of_origin || "",
        current_state_of_residence: rec.current_state_of_residence || rec.current_state || "",
        current_lga_of_residence: rec.current_lga_of_residence || rec.current_lga || "",
        current_residence_address: rec.current_residence_address || rec.current_address || "",
        country: rec.country || "Nigeria",

        identification_nin: rec.identification_nin || "",
        highest_education_level: rec.highest_education_level || "",
        school_name: rec.school_name || "",
        education_state: rec.education_state || "",
        education_lga: rec.education_lga || "",
        education_address: rec.education_address || "",
        years_spent: rec.years_spent || "",

        bank_name: rec.bank_name || "",
        bank_code: rec.bank_code || "",
        account_number: rec.account_number || "",
        account_name: rec.account_name || "",
        consent_attestation: Boolean(rec.consent_attestation),
      }
      setFormData(initialForm)

      // Identify and lock all previously filled fields (except bank details, which remain always editable)
      const alwaysEditable = new Set(["bank_name", "bank_code", "account_number", "account_name"])
      const locked: Record<string, boolean> = {}
      for (const [k, v] of Object.entries(initialForm)) {
        locked[k] = alwaysEditable.has(k) ? false : isValuePresent(v)
      }

      // Also lock file fields if already uploaded
      locked["passport"] = isValuePresent(rec.passport_url || rec.passport)
      locked["signature"] = isValuePresent(rec.signature_url)
      locked["id_card_front"] = isValuePresent(rec.id_card_front_url || rec.id_card_front)
      locked["id_card_back"] = isValuePresent(rec.id_card_back_url || rec.id_card_back)

      setLockedFields(locked)
    } catch (err: any) {
      setLookupError(err.message || "Failed to retrieve personnel BioData record.")
      setRecord(null)
    } finally {
      setLoadingRecord(false)
    }
  }, [])

  // Auto-lookup on mount if URL searchParam is provided
  React.useEffect(() => {
    if (initialStaffUid.trim()) {
      handleLookup(initialStaffUid.trim())
    }
  }, [initialStaffUid, handleLookup])

  const copyUid = () => {
    if (record?.staff_uid) {
      navigator.clipboard.writeText(record.staff_uid)
      setCopiedUid(true)
      setTimeout(() => setCopiedUid(false), 2000)
    }
  }

  // LGAs for State of Origin
  const originLgas = React.useMemo(() => {
    return getLgasForState(formData.state_of_origin)
  }, [formData.state_of_origin])

  // LGAs for Current State of Residence
  const residenceLgas = React.useMemo(() => {
    return getLgasForState(formData.current_state_of_residence)
  }, [formData.current_state_of_residence])

  // LGAs for Education State
  const educationLgas = React.useMemo(() => {
    return getLgasForState(formData.education_state)
  }, [formData.education_state])

  const handleBankChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedBankName = e.target.value
    const found = NIGERIAN_BANKS.find((b) => b.name === selectedBankName)
    setFormData((prev) => ({
      ...prev,
      bank_name: selectedBankName,
      bank_code: found ? found.code : prev.bank_code,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!record) return

    setError("")
    setSuccess("")

    // Validate any newly filled phone numbers
    if (!lockedFields.phone_number && formData.phone_number.trim()) {
      const cleanPhone = formData.phone_number.replace(/\D/g, "")
      if (cleanPhone.length !== 11 && cleanPhone.length !== 13) {
        setError("Primary Phone Number must be exactly 11 or 13 digits.")
        return
      }
    }

    // Validate newly filled NIN
    if (!lockedFields.identification_nin && formData.identification_nin.trim()) {
      const cleanNin = formData.identification_nin.replace(/\D/g, "")
      if (cleanNin.length !== 11) {
        setError("National Identification Number (NIN) must be exactly 11 digits.")
        return
      }
    }

    setSubmitting(true)
    setStatusMessage("Uploading any new verification documents...")

    try {
      // Upload missing documents if provided by the user
      const [newPassportUrl, newSignatureUrl, newIdFrontUrl, newIdBackUrl] = await Promise.all([
        !lockedFields.passport && passportFile
          ? uploadPublicFile(passportFile, "tr3g/biodata", "passport")
          : Promise.resolve(""),
        !lockedFields.signature && signatureFile
          ? uploadPublicFile(signatureFile, "tr3g/biodata", "sig")
          : Promise.resolve(""),
        !lockedFields.id_card_front && idFrontFile
          ? uploadPublicFile(idFrontFile, "tr3g/biodata", "id_front")
          : Promise.resolve(""),
        !lockedFields.id_card_back && idBackFile
          ? uploadPublicFile(idBackFile, "tr3g/biodata", "id_back")
          : Promise.resolve(""),
      ])

      setStatusMessage("Applying updates to personnel profile...")

      const payload: Record<string, any> = {
        staff_uid: record.staff_uid,
        id: record.id,
      }

      // Add unlocked fields that have values, plus always-editable bank fields
      const alwaysEditable = new Set(["bank_name", "bank_code", "account_number", "account_name"])
      for (const [key, val] of Object.entries(formData)) {
        if (alwaysEditable.has(key)) {
          payload[key] = typeof val === "string" ? val.trim() : val
        } else if (!lockedFields[key] && isValuePresent(val)) {
          payload[key] = val
        }
      }

      if (newPassportUrl) payload.passport_url = newPassportUrl
      if (newSignatureUrl) payload.signature_url = newSignatureUrl
      if (newIdFrontUrl) payload.id_card_front_url = newIdFrontUrl
      if (newIdBackUrl) payload.id_card_back_url = newIdBackUrl

      const res = await fetch("/api/public/biodata", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const result = await res.json()
      if (!res.ok) {
        throw new Error(result.error || "Failed to update BioData")
      }

      setSuccess(result.message || "Personnel BioData updated successfully!")
      // Refresh record from server to reflect latest saved state
      await handleLookup(record.staff_uid)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (err: any) {
      setError(err.message || "Failed to save profile updates.")
    } finally {
      setSubmitting(false)
      setStatusMessage("")
    }
  }

  if (configLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
          <span className="font-mono text-xs text-[var(--muted-custom)]">Verifying self-service portal status...</span>
        </div>
      </div>
    )
  }

  if (!editPortalEnabled) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20">
        <div className="rounded-xl border border-amber-500/30 bg-[var(--surface)] p-8 text-center space-y-6 shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500">
            <Lock className="h-8 w-8" />
          </div>
          <div>
            <span className="rounded bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-500">
              PORTAL CURRENTLY UNAVAILABLE
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              Self-Service Editing Closed
            </h1>
            <p className="mt-3 text-sm text-[var(--muted-custom)] leading-relaxed">
              {unavailableNotice ||
                "BioData self-service editing is currently unavailable at the moment. Please contact the administrator."}
            </p>
          </div>

          <div className="rounded-lg border rule bg-[var(--bg)] p-4 font-mono text-xs text-[var(--muted-custom)] text-left space-y-2">
            <p className="font-semibold text-[var(--ink)] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Administrative Notice
            </p>
            <p>
              Personnel record modifications and document replacements are currently paused by administration. If you urgently need to update your details, please reach out to the Operations or HR desk directly.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="rounded-md border rule bg-[var(--surface-2)] px-5 py-2.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
            >
              Return to Homepage
            </Link>
            <Link
              href="/contact"
              className="btn-brass px-5 py-2.5 rounded-md font-mono text-xs font-semibold"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header Breadcrumb & Branding */}
        <div className="flex items-center justify-between border-b rule pb-4">
          <Link href="/" className="flex items-center gap-2 text-xs font-mono text-[var(--muted-custom)] hover:text-[var(--brass)] transition-colors">
            <span>&larr; Return to TR3-G Portal</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--brass)] font-semibold">
            Personnel Records Management
          </span>
        </div>

        {/* Hero Title Card */}
        <div className="relative overflow-hidden rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brass)]">
                    Official Intake Portal
                  </span>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">
                    Self-Service Update
                  </span>
                </div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
                  Edit Personnel BioData
                </h1>
                <p className="mt-1 font-mono text-xs text-[var(--muted-custom)] leading-relaxed">
                  Update your missing personal, origin, residential, or settlement information.
                </p>
              </div>
            </div>
          </div>

          {/* Security Policy Alert */}
          <div className="mt-4 rounded-lg border border-[var(--brass)]/30 bg-[var(--brass)]/5 p-3.5 flex items-start gap-3 text-xs font-mono">
            <Lock className="h-4 w-4 text-[var(--brass)] shrink-0 mt-0.5" />
            <p className="text-[var(--muted-custom)] leading-relaxed">
              <strong className="text-[var(--ink)]">Data Integrity & Lock Policy:</strong> Any fields previously verified and submitted are locked in read-only mode to maintain institutional compliance. Incomplete fields and your <strong className="text-emerald-400">Bank Settlement & Payroll Details</strong> can be edited and updated at any time.
            </p>
          </div>
        </div>

        {/* Staff ID Lookup Card */}
        <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b rule pb-3">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-[var(--brass)]" />
              <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
                Staff Identity Verification
              </h2>
            </div>
            {record && (
              <span className="rounded bg-emerald-500/15 text-emerald-400 px-2.5 py-0.5 font-mono text-[11px] font-bold border border-emerald-500/30">
                VERIFIED PROFILE
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={lookupUid}
                onChange={(e) => setLookupUid(e.target.value.toUpperCase())}
                placeholder="Enter Staff ID (e.g. TR3G-STF-548715)"
                className="w-full rounded-md border rule bg-[var(--surface-2)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted-custom)] focus:border-[var(--brass)] focus:outline-none uppercase"
              />
            </div>
            <button
              type="button"
              onClick={() => handleLookup(lookupUid)}
              disabled={loadingRecord || !lookupUid.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--brass)] px-5 py-2.5 font-mono text-xs font-semibold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loadingRecord ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading Record...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Retrieve BioData</span>
                </>
              )}
            </button>
          </div>

          {lookupError && (
            <div className="flex items-center gap-2 rounded-md border border-red-500/30 bg-red-500/10 p-3 font-mono text-xs text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{lookupError}</span>
            </div>
          )}

          {record && (
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg border rule bg-[var(--surface)] overflow-hidden shrink-0 flex items-center justify-center font-bold text-[var(--brass)]">
                  {record.passport_url || record.passport ? (
                    <img
                      src={record.passport_url || record.passport}
                      alt={record.first_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    record.first_name?.[0] || "U"
                  )}
                </div>
                <div>
                  <div className="font-heading font-bold text-base text-[var(--ink)]">
                    {record.first_name} {record.last_name} {record.other_name || ""}
                  </div>
                  <div className="font-mono text-xs text-[var(--brass)]">
                    {record.staff_uid} • {record.designation || "Staff Member"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyUid}
                  className="inline-flex items-center gap-1.5 rounded border rule bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors"
                >
                  {copiedUid ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-[var(--brass)]" />}
                  <span>{copiedUid ? "Copied" : "Copy Staff ID"}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Feedback Banners */}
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

        {/* BioData Edit Form (shown once record is loaded) */}
        {record && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Personal Identity */}
            <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b rule pb-3">
                <User className="h-4 w-4 text-[var(--brass)]" />
                <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
                  1. Personal Identity & Demographics
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                {/* First Name */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">First Name</label>
                    {lockedFields.first_name ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={lockedFields.first_name}
                    readOnly={lockedFields.first_name}
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.first_name
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>

                {/* Last Name */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Last Name</label>
                    {lockedFields.last_name ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={lockedFields.last_name}
                    readOnly={lockedFields.last_name}
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.last_name
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>

                {/* Other Name */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Other Name</label>
                    {lockedFields.other_name ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={lockedFields.other_name}
                    readOnly={lockedFields.other_name}
                    value={formData.other_name}
                    onChange={(e) => setFormData({ ...formData, other_name: e.target.value })}
                    placeholder={lockedFields.other_name ? "" : "Optional middle name"}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.other_name
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                {/* Email Address */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Email Address</label>
                    {lockedFields.email ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="email"
                    disabled={lockedFields.email}
                    readOnly={lockedFields.email}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.email
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>

                {/* Primary Phone Number */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Primary Phone Number</label>
                    {lockedFields.phone_number ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={13}
                    disabled={lockedFields.phone_number}
                    readOnly={lockedFields.phone_number}
                    value={formData.phone_number}
                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value.replace(/\D/g, "").slice(0, 13) })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.phone_number
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 font-mono text-xs">
                {/* Secondary Phone */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Alternate Phone</label>
                    {lockedFields.phone_number_2 ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={13}
                    disabled={lockedFields.phone_number_2}
                    readOnly={lockedFields.phone_number_2}
                    value={formData.phone_number_2}
                    onChange={(e) => setFormData({ ...formData, phone_number_2: e.target.value.replace(/\D/g, "").slice(0, 13) })}
                    placeholder={lockedFields.phone_number_2 ? "" : "Optional phone"}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.phone_number_2
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>

                {/* Date of Birth */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Date of Birth</label>
                    {lockedFields.date_of_birth ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="date"
                    disabled={lockedFields.date_of_birth}
                    readOnly={lockedFields.date_of_birth}
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.date_of_birth
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>

                {/* Gender */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Gender</label>
                    {lockedFields.gender ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.gender}
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.gender
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                {/* Marital Status */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Marital Status</label>
                    {lockedFields.marital_status ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.marital_status}
                    value={formData.marital_status}
                    onChange={(e) => setFormData({ ...formData, marital_status: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.marital_status
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                {/* Relationship Status */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Relationship Status</label>
                    {lockedFields.relationship_status ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.relationship_status}
                    value={formData.relationship_status}
                    onChange={(e) => setFormData({ ...formData, relationship_status: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.relationship_status
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select Relationship Status</option>
                    <option value="Single">Single</option>
                    <option value="In a Relationship">In a Relationship</option>
                    <option value="Engaged">Engaged</option>
                    <option value="Married">Married</option>
                    <option value="Separated">Separated</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
                </div>

                {/* Ethnicity */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Ethnicity</label>
                    {lockedFields.ethnicity ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={lockedFields.ethnicity}
                    readOnly={lockedFields.ethnicity}
                    value={formData.ethnicity}
                    onChange={(e) => setFormData({ ...formData, ethnicity: e.target.value })}
                    placeholder={lockedFields.ethnicity ? "" : "e.g. Yoruba, Igbo, Hausa..."}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.ethnicity
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>

                {/* Religion */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Religion</label>
                    {lockedFields.religion ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.religion}
                    value={formData.religion}
                    onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.religion
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select Religion</option>
                    <option value="Christianity">Christianity</option>
                    <option value="Islam">Islam</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Origin & Residential Information */}
            <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b rule pb-3">
                <MapPin className="h-4 w-4 text-[var(--brass)]" />
                <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
                  2. Origin & Residential Details
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                {/* State of Origin */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">State of Origin</label>
                    {lockedFields.state_of_origin ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.state_of_origin}
                    value={formData.state_of_origin}
                    onChange={(e) => setFormData({ ...formData, state_of_origin: e.target.value, lga_of_origin: "" })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.state_of_origin
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select State of Origin</option>
                    {NIGERIA_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* LGA of Origin */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">LGA of Origin</label>
                    {lockedFields.lga_of_origin ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.lga_of_origin || !formData.state_of_origin}
                    value={formData.lga_of_origin}
                    onChange={(e) => setFormData({ ...formData, lga_of_origin: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.lga_of_origin || !formData.state_of_origin
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select LGA</option>
                    {originLgas.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                {/* Current State of Residence */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Current State of Residence</label>
                    {lockedFields.current_state_of_residence ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.current_state_of_residence}
                    value={formData.current_state_of_residence}
                    onChange={(e) => setFormData({ ...formData, current_state_of_residence: e.target.value, current_lga_of_residence: "" })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.current_state_of_residence
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select Current State</option>
                    {NIGERIA_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Current LGA of Residence */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Current LGA of Residence</label>
                    {lockedFields.current_lga_of_residence ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.current_lga_of_residence || !formData.current_state_of_residence}
                    value={formData.current_lga_of_residence}
                    onChange={(e) => setFormData({ ...formData, current_lga_of_residence: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.current_lga_of_residence || !formData.current_state_of_residence
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select Current LGA</option>
                    {residenceLgas.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Current Residence Address */}
              <div className="font-mono text-xs">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[var(--muted-custom)]">Current Residence Physical Address</label>
                  {lockedFields.current_residence_address ? (
                    <span className="flex items-center gap-1 text-[10px] text-amber-400">
                      <Lock className="h-2.5 w-2.5" /> Locked
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                      <Unlock className="h-2.5 w-2.5" /> Editable
                    </span>
                  )}
                </div>
                <textarea
                  rows={2}
                  disabled={lockedFields.current_residence_address}
                  readOnly={lockedFields.current_residence_address}
                  value={formData.current_residence_address}
                  onChange={(e) => setFormData({ ...formData, current_residence_address: e.target.value })}
                  placeholder={lockedFields.current_residence_address ? "" : "Street name, building number, district/estate..."}
                  className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                    lockedFields.current_residence_address
                      ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                      : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                  }`}
                />
              </div>
            </div>

            {/* Section 3: National Identification & Uploads */}
            <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b rule pb-3">
                <Shield className="h-4 w-4 text-[var(--brass)]" />
                <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
                  3. Identification & Credential Documents
                </h3>
              </div>

              {/* NIN */}
              <div className="font-mono text-xs max-w-sm">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[var(--muted-custom)]">National Identification Number (NIN)</label>
                  {lockedFields.identification_nin ? (
                    <span className="flex items-center gap-1 text-[10px] text-amber-400">
                      <Lock className="h-2.5 w-2.5" /> Locked
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                      <Unlock className="h-2.5 w-2.5" /> Editable
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={11}
                  disabled={lockedFields.identification_nin}
                  readOnly={lockedFields.identification_nin}
                  value={formData.identification_nin}
                  onChange={(e) => setFormData({ ...formData, identification_nin: e.target.value.replace(/\D/g, "").slice(0, 11) })}
                  placeholder={lockedFields.identification_nin ? "" : "11-digit NIN"}
                  className={`w-full rounded-md border px-3 py-2 text-xs tracking-wider transition-colors ${
                    lockedFields.identification_nin
                      ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                      : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                  }`}
                />
              </div>

              {/* Uploads Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 font-mono text-xs">
                {/* Passport Photo */}
                <div className="rounded-lg border rule bg-[var(--surface-2)] p-3 space-y-2 text-center">
                  <span className="text-[11px] font-semibold text-[var(--ink)] block">
                    Passport Photo
                  </span>
                  {lockedFields.passport ? (
                    <div className="space-y-1">
                      <div className="h-24 w-24 mx-auto rounded border-2 border-[var(--brass)]/40 overflow-hidden bg-black/10">
                        <img
                          src={record.passport_url || record.passport}
                          alt="Passport"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 pt-1">
                        <Lock className="h-2.5 w-2.5" /> Verified on File
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-[10px] text-[var(--muted-custom)]">No photo uploaded yet</p>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[var(--brass)] px-3 py-1 text-[11px] font-semibold text-black hover:opacity-90">
                        <Upload className="h-3 w-3" />
                        <span>{passportFile ? "Selected" : "Select Photo"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                      {passportFile && <p className="text-[9px] text-emerald-400 truncate">{passportFile.name}</p>}
                    </div>
                  )}
                </div>

                {/* Signature */}
                <div className="rounded-lg border rule bg-[var(--surface-2)] p-3 space-y-2 text-center">
                  <span className="text-[11px] font-semibold text-[var(--ink)] block">
                    Official Signature
                  </span>
                  {lockedFields.signature ? (
                    <div className="space-y-1">
                      <div className="h-24 w-28 mx-auto rounded border rule p-1 bg-white/5 flex items-center justify-center">
                        <img
                          src={record.signature_url}
                          alt="Signature"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 pt-1">
                        <Lock className="h-2.5 w-2.5" /> Verified on File
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-[10px] text-[var(--muted-custom)]">No signature on file</p>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[var(--brass)] px-3 py-1 text-[11px] font-semibold text-black hover:opacity-90">
                        <Upload className="h-3 w-3" />
                        <span>{signatureFile ? "Selected" : "Upload Signature"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setSignatureFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                      {signatureFile && <p className="text-[9px] text-emerald-400 truncate">{signatureFile.name}</p>}
                    </div>
                  )}
                </div>

                {/* ID Card Front */}
                <div className="rounded-lg border rule bg-[var(--surface-2)] p-3 space-y-2 text-center">
                  <span className="text-[11px] font-semibold text-[var(--ink)] block">
                    National ID (Front)
                  </span>
                  {lockedFields.id_card_front ? (
                    <div className="space-y-1">
                      <div className="h-24 w-full rounded border rule overflow-hidden bg-black/10 flex items-center justify-center">
                        {(record.id_card_front_url || record.id_card_front || "").toLowerCase().endsWith(".pdf") ||
                        (record.id_card_front_url || record.id_card_front || "").includes(".pdf") ? (
                          <div className="p-2 text-center">
                            <FileText className="h-6 w-6 text-[var(--brass)] mx-auto" />
                            <span className="text-[10px] text-[var(--ink)] block">PDF Document</span>
                          </div>
                        ) : (
                          <img
                            src={record.id_card_front_url || record.id_card_front}
                            alt="ID Front"
                            className="max-h-full max-w-full object-contain"
                          />
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 pt-1">
                        <Lock className="h-2.5 w-2.5" /> Verified on File
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-[10px] text-[var(--muted-custom)]">No front card uploaded</p>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[var(--brass)] px-3 py-1 text-[11px] font-semibold text-black hover:opacity-90">
                        <Upload className="h-3 w-3" />
                        <span>{idFrontFile ? "Selected" : "Upload Front"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setIdFrontFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                      {idFrontFile && <p className="text-[9px] text-emerald-400 truncate">{idFrontFile.name}</p>}
                    </div>
                  )}
                </div>

                {/* ID Card Back */}
                <div className="rounded-lg border rule bg-[var(--surface-2)] p-3 space-y-2 text-center">
                  <span className="text-[11px] font-semibold text-[var(--ink)] block">
                    National ID (Back)
                  </span>
                  {lockedFields.id_card_back ? (
                    <div className="space-y-1">
                      <div className="h-24 w-full rounded border rule overflow-hidden bg-black/10 flex items-center justify-center">
                        {(record.id_card_back_url || record.id_card_back || "").toLowerCase().endsWith(".pdf") ||
                        (record.id_card_back_url || record.id_card_back || "").includes(".pdf") ? (
                          <div className="p-2 text-center">
                            <FileText className="h-6 w-6 text-[var(--brass)] mx-auto" />
                            <span className="text-[10px] text-[var(--ink)] block">PDF Document</span>
                          </div>
                        ) : (
                          <img
                            src={record.id_card_back_url || record.id_card_back}
                            alt="ID Back"
                            className="max-h-full max-w-full object-contain"
                          />
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 pt-1">
                        <Lock className="h-2.5 w-2.5" /> Verified on File
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-[10px] text-[var(--muted-custom)]">No back card uploaded</p>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[var(--brass)] px-3 py-1 text-[11px] font-semibold text-black hover:opacity-90">
                        <Upload className="h-3 w-3" />
                        <span>{idBackFile ? "Selected" : "Upload Back"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setIdBackFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                      {idBackFile && <p className="text-[9px] text-emerald-400 truncate">{idBackFile.name}</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Section 4: Educational Background */}
            <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b rule pb-3">
                <GraduationCap className="h-4 w-4 text-[var(--brass)]" />
                <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
                  4. Educational Background
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                {/* School Name */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Institution / School Name</label>
                    {lockedFields.school_name ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={lockedFields.school_name}
                    readOnly={lockedFields.school_name}
                    value={formData.school_name}
                    onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                    placeholder={lockedFields.school_name ? "" : "e.g. University of Lagos"}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.school_name
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>

                {/* Highest Qualification */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Highest Qualification</label>
                    {lockedFields.highest_education_level ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={lockedFields.highest_education_level}
                    readOnly={lockedFields.highest_education_level}
                    value={formData.highest_education_level}
                    onChange={(e) => setFormData({ ...formData, highest_education_level: e.target.value })}
                    placeholder={lockedFields.highest_education_level ? "" : "e.g. B.Sc Software Engineering"}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.highest_education_level
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                {/* Education State */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Institution State</label>
                    {lockedFields.education_state ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.education_state}
                    value={formData.education_state}
                    onChange={(e) => setFormData({ ...formData, education_state: e.target.value, education_lga: "" })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.education_state
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select State</option>
                    {NIGERIA_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Education LGA */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Institution LGA</label>
                    {lockedFields.education_lga ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <select
                    disabled={lockedFields.education_lga || !formData.education_state}
                    value={formData.education_lga}
                    onChange={(e) => setFormData({ ...formData, education_lga: e.target.value })}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.education_lga || !formData.education_state
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  >
                    <option value="">Select LGA</option>
                    {educationLgas.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>

                {/* Years Spent */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Duration (Years)</label>
                    {lockedFields.years_spent ? (
                      <span className="flex items-center gap-1 text-[10px] text-amber-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <Unlock className="h-2.5 w-2.5" /> Editable
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={lockedFields.years_spent}
                    readOnly={lockedFields.years_spent}
                    value={formData.years_spent}
                    onChange={(e) => setFormData({ ...formData, years_spent: e.target.value })}
                    placeholder={lockedFields.years_spent ? "" : "e.g. 4 Years"}
                    className={`w-full rounded-md border px-3 py-2 text-xs transition-colors ${
                      lockedFields.years_spent
                        ? "border-zinc-800 bg-zinc-900/60 text-zinc-400 cursor-not-allowed"
                        : "rule bg-[var(--surface-2)] text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Section 5: Bank & Settlement Information */}
            <div className="rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 border-b rule pb-3">
                <div className="flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-[var(--brass)]" />
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-[var(--ink)]">
                    5. Bank Settlement & Payroll Details
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-400">
                  <Unlock className="h-2.5 w-2.5" /> Always Editable
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                {/* Bank Name */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Bank Name</label>
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                      <Unlock className="h-2.5 w-2.5" /> Editable
                    </span>
                  </div>
                  <select
                    value={formData.bank_name}
                    onChange={handleBankChange}
                    className="w-full rounded-md border rule bg-[var(--surface-2)] text-[var(--ink)] px-3 py-2 text-xs focus:border-[var(--brass)] outline-none"
                  >
                    <option value="">Select Financial Institution</option>
                    {formData.bank_name && !NIGERIAN_BANKS.some((b) => b.name === formData.bank_name) && (
                      <option value={formData.bank_name}>{formData.bank_name}</option>
                    )}
                    {NIGERIAN_BANKS.map((b) => (
                      <option key={b.name} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>

                {/* Account Number */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">NUBAN Account Number</label>
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                      <Unlock className="h-2.5 w-2.5" /> Editable
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={10}
                    value={formData.account_number}
                    onChange={(e) => setFormData({ ...formData, account_number: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                    placeholder="10-digit NUBAN"
                    className="w-full rounded-md border rule bg-[var(--surface-2)] text-[var(--ink)] px-3 py-2 text-xs tracking-widest transition-colors focus:border-[var(--brass)] outline-none"
                  />
                </div>

                {/* Account Name */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[var(--muted-custom)]">Account Beneficiary Name</label>
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                      <Unlock className="h-2.5 w-2.5" /> Editable
                    </span>
                  </div>
                  <input
                    type="text"
                    value={formData.account_name}
                    onChange={(e) => setFormData({ ...formData, account_name: e.target.value })}
                    placeholder="Exact account legal name"
                    className="w-full rounded-md border rule bg-[var(--surface-2)] text-[var(--ink)] px-3 py-2 text-xs transition-colors focus:border-[var(--brass)] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Submission & Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t rule">
              <Link
                href="/"
                className="font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--ink)]"
              >
                &larr; Cancel and Exit
              </Link>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[var(--brass)] px-8 py-3 font-mono text-xs font-bold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{statusMessage || "Saving Updates..."}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Save & Update BioData</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default function PublicBioDataEditPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-screen items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
        </div>
      }
    >
      <BioDataEditContent />
    </React.Suspense>
  )
}
