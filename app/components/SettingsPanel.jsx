"use client"

import { useState, useRef } from "react"
import { Card } from "./ui/Card"
import { Button } from "./ui/Button"
import { Download, ChevronRight, Image as ImageIcon, X } from "lucide-react"

/**
 * 设置面板组件 - 右侧面板
 * @param {Object} props
 * @param {boolean} props.isOpen - 面板是否展开
 * @param {Function} props.onClose - 关闭面板的回调
 * @param {boolean} props.magneticSnapEnabled - 磁性吸附是否启用
 * @param {number} props.magneticSnapDistance - 磁性吸附距离
 * @param {Function} props.onMagneticSnapToggle - 切换磁性吸附的回调
 * @param {Function} props.onMagneticSnapDistanceChange - 改变磁性吸附距离的回调
 * @param {Function} props.onDownload - 下载图片的回调
 * @param {Array} props.selectedImageUrls - 选中的图片URL数组
 * @param {string} props.backgroundColor - 背景颜色值（RGB格式，如 "rgb(255,255,255)" 或 "transparent"）
 * @param {string} props.backgroundImage - 背景图片URL
 * @param {number} props.backgroundImageOpacity - 背景图片透明度（0-1）
 * @param {number} props.backgroundImageScale - 背景图片缩放比例（0.1-3）
 * @param {Function} props.onBackgroundColorChange - 背景颜色改变的回调
 * @param {Function} props.onBackgroundImageChange - 背景图片改变的回调
 * @param {Function} props.onBackgroundImageOpacityChange - 背景图片透明度改变的回调
 * @param {Function} props.onBackgroundImageScaleChange - 背景图片缩放比例改变的回调
 */
