"use client"

import { useState, useRef, useEffect, memo } from "react"
import { 
  Palette, 
  Magnet, 
  Grid3x3, 
  Download, 
  ImageIcon,
  X,
  Upload,
  Maximize2,
  MoveHorizontal
} from "lucide-react"

/**
 * 悬浮操作栏组件 - 悬浮在画布上方
 * 将设置面板的功能整合进来，分类显示
 */
function FloatingToolbar({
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
  // 边框设置
  borderWidth = 0,
  onBorderWidthChange,
  borderColor = '#d1d5db', // 默认浅灰色
  onBorderColorChange,
  borderPosition = 'content', // 边框位置：'canvas' | 'content'
  onBorderPositionChange,
  
  // 画布比例设置
  aspectRatio = "1:1",
  onAspectRatioChange,
  aspectRatioOptions = [],
  unrestrictedRatio = false,
  onUnrestrictedRatioChange,
  getCanvasSize: _getCanvasSize, // 获取当前画布尺寸的函数
  getContentBounds: _getContentBounds, // 获取图片区域最小尺寸的函数
  getMaxImagePixels: _getMaxImagePixels, // 获取所有图片的最大尺寸值的函数
  
  // 移动端图片操作
  onImageUpload,
  fileInputRef: imageUploadFileInputRef,
  currentImageCount = 0,
  maxImages = 10,
}) {
  const [expandedCategory, setExpandedCategory] = useState(null) // 'background' | 'snap' | 'spacing' | 'arrange' | 'download' | 'ratio' | 'border'
  const fileInputRef = useRef(null) // 用于背景图片上传
  const colorPickerRef = useRef(null)
  const desktopToolbarRef = useRef(null)
  const mobileToolbarRef = useRef(null)
  
  // 检测是否为PC端（非移动端）
  const [isPC, setIsPC] = useState(false)
  useEffect(() => {
    const checkPC = () => {
      setIsPC(window.innerWidth >= 768)
    }
    checkPC()
    window.addEventListener('resize', checkPC)
    return () => window.removeEventListener('resize', checkPC)
  }, [])

  const toggleCategory = (category) => {
    setExpandedCategory(expandedCategory === category ? null : category)
  }

  // 确保 downloadMode 有默认值
  useEffect(() => {
    if (!downloadMode && onDownloadModeChange) {
      onDownloadModeChange('canvas')
    }
  }, [downloadMode, onDownloadModeChange])

  // 可复用的按钮组件 - PC端和移动端共用
  const renderToolbarButtons = (_panelPosition = 'left') => {
    // panelPosition: 'left' 用于PC端和移动端（面板在左侧展开）
    // 使用 bottom-auto top-0 让弹窗从顶部对齐，避免超出上边界
    const panelClass = 'absolute bottom-auto top-0 right-full mr-3 mt-12 w-[calc(100vw-6rem)] max-w-xs overflow-visible'

    return (
      <>
        
        {/* 画布比例 */}
        {onAspectRatioChange && aspectRatioOptions && aspectRatioOptions.length > 0 && (
          <div className="relative flex flex-col items-center gap-0">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleCategory('ratio')
              }}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                expandedCategory === 'ratio'
                  ? 'bg-blue-500/90 text-white'
                  : 'text-blue-600 dark:text-blue-400'
              }`}
              aria-label="设置画布比例"
            >
              <Maximize2 size={22} strokeWidth={2.5} className={expandedCategory === 'ratio' ? 'text-white' : 'text-indigo-400 dark:text-indigo-300'} aria-hidden="true" />
            </button>
            <span className={`text-[10px] -mt-1 text-indigo-400 dark:text-indigo-300`}>比例</span>
            
            {/* 画布比例展开面板 */}
            {expandedCategory === 'ratio' && (
              <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 z-[110] pointer-events-auto`}>
                <div className="space-y-3">
                  {/* 不限制比例开关 - 单独列出 */}
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
                    <label htmlFor="unrestrictedRatio" className="text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                      不限制比例
                    </label>
                    <button
                      id="unrestrictedRatio"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const newValue = !unrestrictedRatio;
                        onUnrestrictedRatioChange?.(newValue);
                        // 开启时，同步设置下载方式为按图片区域下载
                        if (newValue && onDownloadModeChange) {
                          onDownloadModeChange('content');
                        }
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const newValue = !unrestrictedRatio;
                        onUnrestrictedRatioChange?.(newValue);
                        // 开启时，同步设置下载方式为按图片区域下载
                        if (newValue && onDownloadModeChange) {
                          onDownloadModeChange('content');
                        }
                      }}
                      className={`relative inline-flex h-5 w-9 lg:h-6 lg:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 touch-manipulation ${
                        unrestrictedRatio ? "bg-blue-500 dark:bg-blue-600" : "bg-gray-300 dark:bg-[#2a2a2a]"
                      }`}
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                      aria-label={unrestrictedRatio ? "关闭不限制比例模式" : "开启不限制比例模式"}
                      aria-pressed={unrestrictedRatio}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 lg:h-4 lg:w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                          unrestrictedRatio ? "translate-x-5 lg:translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                  
                  {/* 画布比例选择 */}
                <div className="space-y-2">
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">画布比例</span>
                  <select
                    value={aspectRatio}
                    onChange={(e) => {
                      onAspectRatioChange(e.target.value)
                      setTimeout(() => setExpandedCategory(null), 100)
                    }}
                      disabled={unrestrictedRatio}
                      className={`select-sm w-full focus:ring-blue-500/50 focus:border-blue-500 ${
                        unrestrictedRatio ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                  >
                    {aspectRatioOptions.map((option) => (
                      <option key={option.key} value={option.key}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                    {unrestrictedRatio && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded px-2 py-1">
                        💡 已开启不限制比例，画布将铺满可见区域并支持滚动
                      </p>
                    )}
                  </div>
                  
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* 背景设置 */}
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('background')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              expandedCategory === 'background'
                ? 'bg-amber-500/90 text-white'
                : 'text-amber-600 dark:text-amber-400'
            }`}
            aria-label="设置背景颜色和图片"
          >
            <Palette size={22} strokeWidth={2.5} className={expandedCategory === 'background' ? 'text-white' : 'text-amber-500 dark:text-amber-400'} aria-hidden="true" />
          </button>
          <span className={`text-[10px] -mt-1 text-amber-500 dark:text-amber-400`}>背景</span>
          
          {/* 背景设置展开面板 */}
          {expandedCategory === 'background' && (
            <div className={`expanded-panel ${panelClass} w-80 max-w-sm overflow-visible bg-white/95 dark:bg-[#2d1b1b]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-amber-200/60 dark:border-amber-500/40 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                {/* 背景颜色 */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-orange-900 dark:text-orange-100">背景颜色</label>
                  <div className="flex items-center gap-2">
                    <div
                      className="flex-1 h-10 rounded-lg border-2 border-amber-300 dark:border-amber-500/50 flex items-center justify-center relative overflow-hidden cursor-pointer"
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
                        <span className="text-xs text-orange-700 dark:text-orange-300 font-medium">透明</span>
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
                      className="px-3 py-2 text-xs bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-500/50 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 text-orange-800 dark:text-orange-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={backgroundColor === "transparent" ? "恢复背景颜色" : "设置背景为透明"}
                    >
                      {backgroundColor === "transparent" ? "恢复" : "透明"}
                    </button>
                  </div>
                </div>

                {/* 背景图片 */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-orange-900 dark:text-orange-100">背景图片</label>
                  {backgroundImage ? (
                    <div className="space-y-2">
                      <div className="relative">
                        <img src={backgroundImage} alt="拼图背景图片预览" className="w-full h-24 object-cover rounded-lg border border-amber-300 dark:border-amber-500/50" />
                        <button
                          onClick={() => {
                            onBackgroundImageChange(null)
                            if (backgroundColor === "transparent") {
                              onBackgroundColorChange("rgb(248, 250, 252)")
                            }
                          }}
                          className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer"
                          aria-label="删除背景图片"
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-orange-700 dark:text-orange-300">缩放</span>
                          <span className="text-xs font-semibold text-orange-900 dark:text-orange-100">{backgroundImageScale.toFixed(1)}x</span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="3.0"
                          step="0.1"
                          value={backgroundImageScale}
                          onChange={(e) => onBackgroundImageScaleChange(parseFloat(e.target.value))}
                          className="w-full h-2 bg-amber-200 dark:bg-amber-700/50 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-orange-700 dark:text-orange-300">透明度</span>
                          <span className="text-xs font-semibold text-orange-900 dark:text-orange-100">{Math.round(backgroundImageOpacity * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.01"
                          value={backgroundImageOpacity}
                          onChange={(e) => onBackgroundImageOpacityChange(parseFloat(e.target.value))}
                          className="w-full h-2 bg-amber-200 dark:bg-amber-700/50 rounded-lg appearance-none cursor-pointer"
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
                        className="w-full py-2 px-3 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-orange-800 dark:text-orange-200 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs font-medium cursor-pointer"
                        aria-label="上传背景图片"
                      >
                        <ImageIcon size={16} aria-hidden="true" />
                        上传背景图片
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 边框设置 - 单独作为一项 */}
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('border')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              expandedCategory === 'border'
                ? 'bg-purple-500/90 text-white'
                : 'text-purple-600 dark:text-purple-400'
            }`}
            aria-label="设置边框"
          >
            <div className="w-6 h-6 border-2 border-current rounded" style={{ borderWidth: '2px' }} />
          </button>
          <span className={`text-[10px] -mt-1 text-purple-500 dark:text-purple-400`}>边框</span>
          
          {expandedCategory === 'border' && (
            <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#2d1b1b]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-purple-200/60 dark:border-purple-500/40 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-purple-900 dark:text-purple-100">边框设置</span>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-purple-700 dark:text-purple-300">边框大小</span>
                      <span className="text-xs font-medium text-purple-800 dark:text-purple-200">{borderWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="50"
                      step="1"
                      value={borderWidth}
                      onChange={(e) => {
                        e.stopPropagation()
                        onBorderWidthChange?.(Number(e.target.value))
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full h-2 bg-purple-200 dark:bg-purple-700/50 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-purple-700 dark:text-purple-300">边框颜色</span>
                      <input
                        type="color"
                        value={borderColor}
                        onChange={(e) => {
                          e.stopPropagation()
                          onBorderColorChange?.(e.target.value)
                        }}
                        className="w-12 h-8 rounded border border-purple-300 dark:border-purple-500/50 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={borderColor}
                        onChange={(e) => {
                          e.stopPropagation()
                          onBorderColorChange?.(e.target.value)
                        }}
                        className="flex-1 px-2 py-1 text-xs border border-purple-300 dark:border-purple-500/50 rounded bg-white dark:bg-[#2d1b1b] text-purple-900 dark:text-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    {/* 边框位置选择 */}
                    <div className="space-y-1.5 pt-2 border-t border-purple-200 dark:border-purple-500/40">
                      <label className="text-xs font-medium text-purple-900 dark:text-purple-100 block">边框位置</label>
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            if (downloadMode !== 'content') {
                              onBorderPositionChange?.('canvas')
                            }
                          }}
                          onTouchEnd={(e) => {
                            e.stopPropagation()
                            if (downloadMode !== 'content') {
                              onBorderPositionChange?.('canvas')
                            }
                          }}
                          disabled={downloadMode === 'content'}
                          className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-all touch-manipulation relative ${
                            downloadMode === 'content'
                              ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-400 dark:text-purple-500 cursor-not-allowed opacity-50'
                              : borderPosition === 'canvas'
                              ? 'bg-purple-500 text-white font-medium'
                              : 'bg-purple-50 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-900/50'
                          } ${downloadMode !== 'content' ? 'cursor-pointer' : ''}`}
                          aria-label={downloadMode === 'content' ? '图片区域下载方式时，边框位置必须与下载方式一致' : '画布边界'}
                          aria-pressed={borderPosition === 'canvas'}
                          title={downloadMode === 'content' ? '图片区域下载方式时，边框位置必须与下载方式一致' : '画布边界'}
                        >
                          画布边界
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onBorderPositionChange?.('content')
                          }}
                          onTouchEnd={(e) => {
                            e.stopPropagation()
                            onBorderPositionChange?.('content')
                          }}
                          className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-all touch-manipulation ${
                            borderPosition === 'content'
                              ? 'bg-purple-500 text-white font-medium'
                              : 'bg-purple-50 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-900/50'
                          } cursor-pointer`}
                          aria-label="图片边界"
                          aria-pressed={borderPosition === 'content'}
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
              </div>
            </div>
          )}
        </div>

        {/* 间距控制 - 单独作为一项 - 仅当图片数量 >= 2 时显示 */}
        {currentImageCount >= 2 && (
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('spacing')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              expandedCategory === 'spacing'
                ? 'bg-rose-500/90 text-white'
                : 'text-rose-600 dark:text-rose-400'
            }`}
            aria-label="设置图片间距"
          >
            <MoveHorizontal size={22} strokeWidth={2.5} className={expandedCategory === 'spacing' ? 'text-white' : 'text-rose-500 dark:text-rose-400'} aria-hidden="true" />
          </button>
          <span className={`text-[10px] -mt-1 text-rose-500 dark:text-rose-400`}>间距</span>
          
          {expandedCategory === 'spacing' && (
            <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#2d1b1b]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-rose-200/60 dark:border-rose-500/40 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-rose-900 dark:text-rose-100">间距控制</span>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-rose-700 dark:text-rose-300">图片间距</span>
                      <span className="text-xs font-semibold text-rose-900 dark:text-rose-100">{imageSpacing}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      step="1"
                      value={imageSpacing}
                      onChange={(e) => {
                        e.stopPropagation()
                        const newSpacing = Number(e.target.value)
                        onImageSpacingChange(newSpacing)
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full h-2 bg-rose-200 dark:bg-rose-700/50 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        )}

        {/* 磁性吸附 - 已屏蔽显示 */}
        <div className="hidden" style={{ display: 'none' }}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('snap')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              expandedCategory === 'snap'
                ? 'bg-emerald-500/90 text-white'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <Magnet size={22} strokeWidth={2.5} className={expandedCategory === 'snap' ? 'text-white' : 'text-emerald-500 dark:text-emerald-400'} aria-hidden="true" />
          </button>
          <span className={`text-[10px] -mt-1 text-emerald-500 dark:text-emerald-400`}>吸附</span>
          
          {expandedCategory === 'snap' && (
            <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#2d1b1b]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-emerald-200/60 dark:border-emerald-500/40 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-orange-900 dark:text-orange-100">启用吸附</span>
                  <button
                    onClick={() => imageSpacing === 0 && onMagneticSnapToggle()}
                    disabled={imageSpacing > 0}
                    className={`relative w-11 h-6 rounded-full transition-colors ${
                      magneticSnapEnabled && imageSpacing === 0 ? 'bg-emerald-500' : 'bg-orange-200 dark:bg-orange-800/50'
                    } ${imageSpacing > 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    aria-label={magneticSnapEnabled && imageSpacing === 0 ? "关闭磁性吸附" : "开启磁性吸附"}
                    aria-pressed={magneticSnapEnabled && imageSpacing === 0}
                  >
                    <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                      magneticSnapEnabled && imageSpacing === 0 ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
                {magneticSnapEnabled && imageSpacing === 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-orange-700 dark:text-orange-300">吸附距离</span>
                      <span className="text-xs font-semibold text-orange-900 dark:text-orange-100">{magneticSnapDistance}px</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="30"
                      step="1"
                      value={magneticSnapDistance}
                      onChange={(e) => onMagneticSnapDistanceChange(Number(e.target.value))}
                      className="w-full h-2 bg-emerald-200 dark:bg-emerald-700/50 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 自动排列 - 仅当图片数量 >= 2 时显示 */}
        {currentImageCount >= 2 && (
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('arrange')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              expandedCategory === 'arrange'
                ? 'bg-rose-500/90 text-white'
                : 'text-rose-600 dark:text-rose-400'
            }`}
            aria-label="设置自动排列"
          >
            <Grid3x3 size={22} strokeWidth={2.5} className={expandedCategory === 'arrange' ? 'text-white' : 'text-rose-500 dark:text-rose-400'} aria-hidden="true" />
          </button>
          <span className={`text-[10px] -mt-1 text-rose-500 dark:text-rose-400`}>排列</span>
          
          {expandedCategory === 'arrange' && (
            <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#2d1b1b]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-rose-200/60 dark:border-rose-500/40 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                  <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-900 dark:text-rose-100">自动排列</span>
                  <button
                    onClick={() => onAutoArrangeChange?.(!autoArrange)}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      autoArrange ? 'bg-rose-500' : 'bg-orange-200 dark:bg-orange-800/50'
                    }`}
                    aria-label={autoArrange ? "关闭自动排列" : "开启自动排列"}
                    aria-pressed={autoArrange}
                  >
                    <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                      autoArrange ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
                {autoArrange && (
                  <div className="space-y-1.5 pt-2 border-t border-rose-200 dark:border-rose-500/40">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-rose-700 dark:text-rose-300">列数</span>
                      <span className="text-xs font-medium text-rose-800 dark:text-rose-200">{columns}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max={isPC ? 10 : 6}
                      step="1"
                      value={columns}
                      onChange={(e) => onColumnsChange?.(Number(e.target.value))}
                      className="w-full h-2 bg-rose-200 dark:bg-rose-700/50 rounded-lg appearance-none cursor-pointer"
                    />
                    
                    {/* 行数设置 */}
                    <div className="space-y-1.5 pt-2 border-t border-rose-200 dark:border-rose-500/40">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-rose-700 dark:text-rose-300">行数</span>
                        <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
                          {rows === null ? '自动' : rows}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="1"
                          max={isPC ? 10 : 6}
                          step="1"
                          value={rows === null ? 1 : rows}
                          onChange={(e) => onRowsChange?.(Number(e.target.value))}
                          className="flex-1 h-2 bg-rose-200 dark:bg-rose-700/50 rounded-lg appearance-none cursor-pointer"
                        />
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onRowsChange?.(null)
                          }}
                          className={`px-2 py-1 text-xs rounded transition-colors cursor-pointer ${
                            rows === null
                              ? 'bg-rose-500 dark:bg-rose-600 text-white'
                              : 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300'
                          }`}
                          aria-label="自动计算行数"
                          aria-pressed={rows === null}
                        >
                          自动
                        </button>
                      </div>
                      <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                        {rows === null ? '根据图片数量和列数自动计算' : '固定行数，超出将自动换行'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        )}

        {/* 下载设置 */}
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('download')
            }}
            className="w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer"
            aria-label="下载设置和导出图片"
          >
            <Download size={22} strokeWidth={2.5} className="text-orange-500 dark:text-orange-400" aria-hidden="true" />
          </button>
          <span className="text-[10px] -mt-1 text-orange-500 dark:text-orange-400">下载</span>
          
          {expandedCategory === 'download' && (
            <div 
              className={`expanded-panel ${panelClass} bg-gradient-to-br from-white to-orange-50/30 dark:from-[#2d1b1b] dark:to-orange-900/20 backdrop-blur-xl rounded-2xl shadow-2xl border-2 border-orange-300/60 dark:border-orange-500/50 p-4 sm:p-5 z-[110] pointer-events-auto overflow-visible`}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              style={{ overflow: 'visible' }}
            >
              <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                {/* 不限制比例时，隐藏下载方式切换，固定为图片区域 */}
                {!unrestrictedRatio && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-orange-900 dark:text-orange-100">下载方式</span>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDownloadModeChange?.('canvas')
                        }}
                        className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                          downloadMode === 'canvas'
                            ? 'bg-orange-500 text-white font-medium'
                            : 'bg-orange-50 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/50'
                        }`}
                        aria-label="按画布区域下载"
                        aria-pressed={downloadMode === 'canvas'}
                      >
                        画布区域
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDownloadModeChange?.('content')
                        }}
                        className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                          downloadMode === 'content'
                            ? 'bg-orange-500 text-white font-medium'
                            : 'bg-orange-50 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/50'
                        }`}
                        aria-label="按图片区域下载"
                        aria-pressed={downloadMode === 'content'}
                      >
                        图片区域
                      </button>
                    </div>
                  </div>
                )}
                {unrestrictedRatio && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-orange-900 dark:text-orange-100">下载方式</span>
                    <div className="px-3 py-1.5 text-xs rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200">
                      图片区域（不限制比例模式下固定）
                    </div>
                  </div>
                )}
                <div className="space-y-1.5 pt-2 border-t border-orange-200 dark:border-orange-500/40">
                  {/* 清晰度选择器 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-orange-800 dark:text-orange-200">清晰度</span>
                      <span className="text-xs font-bold text-orange-600 dark:text-orange-400">
                        {exportResolution}x
                      </span>
                    </div>
                    <select
                      value={exportResolution}
                      onChange={(e) => {
                        e.stopPropagation()
                          onExportResolutionChange?.(Number(e.target.value))
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="select-sm w-full border-orange-300 dark:border-orange-500/50 text-orange-900 dark:text-orange-100 hover:border-orange-400 dark:hover:border-orange-600 focus:ring-orange-500/50 focus:border-orange-500"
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
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* 上传按钮 - 始终显示 */}
        {onImageUpload && imageUploadFileInputRef && (
          <label 
            className={`flex flex-col items-center gap-0 transition-all duration-200 active:scale-95 ${
              currentImageCount >= maxImages
                ? 'cursor-not-allowed opacity-50'
                : 'cursor-pointer'
            }`}
            aria-label="上传图片，也可以直接拖拽图片到页面任意位置"
            title="点击上传，或拖拽图片到页面任意位置"
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onImageUpload}
              className="hidden"
              ref={imageUploadFileInputRef}
              disabled={currentImageCount >= maxImages}
            />
            <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200">
              <Upload size={22} strokeWidth={2.5} className="text-orange-500 dark:text-orange-400" />
            </div>
            <span className="text-[10px] -mt-1 text-orange-500 dark:text-orange-400">上传</span>
          </label>
        )}
      </>
    )
  }

  // 点击外部区域关闭展开的面板
  useEffect(() => {
    if (!expandedCategory) return
    
    const handleClickOutside = (event) => {
      const isDesktopClick = desktopToolbarRef.current && desktopToolbarRef.current.contains(event.target)
      const isMobileClick = mobileToolbarRef.current && mobileToolbarRef.current.contains(event.target)
      
      // 检查是否点击在展开面板内
      const isExpandedPanelClick = event.target.closest('.expanded-panel')
      
      // 检查是否点击在按钮或面板内
      if (!isDesktopClick && !isMobileClick && !isExpandedPanelClick) {
        setExpandedCategory(null)
      }
    }

    // 延迟添加事件监听，避免按钮点击时立即触发
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside, false)
      document.addEventListener('touchstart', handleClickOutside, { passive: true })
    }, 100)
    
    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handleClickOutside, false)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [expandedCategory])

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
    <>
      
      {/* 桌面端：相对定位，竖向排列 */}
      <div ref={desktopToolbarRef} className="hidden lg:block relative z-50 overflow-visible pointer-events-auto">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {renderToolbarButtons('left')}
        </div>
      </div>
      
      {/* 移动端：右侧悬浮，从顶部开始竖向排列 */}
      <div ref={mobileToolbarRef} className="lg:hidden fixed right-2 top-20 z-[100] max-h-[calc(100vh-6rem)] overflow-visible pointer-events-auto">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {renderToolbarButtons('left')}
        </div>
      </div>
    </>
  )
}

// 使用 memo 优化，避免不必要的重新渲染
export default memo(FloatingToolbar)
