"use client"

import * as React from "react"
import Link from "next/link"
import {
  User,
  Shield,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  MapPin,
  Users,
  CreditCard,
  Building,
  Briefcase,
  ArrowRight,
  Sparkles,
  GraduationCap,
  ShieldCheck,
  Landmark,
  Copy,
  Mail,
  Loader2,
} from "lucide-react"
import { NIGERIA_STATES, getLgasForState } from "@/lib/nigeria-states"
import { NIGERIAN_BANKS } from "@/lib/nigeria-banks"
import { compressImage, uploadPublicFile } from "@/lib/client-compress"

export default function PublicBioDataCreatePage() {
  const [configLoading, setConfigLoading] = React.useState(true)
  const [portalEnabled, setPortalEnabled] = React.useState(true)
  const [unavailableNotice, setUnavailableNotice] = React.useState("")

  const [submitting, setSubmitting] = React.useState(false)
  const [statusMessage, setStatusMessage] = React.useState("")
  const [error, setError] = React.useState("")
  const [submittedUid, setSubmittedUid] = React.useState<string | null>(null)
  const [resendingEmail, setResendingEmail] = React.useState(false)
  const [resendStatus, setResendStatus] = React.useState<string | null>(null)
  const [copiedLink, setCopiedLink] = React.useState(false)

  React.useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch("/api/public/config")
        if (res.ok) {
          const cfg = await res.json()
          const isEnabled = cfg.public_biodata_create_enabled === true || cfg.public_biodata_create_enabled === "true"
          setPortalEnabled(isEnabled)
          setUnavailableNotice(
            cfg.public_biodata_create_notice ||
              "Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator."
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

  // Personal
  const [firstName, setFirstName] = React.useState("")
  const [lastName, setLastName] = React.useState("")
  const [otherName, setOtherName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [phone2, setPhone2] = React.useState("")
  const [maritalStatus, setMaritalStatus] = React.useState("Single")
  const [relationshipStatus, setRelationshipStatus] = React.useState("")
  const [ethnicity, setEthnicity] = React.useState("")
  const [religion, setReligion] = React.useState("")
  const [dob, setDob] = React.useState("")
  const [gender, setGender] = React.useState("Male")
  const [disability, setDisability] = React.useState("None")

  // Location
  const [stateOfOrigin, setStateOfOrigin] = React.useState("")
  const [lgaOfOrigin, setLgaOfOrigin] = React.useState("")
  const [currentState, setCurrentState] = React.useState("")
  const [currentLga, setCurrentLga] = React.useState("")
  const [currentAddress, setCurrentAddress] = React.useState("")
  const [country, setCountry] = React.useState("Nigeria")



  // Identification & Credentials
  const [nin, setNin] = React.useState("")
  const [passportFile, setPassportFile] = React.useState<File | null>(null)
  const [signatureFile, setSignatureFile] = React.useState<File | null>(null)
  const [idFrontFile, setIdFrontFile] = React.useState<File | null>(null)
  const [idBackFile, setIdBackFile] = React.useState<File | null>(null)

  // Institutional
  const [designation, setDesignation] = React.useState("")
  const [department, setDepartment] = React.useState("")
  const [workstation, setWorkstation] = React.useState("")
  const [companyEmail, setCompanyEmail] = React.useState("")
  const [reference, setReference] = React.useState("")
  const [idCard, setIdCard] = React.useState(false)

  // Educational Background
  const [highestEducationLevel, setHighestEducationLevel] = React.useState("Bachelor's Degree (B.Sc / B.A / B.Tech / B.Eng / LL.B)")
  const [schoolName, setSchoolName] = React.useState("")
  const [educationState, setEducationState] = React.useState("")
  const [educationLga, setEducationLga] = React.useState("")
  const [educationAddress, setEducationAddress] = React.useState("")
  const [yearsSpent, setYearsSpent] = React.useState("")

  // Bank Information
  const [bankName, setBankName] = React.useState("")
  const [bankCode, setBankCode] = React.useState("")
  const [accountNumber, setAccountNumber] = React.useState("")
  const [accountName, setAccountName] = React.useState("")

  // Attestation & Consent
  const [consentAttestation, setConsentAttestation] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim()) {
      setError("Please complete all required personal fields (First Name, Last Name, Email, Phone).")
      return
    }

    const cleanPhone = phone.replace(/\D/g, "")
    if (cleanPhone.length !== 11 && cleanPhone.length !== 13) {
      setError("Primary Phone Number must contain only numbers and be exactly 11 or 13 digits (e.g. 08012345678 or 2348012345678).")
      return
    }

    if (phone2.trim()) {
      const cleanPhone2 = phone2.replace(/\D/g, "")
      if (cleanPhone2.length !== 11 && cleanPhone2.length !== 13) {
        setError("Secondary Phone Number must contain only numbers and be exactly 11 or 13 digits (e.g. 08012345678 or 2348012345678).")
        return
      }
    }

    const cleanNin = nin.replace(/\D/g, "")
    if (cleanNin.length !== 11) {
      setError("National Identification Number (NIN) must contain only numbers and be exactly 11 digits.")
      return
    }

    if (!schoolName.trim()) {
      setError("Please enter your school or institution name in the Educational Background section.")
      return
    }

    if (!passportFile) {
      setError("Applicant passport photograph is compulsory. Please select and upload a clear passport photo.")
      return
    }

    if (!consentAttestation) {
      setError("You must acknowledge the declaration and check the consent & attestation box before submitting.")
      return
    }

    setSubmitting(true)
    setStatusMessage("Uploading verification documents...")

    try {
      // 1. Upload files individually - each compressed file is feather-light (~80KB - 150KB)
      const [passportUrl, signatureUrl, idFrontUrl, idBackUrl] = await Promise.all([
        passportFile ? uploadPublicFile(passportFile, "tr3g/biodata", "passport") : Promise.resolve(""),
        signatureFile ? uploadPublicFile(signatureFile, "tr3g/biodata", "sig") : Promise.resolve(""),
        idFrontFile ? uploadPublicFile(idFrontFile, "tr3g/biodata", "id_front") : Promise.resolve(""),
        idBackFile ? uploadPublicFile(idBackFile, "tr3g/biodata", "id_back") : Promise.resolve(""),
      ])

      setStatusMessage("Saving personnel BioData records...")

      // 2. Submit lightweight JSON payload (less than 2KB!) - guaranteed never to exceed 413 limits
      const payload = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        other_name: otherName.trim(),
        email: email.trim(),
        phone_number: cleanPhone,
        phone_number_2: phone2.trim() ? phone2.replace(/\D/g, "") : "",
        marital_status: maritalStatus,
        relationship_status: relationshipStatus,
        ethnicity: ethnicity.trim(),
        religion: religion,
        date_of_birth: dob,
        gender: gender,
        disability: disability.trim() || "None",

        state_of_origin: stateOfOrigin.trim(),
        lga_of_origin: lgaOfOrigin.trim(),
        current_state_of_residence: currentState.trim(),
        current_lga_of_residence: currentLga.trim(),
        current_residence_address: currentAddress.trim(),
        country: country.trim(),

        passport_url: passportUrl,
        signature_url: signatureUrl,
        id_card_front_url: idFrontUrl,
        id_card_back_url: idBackUrl,

        identification_nin: cleanNin,
        designation: designation.trim(),
        department: department.trim(),
        workstation: workstation.trim(),
        company_email: companyEmail.trim(),
        reference: reference.trim(),
        idcard: Boolean(idCard),

        highest_education_level: highestEducationLevel,
        school_name: schoolName.trim(),
        education_state: educationState.trim(),
        education_lga: educationLga.trim(),
        education_address: educationAddress.trim(),
        years_spent: yearsSpent.trim(),

        bank_name: bankName.trim(),
        bank_code: bankCode.trim(),
        account_number: accountNumber.trim(),
        account_name: accountName.trim(),

        consent_attestation: Boolean(consentAttestation),
      }

      const res = await fetch("/api/public/biodata", {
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
        throw new Error(data.error || "Failed to submit BioData")
      }

      setSubmittedUid(data.staff_uid)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during submission.")
    } finally {
      setSubmitting(false)
      setStatusMessage("")
    }
  }

  const handleResendConfirmation = async () => {
    if (!submittedUid) return
    try {
      setResendingEmail(true)
      setResendStatus(null)
      const res = await fetch("/api/public/biodata/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staff_uid: submittedUid, email }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to resend confirmation email")
      }
      setResendStatus(data.message || `Confirmation email resent to ${email}`)
    } catch (err: any) {
      setResendStatus(`Error: ${err.message}`)
    } finally {
      setResendingEmail(false)
    }
  }

  if (submittedUid) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="rounded-xl border border-emerald-500/30 bg-[var(--surface)] p-8 sm:p-12 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <p className="font-mono text-xs uppercase tracking-widest text-emerald-400 font-semibold mb-2">
            REGISTRATION COMPLETE
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink)]">
            BioData Enrolled Successfully
          </h1>
          <p className="mt-3 text-sm text-[var(--muted-custom)] max-w-lg mx-auto leading-relaxed">
            Your institutional record has been securely saved in the TR3-G persistent datastore and queued for internal audit verification.
          </p>

          <div className="my-8 rounded-lg border rule-strong bg-[var(--surface-2)] p-6 max-w-md mx-auto">
            <span className="font-mono text-xs text-[var(--muted-custom)] uppercase">
              Enrollment Reference Code
            </span>
            <p className="font-mono text-2xl font-bold brass-text mt-1 tracking-wider">
              {submittedUid}
            </p>
            <p className="mt-2 text-[11px] text-[var(--muted-custom)] font-mono">
              Please preserve this reference for internal records, workstation allocation, and compliance audits.
            </p>
          </div>

          {/* Next Step: Guarantor Attestation Card */}
          <div className="my-8 rounded-lg border border-[var(--brass)]/40 bg-[var(--surface-2)] p-6 text-left max-w-lg mx-auto space-y-4">
            <div className="flex items-center gap-2 text-[var(--brass)] font-mono text-xs font-bold uppercase tracking-wider">
              <Users className="h-4 w-4" />
              <span>Next Step: Guarantor Attestation</span>
            </div>
            <p className="text-xs text-[var(--muted-custom)] leading-relaxed">
              A confirmation email has been dispatched to <strong className="text-[var(--ink)]">{email}</strong> containing your Staff ID and the link to the Guarantor Form. Please forward this link to your two designated guarantors:
            </p>
            <div className="rounded border rule bg-[var(--bg)] p-3 font-mono text-xs text-emerald-400 select-all break-all">
              {typeof window !== "undefined"
                ? `${window.location.origin}/guarantor-form?staff_id=${submittedUid}`
                : `/guarantor-form?staff_id=${submittedUid}`}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/guarantor-form?staff_id=${submittedUid}`
                  navigator.clipboard?.writeText(url)
                  setCopiedLink(true)
                  setTimeout(() => setCopiedLink(false), 2500)
                }}
                className={`btn-outline flex-1 py-2 text-xs font-mono justify-center flex items-center gap-2 transition-all ${
                  copiedLink ? "border-emerald-500 text-emerald-400 bg-emerald-500/10" : ""
                }`}
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{copiedLink ? "Link Copied!" : "Copy Guarantor Link"}</span>
              </button>
              <Link
                href={`/guarantor-form?staff_id=${submittedUid}`}
                target="_blank"
                className="btn-brass flex-1 py-2 text-xs font-mono justify-center flex items-center gap-2"
              >
                Open Form &rarr;
              </Link>
            </div>

            {/* Resend Confirmation Email */}
            <div className="pt-3 border-t rule flex flex-col items-center gap-2 text-center">
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={resendingEmail}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--brass)] hover:underline disabled:opacity-50"
              >
                {resendingEmail ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Resending confirmation email...</span>
                  </>
                ) : (
                  <>
                    <Mail className="h-3.5 w-3.5" />
                    <span>Resend Confirmation Email</span>
                  </>
                )}
              </button>
              {resendStatus && (
                <p
                  className={`text-[11px] font-mono ${
                    resendStatus.startsWith("Error") ? "text-red-400" : "text-emerald-400"
                  }`}
                >
                  {resendStatus}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-center gap-4">
            <Link href="/" className="btn-brass px-6 py-2.5 rounded text-xs font-semibold">
              Return to Home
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
          <span className="font-mono text-xs text-[var(--muted-custom)]">Verifying intake portal availability...</span>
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
              BioData Enrollment Closed
            </h1>
            <p className="mt-3 text-sm text-[var(--muted-custom)] leading-relaxed">
              {unavailableNotice ||
                "Public BioData enrollment is currently unavailable or closed at the moment. Please contact the administrator."}
            </p>
          </div>

          <div className="rounded-lg border rule bg-[var(--bg)] p-4 font-mono text-xs text-[var(--muted-custom)] text-left space-y-2">
            <p className="font-semibold text-[var(--ink)] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              Administrative Notice
            </p>
            <p>
              If you have been directed by Tr3-G Operations to submit your credentials, please get in touch with your hiring officer or administrator to have intake reopened.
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
    <div className="max-w-4xl mx-auto px-6 py-16">
      {/* Header */}
      <div className="border-b rule pb-8 mb-10">
        <p className="font-mono text-xs uppercase tracking-widest teal-text font-semibold mb-2">
          HUMAN CAPITAL & COMPLIANCE
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink)]">
          Personnel BioData Intake
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-custom)] leading-relaxed">
          Official enrollment document for TR3-G staff, engineers, and personnel. All credentials, guarantors, and national identifiers are audited under sovereign security protocols.
        </p>
      </div>

      {error && (
        <div className="mb-8 rounded-md border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* 1. PERSONAL DETAILS */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <User className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                1. Personal Details
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Legal name, contact channels, marital profile, and passport photograph.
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
                placeholder="e.g. Adebayo"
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
                placeholder="e.g. Ibrahim"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Other Name
              </label>
              <input
                type="text"
                value={otherName}
                onChange={(e) => setOtherName(e.target.value)}
                placeholder="e.g. Chukwuma"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="adebayo@example.com"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Primary Phone Number *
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Secondary Phone Number (Optional)
              </label>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={13}
                value={phone2}
                onChange={(e) => setPhone2(e.target.value.replace(/\D/g, "").slice(0, 13))}
                placeholder="e.g. 08012345678 or 2348012345678"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
              <p className="mt-1 text-[11px] text-[var(--muted-custom)]">
                Numbers only. 11 or 13 digits if provided.
              </p>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Marital Status
              </label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Date of Birth *
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Relationship Status
              </label>
              <select
                value={relationshipStatus}
                onChange={(e) => setRelationshipStatus(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select Relationship Status --</option>
                <option value="Single">Single</option>
                <option value="In a Relationship">In a Relationship</option>
                <option value="Engaged">Engaged</option>
                <option value="Married">Married</option>
                <option value="Separated">Separated</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Ethnicity
              </label>
              <input
                type="text"
                value={ethnicity}
                onChange={(e) => setEthnicity(e.target.value)}
                placeholder="e.g. Yoruba, Igbo, Hausa..."
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Religion
              </label>
              <select
                value={religion}
                onChange={(e) => setReligion(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select Religion --</option>
                <option value="Christianity">Christianity</option>
                <option value="Islam">Islam</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Disability / Physical Accommodations
              </label>
              <input
                type="text"
                value={disability}
                onChange={(e) => setDisability(e.target.value)}
                placeholder="State 'None' or describe accommodation"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          {/* Personal Uploads Grid (Passport & Signature) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Applicant Passport Photograph (File Upload) <span className="text-red-500 font-bold">* (Compulsory)</span>
              </label>
              <div className="mt-1 flex items-center gap-3">
                <label className={`btn-outline flex cursor-pointer items-center gap-2 rounded px-4 py-2 font-mono text-xs truncate max-w-full ${!passportFile ? "border-amber-500/50 bg-amber-500/5 text-amber-400" : "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"}`}>
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">{passportFile ? passportFile.name : "Select Passport Photo (Compulsory)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="mt-1 text-[11px] text-[var(--muted-custom)]">
                Accepted: JPG, PNG, WEBP (Clear white or light background) • <strong className="text-amber-400">Compulsory</strong>
              </p>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Applicant Official Signature (File Upload)
              </label>
              <div className="mt-1 flex items-center gap-3">
                <label className="btn-outline flex cursor-pointer items-center gap-2 rounded px-4 py-2 font-mono text-xs truncate max-w-full">
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">{signatureFile ? signatureFile.name : "Upload Signature Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setSignatureFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="mt-1 text-[11px] text-[var(--muted-custom)]">
                Accepted: JPG, PNG, WEBP (Scanned or photographed signature on white paper)
              </p>
            </div>
          </div>
        </section>

        {/* 2. ORIGIN & RESIDENCE */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <MapPin className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                2. Origin & Residential Address
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Hometown ancestry and current domestic residence in Nigeria or abroad.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                State of Origin *
              </label>
              <select
                required
                value={stateOfOrigin}
                onChange={(e) => {
                  const val = e.target.value
                  setStateOfOrigin(val)
                  setLgaOfOrigin("")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select State of Origin --</option>
                {NIGERIA_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                LGA of Origin *
              </label>
              <select
                required
                value={lgaOfOrigin}
                onChange={(e) => setLgaOfOrigin(e.target.value)}
                disabled={!stateOfOrigin}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] disabled:opacity-50"
              >
                <option value="">
                  {stateOfOrigin ? "-- Select LGA --" : "-- Select State First --"}
                </option>
                {getLgasForState(stateOfOrigin).map((lga) => (
                  <option key={lga} value={lga}>
                    {lga}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Current State of Residence *
              </label>
              <select
                required
                value={currentState}
                onChange={(e) => {
                  const val = e.target.value
                  setCurrentState(val)
                  setCurrentLga("")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select State of Residence --</option>
                {NIGERIA_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Current LGA of Residence *
              </label>
              <select
                required
                value={currentLga}
                onChange={(e) => setCurrentLga(e.target.value)}
                disabled={!currentState}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] disabled:opacity-50"
              >
                <option value="">
                  {currentState ? "-- Select LGA --" : "-- Select State First --"}
                </option>
                {getLgasForState(currentState).map((lga) => (
                  <option key={lga} value={lga}>
                    {lga}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Country *
              </label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Nigeria"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              Current Residence Street Address *
            </label>
            <textarea
              required
              rows={2}
              value={currentAddress}
              onChange={(e) => setCurrentAddress(e.target.value)}
              placeholder="e.g. Plot 14, Dunamis Avenue, Behind Arena, Kuje Abuja"
              className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>
        </section>

        {/* 3. IDENTIFICATION & NIN */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <CreditCard className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                3. Identity & Verification Documents
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                National Identity Number (NIN) and government ID card front and back scans.
              </p>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              National Identification Number (NIN) *
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={11}
              required
              value={nin}
              onChange={(e) => setNin(e.target.value.replace(/\D/g, "").slice(0, 11))}
              placeholder="11-digit NIN (numbers only)"
              className="w-full sm:max-w-md rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] tracking-wider"
            />
            <p className="mt-1 text-[11px] text-[var(--muted-custom)]">
              Numbers only. Must be strictly 11 digits.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="rounded border rule bg-[var(--surface-2)] p-4">
              <label className="block font-mono text-xs font-semibold text-[var(--ink)] mb-2">
                ID Document (Front Scan / Image)
              </label>
              <label className="btn-outline flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-xs font-mono">
                <Upload className="h-4 w-4" />
                <span>{idFrontFile ? idFrontFile.name : "Upload Front Image or PDF"}</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setIdFrontFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="rounded border rule bg-[var(--surface-2)] p-4">
              <label className="block font-mono text-xs font-semibold text-[var(--ink)] mb-2">
                ID Document (Back Scan / Image)
              </label>
              <label className="btn-outline flex cursor-pointer items-center gap-2 rounded px-3 py-2 text-xs font-mono">
                <Upload className="h-4 w-4" />
                <span>{idBackFile ? idBackFile.name : "Upload Back Image or PDF"}</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setIdBackFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </section>

        {/* 4. INSTITUTIONAL PLACEMENT */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <Briefcase className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                4. Institutional Placement & Workstation (Optional)
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Designation, operating department, company email, and workstation (all fields optional).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Designation / Job Title
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Senior Backend Engineer"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Engineering & Architecture"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Workstation / Hub Location
              </label>
              <input
                type="text"
                value={workstation}
                onChange={(e) => setWorkstation(e.target.value)}
                placeholder="e.g. Abuja Hub / Remote"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Company Email (Optional)
              </label>
              <input
                type="email"
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
                placeholder="name@tr3-g.com.ng"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Reference / Recommender
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Name of referee or department lead"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>
        </section>

        {/* 5. EDUCATIONAL BACKGROUND */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <GraduationCap className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                5. Educational Background
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Highest qualification attained, institution name, location, and years spent.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Highest Level of Education *
              </label>
              <select
                value={highestEducationLevel}
                onChange={(e) => setHighestEducationLevel(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="Doctorate Degree (Ph.D / D.Sc / DBA)">Doctorate Degree (Ph.D / D.Sc / DBA)</option>
                <option value="Master's Degree (M.Sc / M.A / MBA / M.Tech / LL.M)">Master's Degree (M.Sc / M.A / MBA / M.Tech / LL.M)</option>
                <option value="Postgraduate Diploma (PGD)">Postgraduate Diploma (PGD)</option>
                <option value="Bachelor's Degree (B.Sc / B.A / B.Tech / B.Eng / LL.B)">Bachelor's Degree (B.Sc / B.A / B.Tech / B.Eng / LL.B)</option>
                <option value="Higher National Diploma (HND)">Higher National Diploma (HND)</option>
                <option value="Ordinary National Diploma (OND)">Ordinary National Diploma (OND)</option>
                <option value="Nigeria Certificate in Education (NCE)">Nigeria Certificate in Education (NCE)</option>
                <option value="Senior Secondary Certificate (SSCE / WAEC / NECO / GCE)">Senior Secondary Certificate (SSCE / WAEC / NECO / GCE)</option>
                <option value="First School Leaving Certificate (FSLC)">First School Leaving Certificate (FSLC)</option>
                <option value="Vocational / Professional Certification">Vocational / Professional Certification</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                School / Institution Name *
              </label>
              <input
                type="text"
                required
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g. University of Lagos / Federal Polytechnic"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                State of Institution *
              </label>
              <select
                required
                value={educationState}
                onChange={(e) => {
                  const val = e.target.value
                  setEducationState(val)
                  setEducationLga("")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select Institution State --</option>
                {NIGERIA_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                LGA of Institution *
              </label>
              <select
                required
                value={educationLga}
                onChange={(e) => setEducationLga(e.target.value)}
                disabled={!educationState}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)] disabled:opacity-50"
              >
                <option value="">
                  {educationState ? "-- Select LGA --" : "-- Select State First --"}
                </option>
                {getLgasForState(educationState).map((lga) => (
                  <option key={lga} value={lga}>
                    {lga}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Years Spent *
              </label>
              <input
                type="text"
                required
                value={yearsSpent}
                onChange={(e) => setYearsSpent(e.target.value)}
                placeholder="e.g. 4 Years (2018 - 2022)"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              Institution Physical Address *
            </label>
            <input
              type="text"
              required
              value={educationAddress}
              onChange={(e) => setEducationAddress(e.target.value)}
              placeholder="e.g. University Road, Akoka, Yaba, Lagos"
              className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>
        </section>

        {/* 6. BANK & SETTLEMENT INFORMATION */}
        <section className="rounded-lg border rule bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <Landmark className="h-5 w-5 brass-text shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                6. Bank & Settlement Information
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Official banking details for corporate payroll, disbursements, and financial compliance.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Bank Name
              </label>
              <select
                value={bankName}
                onChange={(e) => {
                  const selectedName = e.target.value
                  setBankName(selectedName)
                  const found = NIGERIAN_BANKS.find((b) => b.name === selectedName)
                  setBankCode(found?.code || "")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select Bank Name --</option>
                {NIGERIAN_BANKS.map((b) => (
                  <option key={`${b.code}-${b.name}`} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Bank Code / Sort Code
              </label>
              <input
                type="text"
                readOnly
                value={bankCode}
                placeholder="Auto-populated bank code"
                className="w-full rounded border rule bg-[var(--bg)]/50 px-3 py-2 text-sm text-[var(--brass)] font-mono outline-none tracking-widest cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Account Number (NUBAN)
              </label>
              <input
                type="text"
                maxLength={10}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit NUBAN account number"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] font-mono outline-none focus:border-[var(--brass)] tracking-wider"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
                Account Name
              </label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Account name as registered with bank"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>
        </section>

        {/* 7. ATTESTATION & CONSENT */}
        <section className="rounded-lg border border-[var(--brass)]/30 bg-[var(--surface)] p-6 sm:p-8 space-y-5 shadow-lg">
          <div className="flex items-center gap-3 border-b rule pb-4">
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                7. Attestation & Legal Consent
              </h2>
              <p className="text-xs text-[var(--muted-custom)]">
                Mandatory verification declaration and personal data processing authorization.
              </p>
            </div>
          </div>

          <div className="rounded-md border border-[var(--brass)]/20 bg-[var(--surface-2)] p-4 text-xs text-[var(--muted-custom)] leading-relaxed space-y-2">
            <p className="font-semibold text-[var(--ink)] uppercase tracking-wide font-mono text-[11px]">
              Institutional Declaration of Authenticity:
            </p>
            <p>
              I hereby consent to the collection, processing, background verification, and institutional retention of my personal, educational, residential, and guarantor data by <strong>TR3-G Innovations Limited</strong> in accordance with sovereign data protection regulations and internal operational policy.
            </p>
            <p>
              I solemnly attest that all information, certificates, documents, and credentials submitted in this BioData profile are true, complete, and accurate to the best of my knowledge. I understand and acknowledge that any false declaration, misrepresentation, or material omission will result in immediate disqualification, termination of appointment, and may be subject to legal proceedings.
            </p>
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                required
                checked={consentAttestation}
                onChange={(e) => setConsentAttestation(e.target.checked)}
                className="mt-1 h-5 w-5 rounded accent-[var(--brass)] cursor-pointer"
              />
              <span className="text-sm font-medium text-[var(--ink)] group-hover:text-[var(--brass)] transition-colors">
                I consent to background verification and solemnly attest that all information provided in this BioData form is true, accurate, and complete. *
              </span>
            </label>
          </div>
        </section>

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-lg border rule-strong bg-[var(--surface-2)] p-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase text-[var(--ink)]">
              Official Enrollment & Verification
            </p>
            <p className="text-xs text-[var(--muted-custom)]">
              All submitted credentials, signatures, and personal documentation will be securely encrypted, archived, and queued for administrative compliance review.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-brass inline-flex items-center justify-center gap-2 rounded px-8 py-3 text-sm font-semibold shadow disabled:opacity-50"
          >
            {submitting ? (
              <span>{statusMessage || "Enrolling BioData..."}</span>
            ) : (
              <>
                <span>Submit Official BioData</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
