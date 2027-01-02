"use client"

import * as React from "react"
import Script from "next/script"

export type DigitalPersonaDevices = typeof import("@digitalpersona/devices")
export type DigitalPersonaFingerprintReader = import("@digitalpersona/devices").FingerprintReader

declare global {
  interface Window {
    dp?: {
      devices?: DigitalPersonaDevices
    }
  }
}

export default function DigitalPersonaDeviceScripts({
  onReady,
  onError,
}: {
  onReady: () => void
  onError: () => void
}) {
  const [coreReady, setCoreReady] = React.useState(false)
  const [webSdkReady, setWebSdkReady] = React.useState(false)

  return (
    <>
      <Script
        src="https://unpkg.com/@digitalpersona/core@0.2.6/dist/es5.bundles/index.umd.js"
        strategy="afterInteractive"
        onReady={() => setCoreReady(true)}
        onError={onError}
      />
      {coreReady && (
        <Script
          src="https://unpkg.com/@digitalpersona/websdk@1.1.1/dist/websdk.client.ui.js"
          strategy="afterInteractive"
          onReady={() => setWebSdkReady(true)}
          onError={onError}
        />
      )}
      {webSdkReady && (
        <Script
          src="https://unpkg.com/@digitalpersona/devices@0.2.6/dist/es5.bundles/index.umd.js"
          strategy="afterInteractive"
          onReady={onReady}
          onError={onError}
        />
      )}
    </>
  )
}
