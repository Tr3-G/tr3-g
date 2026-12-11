"use client"

import * as React from "react"
import { Camera, CheckCircle2, Loader2, Search, Upload } from "lucide-react"
import { SignaturePad } from "@/components/signature-pad"
import { uploadPublicFile } from "@/lib/client-compress"

type Staff = { staff_uid: string; name: string; designation: string; department: string }

export default function AssetRequestPage() {
  const [staffUid, setStaffUid] = React.useState("")
  const [staff, setStaff] = React.useState<Staff | null>(null)
  const [lookupBusy, setLookupBusy] = React.useState(false)
  const [files, setFiles] = React.useState<(File | null)[]>([null, null, null])
  const [signature, setSignature] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)
  const [form, setForm] = React.useState({ device_name: "", description: "", collection_date: new Date().toISOString().slice(0, 10), device_condition: "", collector_name: "" })
  const previews = React.useMemo(() => files.map((file) => file ? URL.createObjectURL(file) : ""), [files])
  React.useEffect(() => () => previews.forEach((url) => url && URL.revokeObjectURL(url)), [previews])

  const lookupStaff = async () => {
    if (!staffUid.trim()) return
    setLookupBusy(true); setError(""); setStaff(null)
    try {
      const res = await fetch(`/api/public/asset-requests?staff_uid=${encodeURIComponent(staffUid.trim())}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Staff lookup failed")
      setStaff(data.staff)
    } catch (e: any) { setError(e.message || "Staff lookup failed") }
    finally { setLookupBusy(false) }
  }

  const selectFile = (index: number, file: File | null) => {
    if (file && !file.type.startsWith("image/")) { setError("Please select an image file."); return }
    setFiles((current) => current.map((item, i) => i === index ? file : item))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError("")
    if (!staff) { setError("Look up and verify the staff ID before submitting."); return }
    if (files.some((file) => !file)) { setError("Please add all three device images."); return }
    if (!signature) { setError("The collecting person's signature is required."); return }
    setBusy(true)
    try {
      const imageUrls = await Promise.all(files.map((file, i) => uploadPublicFile(file, "tr3g/asset-requests", `device_${i + 1}`)))
      const res = await fetch("/api/public/asset-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, staff_uid: staff.staff_uid, image_urls: imageUrls, collector_signature: signature }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Unable to submit request")
      setSubmitted(true)
    } catch (e: any) { setError(e.message || "Unable to submit request") }
    finally { setBusy(false) }
  }

  if (submitted) return <section className="mx-auto max-w-2xl px-6 py-20 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500"/><h1 className="mt-5 font-display text-3xl font-bold">Asset request submitted</h1><p className="mt-3 text-[var(--muted-custom)]">The collection record is saved and awaiting an administrator’s signature.</p></section>

  const fieldClass = "w-full rounded-md border rule bg-[var(--bg)] px-3 py-2.5 text-[var(--ink)] outline-none focus:border-[var(--brass)]"
  return <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
    <div className="mb-8 border-b rule pb-5"><p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)]">Personnel & IT</p><h1 className="mt-2 font-display text-3xl font-bold">Asset Collection Request</h1><p className="mt-2 text-sm text-[var(--muted-custom)]">Record the device being collected, verify the staff member, and sign the handover.</p></div>
    {error && <div role="alert" className="mb-5 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}
    <form onSubmit={submit} className="space-y-7">
      <section className="space-y-3 rounded-xl border rule bg-[var(--surface)] p-5"><h2 className="font-display text-lg font-semibold">Staff member</h2><label className="block text-sm">Staff ID (Staff UID)<span className="ml-1 text-red-500">*</span></label><div className="flex gap-2"><input className={fieldClass} value={staffUid} onChange={(e)=>{setStaffUid(e.target.value);setStaff(null)}} placeholder="Enter Staff UID"/><button type="button" onClick={lookupStaff} disabled={lookupBusy||!staffUid.trim()} className="btn-brass inline-flex shrink-0 items-center gap-2 rounded-md px-4 font-semibold disabled:opacity-50">{lookupBusy?<Loader2 className="h-4 w-4 animate-spin"/>:<Search className="h-4 w-4"/>}Verify</button></div>{staff&&<div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm"><b>{staff.name}</b><div className="mt-1 text-xs text-[var(--muted-custom)]">{staff.staff_uid} · {staff.designation} · {staff.department}</div></div>}</section>
      <section className="space-y-4 rounded-xl border rule bg-[var(--surface)] p-5"><h2 className="font-display text-lg font-semibold">Device details</h2><div><label className="mb-1 block text-sm">Device name / model *</label><input required className={fieldClass} value={form.device_name} onChange={(e)=>setForm({...form,device_name:e.target.value})} placeholder="e.g. Dell Latitude 5440"/></div><div><label className="mb-1 block text-sm">Description / asset tag</label><textarea className={fieldClass} rows={3} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} placeholder="Asset tag, serial number, accessories, or other identifying notes"/></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="mb-1 block text-sm">Collection date *</label><input required type="date" className={fieldClass} value={form.collection_date} onChange={(e)=>setForm({...form,collection_date:e.target.value})}/></div><div><label className="mb-1 block text-sm">Device condition *</label><select required className={fieldClass} value={form.device_condition} onChange={(e)=>setForm({...form,device_condition:e.target.value})}><option value="">Select condition</option><option>New</option><option>Excellent</option><option>Good</option><option>Fair</option><option>Damaged</option><option>Not working</option></select></div></div></section>
      <section className="space-y-4 rounded-xl border rule bg-[var(--surface)] p-5"><h2 className="font-display text-lg font-semibold">Three device photos</h2><p className="text-xs text-[var(--muted-custom)]">For each photo, choose an existing image or open the device camera.</p><div className="grid gap-4 sm:grid-cols-3">{files.map((file,index)=><div key={index} className="rounded-lg border rule p-3"><div className="mb-2 aspect-video overflow-hidden rounded bg-[var(--bg)]">{file?<img src={previews[index]} alt={`Device photo ${index+1}`} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-xs text-[var(--muted-custom)]">Photo {index+1}</div>}</div><div className="flex flex-wrap gap-2"><label className="inline-flex cursor-pointer items-center gap-1 rounded border rule px-2 py-1.5 text-[10px]"><Upload className="h-3 w-3"/>Choose<input type="file" accept="image/*" className="hidden" onChange={(e)=>selectFile(index,e.target.files?.[0]||null)}/></label><label className="inline-flex cursor-pointer items-center gap-1 rounded border rule px-2 py-1.5 text-[10px]"><Camera className="h-3 w-3"/>Camera<input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e)=>selectFile(index,e.target.files?.[0]||null)}/></label></div>{file&&<p className="mt-2 truncate text-[10px] text-[var(--muted-custom)]">{file.name}</p>}</div>)}</div></section>
      <section className="space-y-4 rounded-xl border rule bg-[var(--surface)] p-5"><h2 className="font-display text-lg font-semibold">Collection handover</h2><div><label className="mb-1 block text-sm">Name of person collecting device *</label><input required className={fieldClass} value={form.collector_name} onChange={(e)=>setForm({...form,collector_name:e.target.value})} placeholder="Full name"/></div><SignaturePad value={signature} onChange={setSignature} label="Collector signature *"/><p className="text-xs text-[var(--muted-custom)]">An administrator will review this record and add their separate approval signature after signing into the admin portal.</p></section>
      <button disabled={busy} className="btn-brass inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 font-semibold disabled:opacity-50">{busy&&<Loader2 className="h-4 w-4 animate-spin"/>}{busy?"Submitting…":"Submit asset request"}</button>
    </form>
  </section>
}
