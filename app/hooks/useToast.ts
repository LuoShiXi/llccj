'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastItem {
  id: number
  message: string
  type: ToastType
}

/**
 * 轻量 Toast 队列。最多同时展示 4 条，新的会把最旧的挤掉。
 */
export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())
  const idRef = useRef(0)

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback((
    message: string,
    type: ToastType = 'info',
    duration = 3600
  ) => {
    if (!message) return

    const id = idRef.current + 1
    idRef.current = id

    setToasts((prev) => [...prev.slice(-3), { id, message, type }])

    if (duration > 0) {
      const timer = setTimeout(() => dismiss(id), duration)
      timersRef.current.set(id, timer)
    }
  }, [dismiss])

  const success = useCallback(
    (message: string, duration?: number) => show(message, 'success', duration),
    [show]
  )

  const error = useCallback(
    (message: string, duration?: number) => show(message, 'error', duration),
    [show]
  )

  const warning = useCallback(
    (message: string, duration?: number) => show(message, 'warning', duration),
    [show]
  )

  const info = useCallback(
    (message: string, duration?: number) => show(message, 'info', duration),
    [show]
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  return { toasts, show, dismiss, success, error, warning, info }
}
