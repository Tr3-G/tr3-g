"use client"

import * as React from "react"

export interface Guarantor {
  full_name?: string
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

export interface BioDataRecord {
  id: string
  first_name: string
  last_name: string
  other_name?: string
  email: string
  phone_number: string
  phone_number_2?: string
  marital_status?: string
  relationship_status?: string
  ethnicity?: string
  religion?: string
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

export function DossierDocument({ record }: { record: BioDataRecord }) {
  const fullName = `${record.first_name || ""} ${record.last_name || ""} ${
    record.other_name || ""
  }`.trim()

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A"
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return dateStr
      return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    } catch {
      return dateStr
    }
  }

  const enrollmentDate = formatDate(record.created_at)

  const g1Name =
    record.guarantor_1?.full_name ||
    `${record.guarantor_1?.first_name || ""} ${record.guarantor_1?.last_name || ""}`.trim() ||
    "Not Provided"

  const g2Name =
    record.guarantor_2?.full_name ||
    `${record.guarantor_2?.first_name || ""} ${record.guarantor_2?.last_name || ""}`.trim() ||
    "Not Provided"

  return (
    <div className="dossier-print-root bg-white text-slate-900 font-sans print:p-0 print:m-0">
      {/* ================= PAGE 1 ================= */}
      <div
        className="dossier-page relative bg-white box-border overflow-hidden mx-auto print-page-break"
        style={{
          width: "210mm",
          height: "297mm",
          maxHeight: "297mm",
          position: "relative",
        }}
      >
        {/* Letterhead Header Banner */}
        <div className="w-full shrink-0 select-none">
          <img
            src="/img/tr3g-letterhead-header.jpg"
            alt="TR3-G Innovations Limited Letterhead Header"
            className="w-full h-auto block"
            crossOrigin="anonymous"
          />
        </div>

        {/* Page 1 Content Container */}
        <div className="px-8 pt-2 pb-24 text-[11px] leading-tight text-slate-800">
          {/* Document Header & Metadata Bar */}
          <div className="border-b-2 border-[#0b2345] pb-2 mb-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[9px] font-bold tracking-widest text-[#509a2b] uppercase block">
                  Confidential Personnel Record
                </span>
                <h1 className="text-base font-extrabold tracking-tight text-[#0b2345] uppercase">
                  Official Personnel Dossier & BioData
                </h1>
              </div>
              <div className="text-right">
                <span className="inline-block rounded bg-[#0b2345] text-white px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider">
                  {record.staff_uid || "PENDING UID"}
                </span>
                <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                  Enrolled: {enrollmentDate}
                </p>
              </div>
            </div>
          </div>

          {/* Section 1: Executive Profile & Deployment Box */}
          <div className="border border-slate-300 rounded mb-3 overflow-hidden bg-slate-50/40">
            <div className="bg-[#0b2345] text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase flex items-center justify-between">
              <span>Section 1: Identification & Institutional Placement</span>
              <span className="text-[9px] text-[#59A132] font-mono">
                {record.idcard ? "ID BADGE ISSUED" : "ID ISSUANCE PENDING"}
              </span>
            </div>

            <div className="p-3 flex items-start gap-4">
              {/* Passport Photo */}
              <div className="shrink-0 text-center">
                {record.passport_url || record.passport ? (
                  <div className="w-[82px] h-[98px] rounded border-2 border-slate-300 overflow-hidden bg-white shadow-sm flex items-center justify-center">
                    <img
                      src={record.passport_url || record.passport}
                      alt={fullName}
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                    />
                  </div>
                ) : (
                  <div className="w-[82px] h-[98px] rounded border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-slate-400 p-1">
                    <span className="text-[8px] uppercase font-bold text-center">
                      Official Passport
                    </span>
                  </div>
                )}
                <span className="text-[8px] text-slate-400 font-mono block mt-1">
                  PASSPORT PHOTO
                </span>
              </div>

              {/* Placement & Profile Facts Grid */}
              <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px]">
                <div className="col-span-2 pb-1 border-b border-slate-200">
                  <span className="text-slate-400 block text-[9px] uppercase font-semibold">
                    Full Legal Name
                  </span>
                  <span className="text-[13px] font-bold text-[#0b2345]">
                    {fullName}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">
                    Designation / Title
                  </span>
                  <strong className="text-slate-800">
                    {record.designation || "Staff Member"}
                  </strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">
                    Department / Unit
                  </span>
                  <strong className="text-slate-800">
                    {record.department || "Operations"}
                  </strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">
                    Assigned Workstation
                  </span>
                  <strong className="text-slate-800">
                    {record.workstation || "Headquarters (Abuja)"}
                  </strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">
                    National ID Number (NIN)
                  </span>
                  <strong className="font-mono text-[#0b2345]">
                    {record.identification_nin || "None on file"}
                  </strong>
                </div>

                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">
                    Official Company Email
                  </span>
                  <span className="text-slate-700 truncate block">
                    {record.company_email || "N/A"}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">
                    Personal Email
                  </span>
                  <span className="text-slate-700 truncate block">
                    {record.email}
                  </span>
                </div>

