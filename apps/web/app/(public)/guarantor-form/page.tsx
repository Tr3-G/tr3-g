"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  Users,
  Shield,
  Upload,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Briefcase,
  Mail,
  Phone,
  FileCheck,
  ShieldCheck,
  Building,
  UserCheck,
  Loader2,
  ShieldAlert,
} from "lucide-react"
import { NIGERIA_STATES, getLgasForState } from "@/lib/nigeria-states"
import { compressImage, uploadPublicFile } from "@/lib/client-compress"

function GuarantorFormContent() {
  const searchParams = useSearchParams()
  const initialStaffUid = searchParams.get("staff_id") || searchParams.get("staff_uid") || ""

  const [configLoading, setConfigLoading] = React.useState(true)
  const [portalEnabled, setPortalEnabled] = React.useState(true)
  const [unavailableNotice, setUnavailableNotice] = React.useState("")

  React.useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch("/api/public/config")
        if (res.ok) {
          const cfg = await res.json()
          const isEnabled = cfg.public_guarantor_enabled === true || cfg.public_guarantor_enabled === "true"
          setPortalEnabled(isEnabled)
          setUnavailableNotice(
            cfg.public_guarantor_notice ||
              "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."
          )
        }
      } catch (err) {
        console.warn("Guarantor config check error:", err)
      } finally {
        setConfigLoading(false)
      }
    }
    checkStatus()
  }, [])

  const [staffUid, setStaffUid] = React.useState(initialStaffUid)
  const [lookingUpStaff, setLookingUpStaff] = React.useState(false)
  const [staffInfo, setStaffInfo] = React.useState<{
    staff_name: string
    designation: string
    department: string
  } | null>(null)
  const [staffLookupError, setStaffLookupError] = React.useState("")

  // Guarantor Personal Information
  const [firstName, setFirstName] = React.useState("")
  const [lastName, setLastName] = React.useState("")
  const [otherNames, setOtherNames] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [alternatePhone, setAlternatePhone] = React.useState("")

  // Professional & Relationship
  const [relationship, setRelationship] = React.useState("Professional Colleague")
  const [occupation, setOccupation] = React.useState("")
  const [organization, setOrganization] = React.useState("")

  // Location Details
  const [state, setState] = React.useState("")
  const [lga, setLga] = React.useState("")
  const [address, setAddress] = React.useState("")

  // Uploads
  const [passportFile, setPassportFile] = React.useState<File | null>(null)
  const [signatureFile, setSignatureFile] = React.useState<File | null>(null)
  const [idCardFile, setIdCardFile] = React.useState<File | null>(null)

  // Attestation & Consent
  const [consentAttestation, setConsentAttestation] = React.useState(false)

  // Status
  const [submitting, setSubmitting] = React.useState(false)
  const [statusMessage, setStatusMessage] = React.useState("")
  const [error, setError] = React.useState("")
  const [submittedData, setSubmittedData] = React.useState<{
    id: string
    staff_uid: string
  } | null>(null)

  const availableLgas = React.useMemo(() => {
    return getLgasForState(state)
  }, [state])

  // Lookup staff details whenever staffUid changes or on mount
  const handleLookupStaff = React.useCallback(async (uid: string) => {
    const clean = uid.trim()
    if (!clean || clean.length < 3) {
      setStaffInfo(null)
      setStaffLookupError("")
      return
    }

    setLookingUpStaff(true)
    setStaffLookupError("")
    try {
      const res = await fetch(`/api/public/guarantor/lookup?staff_uid=${encodeURIComponent(clean)}`)
      const data = await res.json()
      if (res.ok && data.exists) {
        setStaffInfo({
          staff_name: data.staff_name,
          designation: data.designation,
          department: data.department,
        })
        setStaffLookupError("")
      } else {
        setStaffInfo(null)
        setStaffLookupError(data.message || "No verified staff member found with this ID")
      }
    } catch {
      setStaffInfo(null)
      setStaffLookupError("Unable to verify Staff ID currently")
    } finally {
      setLookingUpStaff(false)
    }
  }, [])

  React.useEffect(() => {
    if (initialStaffUid) {
      handleLookupStaff(initialStaffUid)
    }
  }, [initialStaffUid, handleLookupStaff])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!staffUid.trim() || !staffInfo) {
      setError("Please provide and verify a valid Staff Reference ID (Staff UID) before submitting.")
      return
    }

    if (!firstName.trim() || !lastName.trim()) {
      setError("Guarantor First Name and Last Name are required.")
      return
    }

    if (!email.trim() || !phone.trim()) {
      setError("Guarantor Email and Phone Number are required.")
      return
    }

    const cleanPhone = phone.replace(/\D/g, "")
    if (cleanPhone.length !== 11 && cleanPhone.length !== 13) {
      setError("Guarantor Phone Number must contain only numbers and be exactly 11 or 13 digits (e.g. 08012345678 or 2348012345678).")
      return
    }

    if (alternatePhone.trim()) {
      const cleanAltPhone = alternatePhone.replace(/\D/g, "")
      if (cleanAltPhone.length !== 11 && cleanAltPhone.length !== 13) {
        setError("Alternate Phone Number must contain only numbers and be exactly 11 or 13 digits (e.g. 08012345678 or 2348012345678).")
        return
      }
    }

    if (!state.trim() || !lga.trim() || !address.trim()) {
      setError("State, LGA, and Full Address are required.")
      return
    }

    if (!consentAttestation) {
      setError("You must agree to the Attestation and Legal Consent terms to proceed.")
      return
    }

    try {
      setSubmitting(true)
      setStatusMessage("Uploading guarantor verification files...")

      // 1. Upload files individually with client-side compression
      const [passportUrl, signatureUrl, idCardUrl] = await Promise.all([
        passportFile ? uploadPublicFile(passportFile, "tr3g/guarantors", "guarantor_passport") : Promise.resolve(""),
        signatureFile ? uploadPublicFile(signatureFile, "tr3g/guarantors", "guarantor_sig") : Promise.resolve(""),
        idCardFile ? uploadPublicFile(idCardFile, "tr3g/guarantors", "guarantor_id") : Promise.resolve(""),
      ])

      setStatusMessage("Registering Guarantor Attestation...")

      // 2. Submit lightweight JSON payload (less than 2KB!) - guaranteed never to exceed 413 limits
      const payload = {
        staff_uid: staffUid.trim().toUpperCase(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        other_names: otherNames.trim(),
        email: email.trim(),
        phone: cleanPhone,
        alternate_phone: alternatePhone.trim() ? alternatePhone.replace(/\D/g, "") : "",
        relationship: relationship.trim(),
        occupation: occupation.trim(),
        organization: organization.trim(),
        state: state.trim(),
        lga: lga.trim(),
        address: address.trim(),
        passport_url: passportUrl,
        signature_url: signatureUrl,
        id_card_url: idCardUrl,
        consent_attestation: Boolean(consentAttestation),
      }

      const res = await fetch("/api/public/guarantor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const contentType = res.headers.get("content-type") || ""
      let data: any = {}

      if (contentType.includes("application/json")) {
        data = await res.json()
      } else {
        const text = await res.text()
        if (
          res.status === 413 ||
          text.includes("Request Entity Too Large") ||
          text.includes("Content Too Large") ||
          text.includes("too large")
        ) {
          throw new Error(
            "Uploaded file size exceeds the server limit. Please choose a smaller photo or document."
          )
        }
        throw new Error(text || `Server error (${res.status})`)
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit guarantor attestation.")
      }

      setSubmittedData({
        id: data.id,
        staff_uid: data.staff_uid || staffUid,
      })
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during submission.")
    } finally {
      setSubmitting(false)
      setStatusMessage("")
    }
  }

  if (submittedData) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="rounded-xl border border-emerald-500/30 bg-[var(--surface)] p-8 sm:p-12 shadow-2xl space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-semibold mb-1">
              ATTESTATION SUBMITTED
            </p>
            <h1 className="font-display text-3xl font-bold text-[var(--ink)]">
              Guarantor Form Verified & Submitted
            </h1>
            <p className="mt-3 text-sm text-[var(--muted-custom)] max-w-md mx-auto leading-relaxed">
              Thank you for standing as a guarantor. Your attestation, identity verification, and legal consent have been recorded in the TR3-G compliance registry.
            </p>
          </div>

          <div className="my-6 rounded-lg border rule bg-[var(--surface-2)] p-5 text-left font-mono text-xs space-y-2">
            <div className="flex justify-between py-1 border-b rule">
              <span className="text-[var(--muted-custom)]">Guarantor Name:</span>
              <span className="text-[var(--ink)] font-semibold">{firstName} {lastName}</span>
            </div>
            <div className="flex justify-between py-1 border-b rule">
              <span className="text-[var(--muted-custom)]">Guaranteed Staff ID:</span>
              <span className="text-emerald-400 font-bold">{submittedData.staff_uid}</span>
            </div>
            {staffInfo && (
              <div className="flex justify-between py-1 border-b rule">
                <span className="text-[var(--muted-custom)]">Staff Member:</span>
                <span className="text-[var(--ink)] font-semibold">{staffInfo.staff_name}</span>
              </div>
            )}
            <div className="flex justify-between py-1">
              <span className="text-[var(--muted-custom)]">Submission ID:</span>
              <span className="text-[var(--brass)]">{submittedData.id}</span>
            </div>
          </div>

          <div className="flex justify-center gap-4 pt-2">
            <Link href="/" className="btn-brass px-6 py-2.5 rounded text-xs font-semibold">
              Return to TR3-G Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (configLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
          <span className="font-mono text-xs text-[var(--muted-custom)]">Verifying guarantor portal availability...</span>
        </div>
      </div>
    )
  }

  if (!portalEnabled) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20">
        <div className="rounded-xl border border-amber-500/30 bg-[var(--surface)] p-8 text-center space-y-6 shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500">
            <Shield className="h-8 w-8" />
          </div>
          <div>
            <span className="rounded bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-500">
              PORTAL CURRENTLY UNAVAILABLE
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              Guarantor Form Closed
            </h1>
            <p className="mt-3 text-sm text-[var(--muted-custom)] leading-relaxed">
              {unavailableNotice ||
                "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."}
            </p>
          </div>

          <div className="rounded-lg border rule bg-[var(--bg)] p-4 font-mono text-xs text-[var(--muted-custom)] text-left space-y-2">
            <p className="font-semibold text-[var(--ink)] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Administrative Notice
            </p>
            <p>
              External guarantor attestation submissions are temporarily paused by system administrators. If you need assistance completing an endorsement, please contact our HR operations desk.
            </p>
          </div>

          <div className="flex justify-center gap-4">
            <Link href="/" className="btn-brass px-6 py-2.5 rounded text-xs font-semibold">
              Return to Home
            </Link>
            <Link href="/contact" className="btn-outline px-6 py-2.5 rounded text-xs font-semibold">
              Contact Operations Desk
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      {/* Header */}
      <div className="border-b rule pb-8 mb-10">
        <p className="font-mono text-xs uppercase tracking-widest teal-text font-semibold mb-2">
          LEGAL & HUMAN CAPITAL REGISTRY
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink)]">
          Personnel Guarantor Attestation Form
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-custom)] leading-relaxed">
          Official guarantor endorsement and attestation for TR3-G personnel. Please provide your personal credentials, contact details, residence information, and legal attestation.
        </p>
      </div>

      {error && (
        <div className="mb-8 rounded-md border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Section 1: Staff Member Identification */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <UserCheck className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                1. Staff Member Identification
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Identify the TR3-G staff member or prospective employee you are guaranteeing.
              </p>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              Staff Reference ID (Staff UID) *
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={staffUid}
                onChange={(e) => {
                  setStaffUid(e.target.value)
                  if (staffInfo) setStaffInfo(null)
                  if (staffLookupError) setStaffLookupError("")
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleLookupStaff(staffUid)
                  }
                }}
                onBlur={() => handleLookupStaff(staffUid)}
                placeholder="e.g. TR3G-STF-123456"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] uppercase tracking-wider outline-none focus:border-[var(--brass)]"
              />
              <button
                type="button"
                onClick={() => handleLookupStaff(staffUid)}
                disabled={lookingUpStaff || !staffUid.trim()}
                className="btn-outline px-4 py-2 font-mono text-xs whitespace-nowrap flex items-center justify-center gap-2"
              >
                {lookingUpStaff ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Shield className="h-3.5 w-3.5" />}
                Verify Staff
              </button>
            </div>
          </div>

          {/* Staff Info Banner */}
          {staffInfo && (
            <div className="rounded border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-300 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-white uppercase tracking-wider block">
                    Verified TR3-G Personnel Profile:
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                    <ShieldCheck className="h-3.5 w-3.5" /> Identity Confirmed
                  </span>
                </div>
                <p className="mt-1.5 text-emerald-200">
                  <strong>Name:</strong> {staffInfo.staff_name} &bull; <strong>Designation:</strong> {staffInfo.designation} &bull; <strong>Department:</strong> {staffInfo.department}
                </p>
              </div>
            </div>
          )}

          {staffLookupError && (
            <div className="rounded border border-amber-500/30 bg-amber-500/10 p-3 font-mono text-xs text-amber-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{staffLookupError}</span>
            </div>
          )}
        </section>

        {/* Conditional rendering: Only display Guarantor Form Sections when staff verification succeeds */}
        {!staffInfo ? (
          <div className="rounded-lg border border-dashed rule bg-[var(--surface)]/50 p-8 sm:p-12 text-center space-y-4">
            {lookingUpStaff ? (
              <div className="space-y-3">
                <div className="mx-auto w-12 h-12 rounded-full bg-[var(--brass)]/10 text-[var(--brass)] flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                  Verifying Staff Credentials...
                </h3>
                <p className="font-mono text-xs text-[var(--muted-custom)] max-w-md mx-auto">
                  Searching institutional database for Staff Reference ID <span className="text-[var(--brass)] font-semibold">{staffUid || "..."}</span>
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="mx-auto w-12 h-12 rounded-full bg-[var(--surface-2)] text-[var(--muted-custom)] flex items-center justify-center">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                  Staff Verification Required
                </h3>
                <p className="text-xs text-[var(--muted-custom)] max-w-md mx-auto leading-relaxed">
                  The guarantor endorsement form will unlock once the staff member&apos;s credentials are confirmed. Please enter the valid Staff Reference ID above and click <strong className="text-[var(--ink)]">&ldquo;Verify Staff&rdquo;</strong> to proceed.
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Section 2: Guarantor Personal & Contact Details */}
            <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <Users className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                2. Guarantor Personal & Contact Information
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Your full legal name and personal contact details as a designated guarantor.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Other / Middle Names
              </label>
              <input
                type="text"
                value={otherNames}
                onChange={(e) => setOtherNames(e.target.value)}
                placeholder="Other names"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guarantor@example.com"
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={13}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 13))}
                placeholder="e.g. 08012345678 or 2348012345678"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
              <p className="mt-1 text-[11px] text-[var(--muted-custom)]">
                Numbers only. Must be 11 digits (e.g. 080...) or 13 digits (e.g. 234...).
              </p>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              Alternate Phone Number (Optional)
            </label>
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={13}
              value={alternatePhone}
              onChange={(e) => setAlternatePhone(e.target.value.replace(/\D/g, "").slice(0, 13))}
              placeholder="e.g. 08012345678 or 2348012345678"
              className="w-full sm:max-w-md rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
            <p className="mt-1 text-[11px] text-[var(--muted-custom)]">
              Numbers only. 11 or 13 digits if provided.
            </p>
          </div>
        </section>

        {/* Section 3: Professional Background & Relationship */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <Briefcase className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                3. Professional Standing & Relationship
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Your professional capacity and relationship to the guaranteed personnel.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Relationship to Staff *
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="Professional Colleague">Professional Colleague</option>
                <option value="Former Employer / Supervisor">Former Employer / Supervisor</option>
                <option value="Mentor / Senior Associate">Mentor / Senior Associate</option>
                <option value="Civic / Community Leader">Civic / Community Leader</option>
                <option value="Clergy / Religious Leader">Clergy / Religious Leader</option>
                <option value="Relative / Family Member">Relative / Family Member</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Occupation / Profession *
              </label>
              <input
                type="text"
                required
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g. Senior Software Architect, Civil Servant"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Employer / Business Name
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Federal Ministry of Communications"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Residential Location & Address */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <MapPin className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                4. Residential Location & Address
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Guarantor state, local government area (LGA), and detailed physical address.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                State of Residence / Origin *
              </label>
              <select
                required
                value={state}
                onChange={(e) => {
                  setState(e.target.value)
                  setLga("")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select State --</option>
                {NIGERIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Local Government Area (LGA) *
              </label>
              <select
                required
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                disabled={!state}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] disabled:opacity-50"
              >
                <option value="">{state ? "-- Select LGA --" : "-- Select State First --"}</option>
                {availableLgas.map((lg) => (
                  <option key={lg} value={lg}>
                    {lg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              Full Residential / Office Physical Address *
            </label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Suite 4B, Central Business District, Plot 102, Garki Abuja"
              className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>
        </section>

        {/* Section 5: Document Uploads & Proof of Identity */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <Upload className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                5. Identity Verification Scans
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Recent passport photograph, digital signature, and optional government ID scan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="rounded border rule bg-[var(--surface-2)] p-4 space-y-2">
              <label className="block font-mono text-xs font-semibold text-[var(--ink)]">
                Passport Photograph *
              </label>
              <p className="text-[11px] text-[var(--muted-custom)]">
                Clear front-facing portrait photograph.
              </p>
              <label className="btn-outline flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-xs font-mono">
                <Upload className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{passportFile ? passportFile.name : "Choose Passport Photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="rounded border rule bg-[var(--surface-2)] p-4 space-y-2">
              <label className="block font-mono text-xs font-semibold text-[var(--ink)]">
                Digital Signature Upload *
              </label>
              <p className="text-[11px] text-[var(--muted-custom)]">
                Scanned signature or clear image on white paper.
              </p>
              <label className="btn-outline flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-xs font-mono">
                <Upload className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{signatureFile ? signatureFile.name : "Choose Signature File"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSignatureFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="rounded border rule bg-[var(--surface-2)] p-4 space-y-2">
            <label className="block font-mono text-xs font-semibold text-[var(--ink)]">
              Government-Issued ID Document (Optional)
            </label>
            <p className="text-[11px] text-[var(--muted-custom)]">
              NIN slip, Driver's License, International Passport, or Voter's Card.
            </p>
            <label className="btn-outline flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-xs font-mono sm:max-w-xs">
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{idCardFile ? idCardFile.name : "Choose ID Scan"}</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setIdCardFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>
        </section>

        {/* Section 6: Attestation and Legal Consent */}
        <section className="rounded-lg border border-[var(--brass)]/40 bg-[var(--surface)] p-6 sm:p-8 space-y-5 shadow-lg">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                6. Attestation and Legal Consent
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Mandatory legal warranty, guarantor commitment, and verification authorization.
              </p>
            </div>
          </div>

          <div className="rounded-md border border-[var(--brass)]/20 bg-[var(--surface-2)] p-5 text-xs text-[var(--muted-custom)] leading-relaxed space-y-3">
            <p className="font-semibold text-[var(--ink)] uppercase tracking-wide font-mono text-[11px]">
              Institutional Guarantor Declaration & Legal Consent:
            </p>
            <p>
              I hereby confirm that I personally know and vouch for the character, reliability, honesty, and professional integrity of the staff member identified in Section 1 of this form. I freely agree to stand as a bona fide legal guarantor for them in their employment with <strong>TR3-G Innovations Limited</strong>.
            </p>
            <p>
              In the event of any professional misconduct, breach of fiduciary trust, financial discrepancy, willful damage to company assets, or unlawful act by the staff member, I agree to cooperate fully with TR3-G Innovations Limited and statutory law enforcement authorities in locating the individual and resolving all attendant obligations in accordance with the laws of the Federal Republic of Nigeria.
            </p>
            <p>
              I solemnly attest that all information, contact details, identification credentials, and documents provided by me in this form are true, complete, and legally authentic. I hereby give full consent to TR3-G Innovations Limited to perform background checks, verification of my identity, residential address, and employment details.
            </p>
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                required
                checked={consentAttestation}
                onChange={(e) => setConsentAttestation(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border rule bg-[var(--bg)] text-[var(--brass)] accent-[var(--brass)] focus:ring-0 cursor-pointer"
              />
              <span className="text-xs text-[var(--ink)] font-medium leading-relaxed">
                I hereby accept and sign the <strong>Attestation and Legal Consent</strong> terms outlined above and affirm that all statements made herein are true and correct. *
              </span>
            </label>
          </div>
        </section>

        {/* Submit Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t rule">
          <p className="text-xs text-[var(--muted-custom)] font-mono">
            * All required fields must be completed prior to submitting.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="btn-brass w-full sm:w-auto px-8 py-3 rounded text-sm font-semibold flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{statusMessage || "Submitting Attestation..."}</span>
              </>
            ) : (
              <>
                <FileCheck className="h-4 w-4" />
                <span>Submit Guarantor Form</span>
              </>
            )}
          </button>
        </div>
          </>
        )}
      </form>
    </div>
  )
}

export default function GuarantorFormPage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-6 py-24 text-center">
          <div className="flex items-center justify-center gap-2 font-mono text-xs text-[var(--muted-custom)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--brass)]" />
            <span>Loading Guarantor Portal...</span>
          </div>
        </div>
      }
    >
      <GuarantorFormContent />
    </React.Suspense>
  )
}
