"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  User,
  Shield,
  Upload,
  CheckCircle2,
  AlertCircle,
  Building,
  CreditCard,
  MapPin,
  Users,
  GraduationCap,
  Landmark,
  Loader2,
  Save,
  Eye,
} from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { NIGERIA_STATES, getLgasForState } from "@/lib/nigeria-states"
import { NIGERIAN_BANKS } from "@/lib/nigeria-banks"

const EDUCATION_LEVELS = [
  "Primary School Leaving Certificate (FSLC)",
  "Junior Secondary School (JSSCE)",
  "Senior Secondary School (SSCE / WAEC / NECO / NABTEB)",
  "National Certificate in Education (NCE)",
  "Ordinary National Diploma (OND)",
  "Higher National Diploma (HND)",
  "Bachelor's Degree (B.Sc / B.A / B.Tech / B.Eng / LL.B)",
  "Postgraduate Diploma (PGD)",
  "Master's Degree (M.Sc / M.A / MBA / M.Eng)",
  "Doctorate Degree (Ph.D)",
  "Professional Certification / Trade Test",
  "Other",
]

interface GuarantorForm {
  full_name: string
  email: string
  phone: string
  address: string
  passport: string
  signature_url: string
  relationship?: string
  occupation?: string
  organization?: string
}

