"use client"

import * as React from "react"
import { Check, Copy, Download, ExternalLink, FileText, Loader2, RefreshCw, Search, X } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"

type Summary = { id: string; full_name: string; personal_email: string; salary_plus_tax: string; status: string; created_at: string }
type Detail = { id: string; data: Record<string, string>; status: string; created_at: string; documents: { kind: string; filename: string; mime: string; size: number }[] }
type ZipFile = { path: string; bytes: Uint8Array }

function createZip(files: ZipFile[]) {
  const encoder = new TextEncoder()
  const crcTable = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let value = n
    for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    crcTable[n] = value >>> 0
  }
  const crc32 = (bytes: Uint8Array) => {
    let crc = 0xffffffff
    for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff]! ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
  }
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let localOffset = 0
  let centralSize = 0

  for (const file of files) {
    const name = encoder.encode(file.path)
    const crc = crc32(file.bytes)
    const local = new Uint8Array(30 + name.length)
    const localView = new DataView(local.buffer)
    localView.setUint32(0, 0x04034b50, true)
    localView.setUint16(4, 20, true)
    localView.setUint16(6, 0x0800, true)
    localView.setUint16(8, 0, true)
    localView.setUint16(10, 0, true)
    localView.setUint16(12, 0x21, true)
    localView.setUint32(14, crc, true)
    localView.setUint32(18, file.bytes.length, true)
    localView.setUint32(22, file.bytes.length, true)
    localView.setUint16(26, name.length, true)
    localView.setUint16(28, 0, true)
    local.set(name, 30)
    localParts.push(local, file.bytes)

    const central = new Uint8Array(46 + name.length)
    const centralView = new DataView(central.buffer)
    centralView.setUint32(0, 0x02014b50, true)
    centralView.setUint16(4, 20, true)
    centralView.setUint16(6, 20, true)
    centralView.setUint16(8, 0x0800, true)
    centralView.setUint16(10, 0, true)
    centralView.setUint16(12, 0, true)
    centralView.setUint16(14, 0x21, true)
    centralView.setUint32(16, crc, true)
    centralView.setUint32(20, file.bytes.length, true)
    centralView.setUint32(24, file.bytes.length, true)
    centralView.setUint16(28, name.length, true)
    centralView.setUint16(30, 0, true)
    centralView.setUint16(32, 0, true)
    centralView.setUint16(34, 0, true)
    centralView.setUint16(36, 0, true)
    centralView.setUint32(38, 0, true)
    centralView.setUint32(42, localOffset, true)
    central.set(name, 46)
    centralParts.push(central)
    localOffset += local.length + file.bytes.length
    centralSize += central.length
  }

  const centralOffset = localOffset
  const end = new Uint8Array(22)
  const endView = new DataView(end.buffer)
  endView.setUint32(0, 0x06054b50, true)
  endView.setUint16(4, 0, true)
  endView.setUint16(6, 0, true)
  endView.setUint16(8, files.length, true)
  endView.setUint16(10, files.length, true)
  endView.setUint32(12, centralSize, true)
  endView.setUint32(16, centralOffset, true)
  endView.setUint16(20, 0, true)

  const parts = [...localParts, ...centralParts, end]
  const archive = new Uint8Array(parts.reduce((total, part) => total + part.length, 0))
  let offset = 0
  for (const part of parts) {
    archive.set(part, offset)
    offset += part.length
  }
  return archive
}

const groups: { title: string; fields: [string, string][] }[] = [
  { title: "Personal information", fields: [["Personal email", "personal_email"], ["BVN", "bvn"], ["Date of birth", "date_of_birth"], ["Marital status", "marital_status"], ["Phone", "phone"], ["Home address", "home_address"], ["Home status", "housing_status"], ["Date moved in", "date_moved_in"]] },
  { title: "Salary and bank", fields: [["Salary + tax", "salary_plus_tax"], ["Monthly net", "monthly_net"], ["Salary bank", "salary_bank_name"], ["Account type", "account_type"], ["Salary account number", "salary_account_number"], ["Salary pay date", "salary_pay_date"], ["Alert phone", "alert_phone"]] },
  { title: "Employment", fields: [["Employer", "employer_name"], ["Employer address", "employer_address"], ["Date of employment", "employment_date"], ["Job role", "job_role"], ["Official email", "official_email"]] },
  { title: "Next of kin", fields: [["Name", "next_of_kin_name"], ["Phone", "next_of_kin_phone"], ["Email", "next_of_kin_email"], ["Relationship", "next_of_kin_relationship"]] },
]

