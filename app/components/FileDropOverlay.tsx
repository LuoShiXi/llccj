'use client'

import { UploadCloud } from 'lucide-react'

interface FileDropOverlayProps {
  visible: boolean
  count: number
  maxImages: number
}

export default function FileDropOverlay({
  visible,
  count,
  maxImages,
}: FileDropOverlayProps) {
  if (!visible) return null

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1100] flex items-center justify-center bg-slate-950/55 p-6 backdrop-blur-sm animate-file-drop-overlay"
      role="status"
      aria-live="polite"
    >
      <div className="flex w-full max-w-md flex-col items-center rounded-3xl border-2 border-dashed border-blue-400 bg-white/95 px-8 py-10 text-center shadow-2xl shadow-blue-950/20 animate-file-drop-card dark:border-blue-500 dark:bg-zinc-900/95">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500 text-white shadow-lg shadow-blue-500/30">
          <UploadCloud size={30} strokeWidth={1.8} aria-hidden="true" />
        </div>

        <p className="text-xl font-bold text-slate-900 dark:text-white">
          {count > 0 ? `松开鼠标添加 ${count} 张图片` : '松开鼠标添加图片'}
        </p>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          支持 JPG / PNG / WebP / GIF / AVIF / BMP
        </p>

        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          单张最大 30MB · 最多 {maxImages} 张
        </p>
      </div>
    </div>
  )
}