export default function AdminBioDataEditPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { canUpdate } = useAdminAuth()

  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [uploadingField, setUploadingField] = React.useState<string | null>(null)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")
  const [staffUid, setStaffUid] = React.useState("")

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
  const [country, setCountry] = React.useState("Nigeria")
  const [stateOfOrigin, setStateOfOrigin] = React.useState("")
  const [lgaOfOrigin, setLgaOfOrigin] = React.useState("")
  const [currentState, setCurrentState] = React.useState("")
  const [currentLga, setCurrentLga] = React.useState("")
  const [currentAddress, setCurrentAddress] = React.useState("")

  // Institutional
  const [designation, setDesignation] = React.useState("")
  const [department, setDepartment] = React.useState("")
  const [workstation, setWorkstation] = React.useState("")
  const [companyEmail, setCompanyEmail] = React.useState("")
  const [reference, setReference] = React.useState("")
  const [idcard, setIdcard] = React.useState(false)
  const [status, setStatus] = React.useState("pending")

  // Identification
  const [nin, setNin] = React.useState("")
  const [passportUrl, setPassportUrl] = React.useState("")
  const [signatureUrl, setSignatureUrl] = React.useState("")
  const [idFrontUrl, setIdFrontUrl] = React.useState("")
  const [idBackUrl, setIdBackUrl] = React.useState("")

  // Educational Background
  const [highestEducationLevel, setHighestEducationLevel] = React.useState("")
  const [schoolName, setSchoolName] = React.useState("")
  const [educationState, setEducationState] = React.useState("")
  const [educationLga, setEducationLga] = React.useState("")
  const [educationAddress, setEducationAddress] = React.useState("")
  const [yearsSpent, setYearsSpent] = React.useState("")

  // Banking
  const [bankName, setBankName] = React.useState("")
  const [bankCode, setBankCode] = React.useState("")
  const [accountNumber, setAccountNumber] = React.useState("")
  const [accountName, setAccountName] = React.useState("")

  // Consent
  const [consentAttestation, setConsentAttestation] = React.useState(false)

  // Guarantors
  const [g1, setG1] = React.useState<GuarantorForm>({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    passport: "",
    signature_url: "",
    relationship: "",
    occupation: "",
    organization: "",
  })

  const [g2, setG2] = React.useState<GuarantorForm>({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    passport: "",
    signature_url: "",
    relationship: "",
    occupation: "",
    organization: "",
  })

  React.useEffect(() => {
    async function loadRecord() {
      if (!id) return
      try {
        setLoading(true)
        setError("")
        const res = await fetch(`/api/admin/biodata/${id}`)
        if (!res.ok) {
          const d = await res.json().catch(() => ({}))
          throw new Error(d.error || "Failed to load BioData record")
        }
        const rec = await res.json()
        setStaffUid(rec.staff_uid || "")

        setFirstName(rec.first_name || "")
        setLastName(rec.last_name || "")
        setOtherName(rec.other_name || "")
        setEmail(rec.email || "")
        setPhone(rec.phone_number || "")
        setPhone2(rec.phone_number_2 || "")
        setMaritalStatus(rec.marital_status || "Single")
        setRelationshipStatus(rec.relationship_status || "")
        setEthnicity(rec.ethnicity || "")
        setReligion(rec.religion || "")
        setDob(rec.date_of_birth || "")
        setGender(rec.gender || "Male")
        setDisability(rec.disability || "None")

        setCountry(rec.country || "Nigeria")
        setStateOfOrigin(rec.state_of_origin || "")
        setLgaOfOrigin(rec.lga_of_origin || "")
        setCurrentState(rec.current_state_of_residence || rec.current_state || "")
        setCurrentLga(rec.current_lga_of_residence || rec.current_lga || "")
        setCurrentAddress(rec.current_residence_address || rec.current_address || "")

        setDesignation(rec.designation || "")
        setDepartment(rec.department || "")
        setWorkstation(rec.workstation || "")
        setCompanyEmail(rec.company_email || "")
        setReference(rec.reference || "")
        setIdcard(Boolean(rec.idcard))
        setStatus(rec.status || "pending")

        setNin(rec.identification_nin || "")
        setPassportUrl(rec.passport_url || rec.passport || "")
        setSignatureUrl(rec.signature_url || "")
        setIdFrontUrl(rec.id_card_front_url || rec.id_card_front || "")
        setIdBackUrl(rec.id_card_back_url || rec.id_card_back || "")

        setHighestEducationLevel(rec.highest_education_level || "")
        setSchoolName(rec.school_name || "")
        setEducationState(rec.education_state || "")
        setEducationLga(rec.education_lga || "")
        setEducationAddress(rec.education_address || "")
        setYearsSpent(rec.years_spent || "")

        setBankName(rec.bank_name || "")
        setBankCode(rec.bank_code || "")
        setAccountNumber(rec.account_number || "")
        setAccountName(rec.account_name || "")

        setConsentAttestation(Boolean(rec.consent_attestation))

        if (rec.guarantor_1 && typeof rec.guarantor_1 === "object") {
          setG1({
            full_name: rec.guarantor_1.full_name || "",
            email: rec.guarantor_1.email || "",
            phone: rec.guarantor_1.phone || "",
            address: rec.guarantor_1.address || "",
            passport: rec.guarantor_1.passport || rec.guarantor_1.passport_url || "",
            signature_url: rec.guarantor_1.signature_url || "",
            relationship: rec.guarantor_1.relationship || "",
            occupation: rec.guarantor_1.occupation || "",
            organization: rec.guarantor_1.organization || "",
          })
        }
        if (rec.guarantor_2 && typeof rec.guarantor_2 === "object") {
          setG2({
            full_name: rec.guarantor_2.full_name || "",
            email: rec.guarantor_2.email || "",
            phone: rec.guarantor_2.phone || "",
            address: rec.guarantor_2.address || "",
            passport: rec.guarantor_2.passport || rec.guarantor_2.passport_url || "",
            signature_url: rec.guarantor_2.signature_url || "",
            relationship: rec.guarantor_2.relationship || "",
            occupation: rec.guarantor_2.occupation || "",
            organization: rec.guarantor_2.organization || "",
          })
        }
      } catch (err: any) {
        setError(err.message || "Failed to load BioData record")
      } finally {
        setLoading(false)
      }
    }
    loadRecord()
  }, [id])

  const uploadDocFile = async (
    field: "passport_url" | "signature_url" | "id_card_front_url" | "id_card_back_url",
    file: File | null
  ) => {
    if (!file) return
    try {
      setUploadingField(field)
      setError("")
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", "tr3g/biodata")
      formData.append("prefix", field.replace("_url", ""))

      const res = await fetch("/api/public/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Upload failed")
      }
      const url = data.url || data.secure_url
      if (!url) throw new Error("No file URL returned")

      if (field === "passport_url") setPassportUrl(url)
      if (field === "signature_url") setSignatureUrl(url)
      if (field === "id_card_front_url") setIdFrontUrl(url)
      if (field === "id_card_back_url") setIdBackUrl(url)
    } catch (err: any) {
      setError(err.message || "Failed to upload document")
    } finally {
      setUploadingField(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canUpdate) {
      setError("Permission denied: You do not have update privileges.")
      return
    }

    setError("")
    setSuccess("")

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim()) {
      setError("First name, last name, email address, and phone number are required.")
      return
    }

    if (nin.trim() && nin.replace(/\D/g, "").length !== 11) {
      setError("National Identification Number (NIN) must be exactly 11 digits when provided.")
      return
    }

    try {
      setSubmitting(true)
      const payload = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        other_name: otherName.trim(),
        email: email.trim(),
        phone_number: phone.replace(/\D/g, "").slice(0, 13),
        phone_number_2: phone2.replace(/\D/g, "").slice(0, 13),
        marital_status: maritalStatus,
        relationship_status: relationshipStatus,
        ethnicity: ethnicity.trim(),
        religion,
        date_of_birth: dob,
        gender,
        disability: disability.trim() || "None",
        country: country.trim() || "Nigeria",
        state_of_origin: stateOfOrigin,
        lga_of_origin: lgaOfOrigin,
        current_state_of_residence: currentState,
        current_lga_of_residence: currentLga,
        current_residence_address: currentAddress.trim(),
        designation: designation.trim(),
        department: department.trim(),
        workstation: workstation.trim(),
        company_email: companyEmail.trim(),
        reference: reference.trim(),
        idcard,
        status,
        identification_nin: nin.replace(/\D/g, "").slice(0, 11),
        passport_url: passportUrl.trim(),
        signature_url: signatureUrl.trim(),
        id_card_front_url: idFrontUrl.trim(),
        id_card_back_url: idBackUrl.trim(),
        highest_education_level: highestEducationLevel,
        school_name: schoolName.trim(),
        education_state: educationState,
        education_lga: educationLga,
        education_address: educationAddress.trim(),
        years_spent: yearsSpent.trim(),
        bank_name: bankName,
        bank_code: bankCode,
        account_number: accountNumber.replace(/\D/g, "").slice(0, 10),
        account_name: accountName.trim(),
        consent_attestation: consentAttestation,
        guarantor_1: g1.full_name || g1.email || g1.phone ? g1 : undefined,
        guarantor_2: g2.full_name || g2.email || g2.phone ? g2 : undefined,
      }

      const res = await fetch(`/api/admin/biodata/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to update BioData record")
      }

      setSuccess("Personnel BioData profile updated successfully!")
      window.scrollTo({ top: 0, behavior: "smooth" })
      setTimeout(() => {
        router.push(`/admin/biodata/${id}`)
      }, 1000)
    } catch (err: any) {
      setError(err.message || "An error occurred while saving changes")
      window.scrollTo({ top: 0, behavior: "smooth" })
    } finally {
      setSubmitting(false)
    }
  }

  const originLgas = getLgasForState(stateOfOrigin)
  const currentLgas = getLgasForState(currentState)
  const eduLgas = getLgasForState(educationState)

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 font-mono text-xs text-[var(--muted-custom)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brass)]" />
          <span>Loading personnel BioData profile...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b rule pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link
              href={`/admin/biodata/${id}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Personnel Dossier</span>
            </Link>
            <span className="text-[var(--muted-custom)]">/</span>
            <Link
              href="/admin/biodata"
              className="font-mono text-xs text-[var(--muted-custom)] hover:text-[var(--brass)] transition-colors"
            >
              All BioData Records
            </Link>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            Edit Personnel BioData
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--muted-custom)]">
            Staff UID: <span className="font-bold text-[var(--brass)]">{staffUid || id}</span> • Comprehensive administrative profile editor
          </p>
        </div>

        <Link
          href={`/admin/biodata/${id}`}
          className="btn-outline inline-flex items-center gap-2 rounded px-4 py-2 font-mono text-xs"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View Dossier</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 font-mono text-xs text-red-400 flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 font-mono text-xs text-emerald-400 flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. Personal Details */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b rule pb-3">
            <User className="h-5 w-5 text-[var(--brass)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">1. Personal Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">First Name *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Last Name (Surname) *</label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Other / Middle Name</label>
              <input
                type="text"
                value={otherName}
                onChange={(e) => setOtherName(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Personal Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Primary Phone *</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={13}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 13))}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Secondary Phone</label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={13}
                value={phone2}
                onChange={(e) => setPhone2(e.target.value.replace(/\D/g, "").slice(0, 13))}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Gender</label>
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
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Marital Status</label>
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
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Disability</label>
              <input
                type="text"
                value={disability}
                onChange={(e) => setDisability(e.target.value)}
                placeholder="None"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Relationship Status</label>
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
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Ethnicity</label>
              <input
                type="text"
                value={ethnicity}
                onChange={(e) => setEthnicity(e.target.value)}
                placeholder="e.g. Yoruba, Igbo, Hausa..."
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Religion</label>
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
        </section>

        {/* 2. Origin & Residence */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b rule pb-3">
            <MapPin className="h-5 w-5 text-[var(--brass)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">2. Origin & Current Residence</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">State of Origin</label>
              <select
                value={stateOfOrigin}
                onChange={(e) => {
                  setStateOfOrigin(e.target.value)
                  setLgaOfOrigin("")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select State --</option>
                {stateOfOrigin && !NIGERIA_STATES.includes(stateOfOrigin) && (
                  <option value={stateOfOrigin}>{stateOfOrigin}</option>
                )}
                {NIGERIA_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">LGA of Origin</label>
              {originLgas.length > 0 ? (
                <select
                  value={lgaOfOrigin}
                  onChange={(e) => setLgaOfOrigin(e.target.value)}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                >
                  <option value="">-- Select LGA --</option>
                  {lgaOfOrigin && !originLgas.includes(lgaOfOrigin) && (
                    <option value={lgaOfOrigin}>{lgaOfOrigin}</option>
                  )}
                  {originLgas.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={lgaOfOrigin}
                  onChange={(e) => setLgaOfOrigin(e.target.value)}
                  placeholder="Enter LGA of origin"
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Current State of Residence</label>
              <select
                value={currentState}
                onChange={(e) => {
                  setCurrentState(e.target.value)
                  setCurrentLga("")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select State --</option>
                {currentState && !NIGERIA_STATES.includes(currentState) && (
                  <option value={currentState}>{currentState}</option>
                )}
                {NIGERIA_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Current LGA of Residence</label>
              {currentLgas.length > 0 ? (
                <select
                  value={currentLga}
                  onChange={(e) => setCurrentLga(e.target.value)}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                >
                  <option value="">-- Select LGA --</option>
                  {currentLga && !currentLgas.includes(currentLga) && (
                    <option value={currentLga}>{currentLga}</option>
                  )}
                  {currentLgas.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={currentLga}
                  onChange={(e) => setCurrentLga(e.target.value)}
                  placeholder="Enter current LGA"
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Current Residence Address</label>
            <textarea
              rows={2}
              value={currentAddress}
              onChange={(e) => setCurrentAddress(e.target.value)}
              placeholder="House number, street name, estate / district..."
              className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>
        </section>

        {/* 3. Institutional & Employment Details */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b rule pb-3">
            <Building className="h-5 w-5 text-[var(--brass)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">3. Institutional & Employment Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Designation / Role</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Workstation / Hub</label>
              <input
                type="text"
                value={workstation}
                onChange={(e) => setWorkstation(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Company Email</label>
              <input
                type="email"
                value={companyEmail}
                onChange={(e) => setCompanyEmail(e.target.value)}
                placeholder="name@tr3-g.com.ng"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Reference Code</label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Smart ID Card Status</label>
              <select
                value={idcard ? "true" : "false"}
                onChange={(e) => setIdcard(e.target.value === "true")}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="false">Pending Issuance</option>
                <option value="true">Issued & Active</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Record Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="pending">Pending Verification</option>
                <option value="verified">Verified</option>
                <option value="approved">Approved</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </section>

        {/* 4. Educational Background */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b rule pb-3">
            <GraduationCap className="h-5 w-5 text-[var(--brass)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">4. Educational Background</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Highest Qualification</label>
              <select
                value={highestEducationLevel}
                onChange={(e) => setHighestEducationLevel(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select Qualification --</option>
                {highestEducationLevel && !EDUCATION_LEVELS.includes(highestEducationLevel) && (
                  <option value={highestEducationLevel}>{highestEducationLevel}</option>
                )}
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">School / Institution Name</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Years Spent / Graduation</label>
              <input
                type="text"
                value={yearsSpent}
                onChange={(e) => setYearsSpent(e.target.value)}
                placeholder="e.g. 4 years (2018 - 2022)"
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Institution State</label>
              <select
                value={educationState}
                onChange={(e) => {
                  setEducationState(e.target.value)
                  setEducationLga("")
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select State --</option>
                {educationState && !NIGERIA_STATES.includes(educationState) && (
                  <option value={educationState}>{educationState}</option>
                )}
                {NIGERIA_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Institution LGA</label>
              {eduLgas.length > 0 ? (
                <select
                  value={educationLga}
                  onChange={(e) => setEducationLga(e.target.value)}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                >
                  <option value="">-- Select LGA --</option>
                  {educationLga && !eduLgas.includes(educationLga) && (
                    <option value={educationLga}>{educationLga}</option>
                  )}
                  {eduLgas.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={educationLga}
                  onChange={(e) => setEducationLga(e.target.value)}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Institution Address</label>
            <input
              type="text"
              value={educationAddress}
              onChange={(e) => setEducationAddress(e.target.value)}
              className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>
        </section>

        {/* 5. Bank Settlement Details */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b rule pb-3">
            <Landmark className="h-5 w-5 text-[var(--brass)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">5. Banking & Payroll Settlement</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Bank Name</label>
              <select
                value={bankName}
                onChange={(e) => {
                  const chosen = NIGERIAN_BANKS.find((b) => b.name === e.target.value)
                  setBankName(e.target.value)
                  if (chosen) setBankCode(chosen.code)
                }}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              >
                <option value="">-- Select Bank --</option>
                {bankName && !NIGERIAN_BANKS.some((b) => b.name === bankName) && (
                  <option value={bankName}>{bankName}</option>
                )}
                {NIGERIAN_BANKS.map((b) => (
                  <option key={b.code + b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Account Number (10 digits)</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">Account Name</label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>
        </section>

        {/* 6. Identification & Uploaded Documents */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b rule pb-3">
            <CreditCard className="h-5 w-5 text-[var(--brass)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">6. Identification & Media Credentials</h2>
          </div>

          <div className="max-w-md">
            <label className="block font-mono text-xs text-[var(--muted-custom)] mb-1">
              National Identification Number (NIN — 11 digits)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={11}
              value={nin}
              onChange={(e) => setNin(e.target.value.replace(/\D/g, "").slice(0, 11))}
              placeholder="11-digit NIN"
              className="w-full rounded border rule bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Passport */}
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-mono text-xs font-semibold text-[var(--ink)]">Passport Photograph</label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border rule bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--brass)] hover:border-[var(--brass)]">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingField === "passport_url" ? "Uploading..." : "Upload File"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => uploadDocFile("passport_url", e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              {passportUrl && (
                <img
                  src={passportUrl}
                  alt="Passport preview"
                  className="h-28 w-28 rounded-lg object-cover border rule bg-[var(--bg)]"
                />
              )}
              <input
                type="text"
                value={passportUrl}
                onChange={(e) => setPassportUrl(e.target.value)}
                placeholder="https://... or /api/images/..."
                className="w-full rounded border rule bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            {/* Signature */}
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-mono text-xs font-semibold text-[var(--ink)]">Official Signature</label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border rule bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--brass)] hover:border-[var(--brass)]">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingField === "signature_url" ? "Uploading..." : "Upload File"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => uploadDocFile("signature_url", e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              {signatureUrl && (
                <img
                  src={signatureUrl}
                  alt="Signature preview"
                  className="h-20 max-w-full rounded-lg object-contain border rule bg-white p-1"
                />
              )}
              <input
                type="text"
                value={signatureUrl}
                onChange={(e) => setSignatureUrl(e.target.value)}
                placeholder="https://... or /api/images/..."
                className="w-full rounded border rule bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            {/* ID Front */}
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-mono text-xs font-semibold text-[var(--ink)]">ID Document (Front)</label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border rule bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--brass)] hover:border-[var(--brass)]">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingField === "id_card_front_url" ? "Uploading..." : "Upload File"}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => uploadDocFile("id_card_front_url", e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              {idFrontUrl && (
                <img
                  src={idFrontUrl}
                  alt="ID Front preview"
                  className="h-28 max-w-full rounded-lg object-contain border rule bg-[var(--bg)]"
                />
              )}
              <input
                type="text"
                value={idFrontUrl}
                onChange={(e) => setIdFrontUrl(e.target.value)}
                placeholder="https://... or /api/images/..."
                className="w-full rounded border rule bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>

            {/* ID Back */}
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-mono text-xs font-semibold text-[var(--ink)]">ID Document (Back)</label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border rule bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--brass)] hover:border-[var(--brass)]">
                  <Upload className="h-3 w-3" />
                  <span>{uploadingField === "id_card_back_url" ? "Uploading..." : "Upload File"}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => uploadDocFile("id_card_back_url", e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              {idBackUrl && (
                <img
                  src={idBackUrl}
                  alt="ID Back preview"
                  className="h-28 max-w-full rounded-lg object-contain border rule bg-[var(--bg)]"
                />
              )}
              <input
                type="text"
                value={idBackUrl}
                onChange={(e) => setIdBackUrl(e.target.value)}
                placeholder="https://... or /api/images/..."
                className="w-full rounded border rule bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[var(--brass)]"
              />
            </div>
          </div>
        </section>

        {/* 7. Guarantors */}
        <section className="rounded-xl border rule bg-[var(--surface)] p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b rule pb-3">
            <Users className="h-5 w-5 text-[var(--brass)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">7. Guarantor References</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Guarantor 1 */}
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 space-y-3">
              <p className="font-mono text-xs font-bold uppercase text-[var(--brass)]">Guarantor 1</p>
              <div>
                <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Full Name</label>
                <input
                  type="text"
                  value={g1.full_name}
                  onChange={(e) => setG1({ ...g1, full_name: e.target.value })}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Email</label>
                  <input
                    type="email"
                    value={g1.email}
                    onChange={(e) => setG1({ ...g1, email: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={g1.phone}
                    onChange={(e) => setG1({ ...g1, phone: e.target.value.replace(/\D/g, "").slice(0, 13) })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Address</label>
                <textarea
                  rows={2}
                  value={g1.address}
                  onChange={(e) => setG1({ ...g1, address: e.target.value })}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
            </div>

            {/* Guarantor 2 */}
            <div className="rounded-lg border rule bg-[var(--surface-2)] p-4 space-y-3">
              <p className="font-mono text-xs font-bold uppercase text-[var(--brass)]">Guarantor 2</p>
              <div>
                <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Full Name</label>
                <input
                  type="text"
                  value={g2.full_name}
                  onChange={(e) => setG2({ ...g2, full_name: e.target.value })}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Email</label>
                  <input
                    type="email"
                    value={g2.email}
                    onChange={(e) => setG2({ ...g2, email: e.target.value })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={g2.phone}
                    onChange={(e) => setG2({ ...g2, phone: e.target.value.replace(/\D/g, "").slice(0, 13) })}
                    className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-mono text-[11px] text-[var(--muted-custom)] mb-1">Address</label>
                <textarea
                  rows={2}
                  value={g2.address}
                  onChange={(e) => setG2({ ...g2, address: e.target.value })}
                  className="w-full rounded border rule bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={consentAttestation}
              onChange={(e) => setConsentAttestation(e.target.checked)}
              className="h-4 w-4 accent-[var(--brass)]"
            />
            <span className="font-mono text-xs text-[var(--ink)]">
              Personnel data processing consent & accuracy attestation signed
            </span>
          </label>
        </section>

        {/* Actions Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t rule">
          <Link
            href={`/admin/biodata/${id}`}
            className="btn-outline rounded px-5 py-2.5 font-mono text-xs"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || !canUpdate}
            className="btn-brass inline-flex items-center gap-2 rounded px-6 py-2.5 font-mono text-xs font-semibold disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Personnel Profile</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
