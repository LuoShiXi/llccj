import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Loader2 } from 'lucide-react'

interface LoadingOverlayProps {
  isVisible: boolean
  message?: string
}

export default function LoadingOverlay({ isVisible, message = 'Processing...' }: LoadingOverlayProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  if (!mounted || !isVisible) return null

  // 使用 Portal 渲染到 body，确保不受父级样式（如 overflow, transform, z-index）影响
  // 这是全屏遮罩最可靠的方式
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-4 max-w-sm mx-4 animate-in zoom-in-95 duration-200">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
          <Loader2 className="w-12 h-12 text-blue-600 dark:text-blue-400 animate-spin relative z-10" />
        </div>
        <p className="text-lg font-medium text-gray-900 dark:text-gray-100 text-center animate-pulse">
          {message}
        </p>
      </div>
    </div>,
    document.body
  )
}
