"use client"

import * as React from "react"
import { CheckCircle2, FileLock2, Loader2, ShieldCheck } from "lucide-react"

type FieldName =
  | "full_name" | "personal_email" | "bvn" | "salary_plus_tax" | "home_address" | "housing_status"
  | "date_moved_in" | "date_of_birth" | "marital_status" | "phone" | "salary_bank_name" | "account_type"
  | "salary_account_number" | "salary_pay_date" | "alert_phone" | "employer_name" | "employer_address"
  | "employment_date" | "job_role" | "official_email" | "next_of_kin_name" | "next_of_kin_phone"
  | "next_of_kin_email" | "next_of_kin_relationship" | "monthly_net"

const sections: { title: string; fields: { name: FieldName; label: string; type?: string; options?: string[]; help?: string }[] }[] = [
  { title: "Personal information", fields: [
    { name: "full_name", label: "Full name" },
    { name: "personal_email", label: "Personal email address", type: "email" },
    { name: "bvn", label: "BVN", help: "Enter the 11 digits. This is encrypted before it is stored." },
    { name: "date_of_birth", label: "Date of birth", type: "date" },
    { name: "marital_status", label: "Marital status", options: ["Single", "Married", "Divorced", "Widowed"] },
    { name: "phone", label: "Phone number", type: "tel" },
    { name: "home_address", label: "Home address" },
    { name: "housing_status", label: "Home status", options: ["renting", "owner"] },
    { name: "date_moved_in", label: "Date moved in", type: "date" },
  ] },
  { title: "Salary and bank details", fields: [
    { name: "salary_plus_tax", label: "Salary + tax (₦)", type: "number" },
    { name: "monthly_net", label: "Monthly net salary (₦)", type: "number" },
    { name: "salary_bank_name", label: "Salary bank name" },
    { name: "account_type", label: "Account type", options: ["savings", "current"] },
    { name: "salary_account_number", label: "Salary account number", help: "Enter the 10-digit account number. Never enter a card PIN or CVV." },
    { name: "salary_pay_date", label: "Salary pay date", type: "date" },
    { name: "alert_phone", label: "Alert phone number", type: "tel" },
  ] },
  { title: "Employment information", fields: [
    { name: "employer_name", label: "Name of employer" },
    { name: "employer_address", label: "Address of employer" },
    { name: "employment_date", label: "Date of employment", type: "date" },
    { name: "job_role", label: "Job role" },
    { name: "official_email", label: "Official email address", type: "email" },
  ] },
  { title: "Next of kin", fields: [
    { name: "next_of_kin_name", label: "Name of next of kin" },
    { name: "next_of_kin_phone", label: "Next of kin phone number", type: "tel" },
    { name: "next_of_kin_email", label: "Next of kin email address (optional)", type: "email" },
    { name: "next_of_kin_relationship", label: "Relationship with next of kin" },
  ] },
]

const inputClass = "mt-1.5 w-full rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--brass)]"

export default function PayrollApplicationPage() {
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      const response = await fetch("/api/public/payroll-applications", { method: "POST", body: new FormData(event.currentTarget) })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || "Unable to submit your application.")
      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit your application.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-10 text-[var(--ink)] sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 border-b rule pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--brass)]">TR3-G INNOVATIONS</p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Payroll application</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted-custom)]">Complete the form and attach the requested documents. Fields marked * are required.</p>
        </div>

        {submitted ? (
          <section className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 sm:p-8">
            <CheckCircle2 className="h-9 w-9 text-emerald-500" />
            <h2 className="mt-4 text-xl font-semibold">Application submitted</h2>
            <p className="mt-2 text-sm text-[var(--muted-custom)]">Your payroll application has been received. The team will contact you about next steps.</p>
          </section>
        ) : (
          <form onSubmit={submit} className="space-y-6">
            {sections.map((section) => (
              <fieldset key={section.title} className="rounded-xl border rule bg-[var(--surface)] p-5 sm:p-6">
                <legend className="px-2 font-display text-lg font-semibold">{section.title}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.fields.map((field) => (
                    <label key={field.name} className={`${field.name === "home_address" || field.name === "employer_address" || field.name === "salary_account_number" ? "sm:col-span-2" : ""} block text-sm`}>
                      <span>{field.label}{field.name !== "next_of_kin_email" && <span className="text-red-400"> *</span>}</span>
                      {field.options ? (
                        <select name={field.name} className={inputClass} required>
                          <option value="">Choose one</option>
                          {field.options.map((option) => <option key={option} value={option}>{option.charAt(0).toUpperCase() + option.slice(1)}</option>)}
                        </select>
                      ) : field.name === "salary_pay_date" ? (
                        <>
                          <input type="hidden" name="salary_pay_date" value="2026-12-28" />
                          <input type="date" value="2026-12-28" disabled aria-disabled="true" className={`${inputClass} cursor-not-allowed opacity-75`} />
                        </>
                      ) : (
                        <input name={field.name} type={field.type || "text"} className={inputClass} required={field.name !== "next_of_kin_email"} maxLength={field.name === "bvn" ? 11 : field.name === "salary_account_number" ? 10 : undefined} min={field.type === "number" ? "0" : undefined} step={field.type === "number" ? "0.01" : undefined} inputMode={field.name === "bvn" || field.name === "salary_account_number" ? "numeric" : undefined} pattern={field.name === "bvn" ? "[0-9]{11}" : field.name === "salary_account_number" ? "[0-9]{10}" : undefined} />
                      )}
                      {field.help && <span className="mt-1 block text-xs text-[var(--muted-custom)]">{field.help}</span>}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

            <fieldset className="rounded-xl border rule bg-[var(--surface)] p-5 sm:p-6">
              <legend className="px-2 font-display text-lg font-semibold">Documents</legend>
              <p className="mb-4 text-sm text-[var(--muted-custom)]">Accepted formats: JPG, PNG, or WebP for passport photo. Government ID also accepts PDF. Each file must be 1.5 MB or less.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">Passport photograph <span className="text-red-400">*</span><input className={`${inputClass} file:mr-3 file:rounded file:border-0 file:bg-[var(--surface-2)] file:px-3 file:py-1.5`} type="file" name="passport" accept="image/jpeg,image/png,image/webp" required /></label>
                <label className="block text-sm">Government ID (NIN, etc.) <span className="text-red-400">*</span><input className={`${inputClass} file:mr-3 file:rounded file:border-0 file:bg-[var(--surface-2)] file:px-3 file:py-1.5`} type="file" name="government_id" accept="image/jpeg,image/png,image/webp,application/pdf" required /></label>
              </div>
              <div className="mt-4 flex gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface-2)] p-3 text-xs leading-5 text-[var(--muted-custom)]">
                <FileLock2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brass)]" />
                <p>Do not upload an ATM card image or enter a card number, PIN, or CVV. Instructions for linking your salary card will be sent separately.</p>
              </div>
            </fieldset>

            <div className="space-y-4 rounded-xl border rule bg-[var(--surface)] p-5 sm:p-6">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <label className="flex items-start gap-3 text-sm leading-6">
                <input type="checkbox" name="consent" value="true" required className="mt-1 accent-[var(--brass)]" />
                <span>I consent to TR3-G processing the information and documents I provided to review this payroll application. <span className="text-red-400">*</span></span>
              </label>
              <div className="flex items-start gap-2 text-xs text-[var(--muted-custom)]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /><span>BVN, bank details, and submitted documents are encrypted in storage and available only to administrators.</span></div>
              {error && <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}
              <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--brass)] px-5 py-3 font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}{submitting ? "Submitting..." : "Submit payroll application"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}