export default function SettingsPanel({
  isOpen = true,
  onClose,
  magneticSnapEnabled = true,
  magneticSnapDistance = 10,
  onMagneticSnapToggle,
  onMagneticSnapDistanceChange,
  onDownload,
  selectedImageUrls = [],
  backgroundColor = "rgb(248, 250, 252)",
  backgroundImage = null,
  backgroundImageOpacity = 1,
  backgroundImageScale = 1,
  onBackgroundColorChange,
  onBackgroundImageChange,
  onBackgroundImageOpacityChange,
  onBackgroundImageScaleChange,
}) {
  const fileInputRef = useRef(null)
  const colorPickerRef = useRef(null)
  if (!isOpen) return null

  return (
    <>
      {/* 移动端遮罩层 */}
      <div 
        className="lg:hidden fixed inset-0 bg-black/30 z-40 backdrop-blur-sm"
        onClick={onClose}
      />
      <Card 
        className="
          w-full lg:w-[240px] xl:w-[300px]
          transition-all duration-300 ease-in-out
          bg-white border border-gray-200 shadow-lg flex flex-col overflow-hidden
          p-3 sm:p-4
          max-h-[70vh] lg:max-h-full
          lg:relative
          fixed lg:static bottom-0 left-0 right-0 lg:bottom-auto lg:left-auto lg:right-auto
          z-50
          rounded-t-2xl lg:rounded-xl
        "
      >
        {/* 移动端拖动指示器 */}
        <div className="lg:hidden flex justify-center pt-2 pb-3">
          <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
        </div>

        {/* 折叠按钮 - 大屏显示 */}
        {onClose && (
          <button
            onClick={onClose}
            className="hidden lg:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-16 bg-white border border-gray-300 rounded-l-lg items-center justify-center hover:bg-gray-50 shadow-md transition-all"
          >
            <ChevronRight size={16} />
          </button>
        )}

        <div className="flex flex-col gap-3 h-full overflow-y-auto">
          {/* 背景设置面板 */}
          <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 border-2 border-indigo-200 rounded-lg lg:rounded-xl p-3 lg:p-4 flex-shrink-0">
            <div className="flex items-start gap-2 mb-3">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-indigo-500 rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-white text-lg lg:text-xl">🎨</span>
              </div>
              <div className="flex-1">
                <p className="text-sm lg:text-base font-semibold text-indigo-900 mb-0.5">画布背景</p>
                <p className="text-xs text-indigo-700">设置拼图画布的背景</p>
              </div>
            </div>

            {/* 背景类型选择 */}
            <div className="space-y-3">
              {/* RGB颜色选择 */}
              <div className="space-y-2">
                <label className="text-xs lg:text-sm font-medium text-indigo-900 block">背景颜色</label>
                {backgroundImage && (
                  <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                    💡 有背景图片时无法设置背景颜色，请先删除背景图片
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="color"
                      value={backgroundColor === "transparent" ? "#f8fafc" : backgroundColor.startsWith("rgb") ? rgbToHex(backgroundColor) : backgroundColor}
                      onChange={(e) => {
                        const hex = e.target.value
                        const rgb = hexToRgb(hex)
                        if (rgb) {
                          onBackgroundColorChange(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)
                        }
                      }}
                      className="w-full h-8 rounded-lg cursor-pointer border-2 border-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={backgroundImage !== null}
                    />
                  </div>
                  {backgroundColor !== "transparent" && (
                    <>
                      {/* 隐藏的颜色选择器 */}
                      <input
                        ref={colorPickerRef}
                        type="color"
                        value={backgroundColor.startsWith("rgb") ? rgbToHex(backgroundColor) : backgroundColor}
                        onChange={(e) => {
                          const newHex = e.target.value
                          const rgb = hexToRgb(newHex)
                          if (rgb) {
                            onBackgroundColorChange(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)
                          }
                        }}
                        className="hidden"
                        disabled={backgroundImage !== null}
                      />
                      <button
                        onClick={() => {
                          if (backgroundImage) {
                            return // 如果有背景图片，不触发
                          }
                          colorPickerRef.current?.click()
                        }}
                        disabled={backgroundImage !== null}
                        className="px-2 py-1 text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-100"
                        title={backgroundImage ? "请先删除背景图片" : "打开颜色选择器"}
                      >
                        自定义
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* 透明背景选项 */}
              <div className="flex items-center justify-between pb-2 border-b border-indigo-200">
                <label htmlFor="transparentBg" className="text-xs lg:text-sm font-medium text-indigo-900 cursor-pointer">
                  透明背景
                </label>
                <button
                  id="transparentBg"
                  onClick={() => {
                    if (backgroundColor === "transparent") {
                      onBackgroundColorChange("rgb(248, 250, 252)")
                    } else {
                      onBackgroundColorChange("transparent")
                      if (backgroundImage) {
                        onBackgroundImageChange(null)
                      }
                    }
                  }}
                  className={`relative inline-flex h-5 w-9 lg:h-6 lg:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                    backgroundColor === "transparent" ? "bg-indigo-600" : "bg-gray-300"
                  }`}
                  disabled={backgroundImage !== null}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 lg:h-4 lg:w-4 transform rounded-full bg-white transition-transform ${
                      backgroundColor === "transparent" ? "translate-x-5 lg:translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* 上传图片作为背景 */}
              <div className="space-y-2">
                <label className="text-xs lg:text-sm font-medium text-indigo-900 block">背景图片</label>
                {backgroundImage ? (
                  <div className="relative space-y-2">
                    <div className="relative w-full h-24 rounded-lg overflow-hidden border-2 border-indigo-200">
                      <img
                        src={backgroundImage}
                        alt="背景图片"
                        className="w-full h-full object-cover"
                        style={{ opacity: backgroundImageOpacity }}
                      />
                      <button
                        onClick={() => {
                          onBackgroundImageChange(null)
                          onBackgroundImageOpacityChange(1) // 重置透明度
                          onBackgroundImageScaleChange(1) // 重置缩放
                          if (backgroundColor === "transparent") {
                            onBackgroundColorChange("rgb(248, 250, 252)")
                          }
                        }}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    
                    {/* 透明度调整 */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="bgOpacity" className="text-xs lg:text-sm font-medium text-indigo-900">
                          透明度
                        </label>
                        <span className="text-xs lg:text-sm font-bold text-indigo-600">
                          {Math.round(backgroundImageOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        id="bgOpacity"
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={backgroundImageOpacity * 100}
                        onChange={(e) => onBackgroundImageOpacityChange(Number(e.target.value) / 100)}
                        className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-xs text-indigo-600">
                        <span>0%</span>
                        <span>100%</span>
                      </div>
                    </div>
                    
                    {/* 缩放比例调整 */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="bgScale" className="text-xs lg:text-sm font-medium text-indigo-900">
                          缩放比例
                        </label>
                        <span className="text-xs lg:text-sm font-bold text-indigo-600">
                          {Math.round(backgroundImageScale * 100)}%
                        </span>
                      </div>
                      <input
                        id="bgScale"
                        type="range"
                        min="10"
                        max="300"
                        step="5"
                        value={backgroundImageScale * 100}
                        onChange={(e) => onBackgroundImageScaleChange(Number(e.target.value) / 100)}
                        className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-xs text-indigo-600">
                        <span>10%</span>
                        <span>300%</span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-indigo-600">点击右上角删除背景图片</p>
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
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2 px-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-2 text-xs lg:text-sm"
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
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg lg:rounded-xl p-3 lg:p-4 flex-shrink-0">
            <div className="flex items-start gap-2 mb-3">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-purple-500 rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-white text-lg lg:text-xl">🧲</span>
              </div>
              <div className="flex-1">
                <p className="text-sm lg:text-base font-semibold text-purple-900 mb-0.5">磁性吸附</p>
                <p className="text-xs text-purple-700">图片相邻时自动对齐</p>
              </div>
            </div>

            {/* 吸附开关 */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-purple-200">
              <label htmlFor="snapToggle" className="text-xs lg:text-sm font-medium text-purple-900 cursor-pointer">
                启用吸附
              </label>
              <button
                id="snapToggle"
                onClick={onMagneticSnapToggle}
                className={`relative inline-flex h-5 w-9 lg:h-6 lg:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                  magneticSnapEnabled ? "bg-purple-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 lg:h-4 lg:w-4 transform rounded-full bg-white transition-transform ${
                    magneticSnapEnabled ? "translate-x-5 lg:translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* 吸附距离调整 */}
            {magneticSnapEnabled && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="snapDistance" className="text-xs lg:text-sm font-medium text-purple-900">
                    吸附距离
                  </label>
                  <span className="text-xs lg:text-sm font-bold text-purple-600">{magneticSnapDistance}px</span>
                </div>
                <input
                  id="snapDistance"
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={magneticSnapDistance}
                  onChange={(e) => onMagneticSnapDistanceChange(Number(e.target.value))}
                  className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
                <div className="flex justify-between text-xs text-purple-600">
                  <span>5px</span>
                  <span>30px</span>
                </div>
              </div>
            )}
          </div>

          {selectedImageUrls.length > 0 && (
            <>
              <Button
                onClick={onDownload}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 py-3 lg:py-4 text-sm lg:text-base font-semibold rounded-lg lg:rounded-xl"
                disabled={!selectedImageUrls.length}
              >
                <Download size={18} />
                下载高清作品
              </Button>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg lg:rounded-xl p-3 lg:p-4 flex-shrink-0">
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-500 rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                    <span className="text-white text-lg lg:text-xl">💡</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm lg:text-base font-semibold text-blue-900 mb-2">操作指南</p>
                    <ul className="space-y-1.5 lg:space-y-2 text-xs lg:text-sm text-blue-800">
                      <li className="flex items-start gap-1.5">
                        <span className="text-blue-500 mt-0.5">•</span>
                        <span>点击左侧图片选中，拖动到画布上自由排列</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="text-blue-500 mt-0.5">•</span>
                        <span>双击画布上的图片可以裁剪编辑</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="text-blue-500 mt-0.5">•</span>
                        <span>完成创作后点击上方按钮下载作品</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </Card>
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

