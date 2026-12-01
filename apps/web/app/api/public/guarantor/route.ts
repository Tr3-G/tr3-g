import { NextRequest, NextResponse } from "next/server"
import { createGuarantorRecord, saveImageBytes, getSystemConfig } from "@/lib/db"
import { uploadToCloudinary } from "@/lib/cloudinary"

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
      const isPdf = mime.includes("pdf") || (file.name || "").toLowerCase().endsWith(".pdf")
      const cld = await uploadToCloudinary(buffer, {
        folder: "tr3g/guarantors",
        resourceType: isPdf ? "auto" : "image",
        filename,
        mime,
      })
      if (cld && cld.secure_url) {
        return cld.secure_url
      }
    } catch (cldErr) {
      console.warn("Cloudinary upload failed for guarantor file, saving locally:", cldErr)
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
    const guarantorEnabled = await getSystemConfig<boolean>("public_guarantor_enabled", true)
    if (!guarantorEnabled) {
      const notice = await getSystemConfig<string>(
        "public_guarantor_notice",
        "Guarantor attestation form submission is currently unavailable or closed at the moment. Please contact HR or the administrator."
      )
      return NextResponse.json({ error: notice }, { status: 403 })
    }

    const contentType = request.headers.get("content-type") || ""

    let staffUid = ""
    let firstName = ""
    let lastName = ""
    let otherNames = ""
    let email = ""
    let phone = ""
    let alternatePhone = ""
    let relationship = ""
    let occupation = ""
    let organization = ""
    let state = ""
    let lga = ""
    let address = ""
    let consentAttestation = false

    let passportUrl = ""
    let signatureUrl = ""
    let idCardUrl = ""

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData()

      staffUid = (formData.get("staff_uid") as string || formData.get("staff_id") as string || "").trim()
      firstName = (formData.get("first_name") as string || "").trim()
      lastName = (formData.get("last_name") as string || "").trim()
      otherNames = (formData.get("other_names") as string || "").trim()
      email = (formData.get("email") as string || "").trim()
      phone = (formData.get("phone") as string || "").trim()
      alternatePhone = (formData.get("alternate_phone") as string || "").trim()
      relationship = (formData.get("relationship") as string || "").trim()
      occupation = (formData.get("occupation") as string || "").trim()
      organization = (formData.get("organization") as string || "").trim()
      state = (formData.get("state") as string || "").trim()
      lga = (formData.get("lga") as string || "").trim()
      address = (formData.get("address") as string || "").trim()

      consentAttestation =
        formData.get("consent_attestation") === "true" ||
        formData.get("consent_attestation") === "on" ||
        formData.get("consent") === "true" ||
        formData.get("consent") === "on"

      const passportFile = formData.get("passport") as File | null
      const signatureFile = (formData.get("signature") || formData.get("guarantor_signature")) as File | null
      const idCardFile = formData.get("id_card") as File | null

      const [pUrl, sUrl, idUrl] = await Promise.all([
        uploadFileHelper(passportFile, "guarantor_passport"),
        uploadFileHelper(signatureFile, "guarantor_sig"),
        uploadFileHelper(idCardFile, "guarantor_id"),
      ])

      passportUrl = pUrl || (formData.get("passport_url") as string || "")
      signatureUrl = sUrl || (formData.get("signature_url") as string || "")
      idCardUrl = idUrl || (formData.get("id_card_url") as string || "")
    } else {
      const body = await request.json()
      staffUid = (body.staff_uid || body.staff_id || "").trim()
      firstName = (body.first_name || "").trim()
      lastName = (body.last_name || "").trim()
      otherNames = (body.other_names || "").trim()
      email = (body.email || "").trim()
      phone = (body.phone || "").trim()
      alternatePhone = (body.alternate_phone || "").trim()
      relationship = (body.relationship || "").trim()
      occupation = (body.occupation || "").trim()
      organization = (body.organization || "").trim()
      state = (body.state || "").trim()
      lga = (body.lga || "").trim()
      address = (body.address || "").trim()
      consentAttestation = Boolean(body.consent_attestation)
      passportUrl = body.passport_url || ""
      signatureUrl = body.signature_url || ""
      idCardUrl = body.id_card_url || ""
    }

    if (!staffUid) {
      return NextResponse.json({ error: "Staff Reference ID (Staff UID) is required." }, { status: 400 })
    }

    if (!firstName || !lastName) {
      return NextResponse.json({ error: "Guarantor First Name and Last Name are required." }, { status: 400 })
    }

    if (!email || !phone) {
      return NextResponse.json({ error: "Guarantor Email and Phone Number are required." }, { status: 400 })
    }

    const phoneClean = phone.replace(/\D/g, "")
    if (phoneClean.length !== 11 && phoneClean.length !== 13) {
      return NextResponse.json(
        { error: "Guarantor Phone Number must contain only numbers and be exactly 11 or 13 digits (e.g. 08012345678 or 2348012345678)." },
        { status: 400 }
      )
    }
    phone = phoneClean

    if (alternatePhone) {
      const altClean = alternatePhone.replace(/\D/g, "")
      if (altClean.length !== 11 && altClean.length !== 13) {
        return NextResponse.json(
          { error: "Alternate phone number must contain only numbers and be exactly 11 or 13 digits." },
          { status: 400 }
        )
      }
      alternatePhone = altClean
    }

    if (!state || !lga || !address) {
      return NextResponse.json({ error: "Guarantor State, LGA, and Full Address are required." }, { status: 400 })
    }

    if (!consentAttestation) {
      return NextResponse.json(
        { error: "You must accept the Attestation and Legal Consent declaration to submit." },
        { status: 400 }
      )
    }

    const record = await createGuarantorRecord({
      staff_uid: staffUid,
      first_name: firstName,
      last_name: lastName,
      other_names: otherNames,
      email,
      phone,
      alternate_phone: alternatePhone,
      relationship,
      occupation,
      organization,
      state,
      lga,
      address,
      passport_url: passportUrl,
      signature_url: signatureUrl,
      id_card_url: idCardUrl,
      consent_attestation: consentAttestation,
      status: "submitted",
    })

    return NextResponse.json(
      {
        success: true,
        id: record.id,
        staff_uid: record.staff_uid,
        message: "Guarantor attestation registered and submitted successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Guarantor submission error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to submit guarantor attestation" },
      { status: 500 }
    )
  }
}
