'use client'

import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import type { ToastItem, ToastType } from '~/hooks/useToast'

interface ToastViewportProps {
  toasts: ToastItem[]
  onDismiss: (id: number) => void
}

const palette: Record<ToastType, string> = {
  success:
    'border-emerald-200 bg-white/95 text-slate-800 dark:border-emerald-500/30 dark:bg-zinc-900/95 dark:text-slate-100',
  error:
    'border-red-200 bg-white/95 text-slate-800 dark:border-red-500/30 dark:bg-zinc-900/95 dark:text-slate-100',
  warning:
    'border-amber-200 bg-white/95 text-slate-800 dark:border-amber-500/30 dark:bg-zinc-900/95 dark:text-slate-100',
  info:
    'border-blue-200 bg-white/95 text-slate-800 dark:border-blue-500/30 dark:bg-zinc-900/95 dark:text-slate-100',
}

function ToastIcon({ type }: { type: ToastType }) {
  if (type === 'success') {
    return <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
  }
  if (type === 'error') {
    return <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
  }
  if (type === 'warning') {
    return <TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber-500" aria-hidden="true" />
  }
  return <Info size={18} className="mt-0.5 shrink-0 text-blue-500" aria-hidden="true" />
}

export default function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (toasts.length === 0) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-20 z-[1200] flex flex-col items-center gap-2 px-4"
      role="region"
      aria-label="通知"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-slate-900/10 backdrop-blur animate-toast-in ${palette[toast.type]}`}
        >
          <ToastIcon type={toast.type} />

          <p className="flex-1 text-sm font-medium leading-5">{toast.message}</p>

          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 dark:hover:text-slate-200"
            aria-label="关闭通知"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}
