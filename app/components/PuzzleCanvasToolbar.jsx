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
 * @param {Object} props.customCanvasSize - 自定义画布像素 { width: number | null, height: number | null }
 */
export default function PuzzleCanvasToolbar({
  previewMode,
  imagesCount,
  exportResolution,
  onExportResolutionChange,
  onDownload,
  customCanvasSize = { width: null, height: null },
}) {
  if (previewMode || imagesCount === 0) {
    return null
  }

  // 判断是否启用了自定义像素
  const isCustomSizeEnabled = customCanvasSize && customCanvasSize.width !== null && customCanvasSize.width !== undefined && customCanvasSize.height !== null && customCanvasSize.height !== undefined

  return (
    <div className="absolute top-0 right-0 z-50" style={{ marginRight: '80px' }}>
      <div className="inline-flex items-center justify-end px-2 sm:px-3 py-2.5 border-b border-gray-200/50 dark:border-gray-700/50 bg-white/50 dark:bg-[#0a0a0a]/50 backdrop-blur-sm gap-2 transition-colors">
        <div className="flex items-center gap-2 flex-wrap flex-shrink-0 w-auto">
          {/* 清晰度选择器 */}
          {onExportResolutionChange && (
            <select
              value={exportResolution}
              onChange={(e) => {
                if (!isCustomSizeEnabled) {
                  onExportResolutionChange(Number(e.target.value))
                }
              }}
              disabled={isCustomSizeEnabled}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#111111] text-gray-900 dark:text-gray-100 hover:border-green-400 dark:hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all flex-shrink-0 shadow-sm hover:shadow-md ${
                isCustomSizeEnabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              title={isCustomSizeEnabled ? "自定义像素模式下，清晰度选项已禁用" : "选择导出清晰度"}
            >
              <option value={1}>标准 (1x)</option>
              <option value={2}>高清 (2x)</option>
              <option value={4}>超高清 (4x)</option>
            </select>
          )}
          {/* 下载按钮 */}
          {onDownload && (
            <button
              onClick={onDownload}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold rounded-lg flex-shrink-0 transform hover:scale-105 active:scale-95"
            >
              <Download size={16} className="flex-shrink-0" />
              <span className="hidden sm:inline">下载高清作品</span>
              <span className="sm:hidden">下载</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

