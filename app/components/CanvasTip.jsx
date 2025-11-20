import React from "react"
import { X } from "lucide-react"

/**
 * 画布提示信息组件
 * @param {Object} props - 组件属性
 * @param {boolean} props.show - 是否显示提示
 * @param {Function} props.onClose - 关闭提示的回调函数
 * @param {boolean} props.previewMode - 是否为预览模式
 */
export default function CanvasTip({ show, onClose, previewMode }) {
  if (previewMode || !show) return null

  return (
    <div className="absolute bottom-2 sm:bottom-2 top-2 sm:top-auto left-1/2 -translate-x-1/2 z-10">
      <div className="bg-white/90 dark:bg-[#111111]/90 backdrop-blur-sm border border-blue-200 dark:border-blue-700 rounded-full px-4 py-2 shadow-lg transition-colors">
        <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
          <span>💡</span>
          <span className="hidden sm:inline text-nowrap">选中图片到画布 • 缩放旋转调整 • 双击图片裁剪</span>
          <span className="sm:hidden text-nowrap">拖动 • 缩放 • 双击裁剪</span>
          <button
            onClick={onClose}
            className="ml-1 p-0.5 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-full transition-colors flex-shrink-0"
            aria-label="关闭提示"
          >
            <X size={14} className="text-blue-600 dark:text-blue-400" />
          </button>
        </div>
      </div>
    </div>
  )
}

