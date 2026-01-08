"use client"

import React from "react"
import { Rows, Columns, Download, Loader2, Image as ImageIcon, FileImage } from "lucide-react"

/**
 * 拼接工具栏
 * 
 * @param {Object} props
 * @param {string} props.direction - 'vertical' | 'horizontal'
 * @param {Function} props.onDirectionChange
 * @param {number} props.spacing
 * @param {Function} props.onSpacingChange
 * @param {Function} props.onExport
 * @param {boolean} props.isExporting
 * @param {number} props.exportResolution
 * @param {Function} props.onExportResolutionChange
 * @param {string} props.exportFormat
 * @param {Function} props.onExportFormatChange
 * @param {number} props.exportQuality
 * @param {Function} props.onExportQualityChange
 * @param {boolean} props.isMobile
 * @param {boolean} props.hasImages
 */
export default function StitchToolbar({
  direction,
  onDirectionChange,
  spacing,
  onSpacingChange,
  onExport,
  isExporting,
  exportResolution,
  onExportResolutionChange,
  exportFormat = 'jpeg',
  onExportFormatChange,
  exportQuality = 0.8,
  onExportQualityChange,
  isMobile = false,
  hasImages = false,
}) {
  return (
    <div className={`
      ${isMobile
        ? 'fixed bottom-4 left-1/2 -translate-x-1/2 w-[98%] z-50 py-2.5'
        : 'absolute top-6 left-1/2 -translate-x-1/2 z-40 py-2.5'}
      bg-white/95 dark:bg-gray-800/95 backdrop-blur-md px-3 lg:px-6 rounded-[2rem] shadow-2xl 
      border border-gray-200 dark:border-gray-700 flex items-center gap-2 lg:gap-6 transition-all
    `}>
      {/* 拼图方向 */}
      <div className="flex bg-gray-100/80 dark:bg-gray-700/50 p-1 rounded-2xl shrink-0">
        <button
          onClick={() => onDirectionChange('vertical')}
          className={`p-2 lg:px-4 lg:py-2 rounded-xl flex items-center gap-2 transition-all ${direction === 'vertical'
            ? 'bg-white dark:bg-gray-600 shadow-md text-blue-600 dark:text-blue-400'
            : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          title="纵向拼接"
        >
          <Rows size={isMobile ? 16 : 16} />
          {!isMobile && <span className="text-sm font-semibold">纵向</span>}
        </button>
        <button
          onClick={() => onDirectionChange('horizontal')}
          className={`p-2 lg:px-4 lg:py-2 rounded-xl flex items-center gap-2 transition-all ${direction === 'horizontal'
            ? 'bg-white dark:bg-gray-600 shadow-md text-blue-600 dark:text-blue-400'
            : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          title="横向拼接"
        >
          <Columns size={isMobile ? 16 : 16} />
          {!isMobile && <span className="text-sm font-semibold">横向</span>}
        </button>
      </div>

      <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-gray-700 shrink-0" />

      {/* 间距控制 */}
      <div className={`flex items-center gap-1 lg:gap-4 ${isMobile ? 'flex-1 min-w-0 mx-1' : ''}`}>
        {!isMobile && <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">间距</span>}
        <div className="flex-1 flex items-center gap-1 lg:gap-3">
          <input
            type="range"
            min="0"
            max="1000"
            value={spacing}
            onChange={(e) => onSpacingChange(parseInt(e.target.value))}
            className="w-full lg:w-32 accent-blue-500 cursor-pointer h-1.5 lg:h-2"
          />
          {!isMobile && <span className="text-[10px] lg:text-xs font-bold font-mono text-gray-400 w-8 shrink-0">{spacing}px</span>}
        </div>
      </div>

      <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 shrink-0" />

      {/* 导出详情面板 */}
      <div className="flex items-center gap-1 lg:gap-2 shrink-0 pr-1 lg:pr-0">
        {/* 倍率选择器 (Desktop only) */}
        {!isMobile && (
          <div className="flex flex-col gap-1 pr-1">
            <span className="text-[9px] font-bold text-gray-400 leading-none ml-1">分辨率</span>
            <div className="flex bg-gray-100/80 dark:bg-gray-700/50 p-1 rounded-xl gap-0.5">
              {[1, 2, 4].map((res) => (
                <button
                  key={res}
                  onClick={() => onExportResolutionChange(res)}
                  className={`px-2 py-1 rounded-lg text-[10px] lg:text-xs font-bold transition-all ${exportResolution === res
                    ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                    }`}
                >
                  {(res * 0.5).toFixed(1)}x
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 格式选择器 */}
        <div className="flex flex-col gap-1 px-1">
          <span className="text-[9px] font-bold text-gray-400 leading-none ml-1">格式</span>
          <div className="flex bg-gray-100/80 dark:bg-gray-700/50 p-1 rounded-xl shrink-0">
            <button
              onClick={() => onExportFormatChange('png')}
              className={`px-2 lg:px-3 py-1.5 rounded-lg text-[10px] lg:text-xs font-bold flex items-center gap-1 transition-all ${exportFormat === 'png'
                ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
            >
              <FileImage size={14} className="hidden lg:block" />
              PNG
            </button>
            <button
              onClick={() => onExportFormatChange('jpeg')}
              className={`px-2 lg:px-3 py-1.5 rounded-lg text-[10px] lg:text-xs font-bold flex items-center gap-1 transition-all ${exportFormat === 'jpeg'
                ? 'bg-white dark:bg-gray-600 text-orange-600 dark:text-orange-400 shadow-sm'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
            >
              <ImageIcon size={14} className="hidden lg:block" />
              JPG
            </button>
          </div>
        </div>

        {/* 质量控制 (Only for JPEG, Desktop only) */}
        {exportFormat === 'jpeg' && !isMobile && (
          <div className="flex items-center gap-2 pl-3 animate-in fade-in slide-in-from-left-2 duration-300 border-l border-gray-100 dark:border-gray-700 ml-1 pr-2">
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-bold text-gray-400 leading-none">质量</span>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={exportQuality}
                onChange={(e) => onExportQualityChange(parseFloat(e.target.value))}
                className="w-16 lg:w-20 accent-orange-500 cursor-pointer h-1"
              />
            </div>
            <span className="text-[10px] font-bold font-mono text-orange-500 w-8">{Math.round(exportQuality * 100)}%</span>
          </div>
        )}

        {/* 下载按钮 - 仅在有图片时显示 */}
        {hasImages && (
          <button
            onClick={onExport}
            disabled={isExporting}
            className="bg-blue-600 hover:bg-blue-700 text-white p-2 lg:px-6 lg:py-2.5 rounded-xl lg:rounded-2xl flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 ml-1 group"
          >
            {isExporting ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <Download size={18} className="lg:group-hover:-translate-y-0.5 transition-transform" />
            )}
            {!isMobile && <span className="text-sm lg:text-base font-bold">{isExporting ? '导出中...' : '立即下载'}</span>}
          </button>
        )}
      </div>
    </div>
  )
}
