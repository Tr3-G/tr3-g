"use client"

import * as React from "react"
import { AlertTriangle, CheckCircle2, Loader2, ShieldAlert, X } from "lucide-react"

interface ConfirmModalProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "primary" | "danger" | "warning"
  loading?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  React.useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open, loading, onCancel])

  if (!open) return null

  const iconBg =
    variant === "danger"
      ? "bg-red-500/15 border-red-500/30 text-red-400"
      : variant === "warning"
      ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
      : "bg-[var(--brass)]/15 border-[var(--brass)]/30 text-[var(--brass)]"

  const confirmBtn =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-500 text-white"
      : variant === "warning"
      ? "bg-amber-500 hover:bg-amber-400 text-black"
      : "bg-[var(--brass)] hover:opacity-90 text-black"

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border rule-strong bg-[var(--surface)] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${iconBg}`}>
              {variant === "danger" ? (
                <ShieldAlert className="h-5 w-5" />
              ) : variant === "warning" ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--ink)]">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted-custom)] font-mono">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded p-1 text-[var(--muted-custom)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] disabled:opacity-50"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t rule pt-4">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-md border rule bg-[var(--surface-2)] px-4 py-2 font-mono text-xs text-[var(--ink)] hover:border-[var(--brass)] transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 font-mono text-xs font-bold transition-all disabled:opacity-50 ${confirmBtn}`}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{loading ? "Processing..." : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
