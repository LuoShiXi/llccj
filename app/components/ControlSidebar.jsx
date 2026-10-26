"use client"

import { useState, useRef, useEffect } from "react"
import {
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Palette,
  Magnet,
  Grid3x3,
  Download,
  ImageIcon,
  X,
  Upload,
  Maximize2,
  MoveHorizontal,
  Type, // Add Type icon
  Plus,
  Trash
} from "lucide-react"

/**
 * PC端固定侧边栏控制面板组件
 * 每个功能块可以单独展开/收起，默认收起
 */
export default function ControlSidebar({
  // 背景设置
  backgroundColor = "transparent",
  backgroundImage = null,
  backgroundImageScale = 1.0,
  backgroundImageOpacity = 1.0,
  onBackgroundColorChange,
  onBackgroundImageChange,
  onBackgroundImageScaleChange,
  onBackgroundImageOpacityChange,

  // 磁性吸附
  magneticSnapEnabled = true,
  magneticSnapDistance = 10,
  onMagneticSnapToggle,
  onMagneticSnapDistanceChange,

  // 图片间距
  imageSpacing = 0,
  onImageSpacingChange,
  autoArrange = false,
  onAutoArrangeChange,
  columns = 3,
  onColumnsChange,
  rows = null,
  onRowsChange,

  // 下载设置
  exportResolution = 2, // 默认2x原图
  onExportResolutionChange,
  downloadMode = 'canvas',
  onDownloadModeChange,
  onDownload, // 下载回调函数
  downloading = false, // 下载中状态

  // 边框设置
  borderWidth = 0,
  onBorderWidthChange,
  borderColor = '#d1d5db',
  onBorderColorChange,
  borderPosition = 'content',
  onBorderPositionChange,

  // 画布比例设置
  aspectRatio = "1:1",
  onAspectRatioChange,
  aspectRatioOptions = [],
  unrestrictedRatio = false,
  onUnrestrictedRatioChange,

  // 图片操作
  onImageUpload,
  fileInputRef: imageUploadFileInputRef,
  currentImageCount = 0,
  maxImages = 10,

  // 是否显示内部的展开/收起按钮（移动端通过外部控制，不需要内部按钮）
  showToggleButton = true,
  // 是否显示下载按钮（移动端下载按钮在底部工具栏，不需要在面板中显示）
  showDownloadButton = true,
  // 文字相关
  onAddText,
  activeObjectType, // 'text' | null
  activeTextStyle, // { fill, fontSize, ... }
  onUpdateTextStyle, // (style) => void
  onDeleteText, // () => void
}) {
  // 控制侧边栏整体的展开/收起状态，默认展开
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true)

  // 控制各个面板的展开/收起状态，下载和上传默认展开，其他收起
  const [expandedSections, setExpandedSections] = useState({
    ratio: false,
    background: false,
    border: false,
    arrange: false,
    download: true,  // 下载默认展开
    upload: showToggleButton ? true : false,  // PC端上传默认展开，移动端不显示
    text: false,     // 文字面板默认关闭
  })

  // 选中文字时自动展开文字面板
  useEffect(() => {
    if (activeObjectType === 'text') {
      setExpandedSections(prev => ({
        ...prev,
        text: true
      }))
    }
  }, [activeObjectType])

  const fileInputRef = useRef(null) // 用于背景图片上传
  const colorPickerRef = useRef(null)

  // 切换某个面板的展开状态
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  // RGB转Hex
  const rgbToHex = (rgb) => {
    if (rgb === "transparent") return "#f8fafc"
    if (!rgb.startsWith("rgb")) return rgb
    const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)
    if (!match) return "#f8fafc"
    const r = parseInt(match[1])
    const g = parseInt(match[2])
    const b = parseInt(match[3])
    return "#" + [r, g, b].map(x => {
      const hex = x.toString(16)
      return hex.length === 1 ? "0" + hex : hex
    }).join("")
  }

  // Hex转RGB
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null
  }

  return (
    <div className="h-full relative flex items-start">
      {/* 展开/收起按钮 - 放在最上面（仅在需要时显示） */}
      {showToggleButton && (
        <button
          onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
          className="absolute -left-8 top-4 w-8 h-12 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-y border-l border-gray-200 dark:border-gray-700 rounded-l-md transition-all duration-200 flex items-center justify-center z-50 shadow-md"
          style={{
            backdropFilter: 'blur(8px)',
          }}
          aria-label={isSidebarExpanded ? "收起控制面板" : "展开控制面板"}
        >
          {isSidebarExpanded ? (
            <ChevronRight size={18} className="text-gray-600 dark:text-gray-400" />
          ) : (
            <ChevronLeft size={18} className="text-gray-600 dark:text-gray-400" />
          )}
        </button>
      )}

      {/* 控制面板主体 */}
      <div
        className={`h-full bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 border-l-2 border-gray-300 dark:border-gray-700 flex flex-col overflow-hidden transition-all duration-300 shadow-xl ${isSidebarExpanded ? 'w-80' : 'w-0'
          }`}
      >        {/* 滚动内容区 - 只在展开时显示 */}
        {isSidebarExpanded && (
          <div
            className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(156, 163, 175, 0.5) transparent',
              // 移动端：为底部工具栏和safe-area预留空间
              paddingBottom: typeof window !== 'undefined' && window.innerWidth < 1024
                ? 'calc(60px + env(safe-area-inset-bottom))'
                : '1rem',
            }}
          >
            <div className="p-4 space-y-4">

              {/* 上传图片 - 主要操作区域（仅PC端显示） */}
              {showToggleButton && onImageUpload && imageUploadFileInputRef && (
                <div className="rounded-xl border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/30 dark:to-gray-800/50 overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                  <button
                    onClick={() => toggleSection('upload')}
                    className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors border-b border-blue-100 dark:border-blue-800/50"
                    aria-label={expandedSections.upload ? "收起上传图片设置" : "展开上传图片设置"}
                    aria-expanded={expandedSections.upload}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/50">
                        <Upload size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">上传图片</span>
                        <span className="text-xs px-2 py-0.5 bg-blue-200 dark:bg-blue-800 text-blue-700 dark:text-blue-300 rounded-full font-semibold">
                          {currentImageCount}/{maxImages}
                        </span>
                      </div>
                    </div>
                    {expandedSections.upload ? (
                      <ChevronUp size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    ) : (
                      <ChevronDown size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    )}
                  </button>

                  {expandedSections.upload && (
                    <div className="px-4 pb-4 pt-3 space-y-2.5 bg-white/50 dark:bg-gray-800/30">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={onImageUpload}
                        className="hidden"
                        ref={imageUploadFileInputRef}
                        disabled={currentImageCount >= maxImages}
                      />
                      <button
                        onClick={() => imageUploadFileInputRef.current?.click()}
                        disabled={currentImageCount >= maxImages}
                        title="点击选择图片，或拖拽图片到页面任意位置"
                        className={`w-full py-2.5 px-4 mt-2 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-medium ${currentImageCount >= maxImages
                          ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                          : 'bg-blue-500 hover:bg-blue-600 text-white shadow-sm hover:shadow-md'
                          }`}
                      >
                        <Upload size={18} aria-hidden="true" />
                        <span>{currentImageCount >= maxImages ? '已达上限' : '选择图片'}</span>
                      </button>

                      {currentImageCount === 0 && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded px-2.5 py-1.5 text-center">
                          💡 点击选择图片，或直接拖拽图片到页面任意位置
                        </p>
                      )}
                      {currentImageCount > 0 && currentImageCount < maxImages && (
                        <p className="text-[11px] leading-4 text-gray-500 dark:text-gray-400 text-center">
                          也可以直接把图片拖拽到页面任意位置
                        </p>
                      )}
                      {currentImageCount >= maxImages && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded px-2.5 py-1.5 text-center">
                          ⚠️ 已达到最大图片数量
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 下载 - 主要操作区域 */}
              <div className="rounded-xl border-2 border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-white dark:from-green-950/30 dark:to-gray-800/50 overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                <button
                  onClick={() => toggleSection('download')}
                  className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-green-50/50 dark:hover:bg-green-900/20 transition-colors border-b border-green-100 dark:border-green-800/50"
                  aria-label={expandedSections.download ? "收起下载设置" : "展开下载设置"}
                  aria-expanded={expandedSections.download}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-green-100 dark:bg-green-900/50">
                      <Download size={16} className="text-green-600 dark:text-green-400" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">下载</span>
                  </div>
                  {expandedSections.download ? (
                    <ChevronUp size={16} className="text-green-600 dark:text-green-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} className="text-green-600 dark:text-green-400" aria-hidden="true" />
                  )}
                </button>

                {expandedSections.download && (
                  <div className="px-4 pb-4 pt-3 space-y-3 bg-white/50 dark:bg-gray-800/30">
                    {/* 下载方式 */}
                    {!unrestrictedRatio && (
                      <div className="space-y-2 mt-3">
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">下载方式</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onDownloadModeChange?.('canvas')}
                            className={`flex-1 px-3 py-2 text-xs rounded-lg transition-all ${downloadMode === 'canvas'
                              ? 'bg-green-500 text-white font-medium shadow-sm'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                              }`}
                          >
                            画布区域
                          </button>
                          <button
                            onClick={() => onDownloadModeChange?.('content')}
                            className={`flex-1 px-3 py-2 text-xs rounded-lg transition-all ${downloadMode === 'content'
                              ? 'bg-green-500 text-white font-medium shadow-sm'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                              }`}
                          >
                            图片区域
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 清晰度 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">导出清晰度</span>
                        <span className="text-xs font-semibold text-green-600 dark:text-green-400">{exportResolution}x</span>
                      </div>
                      <select
                        value={exportResolution}
                        onChange={(e) => onExportResolutionChange?.(Number(e.target.value))}
                        className="select-sm w-full focus:ring-green-500/50 focus:border-green-500"
                      >
                        <option value={1}>1x 压缩</option>
                        {downloadMode === 'content' ? (
                          <>
                            <option value={2}>2x 原图</option>
                            <option value={3}>3x 高清</option>
                            <option value={4}>4x 超高清</option>
                          </>
                        ) : (
                          <>
                            <option value={2}>2x 原图</option>
                            <option value={3}>3x 高清</option>
                            <option value={4}>4x 超高清</option>
                          </>
                        )}
                      </select>
                    </div>

                    {/* 下载按钮 - 仅在需要时显示 */}
                    {showDownloadButton && (
                      <div className="pt-2">
                        <button
                          onClick={onDownload}
                          disabled={currentImageCount === 0 || downloading}
                          className={`w-full py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-semibold ${currentImageCount === 0 || downloading
                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                            : 'bg-green-500 hover:bg-green-600 text-white shadow-sm hover:shadow-md'
                            }`}
                        >
                          {downloading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                              <span>导出中...</span>
                            </>
                          ) : (
                            <>
                              <Download size={18} />
                              <span>{currentImageCount === 0 ? '请先上传图片' : '下载高清作品'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 文字添加与编辑 */}
              <div className="rounded-xl border-2 border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/30 dark:to-gray-800/50 overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                <button
                  onClick={() => toggleSection('text')}
                  className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors border-b border-indigo-100 dark:border-indigo-800/50"
                  aria-label={expandedSections.text ? "收起文字设置" : "展开文字设置"}
                  aria-expanded={expandedSections.text}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/50">
                      <Type size={16} className="text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">文字</span>
                  </div>
                  {expandedSections.text ? (
                    <ChevronUp size={16} className="text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} className="text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  )}
                </button>

                {expandedSections.text && (
                  <div className="px-4 pb-4 pt-3 space-y-3 bg-white/50 dark:bg-gray-800/30">
                    <button
                      onClick={() => {
                        if (onAddText) onAddText()
                      }}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2 font-medium shadow-sm active:scale-95 transform"
                    >
                      <Plus size={18} />
                      <span>添加文字</span>
                    </button>


                    {activeObjectType === 'text' && (
                      <button
                        onClick={() => {
                          if (onDeleteText) onDeleteText()
                        }}
                        className="w-full py-2 bg-red-50 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg transition-colors flex items-center justify-center gap-2 font-medium shadow-sm text-sm"
                      >
                        <Trash size={16} />
                        <span>删除当前文字</span>
                      </button>
                    )}

                    {activeObjectType === 'text' && activeTextStyle && (
                      <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">颜色</label>
                          <div className="flex flex-wrap gap-2">
                            {['#000000', '#ffffff', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'].map(color => (
                              <button
                                key={color}
                                className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${activeTextStyle.fill === color ? 'border-indigo-600 dark:border-indigo-400 scale-110 shadow-sm' : 'border-transparent'}`}
                                style={{ backgroundColor: color, boxShadow: color === '#ffffff' ? 'inset 0 0 0 1px #e5e7eb' : 'none' }}
                                onClick={() => onUpdateTextStyle && onUpdateTextStyle({ fill: color })}
                                title={color}
                              />
                            ))}
                            <input
                              type="color"
                              className="w-8 h-8 rounded overflow-hidden cursor-pointer"
                              value={activeTextStyle.fill || '#000000'}
                              onChange={(e) => onUpdateTextStyle && onUpdateTextStyle({ fill: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">大小</label>
                            <span className="text-xs text-gray-500">{activeTextStyle.fontSize || 40}px</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="200"
                            value={activeTextStyle.fontSize || 40}
                            onChange={(e) => onUpdateTextStyle && onUpdateTextStyle({ fontSize: parseInt(e.target.value) })}
                            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                          />
                        </div>
                      </div>
                    )}
                    {activeObjectType !== 'text' && (
                      <p className="text-sm text-gray-500 text-center italic py-2">
                        选中文字可编辑样式
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* 分隔线 - 画布设置区域 */}
              <div className="pt-2 pb-1">
                <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent"></div>
                <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mt-2 px-2">画布设置</div>
              </div>

              {/* 画布比例 */}
              {onAspectRatioChange && aspectRatioOptions && aspectRatioOptions.length > 0 && (
                <div className="rounded-xl border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50/50 to-white dark:from-purple-950/20 dark:to-gray-800/50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <button
                    onClick={() => toggleSection('ratio')}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-purple-50/50 dark:hover:bg-purple-900/20 transition-colors"
                    aria-label={expandedSections.ratio ? "收起画布比例设置" : "展开画布比例设置"}
                    aria-expanded={expandedSections.ratio}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/50">
                        <Maximize2 size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">画布比例</span>
                    </div>
                    {expandedSections.ratio ? (
                      <ChevronUp size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                    ) : (
                      <ChevronDown size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                    )}
                  </button>

                  {expandedSections.ratio && (
                    <div className="px-4 pb-4 pt-3 space-y-3 bg-white/50 dark:bg-gray-800/30">
                      {/* 不限制比例开关 */}
                      <div className="flex items-center justify-between pt-3">
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300">不限制比例</label>
                        <button
                          onClick={() => {
                            const newValue = !unrestrictedRatio;
                            onUnrestrictedRatioChange?.(newValue);
                            if (newValue && onDownloadModeChange) {
                              onDownloadModeChange('content');
                            }
                          }}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${unrestrictedRatio ? "bg-purple-500 dark:bg-purple-600" : "bg-gray-300 dark:bg-gray-600"
                            }`}
                        >
                          <span className={`inline-block h-4 w-4 rounded-full transform bg-white transition-transform ${unrestrictedRatio ? "translate-x-5" : "translate-x-0.5"
                            }`} />
                        </button>
                      </div>

                      {/* 画布比例选择 */}
                      <div className="space-y-2">
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">比例设置</span>
                        <select
                          value={aspectRatio}
                          onChange={(e) => onAspectRatioChange(e.target.value)}
                          disabled={unrestrictedRatio}
                          className={`select-sm w-full focus:ring-purple-500/50 focus:border-purple-500 ${unrestrictedRatio ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                        >
                          {aspectRatioOptions.map((option) => (
                            <option key={option.key} value={option.key}>{option.label}</option>
                          ))}
                        </select>
                        {unrestrictedRatio && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded px-2.5 py-1.5">
                            💡 画布将铺满可见区域并支持滚动
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 背景设置 */}
              <div className="rounded-xl border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50/50 to-white dark:from-purple-950/20 dark:to-gray-800/50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <button
                  onClick={() => toggleSection('background')}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-purple-50/50 dark:hover:bg-purple-900/20 transition-colors"
                  aria-label={expandedSections.background ? "收起画布背景设置" : "展开画布背景设置"}
                  aria-expanded={expandedSections.background}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/50">
                      <Palette size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">画布背景</span>
                  </div>
                  {expandedSections.background ? (
                    <ChevronUp size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                  )}
                </button>

                {expandedSections.background && (
                  <div className="px-4 pb-4 pt-3 space-y-3 bg-white/50 dark:bg-gray-800/30">
                    {/* 背景颜色 */}
                    <div className="space-y-2 mt-3">
                      <label className="text-xs font-medium text-gray-700 dark:text-gray-300">背景颜色</label>
                      <div className="flex items-center gap-2">
                        <div
                          className="flex-1 h-10 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center relative overflow-hidden cursor-pointer"
                          style={{
                            backgroundColor: backgroundColor === "transparent" ? "transparent" : backgroundColor,
                            backgroundImage: backgroundColor === "transparent"
                              ? "linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)"
                              : "none",
                            backgroundSize: backgroundColor === "transparent" ? "8px 8px" : "auto",
                            backgroundPosition: backgroundColor === "transparent" ? "0 0, 0 4px, 4px -4px, -4px 0px" : "0 0",
                            pointerEvents: backgroundImage ? 'none' : 'auto',
                          }}
                          onClick={() => !backgroundImage && colorPickerRef.current?.click()}
                        >
                          {backgroundColor === "transparent" && (
                            <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">透明</span>
                          )}
                          <input
                            ref={colorPickerRef}
                            type="color"
                            value={backgroundColor === "transparent" ? "#f8fafc" : rgbToHex(backgroundColor)}
                            onChange={(e) => {
                              const hex = e.target.value
                              const rgb = hexToRgb(hex)
                              if (rgb) {
                                onBackgroundColorChange(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)
                              }
                            }}
                            disabled={!!backgroundImage}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </div>
                        <button
                          onClick={() => onBackgroundColorChange(backgroundColor === "transparent" ? "rgb(248, 250, 252)" : "transparent")}
                          disabled={!!backgroundImage}
                          className="px-3 py-2 text-xs rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {backgroundColor === "transparent" ? "恢复" : "透明"}
                        </button>
                      </div>
                    </div>

                    {/* 背景图片 */}
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-700 dark:text-gray-300">背景图片</label>
                      {backgroundImage ? (
                        <div className="space-y-2">
                          <div className="relative">
                            <img src={backgroundImage} alt="拼图背景图片预览" className="w-full h-24 object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
                            <button
                              onClick={() => {
                                onBackgroundImageChange(null)
                                if (backgroundColor === "transparent") {
                                  onBackgroundColorChange("rgb(248, 250, 252)")
                                }
                              }}
                              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white shadow-lg"
                            >
                              <X size={14} />
                            </button>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">缩放</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{backgroundImageScale.toFixed(1)}x</span>
                            </div>
                            <input
                              type="range"
                              min="0.1"
                              max="3.0"
                              step="0.1"
                              value={backgroundImageScale}
                              onChange={(e) => onBackgroundImageScaleChange(parseFloat(e.target.value))}
                              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-orange-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">透明度</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{Math.round(backgroundImageOpacity * 100)}%</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.01"
                              value={backgroundImageOpacity}
                              onChange={(e) => onBackgroundImageOpacityChange(parseFloat(e.target.value))}
                              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-orange-500"
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                const url = URL.createObjectURL(file)
                                onBackgroundImageChange(url)
                                if (backgroundColor === "transparent") {
                                  onBackgroundColorChange("rgb(248, 250, 252)")
                                }
                              }
                              e.target.value = ""
                            }}
                            className="hidden"
                          />
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full py-2 px-3 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 transition-colors flex items-center justify-center gap-2 text-xs font-medium"
                          >
                            <ImageIcon size={16} />
                            上传背景图片
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* 边框设置 */}
              <div className="rounded-xl border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50/50 to-white dark:from-purple-950/20 dark:to-gray-800/50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <button
                  onClick={() => toggleSection('border')}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-purple-50/50 dark:hover:bg-purple-900/20 transition-colors"
                  aria-label={expandedSections.border ? "收起边框设置" : "展开边框设置"}
                  aria-expanded={expandedSections.border}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
                      <div className="w-3 h-3 rounded border-2 border-purple-600 dark:border-purple-400" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">边框设置</span>
                  </div>
                  {expandedSections.border ? (
                    <ChevronUp size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />
                  )}
                </button>

                {expandedSections.border && (
                  <div className="px-4 pb-4 pt-3 space-y-3 bg-white/50 dark:bg-gray-800/30">
                    <div className="space-y-2 mt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 dark:text-gray-400">边框大小</span>
                        <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{borderWidth}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="50"
                        step="1"
                        value={borderWidth}
                        onChange={(e) => onBorderWidthChange?.(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-orange-500"
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600 dark:text-gray-400">颜色</span>
                        <input
                          type="color"
                          value={borderColor}
                          onChange={(e) => onBorderColorChange?.(e.target.value)}
                          className="w-12 h-8 rounded border border-gray-200 dark:border-gray-700 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={borderColor}
                          onChange={(e) => onBorderColorChange?.(e.target.value)}
                          className="flex-1 px-2 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      {/* 边框位置 */}
                      <div className="space-y-2 pt-2">
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300">边框位置</label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              if (downloadMode !== 'content') {
                                onBorderPositionChange?.('canvas')
                              }
                            }}
                            disabled={downloadMode === 'content'}
                            className={`flex-1 px-3 py-2 text-xs rounded-lg transition-all relative ${downloadMode === 'content'
                              ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                              : borderPosition === 'canvas'
                                ? 'bg-purple-500 dark:bg-purple-600 text-white font-medium shadow-sm'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                              }`}
                            title={downloadMode === 'content' ? '图片区域下载方式时，边框位置必须与下载方式一致' : '画布边界'}
                          >
                            画布边界
                          </button>
                          <button
                            onClick={() => onBorderPositionChange?.('content')}
                            className={`flex-1 px-3 py-2 text-xs rounded-lg transition-all ${borderPosition === 'content'
                              ? 'bg-purple-500 dark:bg-purple-600 text-white font-medium shadow-sm'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                              }`}
                          >
                            图片边界
                          </button>
                        </div>
                        {downloadMode === 'content' && (
                          <div className="mt-2 px-2 py-1.5 rounded-md bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700/50">
                            <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed flex items-start gap-1.5">
                              <span className="flex-shrink-0">⚠️</span>
                              <span>图片区域下载方式时，边框位置必须与下载方式一致，无法切换到画布边界</span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 分隔线 - 布局设置区域 */}
              {currentImageCount >= 2 && (
                <>
                  <div className="pt-2 pb-1">
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent"></div>
                    <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mt-2 px-2">布局设置</div>
                  </div>
                </>
              )}

              {/* 排列&间距 - 仅当图片数量 >= 2 时显示 */}
              {currentImageCount >= 2 && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50/50 to-white dark:from-amber-950/20 dark:to-gray-800/50 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <button
                    onClick={() => toggleSection('arrange')}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-amber-50/50 dark:hover:bg-amber-900/20 transition-colors"
                    aria-label={expandedSections.arrange ? "收起排列和间距设置" : "展开排列和间距设置"}
                    aria-expanded={expandedSections.arrange}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center gap-1">
                        <Grid3x3 size={14} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                        <MoveHorizontal size={14} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">排列&间距</span>
                    </div>
                    {expandedSections.arrange ? (
                      <ChevronUp size={16} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    ) : (
                      <ChevronDown size={16} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    )}
                  </button>

                  {expandedSections.arrange && (
                    <div className="px-4 pb-4 pt-3 space-y-3 bg-white/50 dark:bg-gray-800/30">
                      {/* 图片间距设置 */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">图片间距</span>
                          <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{imageSpacing}px</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="20"
                          step="1"
                          value={imageSpacing}
                          onChange={(e) => {
                            const newSpacing = Number(e.target.value)
                            onImageSpacingChange(newSpacing)
                          }}
                          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-orange-500"
                        />
                      </div>

                      {/* 分隔线 */}
                      <div className="h-px bg-gray-200 dark:bg-gray-700 my-2"></div>

                      {/* 自动排列设置 */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">启用排列</span>
                        <button
                          onClick={() => onAutoArrangeChange?.(!autoArrange)}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${autoArrange ? 'bg-amber-500 dark:bg-amber-600' : 'bg-gray-300 dark:bg-gray-600'
                            }`}
                        >
                          <span className={`inline-block h-4 w-4 rounded-full transform bg-white transition-transform ${autoArrange ? 'translate-x-5' : 'translate-x-0.5'
                            }`} />
                        </button>
                      </div>

                      {autoArrange && (
                        <>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">列数</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{columns}</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="10"
                              step="1"
                              value={columns}
                              onChange={(e) => onColumnsChange?.(Number(e.target.value))}
                              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-orange-500"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">行数</span>
                              <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                                {rows === null ? '自动' : rows}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min="1"
                                max="10"
                                step="1"
                                value={rows === null ? 1 : rows}
                                onChange={(e) => onRowsChange?.(Number(e.target.value))}
                                className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-orange-500"
                              />
                              <button
                                onClick={() => onRowsChange?.(null)}
                                className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${rows === null
                                  ? 'bg-amber-500 dark:bg-amber-600 text-white'
                                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                  }`}
                              >
                                自动
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </div >
  )
}