export default function AdminPayrollPage() {
  const { isAdmin, loading: authLoading } = useAdminAuth()
  const [items, setItems] = React.useState<Summary[]>([])
  const [search, setSearch] = React.useState("")
  const [selected, setSelected] = React.useState<Detail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [detailLoading, setDetailLoading] = React.useState(false)
  const [exporting, setExporting] = React.useState(false)
  const [error, setError] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [formUrl, setFormUrl] = React.useState("https://www.tr3-g.com.ng/payroll-application")

  const filteredItems = React.useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return items
    return items.filter((item) => [item.full_name, item.personal_email, item.salary_plus_tax, item.status, item.created_at]
      .some((value) => value.toLocaleLowerCase().includes(query)))
  }, [items, search])

  React.useEffect(() => setFormUrl(`${window.location.origin}/payroll-application`), [])

  async function load() {
    setError("")
    setLoading(true)
    try {
      const response = await fetch("/api/admin/payroll", { cache: "no-store" })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to load payroll applications.")
      setItems(Array.isArray(body) ? body : [])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load payroll applications.")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { if (isAdmin) void load(); else if (!authLoading) setLoading(false) }, [isAdmin, authLoading])

  async function openApplication(id: string) {
    setSelected(null)
    setDetailLoading(true)
    setError("")
    try {
      const response = await fetch(`/api/admin/payroll/${id}`, { cache: "no-store" })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error || "Unable to load payroll application.")
      setSelected(body)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load payroll application.")
    } finally {
      setDetailLoading(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(formUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setError("Could not copy the public form link. Copy it from the field instead.")
    }
  }

  async function exportArchive() {
    setExporting(true)
    setError("")
    try {
      const records: Detail[] = []
      for (let start = 0; start < filteredItems.length; start += 10) {
        const batch = filteredItems.slice(start, start + 10)
        const details = await Promise.all(batch.map(async (item) => {
          const response = await fetch(`/api/admin/payroll/${item.id}`, { cache: "no-store" })
          const body = await response.json()
          if (!response.ok) throw new Error(body.error || `Unable to load ${item.full_name}'s application for export.`)
          return body as Detail
        }))
        records.push(...details)
      }

      const fields: [string, keyof Detail["data"]][] = [
        ["Full name", "full_name"], ["Personal email", "personal_email"], ["BVN", "bvn"],
        ["Salary + tax", "salary_plus_tax"], ["Home address", "home_address"], ["Home status", "housing_status"],
        ["Date moved in", "date_moved_in"], ["Date of birth", "date_of_birth"], ["Marital status", "marital_status"],
        ["Phone", "phone"], ["Salary bank name", "salary_bank_name"], ["Account type", "account_type"],
        ["Salary account number", "salary_account_number"], ["Salary pay date", "salary_pay_date"], ["Alert phone", "alert_phone"],
        ["Employer name", "employer_name"], ["Employer address", "employer_address"], ["Employment date", "employment_date"],
        ["Job role", "job_role"], ["Official email", "official_email"], ["Next of kin name", "next_of_kin_name"],
        ["Next of kin phone", "next_of_kin_phone"], ["Next of kin email", "next_of_kin_email"],
        ["Next of kin relationship", "next_of_kin_relationship"], ["Monthly net", "monthly_net"],
      ]
      const files: ZipFile[] = []
      const documentColumns = ["Passport photograph", "Government ID"].flatMap((label) => [
        `${label} filename`, `${label} MIME type`, `${label} size (bytes)`, `${label} archive path`,
      ])
      const headers = [...fields.map(([label]) => label), "Status", "Submitted at", ...documentColumns]
      const cell = (value: string) => {
        const safeValue = /^[\t\r=+\-@]/.test(value) ? `'${value}` : value
        return `"${safeValue.replaceAll('"', '""')}"`
      }
      const rows: string[] = []
      for (let start = 0; start < records.length; start += 10) {
        const batch = records.slice(start, start + 10)
        const batchRows = await Promise.all(batch.map(async (record) => {
          const documentValues = await Promise.all(([
            "passport",
            "government_id",
          ] as const).map(async (kind) => {
            const document = record.documents.find((item) => item.kind === kind)
            if (!document) return ["", "", "", ""]
            const response = await fetch(`/api/admin/payroll/${encodeURIComponent(record.id)}/documents/${kind}`, { cache: "no-store" })
            if (!response.ok) throw new Error(`Unable to retrieve ${document.filename} for export.`)
            const bytes = new Uint8Array(await response.arrayBuffer())
            const safeName = document.filename.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_") || `${kind}.bin`
            const archivePath = `documents/${record.id}/${safeName}`
            files.push({ path: archivePath, bytes })
            return [document.filename, document.mime, String(document.size), archivePath]
          }))
          return [
            ...fields.map(([, key]) => record.data[key] || ""),
            record.status,
            record.created_at,
            ...documentValues.flat(),
          ].map(cell).join(",")
        }))
        rows.push(...batchRows)
      }
      const csv = [headers.map(cell).join(","), ...rows].join("\r\n")
      files.unshift({ path: "payroll-applications.csv", bytes: new TextEncoder().encode(`\uFEFF${csv}`) })
      const archive = createZip(files)
      const blob = new Blob([archive.buffer as ArrayBuffer], { type: "application/zip" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `payroll-applications-${new Date().toISOString().slice(0, 10)}.zip`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to export payroll applications.")
    } finally {
      setExporting(false)
    }
  }

  if (!authLoading && !isAdmin) return <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">Payroll application records are restricted to administrators.</div>

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-col gap-4 border-b rule pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)]">FINANCE INTAKE</p><h1 className="mt-1 font-display text-3xl font-bold">Payroll applications</h1><p className="mt-1 text-sm text-[var(--muted-custom)]">Share the secure public form and review submitted applications.</p></div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => void exportArchive()} disabled={loading || exporting || !isAdmin || filteredItems.length === 0} className="inline-flex items-center justify-center gap-2 rounded-md border rule px-3 py-2 text-xs disabled:opacity-50"><Download className={`h-3.5 w-3.5 ${exporting ? "animate-pulse" : ""}`} />{exporting ? "Preparing export…" : "Export CSV + documents"}</button>
          <button onClick={() => void load()} disabled={loading || !isAdmin} className="inline-flex items-center justify-center gap-2 rounded-md border rule px-3 py-2 text-xs disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />Refresh</button>
        </div>
      </header>

      <section className="rounded-xl border rule bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex items-start gap-3"><ExternalLink className="mt-1 h-4 w-4 shrink-0 text-[var(--brass)]" /><div className="min-w-0 flex-1"><h2 className="font-semibold">Public application link</h2><p className="mt-1 text-xs text-[var(--muted-custom)]">Send this link to applicants. Their completed records and documents are visible to administrators only.</p><div className="mt-3 flex flex-col gap-2 sm:flex-row"><input readOnly value={formUrl} className="min-w-0 flex-1 rounded-md border rule bg-[var(--bg)] px-3 py-2 font-mono text-xs" /><button onClick={() => void copyLink()} className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--brass)] px-4 py-2 text-xs font-semibold text-black">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? "Copied" : "Copy link"}</button></div></div></div>
      </section>

      {error && <div role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}

      <section className="overflow-hidden rounded-xl border rule bg-[var(--surface)]">
        <div className="flex flex-col gap-3 border-b rule px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display font-semibold">Submissions</h2>
          <div className="flex items-center gap-3">
            <label className="flex min-w-0 items-center gap-2 rounded-md border rule px-2.5 py-1.5 text-[var(--muted-custom)]">
              <Search className="h-3.5 w-3.5 shrink-0" />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, status…" aria-label="Search payroll applications" className="w-full min-w-0 bg-transparent text-xs text-[var(--ink)] outline-none sm:w-64" />
            </label>
            <span className="shrink-0 font-mono text-xs text-[var(--muted-custom)]">{filteredItems.length}/{items.length}</span>
          </div>
        </div>
        {loading ? <div className="p-8 text-center text-sm text-[var(--muted-custom)]"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading applications…</div> : items.length === 0 ? <p className="p-8 text-center text-sm text-[var(--muted-custom)]">No payroll applications have been submitted.</p> : filteredItems.length === 0 ? <p className="p-8 text-center text-sm text-[var(--muted-custom)]">No applications match your search.</p> : <div className="divide-y divide-[var(--border)]">{filteredItems.map((item) => <button key={item.id} onClick={() => void openApplication(item.id)} className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-[var(--surface-2)]"><div className="min-w-0"><p className="truncate font-semibold">{item.full_name}</p><p className="mt-1 truncate text-xs text-[var(--muted-custom)]">{item.personal_email}</p><p className="mt-1 font-mono text-[10px] text-[var(--muted-custom)]">Received {new Date(item.created_at).toLocaleString()}</p></div><span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] uppercase text-amber-400">{item.status}</span></button>)}</div>}
      </section>

      {detailLoading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"><div className="rounded-xl border rule bg-[var(--surface)] p-6 text-sm"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Loading protected application details…</div></div>}
      {selected && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-3 sm:p-6" onClick={() => setSelected(null)}><section role="dialog" aria-modal="true" aria-label="Payroll application details" className="mx-auto max-w-4xl rounded-xl border rule bg-[var(--surface)] p-5 shadow-2xl sm:p-7" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between gap-4 border-b rule pb-4"><div><p className="font-mono text-[10px] uppercase tracking-widest text-[var(--brass)]">Protected applicant record</p><h2 className="mt-1 font-display text-2xl font-bold">{selected.data.full_name}</h2><p className="mt-1 text-xs text-[var(--muted-custom)]">Submitted {new Date(selected.created_at).toLocaleString()}</p></div><button onClick={() => setSelected(null)} aria-label="Close details" className="rounded-md border rule p-2"><X className="h-4 w-4" /></button></div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">{groups.map((group) => <section key={group.title} className="rounded-lg border rule p-4"><h3 className="mb-3 font-semibold">{group.title}</h3><dl className="space-y-3">{group.fields.map(([label, key]) => <div key={key}><dt className="text-[10px] uppercase tracking-wide text-[var(--muted-custom)]">{label}</dt><dd className="break-words text-sm">{key === "salary_pay_date" && selected.data[key] === "2026-12-28" ? "December 28, 2026" : selected.data[key] || "—"}{key === "salary_plus_tax" || key === "monthly_net" ? " ₦" : ""}</dd></div>)}</dl></section>)}</div>
        <section className="mt-5 rounded-lg border rule p-4"><h3 className="mb-3 font-semibold">Documents</h3><div className="grid gap-3 sm:grid-cols-2">{selected.documents.map((document) => <a key={document.kind} href={`/api/admin/payroll/${selected.id}/documents/${document.kind}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg border rule p-3 transition hover:border-[var(--brass)]"><FileText className="h-5 w-5 shrink-0 text-[var(--brass)]" /><span className="min-w-0"><span className="block text-sm font-medium">{document.kind === "passport" ? "Passport photograph" : "Government ID"}</span><span className="block truncate text-xs text-[var(--muted-custom)]">{document.filename} · {(document.size / 1024).toFixed(0)} KB</span></span></a>)}</div></section>
      </section></div>}
    </div>
  )
}
