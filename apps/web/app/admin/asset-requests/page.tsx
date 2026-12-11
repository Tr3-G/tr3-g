"use client"

import * as React from "react"
import { CheckCircle2, Clock3, Loader2, RefreshCw } from "lucide-react"
import { useAdminAuth } from "@/hooks/use-admin-auth"
import { SignaturePad } from "@/components/signature-pad"

type AssetRequest = {
  id: string; staff_uid: string; staff_name: string; designation: string; department: string
  device_name: string; description: string; image_urls: string[]; collection_date: string
  device_condition: string; collector_name: string; collector_signature: string
  admin_signature: string; admin_signed_by: string; admin_signed_at: string | null; status: string; created_at: string
}

export default function AdminAssetRequestsPage() {
  const { canRead, canUpdate, isAdmin } = useAdminAuth()
  const maySign = canUpdate || isAdmin
  const [items, setItems] = React.useState<AssetRequest[]>([])
  const [selected, setSelected] = React.useState<AssetRequest | null>(null)
  const [signature, setSignature] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const [notice, setNotice] = React.useState("")

  const load = async () => {
    setLoading(true); setError("")
    try {
      const res = await fetch("/api/admin/asset-requests", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load asset requests")
      setItems(Array.isArray(data) ? data : [])
    } catch (e: any) { setError(e.message || "Failed to load asset requests") }
    finally { setLoading(false) }
  }
  React.useEffect(() => { if (canRead) void load() }, [canRead])

  const sign = async () => {
    if (!selected || !signature) { setError("Please add your signature before approving this collection."); return }
    setSaving(true); setError(""); setNotice("")
    try {
      const res = await fetch(`/api/admin/asset-requests/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ signature }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to save signature")
      setSelected(data); setSignature(""); setNotice("Administrator signature saved.")
      await load()
    } catch (e: any) { setError(e.message || "Failed to save signature") }
    finally { setSaving(false) }
  }

  if (!canRead) return <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">You do not have permission to read asset requests.</div>
  return <div className="space-y-6 pb-12">
    <div className="flex flex-wrap items-end justify-between gap-3 border-b rule pb-5"><div><p className="font-mono text-xs uppercase tracking-widest text-[var(--brass)]">IT inventory</p><h1 className="mt-1 font-display text-3xl font-bold">Asset Requests</h1><p className="mt-1 text-sm text-[var(--muted-custom)]">Review device collection forms and add the administrator’s counter-signature.</p></div><button onClick={load} className="inline-flex items-center gap-2 rounded-md border rule px-3 py-2 text-xs"><RefreshCw className="h-3.5 w-3.5"/>Refresh</button></div>
    {error&&<div role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}{notice&&<div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">{notice}</div>}
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
      <section className="overflow-hidden rounded-xl border rule bg-[var(--surface)]"><div className="border-b rule px-4 py-3 font-display font-semibold">Submitted forms <span className="ml-1 font-mono text-xs text-[var(--muted-custom)]">{items.length}</span></div>{loading?<div className="p-8 text-center text-sm text-[var(--muted-custom)]"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin"/>Loading…</div>:items.length===0?<p className="p-8 text-center text-sm text-[var(--muted-custom)]">No asset requests have been submitted.</p>:<div className="divide-y divide-[var(--border)]">{items.map((item)=><button key={item.id} onClick={()=>{setSelected(item);setSignature("");setError("");setNotice("")}} className={`w-full p-4 text-left transition hover:bg-[var(--surface-2)] ${selected?.id===item.id?"bg-[var(--surface-2)]":""}`}><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{item.device_name}</p><p className="mt-1 text-xs text-[var(--muted-custom)]">{item.staff_name} · {item.staff_uid}</p><p className="mt-1 font-mono text-[10px] text-[var(--muted-custom)]">Collection {item.collection_date}</p></div><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-[9px] uppercase ${item.admin_signature?"bg-emerald-500/15 text-emerald-400":"bg-amber-500/15 text-amber-400"}`}>{item.admin_signature?<CheckCircle2 className="h-3 w-3"/>:<Clock3 className="h-3 w-3"/>}{item.admin_signature?"Signed":"Needs signature"}</span></div></button>)}</div>}</section>
      <section className="min-h-64 rounded-xl border rule bg-[var(--surface)] p-5">{!selected?<div className="flex h-full min-h-56 items-center justify-center text-center text-sm text-[var(--muted-custom)]">Select an asset request to review its handover details.</div>:<div className="space-y-5"><div><h2 className="font-display text-xl font-bold">{selected.device_name}</h2><p className="mt-1 text-xs text-[var(--muted-custom)]">Staff UID: {selected.staff_uid} · {selected.staff_name}</p><p className="text-xs text-[var(--muted-custom)]">{selected.designation}{selected.department?` · ${selected.department}`:""}</p></div><div className="grid grid-cols-2 gap-3 text-sm"><div><span className="block text-xs text-[var(--muted-custom)]">Collection date</span>{selected.collection_date}</div><div><span className="block text-xs text-[var(--muted-custom)]">Device condition</span>{selected.device_condition}</div><div className="col-span-2"><span className="block text-xs text-[var(--muted-custom)]">Description / asset tag</span>{selected.description||"—"}</div><div className="col-span-2"><span className="block text-xs text-[var(--muted-custom)]">Collected by</span>{selected.collector_name}</div></div><div className="grid grid-cols-3 gap-2">{selected.image_urls.map((url,i)=><a key={`${url}-${i}`} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Device photo ${i+1}`} className="aspect-square w-full rounded-md object-cover"/></a>)}</div><div className="grid gap-4 sm:grid-cols-2"><div><p className="mb-2 text-xs font-semibold">Collector signature</p><div className="flex h-24 items-center rounded border rule bg-white p-2">{selected.collector_signature&&<img src={selected.collector_signature} alt="Collector signature" className="max-h-full max-w-full object-contain"/>}</div><p className="mt-1 text-[10px] text-[var(--muted-custom)]">{selected.collector_name}</p></div><div><p className="mb-2 text-xs font-semibold">Administrator signature</p><div className="flex h-24 items-center rounded border rule bg-white p-2">{selected.admin_signature?<img src={selected.admin_signature} alt="Administrator signature" className="max-h-full max-w-full object-contain"/>:<span className="text-xs text-zinc-500">Awaiting signature</span>}</div>{selected.admin_signature&&<p className="mt-1 text-[10px] text-[var(--muted-custom)]">Signed by {selected.admin_signed_by} · {selected.admin_signed_at?new Date(selected.admin_signed_at).toLocaleString():""}</p>}</div></div>{!selected.admin_signature&&maySign&&<div className="space-y-3 border-t rule pt-4"><SignaturePad value={signature} onChange={setSignature} label="Administrator signature"/><button disabled={saving||!signature} onClick={sign} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--brass)] px-4 py-2.5 font-semibold text-black disabled:opacity-50">{saving&&<Loader2 className="h-4 w-4 animate-spin"/>}Sign and approve collection</button></div>}{!maySign&&!selected.admin_signature&&<p className="text-xs text-amber-500">You have read access. An administrator or staff member with update permission must sign.</p>}</div>}</section>
    </div>
  </div>
}