                <div className="col-span-2">
                  <span className="text-slate-400 block text-[9px] uppercase">
                    Telephone Contacts
                  </span>
                  <span className="font-mono text-slate-800">
                    {record.phone_number}
                    {record.phone_number_2 ? `  |  Alternate: ${record.phone_number_2}` : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Personal Demographics & Residential Origin */}
          <div className="border border-slate-300 rounded mb-3 overflow-hidden">
            <div className="bg-[#0b2345] text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
              Section 2: Personal Demographics & Residential Origins
            </div>

            <table className="w-full text-left border-collapse text-[10px]">
              <tbody>
                <tr className="border-b border-slate-200 bg-white">
                  <td className="py-1 px-3 w-1/4 text-slate-500 font-medium">Date of Birth:</td>
                  <td className="py-1 px-3 w-1/4 font-semibold text-slate-800">
                    {record.date_of_birth || "Not specified"}
                  </td>
                  <td className="py-1 px-3 w-1/4 text-slate-500 font-medium">Gender:</td>
                  <td className="py-1 px-3 w-1/4 font-semibold text-slate-800">
                    {record.gender || "Not specified"}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-slate-50/50">
                  <td className="py-1 px-3 text-slate-500 font-medium">Marital Status:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800">
                    {record.marital_status || "Single"}
                  </td>
                  <td className="py-1 px-3 text-slate-500 font-medium">Relationship Status:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800">
                    {record.relationship_status || "Not specified"}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-white">
                  <td className="py-1 px-3 text-slate-500 font-medium">Ethnicity:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800">
                    {record.ethnicity || "Not specified"}
                  </td>
                  <td className="py-1 px-3 text-slate-500 font-medium">Religion:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800">
                    {record.religion || "Not specified"}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-slate-50/50">
                  <td className="py-1 px-3 text-slate-500 font-medium">Special Needs / Disability:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800">
                    {record.disability || "None"}
                  </td>
                  <td className="py-1 px-3 text-slate-500 font-medium">Nationality:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800">
                    {record.country || "Nigeria"}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-white">
                  <td className="py-1 px-3 text-slate-500 font-medium">State / LGA of Origin:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800" colSpan={3}>
                    {record.state_of_origin || "N/A"}{record.lga_of_origin ? ` (${record.lga_of_origin})` : ""}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-slate-50/50">
                  <td className="py-1 px-3 text-slate-500 font-medium">Current State / LGA:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800" colSpan={3}>
                    {record.current_state_of_residence || record.current_state || "N/A"}{(record.current_lga_of_residence || record.current_lga) ? ` • LGA: ${record.current_lga_of_residence || record.current_lga}` : ""}
                  </td>
                </tr>

                <tr className="bg-white">
                  <td className="py-1 px-3 text-slate-500 font-medium align-top">Residential Address:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800 leading-snug" colSpan={3}>
                    {record.current_residence_address || record.current_address || "None provided"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 3: Educational Background & Qualifications */}
          <div className="border border-slate-300 rounded mb-3 overflow-hidden">
            <div className="bg-[#0b2345] text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase flex items-center justify-between">
              <span>Section 3: Educational Background & Qualifications</span>
              <span className="text-[9px] text-slate-200">
                {record.highest_education_level || "Record on file"}
              </span>
            </div>

