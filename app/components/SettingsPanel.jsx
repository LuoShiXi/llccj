"use client"

import { Card } from "./ui/Card"
import { Button } from "./ui/Button"
import { Download, ChevronRight } from "lucide-react"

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
}) {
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

