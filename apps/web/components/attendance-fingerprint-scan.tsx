"use client"

import * as React from "react"
import { Fingerprint, Loader2, ScanLine } from "lucide-react"
import DigitalPersonaDeviceScripts, { type DigitalPersonaFingerprintReader } from "@/components/digitalpersona-device-scripts"

export default function AttendanceFingerprintScan({ onCaptured }: { onCaptured: (sample: string) => void }) {
  const [webSdkLoaded, setWebSdkLoaded] = React.useState(false)
  const [deviceId, setDeviceId] = React.useState("")
  const [deviceStatus, setDeviceStatus] = React.useState("Checking reader")
  const [scanning, setScanning] = React.useState(false)
  const [captured, setCaptured] = React.useState(false)
  const [error, setError] = React.useState("")
  const apiRef = React.useRef<DigitalPersonaFingerprintReader | null>(null)
  const handledRef = React.useRef(false)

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
    reader.onDeviceDisconnected = () => { setDeviceId(""); setDeviceStatus("Reader not detected") }
    reader.onCommunicationFailed = () => {
      setDeviceId("")
      setDeviceStatus("HID client unavailable")
      setError("Could not reach the DigitalPersona client. Check that it is installed and running on this PC, then reload this page.")
    }
    void updateDevices(reader)

    return () => {
      apiRef.current = null
      void reader.stopAcquisition().catch(() => undefined)
      reader.off()
    }
  }, [webSdkLoaded])

  const scan = async () => {
    setError("")
    setCaptured(false)
    onCaptured("")
    const api = apiRef.current
    if (!api) {
      setError("Fingerprint reader support has not loaded. Reload the page and try again.")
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
          const sample = event.samples.find((item) => typeof item.Data === "string" && item.Data.length > 0)?.Data
          if (!sample) throw new Error("No fingerprint sample was returned. Try scanning again.")
          await api.stopAcquisition(event.deviceId)
          onCaptured(sample)
          setCaptured(true)
        } catch (captureError) {
          setError(captureError instanceof Error ? captureError.message : "Fingerprint scan failed")
        } finally {
          setScanning(false)
        }
      }
      const sampleFormat = window.dp?.devices?.SampleFormat.PngImage
      if (sampleFormat === undefined) throw new Error("The DigitalPersona devices library is unavailable. Reload the page and try again.")
      await api.startAcquisition(sampleFormat, scanner)
    } catch (scanError) {
      setScanning(false)
      setError(scanError instanceof Error ? scanError.message : "Fingerprint scan failed")
    }
  }

  return (
    <div className="rounded-xl border rule bg-[var(--bg)] p-4">
      <DigitalPersonaDeviceScripts
        onReady={() => setWebSdkLoaded(true)}
        onError={() => setError("Could not load the DigitalPersona browser client library.")}
      />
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
