import React from "react"
import { Download } from "lucide-react"

/**
 * 拼图画布工具栏组件（简化版，用于 PuzzleCanvas）
 * @param {Object} props - 组件属性
 * @param {boolean} props.previewMode - 是否为预览模式
 * @param {number} props.imagesCount - 图片数量
 * @param {number} props.exportResolution - 导出清晰度倍数
 * @param {Function} props.onExportResolutionChange - 清晰度改变回调函数
 * @param {Function} props.onDownload - 下载回调函数
 */
export default function PuzzleCanvasToolbar({
  previewMode,
  imagesCount,
  exportResolution,
  onExportResolutionChange,
  onDownload,
}) {
  if (previewMode || imagesCount === 0) {
    return null
  }

  return (
    <div className="absolute top-0 right-0 z-50" style={{ marginRight: '80px' }}>
      <div className="inline-flex items-center justify-end px-2 sm:px-3 py-2.5 border-b border-gray-200/50 dark:border-gray-700/50 bg-white/50 dark:bg-[#0a0a0a]/50 backdrop-blur-sm gap-2 transition-colors">
        <div className="flex items-center gap-2 flex-wrap flex-shrink-0 w-auto">
          {/* 清晰度选择器 */}
          {onExportResolutionChange && (
            <select
              value={exportResolution}
              onChange={(e) => {
                onExportResolutionChange(Number(e.target.value))
              }}
              className="select-sm flex-shrink-0 focus:ring-green-500/50 focus:border-green-500 hover:border-green-400 dark:hover:border-green-500"
              title="选择导出清晰度"
            >
              <option value={1}>1x 压缩</option>
              <option value={2}>2x 原图</option>
              <option value={3}>3x 高清</option>
              <option value={4}>4x 超高清</option>
            </select>
          )}
          {/* 下载按钮 */}
          {onDownload && (
            <button
              onClick={onDownload}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold rounded-lg flex-shrink-0 transform hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="下载高清作品"
            >
              <Download size={16} className="flex-shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">下载高清作品</span>
              <span className="sm:hidden">下载</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

