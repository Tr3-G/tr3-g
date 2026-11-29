import { NextRequest, NextResponse } from "next/server"
import { createBioData, saveImageBytes } from "@/lib/db"
import { uploadToCloudinary } from "@/lib/cloudinary"
import { sendBioDataSubmittedEmail } from "@/lib/brevo"

export const dynamic = "force-dynamic"
export const maxDuration = 60

async function uploadFileHelper(file: File | null, prefix: string): Promise<string> {
  if (!file || file.size === 0) return ""
  try {
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const mime = file.type || "image/jpeg"
    const filename = `${prefix}_${Date.now()}_${file.name || "upload"}`

    // Attempt Cloudinary upload
    try {
      const cld = await uploadToCloudinary(buffer, {
        folder: "tr3g/biodata",
        resourceType: "image",
        filename,
        mime,
      })
      if (cld && cld.secure_url) {
        return cld.secure_url
      }
    } catch (cldErr) {
      console.warn("Cloudinary upload failed for biodata file, saving locally:", cldErr)
    }

    const id = await saveImageBytes(filename, mime, buffer)
    return `/api/images/${id}`
  } catch (err) {
    console.error("Error processing file upload:", err)
    return ""
  }
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || ""

    let bodyData: any = {}
    let passportUrl = ""
    let signatureUrl = ""
    let guarantor1PassportUrl = ""
    let guarantor1SignatureUrl = ""
    let guarantor2PassportUrl = ""
    let guarantor2SignatureUrl = ""
    let idCardFrontUrl = ""
    let idCardBackUrl = ""

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData()

      // Handle file uploads
      const passportFile = formData.get("passport") as File | null
      const signatureFile = (formData.get("signature") || formData.get("personal_signature")) as File | null
      const g1PassportFile = formData.get("guarantor_1_passport") as File | null
      const g1SignatureFile = (formData.get("guarantor_1_signature") || formData.get("g1_signature")) as File | null
      const g2PassportFile = formData.get("guarantor_2_passport") as File | null
      const g2SignatureFile = (formData.get("guarantor_2_signature") || formData.get("g2_signature")) as File | null
      const idFrontFile = formData.get("id_card_front") as File | null
      const idBackFile = formData.get("id_card_back") as File | null

      const [pUrl, sUrl, g1Url, g1SUrl, g2Url, g2SUrl, idFUrl, idBUrl] = await Promise.all([
        uploadFileHelper(passportFile, "passport"),
        uploadFileHelper(signatureFile, "signature"),
        uploadFileHelper(g1PassportFile, "g1_passport"),
        uploadFileHelper(g1SignatureFile, "g1_signature"),
        uploadFileHelper(g2PassportFile, "g2_passport"),
        uploadFileHelper(g2SignatureFile, "g2_signature"),
        uploadFileHelper(idFrontFile, "id_front"),
        uploadFileHelper(idBackFile, "id_back"),
      ])

      passportUrl = pUrl || (formData.get("passport_url") as string) || ""
      signatureUrl = sUrl || (formData.get("signature_url") as string) || ""
      guarantor1PassportUrl = g1Url || (formData.get("guarantor_1_passport_url") as string) || ""
      guarantor1SignatureUrl = g1SUrl || (formData.get("guarantor_1_signature_url") as string) || ""
      guarantor2PassportUrl = g2Url || (formData.get("guarantor_2_passport_url") as string) || ""
      guarantor2SignatureUrl = g2SUrl || (formData.get("guarantor_2_signature_url") as string) || ""
      idCardFrontUrl = idFUrl || (formData.get("id_card_front_url") as string) || ""
      idCardBackUrl = idBUrl || (formData.get("id_card_back_url") as string) || ""

      // Read text fields
      bodyData = {
        first_name: (formData.get("first_name") as string) || "",
        last_name: (formData.get("last_name") as string) || "",
        other_name: (formData.get("other_name") as string) || "",
        email: (formData.get("email") as string) || "",
        phone_number: (formData.get("phone_number") as string) || "",
        phone_number_2: (formData.get("phone_number_2") as string) || "",
        marital_status: (formData.get("marital_status") as string) || "Single",
        date_of_birth: (formData.get("date_of_birth") as string) || "",
        gender: (formData.get("gender") as string) || "Male",
        state_of_origin: (formData.get("state_of_origin") as string) || "",
        lga_of_origin: (formData.get("lga_of_origin") as string) || "",
        current_state_of_residence: (formData.get("current_state_of_residence") as string) || "",
        current_lga_of_residence:
          (formData.get("current_lga_of_residence") as string) ||
          (formData.get("current_lga_of_origin") as string) ||
          "",
        current_residence_address: (formData.get("current_residence_address") as string) || "",
        country: (formData.get("country") as string) || "Nigeria",
        disability: (formData.get("disability") as string) || "None",

        // Guarantors
        guarantor_1: {
          full_name: (formData.get("guarantor_1_name") as string) || "",
          email: (formData.get("guarantor_1_email") as string) || "",
          phone: (formData.get("guarantor_1_phone") as string) || "",
          address: (formData.get("guarantor_1_address") as string) || "",
          passport_url: guarantor1PassportUrl,
          signature_url: guarantor1SignatureUrl,
        },
        guarantor_2: {
          full_name: (formData.get("guarantor_2_name") as string) || "",
          email: (formData.get("guarantor_2_email") as string) || "",
          phone: (formData.get("guarantor_2_phone") as string) || "",
          address: (formData.get("guarantor_2_address") as string) || "",
          passport_url: guarantor2PassportUrl,
          signature_url: guarantor2SignatureUrl,
        },

        // Identification
        identification_nin: (formData.get("identification_nin") as string) || "",

        // Institutional
        designation: (formData.get("designation") as string) || "",
        company_email: (formData.get("company_email") as string) || "",
        department: (formData.get("department") as string) || "",
        idcard: formData.get("idcard") === "true" || formData.get("idcard") === "on",
        reference: (formData.get("reference") as string) || "",
        workstation: (formData.get("workstation") as string) || "",

        // Educational Background
        highest_education_level:
          (formData.get("highest_education_level") as string) ||
          (formData.get("highest_level_of_education") as string) ||
          "",
        school_name: (formData.get("school_name") as string) || "",
        education_state:
          (formData.get("education_state") as string) ||
          (formData.get("school_state") as string) ||
          "",
        education_lga:
          (formData.get("education_lga") as string) ||
          (formData.get("school_lga") as string) ||
          "",
        education_address:
          (formData.get("education_address") as string) ||
          (formData.get("school_address") as string) ||
          "",
        years_spent: (formData.get("years_spent") as string) || "",

        // Bank Information
        bank_name: (formData.get("bank_name") as string) || "",
        bank_code: (formData.get("bank_code") as string) || "",
        account_number: (formData.get("account_number") as string) || "",
        account_name: (formData.get("account_name") as string) || "",

        // Attestation & Consent
        consent_attestation:
          formData.get("consent_attestation") === "true" ||
          formData.get("consent_attestation") === "on" ||
          formData.get("consent") === "true" ||
          formData.get("consent") === "on",
      }
    } else {
      bodyData = await request.json()
      passportUrl = bodyData.passport_url || ""
      signatureUrl = bodyData.signature_url || ""
      idCardFrontUrl = bodyData.id_card_front_url || ""
      idCardBackUrl = bodyData.id_card_back_url || ""
    }

    if (!bodyData.first_name?.trim() || !bodyData.last_name?.trim() || !bodyData.email?.trim() || !bodyData.phone_number?.trim()) {
      return NextResponse.json(
        { error: "First name, last name, email, and phone number are required." },
        { status: 400 }
      )
    }

    if (!passportUrl?.trim()) {
      return NextResponse.json(
        { error: "Applicant passport photograph is compulsory. Please upload a clear passport photo." },
        { status: 400 }
      )
    }

    // Enforce phone number validation (digits only, strictly 11 or 13 digits)
    const phoneClean = (bodyData.phone_number || "").replace(/\D/g, "")
    if (!phoneClean || (phoneClean.length !== 11 && phoneClean.length !== 13)) {
      return NextResponse.json(
        { error: "Primary phone number must contain only numbers and be exactly 11 or 13 digits (e.g. 08012345678 or 2348012345678)." },
        { status: 400 }
      )
    }
    bodyData.phone_number = phoneClean

    if (bodyData.phone_number_2?.trim()) {
      const phone2Clean = bodyData.phone_number_2.replace(/\D/g, "")
      if (phone2Clean.length !== 11 && phone2Clean.length !== 13) {
        return NextResponse.json(
          { error: "Secondary phone number must contain only numbers and be exactly 11 or 13 digits." },
          { status: 400 }
        )
      }
      bodyData.phone_number_2 = phone2Clean
    }

    // Enforce NIN validation (digits only, strictly 11 digits)
    if (bodyData.identification_nin?.trim()) {
      const ninClean = bodyData.identification_nin.replace(/\D/g, "")
      if (ninClean.length !== 11) {
        return NextResponse.json(
          { error: "National Identification Number (NIN) must contain only numbers and be exactly 11 digits." },
          { status: 400 }
        )
      }
      bodyData.identification_nin = ninClean
    }

    if (!bodyData.consent_attestation) {
      return NextResponse.json(
        { error: "You must consent to data processing and attest that all provided information is true." },
        { status: 400 }
      )
    }

    const created = await createBioData({
      ...bodyData,
      passport_url: passportUrl,
      signature_url: signatureUrl,
      id_card_front_url: idCardFrontUrl,
      id_card_back_url: idCardBackUrl,
      status: "pending",
    })

    // Dispatch confirmation email to staff with personalized guarantor form link
    const origin = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || "https://tr3-g.com.ng"
    try {
      await sendBioDataSubmittedEmail({
        toEmail: created.email,
        toName: `${created.first_name} ${created.last_name}`,
        staffUid: created.staff_uid,
        designation: created.designation,
        department: created.department,
        workstation: created.workstation,
        baseUrl: origin,
      })
    } catch (mailErr) {
      console.warn("Failed to dispatch BioData confirmation email:", mailErr)
    }

    return NextResponse.json(
      {
        success: true,
        id: created._id,
        staff_uid: created.staff_uid,
        message: "BioData submitted successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("BioData submission error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to submit BioData" },
      { status: 500 }
    )
  }
}
