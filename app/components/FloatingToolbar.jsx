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
  Upload,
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

  // 调试：确保 downloadMode 状态正确
  useEffect(() => {
    if (expandedCategory === 'download') {
      console.log('Download panel opened, downloadMode:', downloadMode)
      console.log('Canvas checked:', downloadMode === 'canvas')
      console.log('Content checked:', downloadMode === 'content')
    }
  }, [expandedCategory, downloadMode])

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
  const renderToolbarButtons = (panelPosition = 'bottom') => {
    // panelPosition: 'bottom' 用于PC端（面板在下方展开），'left' 用于移动端（面板在左侧展开）
    const panelClass = panelPosition === 'left' 
      ? 'absolute bottom-0 right-full mr-3 w-[calc(100vw-6rem)] max-w-xs max-h-[calc(100vh-10rem)] overflow-y-auto'
      : 'absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 max-w-xs'

    return (
      <>
        {/* 上传按钮 - 始终显示 */}
        {onImageUpload && imageUploadFileInputRef && (
          <label className={`flex flex-col items-center gap-0 transition-all duration-200 active:scale-95 ${
            currentImageCount >= maxImages
              ? 'cursor-not-allowed opacity-50'
              : 'cursor-pointer'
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
            <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200">
              <Upload size={22} strokeWidth={2.5} className="text-white [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))_drop-shadow(0_0_4px_rgba(0,0,0,0.3))] dark:[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.4))_drop-shadow(0_0_4px_rgba(0,0,0,0.5))]" />
            </div>
            <span className="text-[10px] font-bold -mt-1 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_0_3px_rgba(0,0,0,0.35)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.4),0_0_3px_rgba(0,0,0,0.5)]">上传</span>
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
            className="flex flex-col items-center gap-0 transition-all duration-200 active:scale-95"
            title="删除"
          >
            <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200">
              <Trash2 size={22} strokeWidth={2.5} className="text-white [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))_drop-shadow(0_0_4px_rgba(0,0,0,0.3))] dark:[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.4))_drop-shadow(0_0_4px_rgba(0,0,0,0.5))]" />
            </div>
            <span className="text-[10px] font-bold -mt-1 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_0_3px_rgba(0,0,0,0.35)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.4),0_0_3px_rgba(0,0,0,0.5)]">删除</span>
          </button>
        )}
        
        {/* 画布比例 */}
        {onAspectRatioChange && aspectRatioOptions && aspectRatioOptions.length > 0 && (
          <div className="relative flex flex-col items-center gap-0">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleCategory('ratio')
              }}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                expandedCategory === 'ratio'
                  ? 'bg-blue-500/90 text-white'
                  : 'text-blue-600 dark:text-blue-400'
              }`}
            >
              <Maximize2 size={22} strokeWidth={2.5} className={`${expandedCategory === 'ratio' ? 'text-white' : 'text-white'} [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))_drop-shadow(0_0_4px_rgba(0,0,0,0.3))] dark:[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.4))_drop-shadow(0_0_4px_rgba(0,0,0,0.5))]`} />
            </button>
            <span className={`text-[10px] font-bold -mt-1 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_0_3px_rgba(0,0,0,0.35)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.4),0_0_3px_rgba(0,0,0,0.5)]`}>比例</span>
            
            {/* 画布比例展开面板 */}
            {expandedCategory === 'ratio' && (
              <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 z-[110] pointer-events-auto`}>
                <div className="space-y-2">
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">画布比例</span>
                  <select
                    value={aspectRatio}
                    onChange={(e) => {
                      onAspectRatioChange(e.target.value)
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
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('background')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              expandedCategory === 'background'
                ? 'bg-blue-500/90 text-white'
                : 'text-blue-600 dark:text-blue-400'
            }`}
          >
            <Palette size={22} strokeWidth={2.5} className={`${expandedCategory === 'background' ? 'text-white' : 'text-white'} [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))_drop-shadow(0_0_4px_rgba(0,0,0,0.3))] dark:[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.4))_drop-shadow(0_0_4px_rgba(0,0,0,0.5))]`} />
          </button>
          <span className={`text-[10px] font-bold -mt-1 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_0_3px_rgba(0,0,0,0.35)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.4),0_0_3px_rgba(0,0,0,0.5)]`}>背景</span>
          
          {/* 背景设置展开面板 */}
          {expandedCategory === 'background' && (
            <div className={`expanded-panel ${panelClass} ${panelPosition === 'bottom' ? 'w-80 max-w-sm' : 'w-[calc(100vw-6rem)] max-w-xs max-h-[calc(100vh-10rem)] overflow-y-auto'} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                {/* 背景颜色 */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-900 dark:text-gray-100">背景颜色</label>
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
                  <label className="text-xs font-semibold text-gray-900 dark:text-gray-100">背景图片</label>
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
                          <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{backgroundImageScale.toFixed(1)}x</span>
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
                          <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{Math.round(backgroundImageOpacity * 100)}%</span>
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
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('snap')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              expandedCategory === 'snap'
                ? 'bg-emerald-500/90 text-white'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <Magnet size={22} strokeWidth={2.5} className={`${expandedCategory === 'snap' ? 'text-white' : 'text-white'} [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))_drop-shadow(0_0_4px_rgba(0,0,0,0.3))] dark:[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.4))_drop-shadow(0_0_4px_rgba(0,0,0,0.5))]`} />
          </button>
          <span className={`text-[10px] font-bold -mt-1 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_0_3px_rgba(0,0,0,0.35)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.4),0_0_3px_rgba(0,0,0,0.5)]`}>吸附</span>
          
          {expandedCategory === 'snap' && (
            <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">启用吸附</span>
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
                      <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{magneticSnapDistance}px</span>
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
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('spacing')
            }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              expandedCategory === 'spacing'
                ? 'bg-purple-500/90 text-white'
                : 'text-purple-600 dark:text-purple-400'
            }`}
          >
            <Grid3x3 size={22} strokeWidth={2.5} className={`${expandedCategory === 'spacing' ? 'text-white' : 'text-white'} [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))_drop-shadow(0_0_4px_rgba(0,0,0,0.3))] dark:[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.4))_drop-shadow(0_0_4px_rgba(0,0,0,0.5))]`} />
          </button>
          <span className={`text-[10px] font-bold -mt-1 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_0_3px_rgba(0,0,0,0.35)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.4),0_0_3px_rgba(0,0,0,0.5)]`}>排列</span>
          
          {expandedCategory === 'spacing' && (
            <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-400">图片间距</span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">{imageSpacing}px</span>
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
                  <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">自动排列</span>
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
        <div className="relative flex flex-col items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleCategory('download')
            }}
            className="w-12 h-12 rounded-full flex items-center justify-center transition-all"
          >
            <Download size={22} strokeWidth={2.5} className="text-white [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.2))_drop-shadow(0_0_4px_rgba(0,0,0,0.3))] dark:[filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.4))_drop-shadow(0_0_4px_rgba(0,0,0,0.5))]" />
          </button>
          <span className="text-[10px] font-bold -mt-1 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.25),0_0_3px_rgba(0,0,0,0.35)] dark:[text-shadow:0_1px_2px_rgba(0,0,0,0.4),0_0_3px_rgba(0,0,0,0.5)]">下载</span>
          
          {expandedCategory === 'download' && (
            <div className={`expanded-panel ${panelClass} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 sm:p-4 z-[110] pointer-events-auto`}>
              <div className="space-y-3">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">下载方式</span>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDownloadModeChange?.('canvas')
                      }}
                      className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-all ${
                        downloadMode === 'canvas'
                          ? 'bg-orange-500 text-white font-medium'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      画布尺寸
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDownloadModeChange?.('content')
                      }}
                      className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-all ${
                        downloadMode === 'content'
                          ? 'bg-orange-500 text-white font-medium'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      内容区域
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">清晰度</span>
                    <span className="text-xs font-bold text-orange-600 dark:text-orange-400">{exportResolution}x</span>
                  </div>
                  <select
                    value={exportResolution}
                    onChange={(e) => {
                      e.stopPropagation()
                      onExportResolutionChange?.(Number(e.target.value))
                    }}
                    onClick={(e) => e.stopPropagation()}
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
      
      {/* 桌面端：顶部居中，横向排列 */}
      <div ref={desktopToolbarRef} className="hidden lg:block fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)]">
        <div className="flex items-center gap-2 flex-nowrap justify-center pointer-events-auto">
          {renderToolbarButtons('bottom')}
        </div>
      </div>
      
      {/* 移动端：右侧悬浮，竖向排列 */}
      <div ref={mobileToolbarRef} className="lg:hidden fixed right-2 top-auto bottom-20 z-[100] max-h-[calc(100vh-6rem)] overflow-visible pointer-events-auto">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {renderToolbarButtons('left')}
        </div>
      </div>
    </>
  )
}
