"use client"

import { useRef } from "react"
import { Card } from "./ui/Card"
import { Image as ImageIcon, X } from "lucide-react"
import MobileBottomSheet from "./MobileBottomSheet"

/**
 * 设置面板组件 - 右侧面板
 * @param {Object} props
 * @param {boolean} props.isOpen - 面板是否展开
 * @param {Function} props.onClose - 关闭面板的回调
 * @param {boolean} props.magneticSnapEnabled - 磁性吸附是否启用
 * @param {number} props.magneticSnapDistance - 磁性吸附距离
 * @param {Function} props.onMagneticSnapToggle - 切换磁性吸附的回调
 * @param {Function} props.onMagneticSnapDistanceChange - 改变磁性吸附距离的回调
 * @param {number} props.imageSpacing - 图片间距（0-20）
 * @param {Function} props.onImageSpacingChange - 改变图片间距的回调
 * @param {boolean} props.autoArrange - 是否启用自动排列
 * @param {Function} props.onAutoArrangeChange - 改变自动排列的回调
 * @param {number} props.columns - 自动排列时的列数
 * @param {Function} props.onColumnsChange - 改变列数的回调
 * @param {number} props.rows - 自动排列时的行数（null 表示自动计算）
 * @param {Function} props.onRowsChange - 改变行数的回调
 * @param {string} props.backgroundColor - 背景颜色值（RGB格式，如 "rgb(255,255,255)" 或 "transparent"）
 * @param {string} props.backgroundImage - 背景图片URL（固定比例填充画布）
 * @param {number} props.backgroundImageScale - 背景图片缩放比例（0.1-3.0）
 * @param {number} props.backgroundImageOpacity - 背景图片透明度（0-1）
 * @param {Function} props.onBackgroundColorChange - 背景颜色改变的回调
 * @param {Function} props.onBackgroundImageChange - 背景图片改变的回调
 * @param {Function} props.onBackgroundImageScaleChange - 背景图片缩放改变的回调
 * @param {Function} props.onBackgroundImageOpacityChange - 背景图片透明度改变的回调
 * @param {number} props.exportResolution - 导出清晰度倍数
 * @param {Function} props.onExportResolutionChange - 清晰度改变回调
 * @param {string} props.downloadMode - 下载方式：'canvas' | 'content'
 * @param {Function} props.onDownloadModeChange - 下载方式改变回调
 * @param {string} props.mobileActiveTab - 移动端当前激活的标签 ('images' | 'settings')
 * @param {boolean} props.isSheetOpen - 移动端底部面板是否打开
 * @param {Function} props.onSheetOpenChange - 移动端底部面板打开状态改变的回调
 * @param {Object} props.customCanvasSize - 自定义画布像素 { width: number | null, height: number | null }
 */
