import React from "react"
import AspectRatioSelector from "./AspectRatioSelector"
import { Button } from "./ui/Button"
import { Download } from "lucide-react"

/**
 * 画布工具栏组件
 * @param {Object} props - 组件属性
 * @param {string} props.aspectRatio - 当前画布比例
 * @param {Function} props.onAspectRatioChange - 比例改变回调函数
 * @param {Array} props.aspectRatioOptions - 比例选项数组
 * @param {boolean} props.previewMode - 是否为预览模式
 * @param {boolean} props.showDownload - 是否显示下载按钮
 * @param {number} props.exportResolution - 导出清晰度倍数
 * @param {Function} props.onExportResolutionChange - 清晰度改变回调函数
 * @param {Function} props.onDownload - 下载回调函数
 */
export default function CanvasToolbar({
  aspectRatio,
  onAspectRatioChange,
  aspectRatioOptions,
  previewMode,
  showDownload,
  exportResolution,
  onExportResolutionChange,
  onDownload,
}) {
  return (
    <div className="flex items-center justify-between px-2 sm:px-3 py-2 border-b border-gray-200 dark:border-gray-700 gap-2 transition-colors">
      <div className="flex-shrink-0">
        <AspectRatioSelector
          aspectRatio={aspectRatio}
          onAspectRatioChange={onAspectRatioChange}
          aspectRatioOptions={aspectRatioOptions}
          previewMode={previewMode}
        />
      </div>
      {!previewMode && showDownload && onDownload && (
        <div className="flex items-center gap-2 flex-wrap flex-shrink-0 w-auto">
          {/* 清晰度选择器 */}
          <select
            value={exportResolution}
            onChange={(e) => onExportResolutionChange && onExportResolutionChange(Number(e.target.value))}
            className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#111111] text-gray-900 dark:text-gray-100 hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all flex-shrink-0"
            title="选择导出清晰度"
          >
            <option value={1}>标准 (1x)</option>
            <option value={2}>高清 (2x)</option>
            <option value={4}>超高清 (4x)</option>
            <option value={6}>极高清 (6x)</option>
            <option value={8}>打印级 (8x)</option>
          </select>
          <Button
            onClick={onDownload}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold rounded-lg flex-shrink-0"
            disabled={!showDownload}
          >
            <Download size={16} className="flex-shrink-0" />
            <span className="hidden sm:inline">下载高清作品</span>
            <span className="sm:hidden">下载</span>
          </Button>
        </div>
      )}
    </div>
  )
}

