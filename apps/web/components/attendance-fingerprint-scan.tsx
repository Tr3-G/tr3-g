"use client"

import * as React from "react"
import Script from "next/script"
import { Fingerprint, Loader2, ScanLine } from "lucide-react"

type FingerprintApi = {
  enumerateDevices: () => Promise<string[]>
  startAcquisition: (format: number, deviceUid?: string) => Promise<void>
  stopAcquisition: (deviceUid?: string) => Promise<void>
  onSamplesAcquired?: (event: { deviceUid: string; samples: string }) => void
  onDeviceDisconnected?: () => void
  onCommunicationFailed?: () => void
}

type FingerprintWindow = Window & { Fingerprint?: { WebApi: new () => FingerprintApi; SampleFormat: { PngImage: number } } }

export default function AttendanceFingerprintScan({ onCaptured }: { onCaptured: (sample: string) => void }) {
  const [sdkLoaded, setSdkLoaded] = React.useState(false)
  const [clientLoaded, setClientLoaded] = React.useState(false)
  const [deviceId, setDeviceId] = React.useState("")
  const [deviceStatus, setDeviceStatus] = React.useState("Checking reader")
  const [scanning, setScanning] = React.useState(false)
  const [captured, setCaptured] = React.useState(false)
  const [error, setError] = React.useState("")
  const apiRef = React.useRef<FingerprintApi | null>(null)
  const handledRef = React.useRef(false)

  React.useEffect(() => {
    const fingerprint = (window as FingerprintWindow).Fingerprint
    if (!sdkLoaded || !clientLoaded || !fingerprint) return
    const api = new fingerprint.WebApi()
    apiRef.current = api
    api.onDeviceDisconnected = () => { setDeviceId(""); setDeviceStatus("Reader not detected") }
    api.onCommunicationFailed = () => setDeviceStatus("HID client unavailable")
    void api.enumerateDevices().then((devices) => {
      const id = devices[0] || ""
      setDeviceId(id)
      setDeviceStatus(id ? "Reader connected" : "Reader not detected")
    }).catch(() => setDeviceStatus("HID client unavailable"))
    return () => {
      apiRef.current = null
      void api.stopAcquisition().catch(() => undefined)
    }
  }, [sdkLoaded, clientLoaded])

  const scan = async () => {
    setError("")
    setCaptured(false)
    onCaptured("")
    const api = apiRef.current
    const fingerprint = (window as FingerprintWindow).Fingerprint
    if (!api || !fingerprint) {
      setError("Start the HID Authentication Device Client on this Windows PC, then reload this page.")
      return
    }
    try {
      const devices = await api.enumerateDevices()
      const scanner = deviceId || devices[0]
      if (!scanner) throw new Error("No U.are.U 4500 reader was found. Connect it and start the HID client.")
      setDeviceId(scanner)
      setDeviceStatus("Reader connected")
      setScanning(true)
      handledRef.current = false
      api.onSamplesAcquired = async (event) => {
        if (handledRef.current) return
        handledRef.current = true
        try {
          const samples = JSON.parse(event.samples) as Array<{ Data?: string }>
          const sample = samples.find((item) => typeof item.Data === "string")?.Data
          if (!sample) throw new Error("No fingerprint sample was returned. Try scanning again.")
          await api.stopAcquisition(event.deviceUid)
          onCaptured(sample)
          setCaptured(true)
        } catch (captureError) {
          setError(captureError instanceof Error ? captureError.message : "Fingerprint scan failed")
        } finally {
          setScanning(false)
        }
      }
      await api.startAcquisition(fingerprint.SampleFormat.PngImage, scanner)
    } catch (scanError) {
      setScanning(false)
      setError(scanError instanceof Error ? scanError.message : "Fingerprint scan failed")
    }
  }

  return (
    <div className="rounded-xl border rule bg-[var(--bg)] p-4">
      <Script src="https://unpkg.com/@digitalpersona/websdk@1.1.1/dist/websdk.client.ui.js" strategy="afterInteractive" onLoad={() => setClientLoaded(true)} onError={() => setError("Could not load the DigitalPersona browser client library.")} />
      <Script src="https://unpkg.com/@digitalpersona/fingerprint@1.0.0/dist/fingerprint.sdk.js" strategy="afterInteractive" onLoad={() => setSdkLoaded(true)} onError={() => setError("Could not load the DigitalPersona fingerprint library.")} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink)]">
          <Fingerprint className="h-4 w-4 text-[var(--brass)]" />
          <span>Biometric</span>
          <span className="text-[var(--muted-custom)]">{deviceStatus}</span>
        </div>
        <button type="button" onClick={() => void scan()} disabled={scanning} className="inline-flex items-center gap-2 rounded-lg border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-4 py-2.5 font-mono text-xs font-semibold text-[var(--brass)] disabled:opacity-50">
          {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
          {scanning ? "Scanning…" : captured ? "Scan again" : "Scan fingerprint"}
        </button>
      </div>
      <p className="mt-2 text-[11px] text-[var(--muted-custom)]">Scan after entering your Staff ID. A fresh scan is required for each clock action.</p>
      {captured && <p role="status" className="mt-2 font-mono text-[11px] text-emerald-400">Fingerprint captured. Continue to staff verification.</p>}
      {error && <p role="alert" className="mt-2 text-[11px] text-red-400">{error}</p>}
    </div>
  )
}