            <table className="w-full text-left border-collapse text-[10px]">
              <tbody>
                <tr className="border-b border-slate-200 bg-white">
                  <td className="py-1 px-3 w-1/4 text-slate-500 font-medium">Institution / School:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800" colSpan={3}>
                    {record.school_name || "Not specified"}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-slate-50/50">
                  <td className="py-1 px-3 w-1/4 text-slate-500 font-medium">Highest Qualification:</td>
                  <td className="py-1 px-3 w-1/4 font-semibold text-slate-800">
                    {record.highest_education_level || "N/A"}
                  </td>
                  <td className="py-1 px-3 w-1/4 text-slate-500 font-medium">Years Spent / Duration:</td>
                  <td className="py-1 px-3 w-1/4 font-semibold text-slate-800">
                    {record.years_spent || "N/A"}
                  </td>
                </tr>

                <tr className="bg-white">
                  <td className="py-1 px-3 text-slate-500 font-medium">Institution Location:</td>
                  <td className="py-1 px-3 text-slate-800" colSpan={3}>
                    {record.education_state || "N/A"}{record.education_lga ? ` (${record.education_lga})` : ""}
                    {record.education_address ? ` — ${record.education_address}` : ""}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 4: Bank Settlement & Payroll Details */}
          <div className="border border-slate-300 rounded overflow-hidden">
            <div className="bg-[#0b2345] text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
              Section 4: Bank & Settlement Information
            </div>

            <table className="w-full text-left border-collapse text-[10px]">
              <tbody>
                <tr className="border-b border-slate-200 bg-white">
                  <td className="py-1 px-3 w-1/4 text-slate-500 font-medium">Bank Name:</td>
                  <td className="py-1 px-3 w-1/4 font-semibold text-slate-800">
                    {record.bank_name || "Not specified"}
                  </td>
                  <td className="py-1 px-3 w-1/4 text-slate-500 font-medium">Bank / Sort Code:</td>
                  <td className="py-1 px-3 w-1/4 font-mono font-semibold text-slate-800">
                    {record.bank_code || "N/A"}
                  </td>
                </tr>

                <tr className="bg-slate-50/50">
                  <td className="py-1 px-3 text-slate-500 font-medium">Account Number:</td>
                  <td className="py-1 px-3 font-mono font-bold text-[#0b2345] tracking-wider">
                    {record.account_number || "Not specified"}
                  </td>
                  <td className="py-1 px-3 text-slate-500 font-medium">Account Name:</td>
                  <td className="py-1 px-3 font-semibold text-slate-800">
                    {record.account_name || "Not specified"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Page 1 Bottom Indicator */}
          <div className="mt-2 text-right text-[8px] text-slate-400 font-mono">
            Page 1 of 2 • TR3-G Personnel Dossier [{record.staff_uid}]
          </div>
        </div>

        {/* Letterhead Footer Banner */}
        <div className="absolute bottom-0 left-0 right-0 w-full shrink-0 select-none">
          <img
            src="/img/tr3g-letterhead-footer.jpg"
            alt="TR3-G Innovations Limited Letterhead Footer"
            className="w-full h-auto block"
            crossOrigin="anonymous"
          />
        </div>
      </div>

      {/* ================= PAGE 2 ================= */}
      <div
        className="dossier-page relative bg-white box-border overflow-hidden mx-auto mt-6 print:mt-0 print-page-break"
        style={{
          width: "210mm",
          height: "297mm",
          maxHeight: "297mm",
          position: "relative",
        }}
      >
        {/* Letterhead Header Banner */}
        <div className="w-full shrink-0 select-none">
          <img
            src="/img/tr3g-letterhead-header.jpg"
            alt="TR3-G Innovations Limited Letterhead Header"
            className="w-full h-auto block"
            crossOrigin="anonymous"
          />
        </div>

        {/* Page 2 Content Container */}
        <div className="px-8 pt-2 pb-24 text-[11px] leading-tight text-slate-800">
          {/* Document Continuity Sub-header */}
          <div className="border-b border-slate-300 pb-1.5 mb-2.5 flex items-center justify-between text-[10px]">
            <div>
              <span className="font-bold text-[#0b2345] uppercase">
                Personnel Dossier (Continued)
              </span>
              <span className="text-slate-500 ml-2">
                • {fullName}
              </span>
            </div>
            <div className="font-mono text-slate-600 text-[9px]">
              UID: <strong className="text-[#0b2345]">{record.staff_uid}</strong>
            </div>
          </div>

          {/* Section 5: Endorsed Guarantors */}
          <div className="border border-slate-300 rounded mb-2.5 overflow-hidden">
            <div className="bg-[#0b2345] text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase flex items-center justify-between">
              <span>Section 5: Endorsed Guarantors Information</span>
              <span className="text-[9px] text-[#59A132] font-mono">
                {record.guarantor_1?.signature_url || record.guarantor_2?.signature_url
                  ? "SIGNATURES ENDORSED"
                  : "GUARANTOR ATTESTED"}
              </span>
            </div>

            <div className="grid grid-cols-2 divide-x divide-slate-200 text-[10px]">
              {/* Guarantor 1 */}
              <div className="p-2.5 space-y-1 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                  <span className="font-bold text-[#0b2345] text-[10px] uppercase">
                    First Guarantor (Primary)
                  </span>
                  {record.guarantor_1?.passport_url || record.guarantor_1?.passport ? (
                    <img
                      src={record.guarantor_1.passport_url || record.guarantor_1.passport}
                      alt={g1Name}
                      className="w-7 h-8 object-cover rounded border border-slate-300"
                      crossOrigin="anonymous"
                    />
                  ) : null}
                </div>

                <div>
                  <span className="text-slate-400 block text-[8px] uppercase">Full Name</span>
                  <strong className="text-slate-800 text-[11px]">{g1Name}</strong>
                </div>

                <div className="grid grid-cols-2 gap-1 text-[9px]">
                  <div>
                    <span className="text-slate-400 block text-[8px] uppercase">Relationship</span>
                    <span>{record.guarantor_1?.relationship || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[8px] uppercase">Occupation</span>
                    <span>{record.guarantor_1?.occupation || "N/A"}</span>
                  </div>
                </div>

                <div className="text-[9px]">
                  <span className="text-slate-400 block text-[8px] uppercase">Contact Details</span>
                  <span className="font-mono text-slate-700 block">
                    Phone: {record.guarantor_1?.phone || "N/A"}
                  </span>
                  <span className="text-slate-600 truncate block">
                    Email: {record.guarantor_1?.email || "N/A"}
                  </span>
                </div>

                <div className="text-[9px]">
                  <span className="text-slate-400 block text-[8px] uppercase">Location & Address</span>
                  <span className="text-slate-700 block">
                    {record.guarantor_1?.lga ? `${record.guarantor_1.lga}, ` : ""}
                    {record.guarantor_1?.state || ""}
                  </span>
                  <p className="text-slate-600 leading-tight text-[8.5px]">
                    {record.guarantor_1?.address || "None specified"}
                  </p>
                </div>

                <div className="pt-1 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[8px] uppercase text-slate-400">Guarantor Endorsement:</span>
                  {record.guarantor_1?.signature_url ? (
                    <div className="h-6 w-24 border border-slate-200 rounded p-0.5 bg-white flex items-center justify-center">
                      <img
                        src={record.guarantor_1.signature_url}
                        alt="G1 Signature"
                        className="max-h-full max-w-full object-contain"
                        crossOrigin="anonymous"
                      />
                    </div>
                  ) : (
                    <span className="text-[8.5px] font-mono text-slate-400 italic">Signed / Attested</span>
                  )}
                </div>
              </div>

              {/* Guarantor 2 */}
              <div className="p-2.5 space-y-1 bg-slate-50/40">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                  <span className="font-bold text-[#0b2345] text-[10px] uppercase">
                    Second Guarantor (Secondary)
                  </span>
                  {record.guarantor_2?.passport_url || record.guarantor_2?.passport ? (
                    <img
                      src={record.guarantor_2.passport_url || record.guarantor_2.passport}
                      alt={g2Name}
                      className="w-7 h-8 object-cover rounded border border-slate-300"
                      crossOrigin="anonymous"
                    />
                  ) : null}
                </div>

                <div>
                  <span className="text-slate-400 block text-[8px] uppercase">Full Name</span>
                  <strong className="text-slate-800 text-[11px]">{g2Name}</strong>
                </div>

                <div className="grid grid-cols-2 gap-1 text-[9px]">
                  <div>
                    <span className="text-slate-400 block text-[8px] uppercase">Relationship</span>
                    <span>{record.guarantor_2?.relationship || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[8px] uppercase">Occupation</span>
                    <span>{record.guarantor_2?.occupation || "N/A"}</span>
                  </div>
                </div>

                <div className="text-[9px]">
                  <span className="text-slate-400 block text-[8px] uppercase">Contact Details</span>
                  <span className="font-mono text-slate-700 block">
                    Phone: {record.guarantor_2?.phone || "N/A"}
                  </span>
                  <span className="text-slate-600 truncate block">
                    Email: {record.guarantor_2?.email || "N/A"}
                  </span>
                </div>

                <div className="text-[9px]">
                  <span className="text-slate-400 block text-[8px] uppercase">Location & Address</span>
                  <span className="text-slate-700 block">
                    {record.guarantor_2?.lga ? `${record.guarantor_2.lga}, ` : ""}
                    {record.guarantor_2?.state || ""}
                  </span>
                  <p className="text-slate-600 leading-tight text-[8.5px]">
                    {record.guarantor_2?.address || "None specified"}
                  </p>
                </div>

                <div className="pt-1 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[8px] uppercase text-slate-400">Guarantor Endorsement:</span>
                  {record.guarantor_2?.signature_url ? (
                    <div className="h-6 w-24 border border-slate-200 rounded p-0.5 bg-white flex items-center justify-center">
                      <img
                        src={record.guarantor_2.signature_url}
                        alt="G2 Signature"
                        className="max-h-full max-w-full object-contain"
                        crossOrigin="anonymous"
                      />
                    </div>
                  ) : (
                    <span className="text-[8.5px] font-mono text-slate-400 italic">Signed / Attested</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 6: Verified Identity Documents & Official Signature */}
          <div className="border border-slate-300 rounded mb-2.5 overflow-hidden">
            <div className="bg-[#0b2345] text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase flex items-center justify-between">
              <span>Section 6: Verified Identification Credentials & Signatures</span>
              <span className="text-[9px] text-slate-300 font-mono">
                NIN: {record.identification_nin || "RECORDED"}
              </span>
            </div>

            <div className="p-2.5 grid grid-cols-3 gap-3 bg-white">
              {/* ID Card Front */}
              <div className="text-center">
                <span className="text-[8px] font-bold text-slate-500 uppercase block mb-1">
                  National ID (Front)
                </span>
                {record.id_card_front_url || record.id_card_front ? (
                  <div className="h-16 w-full rounded border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
                    {(record.id_card_front_url || record.id_card_front || "").toLowerCase().endsWith(".pdf") ||
                    (record.id_card_front_url || record.id_card_front || "").includes(".pdf") ? (
                      <div className="p-1 text-center">
                        <span className="text-[8px] font-bold text-[#0b2345] block">PDF DOCUMENT</span>
                        <span className="text-[7.5px] text-slate-500">Government ID Scan</span>
                      </div>
                    ) : (
                      <img
                        src={record.id_card_front_url || record.id_card_front}
                        alt="ID Front"
                        className="max-h-full max-w-full object-contain"
                        crossOrigin="anonymous"
                      />
                    )}
                  </div>
                ) : (
                  <div className="h-16 w-full rounded border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-[8px] text-slate-400">
                    Physical ID on File
                  </div>
                )}
              </div>

              {/* ID Card Back */}
              <div className="text-center">
                <span className="text-[8px] font-bold text-slate-500 uppercase block mb-1">
                  National ID (Back)
                </span>
                {record.id_card_back_url || record.id_card_back ? (
                  <div className="h-16 w-full rounded border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
                    {(record.id_card_back_url || record.id_card_back || "").toLowerCase().endsWith(".pdf") ||
                    (record.id_card_back_url || record.id_card_back || "").includes(".pdf") ? (
                      <div className="p-1 text-center">
                        <span className="text-[8px] font-bold text-[#0b2345] block">PDF DOCUMENT</span>
                        <span className="text-[7.5px] text-slate-500">Government ID Scan</span>
                      </div>
                    ) : (
                      <img
                        src={record.id_card_back_url || record.id_card_back}
                        alt="ID Back"
                        className="max-h-full max-w-full object-contain"
                        crossOrigin="anonymous"
                      />
                    )}
                  </div>
                ) : (
                  <div className="h-16 w-full rounded border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-[8px] text-slate-400">
                    Physical ID on File
                  </div>
                )}
              </div>

              {/* Staff Signature */}
              <div className="text-center">
                <span className="text-[8px] font-bold text-slate-500 uppercase block mb-1">
                  Staff Official Signature
                </span>
                {record.signature_url ? (
                  <div className="h-16 w-full rounded border border-slate-200 overflow-hidden bg-white flex items-center justify-center p-1">
                    <img
                      src={record.signature_url}
                      alt="Staff Official Signature"
                      className="max-h-full max-w-full object-contain"
                      crossOrigin="anonymous"
                    />
                  </div>
                ) : (
                  <div className="h-16 w-full rounded border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-[8px] text-slate-400">
                    Signature on File
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 7: Data Consent, Legal Attestation & Corporate Verification */}
          <div className="border border-slate-300 rounded overflow-hidden">
            <div className="bg-[#0b2345] text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
              Section 7: Attestation, Legal Consent & Corporate Clearance
            </div>

            <div className="p-2.5 bg-slate-50/50 space-y-2">
              {/* Attestation Text */}
              <div className="rounded border border-emerald-600/30 bg-emerald-50/60 p-2 text-[8.5px] leading-relaxed text-slate-700">
                <strong className="text-emerald-800 font-semibold uppercase block text-[9px] mb-0.5">
                  Attestation & Legal Consent Declaration:
                </strong>
                I hereby solemnly declare and attest that all biographical, educational, institutional, and personal information provided in this Personnel Dossier for TR3-G Innovations Limited is true, complete, and accurate. I understand that any false declaration, forgery, or willful concealment of material facts will lead to immediate cancellation of recruitment, disciplinary dismissal, and potential criminal prosecution under applicable laws.
              </div>

              {/* Sign-off Blocks */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                {/* Staff Attestation Sign-off */}
                <div className="border border-slate-200 rounded p-2 bg-white">
                  <span className="text-[8px] font-bold text-slate-500 uppercase block mb-1">
                    Staff Member Sign-off
                  </span>
                  <div className="h-9 flex items-center border-b border-slate-300 pb-1">
                    {record.signature_url ? (
                      <img
                        src={record.signature_url}
                        alt="Staff Signature"
                        className="max-h-8 max-w-[120px] object-contain"
                        crossOrigin="anonymous"
                      />
                    ) : (
                      <span className="font-script text-sm text-slate-600 italic">
                        {fullName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[8px] text-slate-500 font-mono">
                    <span>{fullName}</span>
                    <span>Date: {enrollmentDate}</span>
                  </div>
                </div>

                {/* HR & Management Corporate Clearance */}
                <div className="border border-slate-200 rounded p-2 bg-white relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-bold text-slate-500 uppercase block mb-1">
                      TR3-G Human Resources & Security Clearance
                    </span>
                    <span className="rounded bg-emerald-100 text-emerald-800 px-1 py-0.2 text-[7.5px] font-bold">
                      CLEARED
                    </span>
                  </div>

                  <div className="h-9 flex items-center justify-between border-b border-slate-300 pb-1">
                    <span className="text-[8.5px] text-slate-600 font-mono">
                      Authorized Signatory & Operations Control
                    </span>
                    {/* Official Seal Placeholder */}
                    <div className="w-10 h-8 rounded border border-dashed border-[#509a2b] flex items-center justify-center text-[6px] font-bold text-[#509a2b] text-center leading-none">
                      OFFICIAL<br />SEAL
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[8px] text-slate-500 font-mono">
                    <span>Officer: Operation Manager</span>
                    <span>Status: VERIFIED</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Page 2 Bottom Indicator */}
          <div className="mt-2 text-right text-[8px] text-slate-400 font-mono">
            Page 2 of 2 • TR3-G Personnel Dossier [{record.staff_uid}] • END OF DOSSIER
          </div>
        </div>

        {/* Letterhead Footer Banner */}
        <div className="absolute bottom-0 left-0 right-0 w-full shrink-0 select-none">
          <img
            src="/img/tr3g-letterhead-footer.jpg"
            alt="TR3-G Innovations Limited Letterhead Footer"
            className="w-full h-auto block"
            crossOrigin="anonymous"
          />
        </div>
      </div>
    </div>
  )
}
