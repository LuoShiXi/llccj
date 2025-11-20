"use client"

import { useState, useRef, useEffect } from "react"
import { 
  Palette, 
  Magnet, 
  Grid3x3, 
  Download, 
  ChevronDown, 
  ChevronUp,
  ImageIcon,
  X,
  Plus,
  Trash2,
  Maximize2
} from "lucide-react"

/**
 * 悬浮操作栏组件 - 悬浮在画布上方
 * 将设置面板的功能整合进来，分类显示
 */
export default function FloatingToolbar({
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
  
  // 下载设置
  exportResolution = 4,
  onExportResolutionChange,
  downloadMode = 'canvas',
  onDownloadModeChange,
  
  // 画布比例设置
  aspectRatio = "1:1",
  onAspectRatioChange,
  aspectRatioOptions = [],
  
  // 移动端图片操作
  onImageUpload,
  fileInputRef: imageUploadFileInputRef,
  onDeleteImage,
  selectedImageId,
  onClearSelection,
  currentImageCount = 0,
  maxImages = 10,
}) {
  const [expandedCategory, setExpandedCategory] = useState(null) // 'background' | 'snap' | 'spacing' | 'download' | 'ratio'
  const fileInputRef = useRef(null) // 用于背景图片上传
  const colorPickerRef = useRef(null)
  const desktopToolbarRef = useRef(null)
  const mobileToolbarRef = useRef(null)

  const toggleCategory = (category) => {
    setExpandedCategory(expandedCategory === category ? null : category)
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
      {/* 桌面端：顶部居中 */}
      <div ref={desktopToolbarRef} className="hidden lg:block fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)]">
        <div className="bg-white/85 dark:bg-[#1a1a1a]/85 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-2.5 hover:bg-white/95 dark:hover:bg-[#1a1a1a]/95 transition-all duration-300">
          {/* 主工具栏 - 水平排列 */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap justify-center">
          {/* 上传按钮 */}
          {onImageUpload && imageUploadFileInputRef && (
            <label className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 font-medium ${
              currentImageCount >= maxImages
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                : 'bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 text-white hover:from-blue-600 hover:to-blue-700 dark:hover:from-blue-700 dark:hover:to-blue-800 shadow-md hover:shadow-lg'
            }`}>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onImageUpload}
                className="hidden"
                ref={imageUploadFileInputRef}
                disabled={currentImageCount >= maxImages}
              />
              <Plus size={16} className="sm:w-[18px] sm:h-[18px] flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap">上传</span>
            </label>
          )}
          
          {/* 画布比例 */}
          {onAspectRatioChange && aspectRatioOptions && aspectRatioOptions.length > 0 && (
            <select
              value={aspectRatio}
              onChange={(e) => onAspectRatioChange(e.target.value)}
              className="px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-[#1f1f1f] text-gray-900 dark:text-gray-100 hover:border-blue-400 dark:hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:shadow-md"
            >
              {aspectRatioOptions.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
          
          {/* 背景设置 */}
          <div className="relative">
            <button
              onClick={() => toggleCategory('background')}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 font-medium ${
                expandedCategory === 'background'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 shadow-sm hover:shadow-md'
              }`}
            >
              <Palette size={16} className="sm:w-[18px] sm:h-[18px] flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap">背景</span>
              {expandedCategory === 'background' ? (
                <ChevronUp size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ChevronDown size={14} className="sm:w-4 sm:h-4" />
              )}
            </button>
            
            {/* 背景设置展开面板 */}
            {expandedCategory === 'background' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[calc(100vw-3rem)] sm:w-80 max-w-sm bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-50">
                <div className="space-y-3">
                  {/* 背景颜色 */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">背景颜色</label>
                    <div className="flex items-center gap-2">
                      <div
                        className="flex-1 h-10 rounded-lg border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center relative overflow-hidden cursor-pointer"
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
                          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">透明</span>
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
                        className="px-3 py-2 text-xs bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                          <img src={backgroundImage} alt="背景" className="w-full h-24 object-cover rounded-lg border border-gray-300 dark:border-gray-600" />
                          <button
                            onClick={() => {
                              onBackgroundImageChange(null)
                              if (backgroundColor === "transparent") {
                                onBackgroundColorChange("rgb(248, 250, 252)")
                              }
                            }}
                            className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">缩放</span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{backgroundImageScale.toFixed(1)}x</span>
                          </div>
                          <input
                            type="range"
                            min="0.1"
                            max="3.0"
                            step="0.1"
                            value={backgroundImageScale}
                            onChange={(e) => onBackgroundImageScaleChange(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">透明度</span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{Math.round(backgroundImageOpacity * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={backgroundImageOpacity}
                            onChange={(e) => onBackgroundImageOpacityChange(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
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
                          className="w-full py-2 px-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs font-medium"
                        >
                          <ImageIcon size={16} />
                          上传背景图片
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 磁性吸附 */}
          <div className="relative">
            <button
              onClick={() => toggleCategory('snap')}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 font-medium ${
                expandedCategory === 'snap'
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 shadow-sm hover:shadow-md'
              }`}
            >
              <Magnet size={16} className="sm:w-[18px] sm:h-[18px] flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap">吸附</span>
              {expandedCategory === 'snap' ? (
                <ChevronUp size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ChevronDown size={14} className="sm:w-4 sm:h-4" />
              )}
            </button>
            
            {expandedCategory === 'snap' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[calc(100vw-3rem)] sm:w-64 max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-50">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">启用吸附</span>
                    <button
                      onClick={() => imageSpacing === 0 && onMagneticSnapToggle()}
                      disabled={imageSpacing > 0}
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        magneticSnapEnabled && imageSpacing === 0 ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
                      } ${imageSpacing > 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                        magneticSnapEnabled && imageSpacing === 0 ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                  {magneticSnapEnabled && imageSpacing === 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 dark:text-gray-400">吸附距离</span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{magneticSnapDistance}px</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="30"
                        step="1"
                        value={magneticSnapDistance}
                        onChange={(e) => onMagneticSnapDistanceChange(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 图片间距 */}
          <div className="relative">
            <button
              onClick={() => toggleCategory('spacing')}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 font-medium ${
                expandedCategory === 'spacing'
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 shadow-sm hover:shadow-md'
              }`}
            >
              <Grid3x3 size={16} className="sm:w-[18px] sm:h-[18px] flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap">排列</span>
              {expandedCategory === 'spacing' ? (
                <ChevronUp size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ChevronDown size={14} className="sm:w-4 sm:h-4" />
              )}
            </button>
            
            {expandedCategory === 'spacing' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[calc(100vw-3rem)] sm:w-64 max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-50">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600 dark:text-gray-400">图片间距</span>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{imageSpacing}px</span>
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
                        if (newSpacing > 0 && magneticSnapEnabled) {
                          onMagneticSnapToggle()
                        }
                      }}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">自动排列</span>
                    <button
                      onClick={() => onAutoArrangeChange?.(!autoArrange)}
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        autoArrange ? 'bg-purple-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                        autoArrange ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                  {autoArrange && (
                    <div className="space-y-1.5 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 dark:text-gray-400">列数</span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{columns}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="6"
                        step="1"
                        value={columns}
                        onChange={(e) => onColumnsChange?.(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 下载设置 */}
          <div className="relative">
            <button
              onClick={() => toggleCategory('download')}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all flex items-center gap-1.5 sm:gap-2 font-medium ${
                expandedCategory === 'download'
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 shadow-sm hover:shadow-md'
              }`}
            >
              <Download size={16} className="sm:w-[18px] sm:h-[18px] flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap">下载</span>
              {expandedCategory === 'download' ? (
                <ChevronUp size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ChevronDown size={14} className="sm:w-4 sm:h-4" />
              )}
            </button>
            
            {expandedCategory === 'download' && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[calc(100vw-3rem)] sm:w-64 max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-50">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">下载方式</span>
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => {
                        e.stopPropagation()
                        if (downloadMode !== 'canvas') {
                          onDownloadModeChange?.('canvas')
                        }
                      }}>
                        <input
                          type="radio"
                          name="downloadMode"
                          value="canvas"
                          checked={downloadMode === 'canvas'}
                          onChange={(e) => onDownloadModeChange?.(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 cursor-pointer"
                        />
                        <span className="text-xs text-gray-700 dark:text-gray-300">画布尺寸</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => {
                        e.stopPropagation()
                        if (downloadMode !== 'content') {
                          onDownloadModeChange?.('content')
                        }
                      }}>
                        <input
                          type="radio"
                          name="downloadMode"
                          value="content"
                          checked={downloadMode === 'content'}
                          onChange={(e) => onDownloadModeChange?.(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 cursor-pointer"
                        />
                        <span className="text-xs text-gray-700 dark:text-gray-300">内容区域</span>
                      </label>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">分辨率</span>
                      <span className="text-xs font-bold text-orange-600 dark:text-orange-400">{exportResolution}x</span>
                    </div>
                    <select
                      value={exportResolution}
                      onChange={(e) => onExportResolutionChange?.(Number(e.target.value))}
                      className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#1f1f1f] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value={1}>标准 (1x)</option>
                      <option value={2}>高清 (2x)</option>
                      <option value={4}>超高清 (4x)</option>
                      <option value={6}>极高清 (6x)</option>
                      <option value={8}>打印级 (8x)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
      
      {/* 移动端：右侧悬浮，竖向排列 */}
      <div ref={mobileToolbarRef} className="lg:hidden fixed right-2 top-auto bottom-20 z-[100] max-h-[calc(100vh-6rem)] overflow-visible pointer-events-auto">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {/* 上传按钮 - 始终显示 */}
          {onImageUpload && imageUploadFileInputRef && (
            <label className={`w-12 h-12 flex items-center justify-center transition-all duration-200 active:scale-95 rounded-full ${
              currentImageCount >= maxImages
                ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                : 'text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 active:text-blue-700 dark:active:text-blue-200 cursor-pointer'
            }`}>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onImageUpload}
                className="hidden"
                ref={imageUploadFileInputRef}
                disabled={currentImageCount >= maxImages}
              />
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-sm ${
                currentImageCount >= maxImages
                  ? 'bg-gray-50/80 dark:bg-gray-800/50'
                  : 'bg-blue-50/80 dark:bg-blue-900/50 hover:bg-blue-100/80 dark:hover:bg-blue-800/50 active:scale-90'
              }`}>
                <Plus size={20} strokeWidth={2} />
              </div>
            </label>
          )}
          
          {/* 删除按钮 - 当选中图片时显示 */}
          {selectedImageId && onDeleteImage && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (window.confirm('确定要删除这张图片吗？')) {
                  onDeleteImage(selectedImageId)
                  if (onClearSelection) {
                    onClearSelection()
                  }
                }
              }}
              className="w-12 h-12 flex items-center justify-center text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 active:text-red-700 dark:active:text-red-200 transition-all duration-200 active:scale-95 rounded-full"
              title="删除"
            >
              <div className="w-12 h-12 rounded-full bg-red-50/80 dark:bg-red-900/50 flex items-center justify-center transition-all duration-200 hover:bg-red-100/80 dark:hover:bg-red-800/50 active:scale-90 backdrop-blur-sm">
                <Trash2 size={20} strokeWidth={2} />
              </div>
            </button>
          )}
          
          {/* 画布比例 */}
          {onAspectRatioChange && aspectRatioOptions && aspectRatioOptions.length > 0 && (
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleCategory('ratio')
                }}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
                  expandedCategory === 'ratio'
                    ? 'bg-blue-500/90 text-white'
                    : 'bg-blue-50/80 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100/80 dark:hover:bg-blue-800/50'
                }`}
              >
                <Maximize2 size={20} strokeWidth={2} />
              </button>
              
              {/* 画布比例展开面板 - 左侧展开 */}
              {expandedCategory === 'ratio' && (
                <div className="expanded-panel absolute top-0 right-full mr-3 w-[calc(100vw-6rem)] max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 z-[110] pointer-events-auto">
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">画布比例</span>
                    <select
                      value={aspectRatio}
                      onChange={(e) => {
                        onAspectRatioChange(e.target.value)
                        // 选择后关闭面板
                        setTimeout(() => setExpandedCategory(null), 100)
                      }}
                      className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#1f1f1f] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {aspectRatioOptions.map((option) => (
                        <option key={option.key} value={option.key}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* 背景设置 */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleCategory('background')
              }}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
                expandedCategory === 'background'
                  ? 'bg-blue-500/90 text-white'
                  : 'bg-blue-50/80 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100/80 dark:hover:bg-blue-800/50'
              }`}
            >
              <Palette size={20} strokeWidth={2} />
            </button>
            
            {/* 背景设置展开面板 - 左侧展开 */}
            {expandedCategory === 'background' && (
              <div className="expanded-panel absolute top-0 right-full mr-3 w-[calc(100vw-6rem)] max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 z-[110] pointer-events-auto">
                <div className="space-y-3">
                  {/* 背景颜色 */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">背景颜色</label>
                    <div className="flex items-center gap-2">
                      <div
                        className="flex-1 h-10 rounded-lg border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center relative overflow-hidden cursor-pointer"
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
                          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">透明</span>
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
                        className="px-3 py-2 text-xs bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                          <img src={backgroundImage} alt="背景" className="w-full h-24 object-cover rounded-lg border border-gray-300 dark:border-gray-600" />
                          <button
                            onClick={() => {
                              onBackgroundImageChange(null)
                              if (backgroundColor === "transparent") {
                                onBackgroundColorChange("rgb(248, 250, 252)")
                              }
                            }}
                            className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">缩放</span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{backgroundImageScale.toFixed(1)}x</span>
                          </div>
                          <input
                            type="range"
                            min="0.1"
                            max="3.0"
                            step="0.1"
                            value={backgroundImageScale}
                            onChange={(e) => onBackgroundImageScaleChange(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600 dark:text-gray-400">透明度</span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{Math.round(backgroundImageOpacity * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={backgroundImageOpacity}
                            onChange={(e) => onBackgroundImageOpacityChange(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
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
                          className="w-full py-2 px-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs font-medium"
                        >
                          <ImageIcon size={16} />
                          上传背景图片
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 磁性吸附 */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleCategory('snap')
              }}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
                expandedCategory === 'snap'
                  ? 'bg-emerald-500/90 text-white'
                  : 'bg-emerald-50/80 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100/80 dark:hover:bg-emerald-800/50'
              }`}
            >
              <Magnet size={20} strokeWidth={2} />
            </button>
            
            {expandedCategory === 'snap' && (
              <div className="expanded-panel absolute top-0 right-full mr-3 w-[calc(100vw-6rem)] max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 z-[110] pointer-events-auto">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">启用吸附</span>
                    <button
                      onClick={() => imageSpacing === 0 && onMagneticSnapToggle()}
                      disabled={imageSpacing > 0}
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        magneticSnapEnabled && imageSpacing === 0 ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
                      } ${imageSpacing > 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                        magneticSnapEnabled && imageSpacing === 0 ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                  {magneticSnapEnabled && imageSpacing === 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 dark:text-gray-400">吸附距离</span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{magneticSnapDistance}px</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="30"
                        step="1"
                        value={magneticSnapDistance}
                        onChange={(e) => onMagneticSnapDistanceChange(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 图片间距 */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleCategory('spacing')
              }}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
                expandedCategory === 'spacing'
                  ? 'bg-purple-500/90 text-white'
                  : 'bg-purple-50/80 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 hover:bg-purple-100/80 dark:hover:bg-purple-800/50'
              }`}
            >
              <Grid3x3 size={20} strokeWidth={2} />
            </button>
            
            {expandedCategory === 'spacing' && (
              <div className="expanded-panel absolute top-0 right-full mr-3 w-[calc(100vw-6rem)] max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 z-[110] pointer-events-auto">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600 dark:text-gray-400">图片间距</span>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{imageSpacing}px</span>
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
                        if (newSpacing > 0 && magneticSnapEnabled) {
                          onMagneticSnapToggle()
                        }
                      }}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">自动排列</span>
                    <button
                      onClick={() => onAutoArrangeChange?.(!autoArrange)}
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        autoArrange ? 'bg-purple-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                        autoArrange ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                  {autoArrange && (
                    <div className="space-y-1.5 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 dark:text-gray-400">列数</span>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{columns}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="6"
                        step="1"
                        value={columns}
                        onChange={(e) => onColumnsChange?.(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 下载设置 */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleCategory('download')
              }}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all backdrop-blur-sm ${
                expandedCategory === 'download'
                  ? 'bg-orange-500/90 text-white'
                  : 'bg-orange-50/80 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 hover:bg-orange-100/80 dark:hover:bg-orange-800/50'
              }`}
            >
              <Download size={20} strokeWidth={2} />
            </button>
            
            {expandedCategory === 'download' && (
              <div className="expanded-panel absolute top-0 right-full mr-3 w-[calc(100vw-6rem)] max-w-xs bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 z-[110] pointer-events-auto">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">下载方式</span>
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => {
                        e.stopPropagation()
                        if (downloadMode !== 'canvas') {
                          onDownloadModeChange?.('canvas')
                        }
                      }}>
                        <input
                          type="radio"
                          name="downloadMode"
                          value="canvas"
                          checked={downloadMode === 'canvas'}
                          onChange={(e) => onDownloadModeChange?.(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 cursor-pointer"
                        />
                        <span className="text-xs text-gray-700 dark:text-gray-300">画布尺寸</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer" onClick={(e) => {
                        e.stopPropagation()
                        if (downloadMode !== 'content') {
                          onDownloadModeChange?.('content')
                        }
                      }}>
                        <input
                          type="radio"
                          name="downloadMode"
                          value="content"
                          checked={downloadMode === 'content'}
                          onChange={(e) => onDownloadModeChange?.(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-4 h-4 cursor-pointer"
                        />
                        <span className="text-xs text-gray-700 dark:text-gray-300">内容区域</span>
                      </label>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">分辨率</span>
                      <span className="text-xs font-bold text-orange-600 dark:text-orange-400">{exportResolution}x</span>
                    </div>
                    <select
                      value={exportResolution}
                      onChange={(e) => onExportResolutionChange?.(Number(e.target.value))}
                      className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#1f1f1f] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value={1}>标准 (1x)</option>
                      <option value={2}>高清 (2x)</option>
                      <option value={4}>超高清 (4x)</option>
                      <option value={6}>极高清 (6x)</option>
                      <option value={8}>打印级 (8x)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
