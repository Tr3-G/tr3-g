"use client"

import * as React from "react"
import { Fingerprint, Loader2, ScanLine, ShieldCheck, Trash2 } from "lucide-react"
import DigitalPersonaDeviceScripts, { type DigitalPersonaFingerprintReader } from "@/components/digitalpersona-device-scripts"

type Enrollment = { id: string; finger_slot: number; label: string; updated_at: string }

const slots = [1, 2, 3, 4]

export default function FingerprintEnrollment({ biodataId }: { biodataId: string }) {
  const [webSdkLoaded, setWebSdkLoaded] = React.useState(false)
  const [enrollments, setEnrollments] = React.useState<Enrollment[]>([])
  const [labels, setLabels] = React.useState<Record<number, string>>({ 1: "Finger 1", 2: "Finger 2", 3: "Finger 3", 4: "Finger 4" })
  const [deviceId, setDeviceId] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [scanningSlot, setScanningSlot] = React.useState<number | null>(null)
  const [deviceStatus, setDeviceStatus] = React.useState("Checking reader")
  const [error, setError] = React.useState("")
  const [notice, setNotice] = React.useState("")
  const apiRef = React.useRef<DigitalPersonaFingerprintReader | null>(null)
  const captureHandledRef = React.useRef(false)

  const loadEnrollments = React.useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/biodata/${biodataId}/fingerprints`, { cache: "no-store" })
      const data = await response.json().catch(() => [])
      if (!response.ok) throw new Error(data.error || "Could not load fingerprint enrollments")
      const records = data as Enrollment[]
      setEnrollments(records)
      setLabels((current) => {
        const next = { ...current }
        records.forEach((record) => { next[record.finger_slot] = record.label })
        return next
      })
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load fingerprint enrollments")
    } finally {
      setLoading(false)
    }
  }, [biodataId])

  React.useEffect(() => { void loadEnrollments() }, [loadEnrollments])

  React.useEffect(() => {
    if (!webSdkLoaded) return
    const deviceApi = window.dp?.devices
    if (!deviceApi) {
      setDeviceStatus("Fingerprint library unavailable")
      setError("Could not initialize the DigitalPersona devices library. Reload the page and try again.")
      return
    }
    const reader = new deviceApi.FingerprintReader()
    apiRef.current = reader

    const updateDevices = async (activeReader: DigitalPersonaFingerprintReader) => {
      try {
        const devices = await activeReader.enumerateDevices()
        const id = devices[0] || ""
        setDeviceId(id)
        setDeviceStatus(id ? "Reader connected" : "Reader not detected")
      } catch {
        setDeviceId("")
        setDeviceStatus("HID client unavailable")
      }
    }

    reader.onDeviceConnected = () => { void updateDevices(reader) }
    reader.onDeviceDisconnected = () => {
      setDeviceId("")
      setDeviceStatus("Reader not detected")
    }
    reader.onCommunicationFailed = () => {
      setDeviceId("")
      setDeviceStatus("HID client unavailable")
      setError("Could not reach the DigitalPersona client. Install or start the HID Authentication Device Client on this PC, then reload this page.")
    }
    void updateDevices(reader)

    return () => {
      apiRef.current = null
      void reader.stopAcquisition().catch(() => undefined)
      reader.off()
    }
  }, [webSdkLoaded])

  const saveCapture = React.useCallback(async (slot: number, data: string) => {
    const response = await fetch(`/api/admin/biodata/${biodataId}/fingerprints`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ finger_slot: slot, label: labels[slot]?.trim() || `Finger ${slot}`, sample: data }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || "Could not save fingerprint enrollment")
    await loadEnrollments()
    setNotice(`${labels[slot]?.trim() || `Finger ${slot}`} saved securely.`)
  }, [biodataId, labels, loadEnrollments])

  const startScan = async (slot: number) => {
    setError("")
    setNotice("")
    const api = apiRef.current
    if (!api) {
      setError("Fingerprint support has not loaded. Reload the page and try again.")
      return
    }
    try {
      const devices = await api.enumerateDevices()
      const scanner = deviceId || devices[0]
      if (!scanner) throw new Error("No U.are.U 4500 reader was found. Connect the reader and install the HID Authentication Device Client.")
      setDeviceId(scanner)
      setDeviceStatus("Reader connected")
      setScanningSlot(slot)
      captureHandledRef.current = false
      api.onSamplesAcquired = async (event) => {
        if (captureHandledRef.current) return
        captureHandledRef.current = true
        try {
          const sample = event.samples.find((item) => typeof item.Data === "string" && item.Data.length > 0)?.Data
          if (!sample) throw new Error("The scanner did not return a fingerprint sample. Try placing the finger again.")
          await api.stopAcquisition(event.deviceId)
          await saveCapture(slot, sample)
        } catch (captureError) {
          setError(captureError instanceof Error ? captureError.message : "Could not save the fingerprint")
        } finally {
          setScanningSlot(null)
        }
      }
      const sampleFormat = window.dp?.devices?.SampleFormat.PngImage
      if (sampleFormat === undefined) throw new Error("The DigitalPersona devices library is unavailable. Reload the page and try again.")
      await api.startAcquisition(sampleFormat, scanner)
    } catch (scanError) {
      setScanningSlot(null)
      setError(scanError instanceof Error ? scanError.message : "Fingerprint scan failed")
    }
  }

  const removeEnrollment = async (slot: number) => {
    setError("")
    setNotice("")
    try {
      const response = await fetch(`/api/admin/biodata/${biodataId}/fingerprints?slot=${slot}`, { method: "DELETE" })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || "Could not remove fingerprint")
      setEnrollments((current) => current.filter((record) => record.finger_slot !== slot))
      setNotice(`Finger ${slot} enrollment removed.`)
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Could not remove fingerprint")
    }
  }

  return (
    <section id="fingerprints" className="scroll-mt-24 rounded-xl border rule bg-[var(--surface)] p-6 shadow-sm">
      <DigitalPersonaDeviceScripts
        onReady={() => setWebSdkLoaded(true)}
        onError={() => setError("Could not load the DigitalPersona browser client library.")}
      />

      <div className="flex flex-wrap items-start justify-between gap-4 border-b rule pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--brass)]/30 bg-[var(--brass)]/10 text-[var(--brass)]">
            <Fingerprint className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">Fingerprint enrollment</h2>
            <p className="mt-1 max-w-2xl text-xs text-[var(--muted-custom)]">
              Enroll up to four fingers with the DigitalPersona U.are.U 4500 reader. Captures are encrypted before storage.
            </p>
          </div>
        </div>
        <span className={`rounded-full border px-2.5 py-1 font-mono text-[10px] ${deviceId ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "rule text-[var(--muted-custom)]"}`}>
          {deviceStatus}
        </span>
      </div>

      {error && <div role="alert" className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{error}</div>}
      {notice && <div role="status" className="mt-4 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">{notice}</div>}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {slots.map((slot) => {
          const enrollment = enrollments.find((record) => record.finger_slot === slot)
          const scanning = scanningSlot === slot
          return (
            <div key={slot} className="rounded-lg border rule bg-[var(--surface-2)] p-4">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor={`finger-label-${slot}`} className="font-mono text-[10px] uppercase tracking-wide text-[var(--muted-custom)]">Finger slot {slot}</label>
                {enrollment && <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400"><ShieldCheck className="h-3.5 w-3.5" /> Enrolled</span>}
              </div>
              <input
                id={`finger-label-${slot}`}
                maxLength={60}
                value={labels[slot] || ""}
                onChange={(event) => setLabels((current) => ({ ...current, [slot]: event.target.value }))}
                placeholder={`Finger ${slot}, for example Right index`}
                className="mt-2 w-full rounded-md border rule bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
              />
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[10px] text-[var(--muted-custom)]">
                  {loading ? "Loading enrollment…" : enrollment ? `Updated ${new Date(enrollment.updated_at).toLocaleDateString()}` : "No fingerprint enrolled"}
                </span>
                <div className="flex gap-2">
                  {enrollment && (
                    <button type="button" onClick={() => void removeEnrollment(slot)} disabled={scanningSlot !== null} className="rounded-md border rule p-2 text-[var(--muted-custom)] hover:border-red-500/40 hover:text-red-400 disabled:opacity-50" aria-label={`Remove ${enrollment.label}`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button type="button" onClick={() => void startScan(slot)} disabled={scanningSlot !== null || loading} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brass)] px-3 py-2 font-mono text-[10px] font-semibold text-black disabled:opacity-50">
                    {scanning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ScanLine className="h-3.5 w-3.5" />}
                    {scanning ? "Scan finger…" : enrollment ? "Replace" : "Enroll"}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-[var(--muted-custom)]">
        This browser capture requires HID Authentication Device Client on the Windows PC connected to the scanner. Captures are encrypted before storage and checked by the configured matcher during attendance.
        {" "}<a href="https://digitalpersona.hidglobal.com/lite-client/" target="_blank" rel="noreferrer" className="text-[var(--brass)] underline">Get the HID client</a>.
      </p>
    </section>
  )
}
