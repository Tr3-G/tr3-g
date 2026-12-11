"use client"

import * as React from "react"

export function SignaturePad({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (signature: string) => void
  label: string
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const drawing = React.useRef(false)
  const hasInk = React.useRef(Boolean(value))

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext("2d")
    if (!context) return
    const rect = canvas.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(rect.width * ratio))
    canvas.height = Math.max(1, Math.round(rect.height * ratio))
    context.scale(ratio, ratio)
    context.lineWidth = 2.2
    context.lineCap = "round"
    context.lineJoin = "round"
    context.strokeStyle = "#10233f"
    if (value) {
      const image = new Image()
      image.onload = () => context.drawImage(image, 0, 0, rect.width, rect.height)
      image.src = value
      hasInk.current = true
    }
  }, [])

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget
    canvas.setPointerCapture(event.pointerId)
    const context = canvas.getContext("2d")
    if (!context) return
    const p = point(event)
    context.beginPath()
    context.moveTo(p.x, p.y)
    drawing.current = true
  }

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const context = event.currentTarget.getContext("2d")
    if (!context) return
    const p = point(event)
    context.lineTo(p.x, p.y)
    context.stroke()
    hasInk.current = true
  }

  const finish = () => {
    if (!drawing.current) return
    drawing.current = false
    const canvas = canvasRef.current
    if (canvas && hasInk.current) onChange(canvas.toDataURL("image/png"))
  }

  const clear = () => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    hasInk.current = false
    onChange("")
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="font-mono text-xs font-semibold text-[var(--ink)]">{label}</label>
        <button type="button" onClick={clear} className="font-mono text-[10px] text-[var(--muted-custom)] hover:text-[var(--brass)]">Clear</button>
      </div>
      <canvas
        ref={canvasRef}
        aria-label={label}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        className="h-32 w-full touch-none rounded-md border border-dashed border-[var(--muted-custom)]/50 bg-white"
      />
      <p className="mt-1 font-mono text-[10px] text-[var(--muted-custom)]">Sign in the box using touch, mouse, or stylus.</p>
    </div>
  )
}