export default function SettingsPanel({
  isOpen = true,
  onClose: _onClose,
  magneticSnapEnabled = true,
  magneticSnapDistance = 10,
  onMagneticSnapToggle,
  onMagneticSnapDistanceChange,
  imageSpacing = 0,
  onImageSpacingChange,
  autoArrange = false,
  onAutoArrangeChange,
  columns = 3,
  onColumnsChange,
  rows = null,
  onRowsChange,
  backgroundColor = "rgb(248, 250, 252)",
  backgroundImage = null,
  backgroundImageScale = 1.0,
  backgroundImageOpacity = 1.0,
  onBackgroundColorChange,
  onBackgroundImageChange,
  onBackgroundImageScaleChange,
  onBackgroundImageOpacityChange,
  exportResolution = 4,
  onExportResolutionChange,
  downloadMode = 'canvas',
  onDownloadModeChange,
  mobileActiveTab,
  isSheetOpen = false,
  onSheetOpenChange,
  customCanvasSize = { width: null, height: null },
}) {
  const fileInputRef = useRef(null)
  const colorPickerRef = useRef(null)

  return (
    <>
      {/* 移动端：可拖拽底部面板 */}
      {mobileActiveTab === 'settings' && (
        <MobileBottomSheet
          isOpen={isSheetOpen}
          onClose={() => onSheetOpenChange?.(false)}
          title="设置"
        >
          <div className="flex flex-col gap-2.5">
          {/* 背景设置面板 */}
          <div className="bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-900/30 dark:to-blue-900/30 border border-sky-200 dark:border-sky-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-sky-500 dark:bg-sky-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">🎨</span>
              </div>
              <p className="text-sm font-semibold text-sky-900 dark:text-sky-100">画布背景</p>
            </div>

            {/* 背景类型选择 */}
            <div className="space-y-2">
              {/* RGB颜色选择 */}
              <div className="space-y-1.5">
                {backgroundImage && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 rounded px-2 py-1">
                    💡 有背景图片时无法设置背景颜色，请先删除背景图片
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-sky-900 dark:text-sky-100 whitespace-nowrap">背景颜色</label>
                  <div className="relative flex-1 flex items-center gap-2">
                    <div
                      className="flex-1 h-8 rounded-lg border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center relative overflow-hidden touch-manipulation"
                      style={{
                        backgroundColor: backgroundColor === "transparent" ? "transparent" : backgroundColor.startsWith("rgb") ? backgroundColor : backgroundColor,
                        backgroundImage: backgroundColor === "transparent" 
                          ? "linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)"
                          : "none",
                        backgroundSize: backgroundColor === "transparent" ? "8px 8px" : "auto",
                        backgroundPosition: backgroundColor === "transparent" ? "0 0, 0 4px, 4px -4px, -4px 0px" : "0 0",
                        pointerEvents: backgroundImage ? 'none' : 'auto',
                      }}
                    >
                      {backgroundColor === "transparent" && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium relative z-10">透明</span>
                      )}
                      <input
                        id="mobile-color-picker"
                        ref={colorPickerRef}
                        type="color"
                        value={backgroundColor === "transparent" ? "#f8fafc" : backgroundColor.startsWith("rgb") ? rgbToHex(backgroundColor) : backgroundColor}
                        onChange={(e) => {
                          e.stopPropagation();
                          const hex = e.target.value
                          const rgb = hexToRgb(hex)
                          if (rgb) {
                            onBackgroundColorChange(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)
                          }
                        }}
                        onTouchStart={(e) => {
                          if (!backgroundImage) {
                            e.stopPropagation();
                          }
                        }}
                        onTouchEnd={(e) => {
                          if (!backgroundImage) {
                            e.stopPropagation();
                          }
                        }}
                        onClick={(e) => {
                          if (!backgroundImage) {
                            e.stopPropagation();
                          }
                        }}
                        disabled={backgroundImage !== null}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer touch-manipulation"
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          width: '100%',
                          height: '100%',
                          opacity: 0,
                          zIndex: 20,
                          cursor: 'pointer',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 透明背景选项 */}
              <div className="flex items-center justify-between pb-1.5">
                <label htmlFor="transparentBg" className="text-xs font-medium text-sky-900 dark:text-sky-100 cursor-pointer">
                  透明背景
                </label>
                <button
                  id="transparentBg"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (backgroundColor === "transparent") {
                      onBackgroundColorChange("rgb(248, 250, 252)")
                    } else {
                      onBackgroundColorChange("transparent")
                      if (backgroundImage) {
                        onBackgroundImageChange(null)
                      }
                    }
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (backgroundColor === "transparent") {
                      onBackgroundColorChange("rgb(248, 250, 252)")
                    } else {
                      onBackgroundColorChange("transparent")
                      if (backgroundImage) {
                        onBackgroundImageChange(null)
                      }
                    }
                  }}
                  className={`relative inline-flex h-5 w-9 lg:h-6 lg:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 touch-manipulation ${
                    backgroundColor === "transparent" ? "bg-sky-500 dark:bg-sky-600" : "bg-gray-300 dark:bg-[#2a2a2a]"
                  }`}
                  style={{
                    position: 'relative',
                    zIndex: 10,
                  }}
                  disabled={backgroundImage !== null}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 lg:h-4 lg:w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                      backgroundColor === "transparent" ? "translate-x-5 lg:translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* 上传图片作为背景 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-sky-900 dark:text-sky-100 block">背景图片</label>
                {backgroundImage ? (
                  <div className="relative space-y-1.5">
                    <div className="relative w-full h-24 rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600">
                      <img
                        src={backgroundImage}
                        alt="背景图片"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onBackgroundImageChange(null)
                          if (backgroundColor === "transparent") {
                            onBackgroundColorChange("rgb(248, 250, 252)")
                          }
                        }}
                        onTouchEnd={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onBackgroundImageChange(null)
                          if (backgroundColor === "transparent") {
                            onBackgroundColorChange("rgb(248, 250, 252)")
                          }
                        }}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors shadow-md touch-manipulation"
                        style={{
                          position: 'relative',
                          zIndex: 20,
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <p className="text-xs text-sky-700 dark:text-sky-300 font-medium">固定比例填充画布 • 点击右上角删除</p>
                    
                    {/* 背景图缩放控制 */}
                    <div className="space-y-1.5 mt-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-sky-900 dark:text-sky-100">缩放比例</label>
                        <span className="text-xs font-bold text-sky-600 dark:text-sky-400">{(backgroundImageScale * 100).toFixed(0)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="3.0"
                        step="0.1"
                        value={backgroundImageScale}
                        onChange={(e) => onBackgroundImageScaleChange?.(Number(e.target.value))}
                        className="w-full h-2 bg-sky-200 dark:bg-sky-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                      />
                      <div className="flex justify-between text-xs text-sky-600 dark:text-sky-400">
                        <span>10%</span>
                        <span>300%</span>
                      </div>
                    </div>

                    {/* 背景图透明度控制 */}
                    <div className="space-y-1.5 mt-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-sky-900 dark:text-sky-100">透明度</label>
                        <span className="text-xs font-bold text-sky-600 dark:text-sky-400">{(backgroundImageOpacity * 100).toFixed(0)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={backgroundImageOpacity}
                        onChange={(e) => onBackgroundImageOpacityChange?.(Number(e.target.value))}
                        className="w-full h-2 bg-sky-200 dark:bg-sky-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                      />
                      <div className="flex justify-between text-xs text-sky-600 dark:text-sky-400">
                        <span>0%</span>
                        <span>100%</span>
                      </div>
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
                          // 如果当前是透明背景，切换为默认颜色
                          if (backgroundColor === "transparent") {
                            onBackgroundColorChange("rgb(248, 250, 252)")
                          }
                        }
                        // 重置input，允许重复选择同一文件
                        e.target.value = ""
                      }}
                      className="hidden"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        fileInputRef.current?.click()
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        fileInputRef.current?.click()
                      }}
                      className="w-full py-2 px-3 bg-sky-100 dark:bg-sky-900 hover:bg-sky-200 dark:hover:bg-sky-800 text-sky-700 dark:text-sky-300 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs lg:text-sm font-medium touch-manipulation"
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                    >
                      <ImageIcon size={16} />
                      上传背景图片
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 吸附控制面板 */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/30 dark:to-teal-900/30 border border-emerald-200 dark:border-emerald-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-emerald-500 dark:bg-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">🧲</span>
              </div>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">磁性吸附</p>
            </div>

            {/* 吸附开关 */}
            <div className="flex items-center justify-between mb-2 pb-1.5">
              <label htmlFor="snapToggle" className="text-xs font-medium text-emerald-900 dark:text-emerald-100 cursor-pointer">
                启用吸附
              </label>
              <button
                id="snapToggle"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (imageSpacing === 0) {
                    onMagneticSnapToggle()
                  }
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (imageSpacing === 0) {
                    onMagneticSnapToggle()
                  }
                }}
                disabled={imageSpacing > 0}
                className={`relative inline-flex h-5 w-9 lg:h-6 lg:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 touch-manipulation ${
                  magneticSnapEnabled && imageSpacing === 0 ? "bg-emerald-500 dark:bg-emerald-600" : "bg-gray-300 dark:bg-[#2a2a2a]"
                } ${imageSpacing > 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                style={{
                  position: 'relative',
                  zIndex: 10,
                }}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 lg:h-4 lg:w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                    magneticSnapEnabled && imageSpacing === 0 ? "translate-x-5 lg:translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {imageSpacing > 0 && (
              <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 rounded px-2 py-1 mb-2">
                💡 图片间距已启用，吸附功能已自动关闭
              </p>
            )}

            {/* 吸附距离调整 */}
            {magneticSnapEnabled && imageSpacing === 0 && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="snapDistance" className="text-xs font-medium text-emerald-900 dark:text-emerald-100">
                    吸附距离
                  </label>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{magneticSnapDistance}px</span>
                </div>
                <input
                  id="snapDistance"
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={magneticSnapDistance}
                  onChange={(e) => onMagneticSnapDistanceChange(Number(e.target.value))}
                  className="w-full h-2 bg-emerald-200 dark:bg-emerald-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                  <span>5px</span>
                  <span>30px</span>
                </div>
              </div>
            )}
          </div>

          {/* 图片间距控制面板 */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 border border-purple-200 dark:border-purple-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-purple-500 dark:bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">📏</span>
              </div>
              <p className="text-sm font-semibold text-purple-900 dark:text-purple-100">图片间距</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="imageSpacing" className="text-xs font-medium text-purple-900 dark:text-purple-100">
                  间距大小
                </label>
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{imageSpacing}px</span>
              </div>
              <input
                id="imageSpacing"
                type="range"
                min="0"
                max="20"
                step="1"
                value={imageSpacing}
                onChange={(e) => {
                  const newSpacing = Number(e.target.value)
                  onImageSpacingChange(newSpacing)
                  // 当间距非0时，自动关闭吸附功能
                  if (newSpacing > 0 && magneticSnapEnabled) {
                    onMagneticSnapToggle()
                  }
                  // 当间距变为0时，自动重新开启吸附功能
                  if (newSpacing === 0 && !magneticSnapEnabled) {
                    onMagneticSnapToggle()
                  }
                }}
                className="w-full h-2 bg-purple-200 dark:bg-purple-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-xs text-purple-600 dark:text-purple-400">
                <span>0px</span>
                <span>20px</span>
              </div>
              {imageSpacing > 0 && (
                <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                  拖动时图片间距离不能小于 {imageSpacing}px
                </p>
              )}
            </div>

            {/* 自动排列开关 */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-purple-200 dark:border-purple-700">
              <label htmlFor="autoArrange" className="text-xs font-medium text-purple-900 dark:text-purple-100 cursor-pointer">
                自动排列
              </label>
              <button
                id="autoArrange"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAutoArrangeChange?.(!autoArrange)
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAutoArrangeChange?.(!autoArrange)
                }}
                className={`relative inline-flex h-5 w-9 lg:h-6 lg:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 touch-manipulation ${
                  autoArrange ? "bg-purple-500 dark:bg-purple-600" : "bg-gray-300 dark:bg-[#2a2a2a]"
                }`}
                style={{
                  position: 'relative',
                  zIndex: 10,
                }}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 lg:h-4 lg:w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                    autoArrange ? "translate-x-5 lg:translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* 列数设置 */}
            {autoArrange && (
              <div className="space-y-1 mt-3 pt-3 border-t border-purple-200 dark:border-purple-700">
                <div className="flex items-center justify-between">
                  <label htmlFor="columns" className="text-xs font-medium text-purple-900 dark:text-purple-100">
                    列数
                  </label>
                  <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{columns}</span>
                </div>
                <input
                  id="columns"
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={columns}
                  onChange={(e) => {
                    const newColumns = Number(e.target.value)
                    onColumnsChange?.(newColumns)
                  }}
                  className="w-full h-2 bg-purple-200 dark:bg-purple-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <div className="flex justify-between text-xs text-purple-600 dark:text-purple-400">
                  <span>1</span>
                  <span>6</span>
                </div>
                
                {/* 行数设置 */}
                <div className="space-y-1 mt-3 pt-3 border-t border-purple-200 dark:border-purple-700">
                  <div className="flex items-center justify-between">
                    <label htmlFor="rows" className="text-xs font-medium text-purple-900 dark:text-purple-100">
                      行数
                    </label>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                      {rows === null ? '自动' : rows}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="rows"
                      type="range"
                      min="1"
                      max="6"
                      step="1"
                      value={rows === null ? 1 : rows}
                      onChange={(e) => {
                        const newRows = Number(e.target.value)
                        onRowsChange?.(newRows)
                      }}
                      className="flex-1 h-2 bg-purple-200 dark:bg-purple-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRowsChange?.(null)
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRowsChange?.(null)
                      }}
                      className={`px-2 py-1 text-xs rounded transition-colors touch-manipulation ${
                        rows === null
                          ? 'bg-purple-500 dark:bg-purple-600 text-white'
                          : 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
                      }`}
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                    >
                      自动
                    </button>
                  </div>
                  <div className="flex justify-between text-xs text-purple-600 dark:text-purple-400">
                    <span>1</span>
                    <span>6</span>
                  </div>
                  <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                    {rows === null ? '根据图片数量和列数自动计算行数' : '固定行数，超出将自动换行'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 下载控制面板 */}
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/30 dark:to-amber-900/30 border border-orange-200 dark:border-orange-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-orange-500 dark:bg-orange-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">💾</span>
              </div>
              <p className="text-sm font-semibold text-orange-900 dark:text-orange-100">下载设置</p>
            </div>

            <div className="space-y-2.5">
              {/* 下载方式选择 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-orange-900 dark:text-orange-100 block">下载方式</label>
                <div className="space-y-1.5">
                  <label 
                    className="flex items-center gap-2 cursor-pointer touch-manipulation"
                    onTouchEnd={(e) => {
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <input
                      type="radio"
                      name="downloadMode"
                      value="canvas"
                      checked={downloadMode === 'canvas'}
                      onChange={(e) => {
                        e.stopPropagation();
                        onDownloadModeChange?.(e.target.value);
                      }}
                      onTouchEnd={(e) => {
                        e.stopPropagation();
                        onDownloadModeChange?.('canvas');
                      }}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 focus:ring-2 touch-manipulation"
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                    />
                    <span className="text-xs text-orange-900 dark:text-orange-100">按画布尺寸下载</span>
                  </label>
                  <label 
                    className="flex items-center gap-2 cursor-pointer touch-manipulation"
                    onTouchEnd={(e) => {
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <input
                      type="radio"
                      name="downloadMode"
                      value="content"
                      checked={downloadMode === 'content'}
                      onChange={(e) => {
                        e.stopPropagation();
                        onDownloadModeChange?.(e.target.value);
                      }}
                      onTouchEnd={(e) => {
                        e.stopPropagation();
                        onDownloadModeChange?.('content');
                      }}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 focus:ring-2 touch-manipulation"
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                    />
                    <span className="text-xs text-orange-900 dark:text-orange-100">按图片区域下载</span>
                  </label>
                </div>
                {downloadMode === 'content' && (
                  <p className="text-xs text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/30 rounded px-2 py-1 mt-1">
                    💡 自动裁掉画布多余部分，仅保留图片区域
                  </p>
                )}
              </div>

              {/* 清晰度选择 */}
              <div className="space-y-1.5 pt-2 border-t border-orange-200 dark:border-orange-700">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-orange-900 dark:text-orange-100">导出清晰度</label>
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400">{exportResolution}x</span>
                </div>
                <select
                  value={exportResolution}
                  onChange={(e) => {
                    if (!(customCanvasSize.width !== null && customCanvasSize.height !== null)) {
                      onExportResolutionChange?.(Number(e.target.value))
                    }
                  }}
                  disabled={customCanvasSize.width !== null && customCanvasSize.height !== null}
                  className={`w-full px-2 py-1.5 text-xs border border-orange-300 dark:border-orange-600 rounded-lg bg-white dark:bg-[#1f1f1f] text-orange-900 dark:text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                    customCanvasSize.width !== null && customCanvasSize.height !== null ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <option value={1}>标准 (1x)</option>
                  <option value={2}>高清 (2x)</option>
                  <option value={4}>超高清 (4x)</option>
                </select>
                {customCanvasSize.width !== null && customCanvasSize.height !== null && (
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    自定义像素模式下，清晰度选项已禁用
                  </p>
                )}
              </div>
            </div>
          </div>
          </div>
        </MobileBottomSheet>
      )}

      {/* 桌面端：保持原有的侧边栏面板 */}
      {isOpen && (
      <Card 
        className="
          hidden lg:flex
          w-[220px] xl:w-[260px]
          bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-700 shadow-xl flex-col overflow-hidden
          p-2 sm:p-3
          rounded-xl
        "
      >
        <div className="flex flex-col gap-2.5 h-full overflow-y-auto">
          {/* 背景设置面板 */}
          <div className="bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-900/30 dark:to-blue-900/30 border border-sky-200 dark:border-sky-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-sky-500 dark:bg-sky-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">🎨</span>
              </div>
              <p className="text-sm font-semibold text-sky-900 dark:text-sky-100">画布背景</p>
            </div>

            {/* 背景类型选择 */}
            <div className="space-y-2">
              {/* RGB颜色选择 */}
              <div className="space-y-1.5">
                {backgroundImage && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 rounded px-2 py-1">
                    💡 有背景图片时无法设置背景颜色，请先删除背景图片
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-sky-900 dark:text-sky-100 whitespace-nowrap">背景颜色</label>
                  <div className="relative flex-1 flex items-center">
                    <input
                      ref={colorPickerRef}
                      type="color"
                      value={backgroundColor === "transparent" ? "#f8fafc" : backgroundColor.startsWith("rgb") ? rgbToHex(backgroundColor) : backgroundColor}
                      onChange={(e) => {
                        const hex = e.target.value
                        const rgb = hexToRgb(hex)
                        if (rgb) {
                          onBackgroundColorChange(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)
                        }
                      }}
                      disabled={!!backgroundImage}
                      className="w-full h-8 rounded border border-sky-300 dark:border-sky-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                    />
                  </div>
                  {backgroundColor !== "transparent" && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onBackgroundColorChange("transparent")
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onBackgroundColorChange("transparent")
                      }}
                      disabled={!!backgroundImage}
                      className="px-2 py-1 text-xs bg-white dark:bg-[#1f1f1f] border border-sky-300 dark:border-sky-600 rounded hover:bg-sky-50 dark:hover:bg-sky-900/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                      title="设为透明"
                    >
                      透明
                    </button>
                  )}
                </div>
              </div>

              {/* 透明背景选项 */}
              {backgroundColor === "transparent" && (
                <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded p-2">
                  <p className="text-xs text-blue-700 dark:text-blue-300 mb-1">当前背景为透明</p>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onBackgroundColorChange("rgb(248, 250, 252)")
                    }}
                    onTouchEnd={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onBackgroundColorChange("rgb(248, 250, 252)")
                    }}
                    disabled={!!backgroundImage}
                    className="w-full px-2 py-1 text-xs bg-white dark:bg-[#1f1f1f] border border-blue-300 dark:border-blue-600 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
                    style={{
                      position: 'relative',
                      zIndex: 10,
                    }}
                  >
                    恢复默认颜色
                  </button>
                </div>
              )}

              {/* 上传图片作为背景 */}
              <div className="space-y-2">
                <label className="block">
                  <div className="border-2 border-dashed border-sky-300 dark:border-sky-600 rounded-lg p-2 cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/30 transition-colors text-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const url = URL.createObjectURL(file)
                          onBackgroundImageChange(url)
                        }
                        e.target.value = ""
                      }}
                      className="hidden"
                    />
                    <div className="text-xs text-sky-700 dark:text-sky-300 font-medium">
                      {backgroundImage ? "更换背景图片" : "上传背景图片"}
                    </div>
                  </div>
                </label>

                {backgroundImage && (
                  <div className="space-y-2">
                    <div className="relative">
                      <img src={backgroundImage} alt="背景" className="w-full h-20 object-cover rounded border border-sky-200 dark:border-sky-700" />
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onBackgroundImageChange(null)
                          if (backgroundImage.startsWith("blob:")) {
                            URL.revokeObjectURL(backgroundImage)
                          }
                        }}
                        onTouchEnd={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onBackgroundImageChange(null)
                          if (backgroundImage.startsWith("blob:")) {
                            URL.revokeObjectURL(backgroundImage)
                          }
                        }}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg transition-all touch-manipulation"
                        style={{
                          position: 'relative',
                          zIndex: 20,
                        }}
                        title="删除背景图片"
                      >
                        <X size={12} />
                      </button>
                    </div>
                    <p className="text-xs text-sky-700 dark:text-sky-300 font-medium">固定比例填充画布 • 点击右上角删除</p>
                    
                    {/* 背景图缩放控制 */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-sky-900 dark:text-sky-100">缩放比例</label>
                        <span className="text-xs text-sky-700 dark:text-sky-300 font-medium">{backgroundImageScale.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="3.0"
                        step="0.1"
                        value={backgroundImageScale}
                        onChange={(e) => onBackgroundImageScaleChange(parseFloat(e.target.value))}
                        className="w-full h-2 bg-sky-200 dark:bg-sky-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                      />
                      <div className="flex justify-between text-xs text-sky-600 dark:text-sky-400">
                        <span>0.1x</span>
                        <span>3.0x</span>
                      </div>
                    </div>

                    {/* 背景图透明度控制 */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-sky-900 dark:text-sky-100">透明度</label>
                        <span className="text-xs text-sky-700 dark:text-sky-300 font-medium">{Math.round(backgroundImageOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={backgroundImageOpacity}
                        onChange={(e) => onBackgroundImageOpacityChange(parseFloat(e.target.value))}
                        className="w-full h-2 bg-sky-200 dark:bg-sky-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                      />
                      <div className="flex justify-between text-xs text-sky-600 dark:text-sky-400">
                        <span>0%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 吸附控制面板 */}
          <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/30 dark:to-green-900/30 border border-emerald-200 dark:border-emerald-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-emerald-500 dark:bg-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">🧲</span>
              </div>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">磁性吸附</p>
            </div>

            {/* 吸附开关 */}
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-medium text-emerald-900 dark:text-emerald-100">启用吸附</label>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (imageSpacing === 0) {
                    onMagneticSnapToggle()
                  }
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (imageSpacing === 0) {
                    onMagneticSnapToggle()
                  }
                }}
                disabled={imageSpacing > 0}
                className={`relative w-11 h-6 rounded-full transition-colors touch-manipulation ${
                  magneticSnapEnabled && imageSpacing === 0 ? 'bg-emerald-500' : 'bg-gray-300'
                } ${imageSpacing > 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                style={{
                  position: 'relative',
                  zIndex: 10,
                }}
              >
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                  magneticSnapEnabled && imageSpacing === 0 ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {imageSpacing > 0 && (
              <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 rounded px-2 py-1 mb-2">
                💡 图片间距已启用，吸附功能已自动关闭
              </p>
            )}

            {/* 吸附距离调整 */}
            {magneticSnapEnabled && imageSpacing === 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="snapDistance" className="text-xs font-medium text-emerald-900 dark:text-emerald-100">吸附距离</label>
                  <span className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">{magneticSnapDistance}px</span>
                </div>
                <input
                  id="snapDistance"
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={magneticSnapDistance}
                  onChange={(e) => onMagneticSnapDistanceChange(parseInt(e.target.value))}
                  className="w-full h-2 bg-emerald-200 dark:bg-emerald-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                  <span>5px</span>
                  <span>50px</span>
                </div>
              </div>
            )}
          </div>

          {/* 图片间距控制面板 */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 border border-purple-200 dark:border-purple-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-purple-500 dark:bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">📏</span>
              </div>
              <p className="text-sm font-semibold text-purple-900 dark:text-purple-100">图片间距</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="imageSpacingDesktop" className="text-xs font-medium text-purple-900 dark:text-purple-100">间距大小</label>
                <span className="text-xs text-purple-700 dark:text-purple-300 font-medium">{imageSpacing}px</span>
              </div>
              <input
                id="imageSpacingDesktop"
                type="range"
                min="0"
                max="20"
                step="1"
                value={imageSpacing}
                onChange={(e) => {
                  const newSpacing = Number(e.target.value)
                  onImageSpacingChange(newSpacing)
                  // 当间距非0时，自动关闭吸附功能
                  if (newSpacing > 0 && magneticSnapEnabled) {
                    onMagneticSnapToggle()
                  }
                  // 当间距变为0时，自动重新开启吸附功能
                  if (newSpacing === 0 && !magneticSnapEnabled) {
                    onMagneticSnapToggle()
                  }
                }}
                className="w-full h-2 bg-purple-200 dark:bg-purple-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-xs text-purple-600 dark:text-purple-400">
                <span>0px</span>
                <span>20px</span>
              </div>
              {imageSpacing > 0 && (
                <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                  拖动时图片间距离不能小于 {imageSpacing}px
                </p>
              )}
            </div>

            {/* 自动排列开关 */}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-purple-200 dark:border-purple-700">
              <label className="text-xs font-medium text-purple-900 dark:text-purple-100">自动排列</label>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAutoArrangeChange?.(!autoArrange)
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAutoArrangeChange?.(!autoArrange)
                }}
                className={`relative w-11 h-6 rounded-full transition-colors touch-manipulation ${
                  autoArrange ? 'bg-purple-500' : 'bg-gray-300'
                }`}
                style={{
                  position: 'relative',
                  zIndex: 10,
                }}
              >
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                  autoArrange ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* 列数设置 */}
            {autoArrange && (
              <div className="space-y-1.5 mt-3 pt-3 border-t border-purple-200 dark:border-purple-700">
                <div className="flex items-center justify-between">
                  <label htmlFor="columnsDesktop" className="text-xs font-medium text-purple-900 dark:text-purple-100">列数</label>
                  <span className="text-xs text-purple-700 dark:text-purple-300 font-medium">{columns}</span>
                </div>
                <input
                  id="columnsDesktop"
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={columns}
                  onChange={(e) => {
                    const newColumns = Number(e.target.value)
                    onColumnsChange?.(newColumns)
                  }}
                  className="w-full h-2 bg-purple-200 dark:bg-purple-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <div className="flex justify-between text-xs text-purple-600 dark:text-purple-400">
                  <span>1</span>
                  <span>6</span>
                </div>
                
                {/* 行数设置 */}
                <div className="space-y-1.5 mt-3 pt-3 border-t border-purple-200 dark:border-purple-700">
                  <div className="flex items-center justify-between">
                    <label htmlFor="rowsDesktop" className="text-xs font-medium text-purple-900 dark:text-purple-100">行数</label>
                    <span className="text-xs text-purple-700 dark:text-purple-300 font-medium">
                      {rows === null ? '自动' : rows}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="rowsDesktop"
                      type="range"
                      min="1"
                      max="6"
                      step="1"
                      value={rows === null ? 1 : rows}
                      onChange={(e) => {
                        const newRows = Number(e.target.value)
                        onRowsChange?.(newRows)
                      }}
                      className="flex-1 h-2 bg-purple-200 dark:bg-purple-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRowsChange?.(null)
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRowsChange?.(null)
                      }}
                      className={`px-2 py-1 text-xs rounded transition-colors touch-manipulation ${
                        rows === null
                          ? 'bg-purple-500 dark:bg-purple-600 text-white'
                          : 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
                      }`}
                      style={{
                        position: 'relative',
                        zIndex: 10,
                      }}
                    >
                      自动
                    </button>
                  </div>
                  <div className="flex justify-between text-xs text-purple-600 dark:text-purple-400">
                    <span>1</span>
                    <span>6</span>
                  </div>
                  <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                    {rows === null ? '根据图片数量和列数自动计算行数' : '固定行数，超出将自动换行'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 下载控制面板 */}
          <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/30 dark:to-amber-900/30 border border-orange-200 dark:border-orange-700 rounded-lg p-2.5 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-orange-500 dark:bg-orange-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-white text-base">💾</span>
              </div>
              <p className="text-sm font-semibold text-orange-900 dark:text-orange-100">下载设置</p>
            </div>

            <div className="space-y-2.5">
              {/* 下载方式选择 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-orange-900 dark:text-orange-100 block">下载方式</label>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="downloadModeDesktop"
                      value="canvas"
                      checked={downloadMode === 'canvas'}
                      onChange={(e) => onDownloadModeChange?.(e.target.value)}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 focus:ring-2"
                    />
                    <span className="text-xs text-orange-900 dark:text-orange-100">按画布尺寸下载</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="downloadModeDesktop"
                      value="content"
                      checked={downloadMode === 'content'}
                      onChange={(e) => onDownloadModeChange?.(e.target.value)}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 focus:ring-2"
                    />
                    <span className="text-xs text-orange-900 dark:text-orange-100">按图片区域下载</span>
                  </label>
                </div>
                {downloadMode === 'content' && (
                  <p className="text-xs text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/30 rounded px-2 py-1 mt-1">
                    💡 自动裁掉画布多余部分，仅保留图片区域
                  </p>
                )}
              </div>

              {/* 清晰度选择 */}
              <div className="space-y-1.5 pt-2 border-t border-orange-200 dark:border-orange-700">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-orange-900 dark:text-orange-100">导出清晰度</label>
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400">{exportResolution}x</span>
                </div>
                <select
                  value={exportResolution}
                  onChange={(e) => {
                    if (!(customCanvasSize.width !== null && customCanvasSize.height !== null)) {
                      onExportResolutionChange?.(Number(e.target.value))
                    }
                  }}
                  disabled={customCanvasSize.width !== null && customCanvasSize.height !== null}
                  className={`w-full px-2 py-1.5 text-xs border border-orange-300 dark:border-orange-600 rounded-lg bg-white dark:bg-[#1f1f1f] text-orange-900 dark:text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                    customCanvasSize.width !== null && customCanvasSize.height !== null ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <option value={1}>标准 (1x)</option>
                  <option value={2}>高清 (2x)</option>
                  <option value={4}>超高清 (4x)</option>
                </select>
                {customCanvasSize.width !== null && customCanvasSize.height !== null && (
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    自定义像素模式下，清晰度选项已禁用
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
      )}
    </>
  )
}

// 辅助函数：RGB转Hex
function rgbToHex(rgb) {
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

// 辅助函数：Hex转RGB
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

