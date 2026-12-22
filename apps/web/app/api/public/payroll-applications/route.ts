import { NextRequest, NextResponse } from "next/server"
import { createPayrollApplication, PayrollApplicationData, PayrollDocumentInput } from "@/lib/db"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const MAX_FILE_SIZE = 1_500_000
const MAX_TOTAL_FILE_SIZE = 3_000_000
const fieldLimits: Record<keyof PayrollApplicationData, number> = {
  full_name: 160,
  personal_email: 254,
  bvn: 11,
  salary_plus_tax: 32,
  home_address: 500,
  housing_status: 16,
  date_moved_in: 10,
  date_of_birth: 10,
  marital_status: 32,
  phone: 32,
  salary_bank_name: 120,
  account_type: 16,
  salary_account_number: 10,
  salary_pay_date: 10,
  alert_phone: 32,
  employer_name: 160,
  employer_address: 500,
  employment_date: 10,
  job_role: 160,
  official_email: 254,
  next_of_kin_name: 160,
  next_of_kin_phone: 32,
  next_of_kin_email: 254,
  next_of_kin_relationship: 80,
  monthly_net: 32,
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData()
    if (String(form.get("website") || "").trim()) return NextResponse.json({ error: "Unable to accept this submission." }, { status: 400 })
    if (form.get("consent") !== "true") return NextResponse.json({ error: "Please confirm consent to process this application." }, { status: 400 })

    const keys = Object.keys(fieldLimits) as (keyof PayrollApplicationData)[]
    const data = {} as PayrollApplicationData
    for (const key of keys) {
      const value = String(form.get(key) || "").trim()
      if (key !== "next_of_kin_email" && !value) return NextResponse.json({ error: `${key.replaceAll("_", " ")} is required.` }, { status: 400 })
      if (value.length > fieldLimits[key]) return NextResponse.json({ error: `${key.replaceAll("_", " ")} is too long.` }, { status: 400 })
      ;(data as Record<string, string>)[key] = value
    }

    if (!/^\d{11}$/.test(data.bvn)) return NextResponse.json({ error: "BVN must contain 11 digits." }, { status: 400 })
    if (!/^\d{10}$/.test(data.salary_account_number)) return NextResponse.json({ error: "Salary account number must contain 10 digits." }, { status: 400 })
    if (!/^\S+@\S+\.\S+$/.test(data.personal_email) || !/^\S+@\S+\.\S+$/.test(data.official_email)) {
      return NextResponse.json({ error: "Enter valid personal and official email addresses." }, { status: 400 })
    }
    if (data.next_of_kin_email && !/^\S+@\S+\.\S+$/.test(data.next_of_kin_email)) return NextResponse.json({ error: "Enter a valid next of kin email address." }, { status: 400 })
    if (data.housing_status !== "renting" && data.housing_status !== "owner") return NextResponse.json({ error: "Choose renting or owner for home status." }, { status: 400 })
    if (data.account_type !== "savings" && data.account_type !== "current") return NextResponse.json({ error: "Choose savings or current account type." }, { status: 400 })
    if (![data.date_of_birth, data.date_moved_in, data.salary_pay_date, data.employment_date].every(validDate)) {
      return NextResponse.json({ error: "Enter valid dates for the date fields." }, { status: 400 })
    }
    if (data.salary_pay_date !== "2026-12-28") return NextResponse.json({ error: "Salary pay date must be December 28, 2026." }, { status: 400 })
    if (!/^\d+(\.\d{1,2})?$/.test(data.salary_plus_tax) || !/^\d+(\.\d{1,2})?$/.test(data.monthly_net)) {
      return NextResponse.json({ error: "Salary + tax and monthly net must be valid amounts." }, { status: 400 })
    }

    const documents: PayrollDocumentInput[] = []
    let totalFileSize = 0
    for (const kind of ["passport", "government_id"] as const) {
      const file = form.get(kind)
      if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: `Please attach the ${kind === "passport" ? "passport photograph" : "government ID"}.` }, { status: 400 })
      if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: `${kind === "passport" ? "Passport photograph" : "Government ID"} must be 1.5 MB or smaller.` }, { status: 413 })
      const allowed = kind === "passport"
        ? ["image/jpeg", "image/png", "image/webp"]
        : ["image/jpeg", "image/png", "image/webp", "application/pdf"]
      if (!allowed.includes(file.type)) return NextResponse.json({ error: `Unsupported ${kind === "passport" ? "passport photograph" : "government ID"} file type.` }, { status: 400 })
      totalFileSize += file.size
      documents.push({ kind, filename: file.name.slice(0, 180), mime: file.type, bytes: Buffer.from(await file.arrayBuffer()) })
    }
    if (totalFileSize > MAX_TOTAL_FILE_SIZE) return NextResponse.json({ error: "The two documents must total 3 MB or less." }, { status: 413 })

    const result = await createPayrollApplication(data, documents)
    return NextResponse.json({ success: true, id: result.id }, { status: 201, headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to submit payroll application"
    if (message.includes("Payroll encryption is not configured")) {
      return NextResponse.json({ error: "This application form is not ready to accept submissions yet." }, { status: 503 })
    }
    console.error("Payroll application submission failed:", message)
    return NextResponse.json({ error: "Unable to submit the application. Please try again later." }, { status: 500 })
  }
}
