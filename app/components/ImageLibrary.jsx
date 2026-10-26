"use client"

import React, { useRef } from "react"
import { Card } from "./ui/Card"
import { Plus, Trash2, ImageIcon } from "lucide-react"
import ImageThumbnailList from "./ImageThumbnailList"
/**
 * 图片库组件 - 左侧面板
 * @param {Object} props
 * @param {Array} props.images - 所有上传的图片数组
 * @param {Array} props.selectedImageIds - 选中的图片ID数组
 * @param {number} props.maxImages - 最大支持的图片数量
 * @param {boolean} props.isOpen - 面板是否展开
 * @param {Function} props.onImageSelect - 选择图片的回调
 * @param {Function} props.onImageUpload - 上传图片的回调
 * @param {Function} props.onDeleteImage - 删除图片的回调
 * @param {Function} props.onImageReorder - 图片重新排序的回调 (fromIndex, toIndex)
 * @param {string} props.mobileActiveTab - 移动端当前激活的标签 ('images' | 'settings')
 * @param {boolean} [props.isMobile] - 是否为移动端
 * @param {Function} [props.onClose] - 关闭回调 (移动端)
 * @param {boolean} [props.dragDropHint] - 是否显示拖拽上传提示
 */
export default function ImageLibrary({
  images = [],
  selectedImageIds = [],
  maxImages = 20,
  isOpen = true,
  onImageSelect,
  onImageUpload,
  onDeleteImage,
  onImageReorder,
  mobileActiveTab,
  isMobile = false,
  onClose,
  dragDropHint = false,
}) {
  const fileInputRef = useRef(null)
  const lastDropTimeRef = useRef(0)

  // 调试：监控 images prop 变化
  React.useEffect(() => {
    console.log('ImageLibrary: 接收到 images prop，数量:', images.length, images)
  }, [images])

  if (!isOpen) return null

  return (
    <>
      {/* 桌面端：保持原有的侧边栏面板 */}
      <Card
        className="
          flex
          w-full h-full
          bg-white dark:bg-[#111111] border border-gray-200 dark:border-gray-700 shadow-lg flex-col overflow-hidden
          p-3 sm:p-4
          rounded-xl
        "
      >
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base lg:text-lg font-semibold text-gray-800 dark:text-gray-200">图片库</h2>
            <span className="text-xs lg:text-sm bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full font-medium">
              {images.length}/{maxImages}
            </span>
          </div>

          {/* Mobile "Done" Button */}
          {isMobile && images.length > 0 && (
            <button
              onClick={onClose}
              className="text-xs font-bold text-white bg-blue-600 px-3 py-1.5 rounded-full shadow-sm active:scale-95 transition-all"
            >
              完成 ({images.length})
            </button>
          )}
        </div>

        {/* 上传按钮 */}
        <div className="mb-3 flex-shrink-0">
          <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl transition-all duration-200 ${images.length >= maxImages
            ? 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 cursor-not-allowed opacity-50'
            : 'border-blue-300 dark:border-blue-600 bg-blue-50/50 dark:bg-blue-900/20 hover:bg-blue-100/50 dark:hover:bg-blue-900/30 hover:border-blue-400 dark:hover:border-blue-500 cursor-pointer'
            }`}>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onImageUpload}
              className="hidden"
              ref={fileInputRef}
              disabled={images.length >= maxImages}
            />
            <Plus size={24} className={`mb-1 ${images.length >= maxImages
              ? 'text-gray-400 dark:text-gray-500'
              : 'text-blue-500 dark:text-blue-400'
              }`} aria-hidden="true" />
            <p className={`text-xs lg:text-sm font-medium ${images.length >= maxImages
              ? 'text-gray-400 dark:text-gray-500'
              : 'text-gray-700 dark:text-gray-300'
              }`}>
              {images.length >= maxImages
                ? `已达上限 (${maxImages}张)`
                : dragDropHint && !isMobile
                  ? '点击上传或拖拽图片'
                  : '点击上传图片'}
            </p>
            {dragDropHint && !isMobile && images.length < maxImages && (
              <span className="mt-0.5 text-[10px] text-gray-400 dark:text-gray-500">
                也可拖拽到页面任意位置
              </span>
            )}
          </label>
        </div>

        {images.length > 0 ? (
          <div className={`flex-1 overflow-y-auto min-h-0 touch-pan-y ${isMobile ? 'pb-48' : ''}`}>
            <div className="sticky top-0 bg-white dark:bg-[#111111] z-10 pb-2">
              <h3 className="text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300">已上传图片</h3>
              <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {isMobile ? '点击图片选中' : '点击图片选中，拖拽可调整列表顺序'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {images.map((img, index) => (
                <div
                  key={img.id}
                  draggable={!isMobile}
                  onDragStart={(e) => {
                    if (isMobile) return
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', index.toString())
                    if (e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.opacity = '0.6'
                      e.currentTarget.style.cursor = 'grabbing'
                    }
                  }}
                  onDragEnd={(e) => {
                    if (isMobile) return
                    if (e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.opacity = ''
                      e.currentTarget.style.cursor = ''
                    }
                    // 重置所有可能的拖拽样式
                    const allItems = e.currentTarget.parentElement?.children || []
                    Array.from(allItems).forEach((item) => {
                      if (item instanceof HTMLElement) {
                        item.style.borderColor = ''
                        item.style.backgroundColor = ''
                      }
                    })
                  }}
                  onDragOver={(e) => {
                    if (isMobile) return
                    e.preventDefault()
                    e.stopPropagation()
                    e.dataTransfer.dropEffect = 'move'
                    if (e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.borderColor = '#60a5fa'
                      e.currentTarget.style.backgroundColor = 'rgba(219, 234, 254, 0.3)'
                    }
                  }}
                  onDragLeave={(e) => {
                    if (isMobile) return
                    if (e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.borderColor = ''
                      e.currentTarget.style.backgroundColor = ''
                    }
                  }}
                  onDrop={(e) => {
                    if (isMobile) return
                    e.preventDefault()
                    e.stopPropagation()

                    // 记录拖拽完成时间
                    lastDropTimeRef.current = Date.now()

                    if (e.currentTarget && e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.borderColor = ''
                      e.currentTarget.style.backgroundColor = ''
                    }
                    const fromIndex = parseInt(e.dataTransfer.getData('text/plain'))
                    const toIndex = index
                    if (fromIndex !== toIndex && !isNaN(fromIndex) && onImageReorder) {
                      onImageReorder(fromIndex, toIndex)
                    }
                  }}
                  className={`relative rounded-lg overflow-hidden border transition-all duration-200 group h-20
                    ${!isMobile ? 'cursor-grab active:cursor-grabbing' : ''}
                    ${selectedImageIds.includes(img.id)
                      ? "border-blue-400 dark:border-blue-500 shadow-md"
                      : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                    }`}
                  onClick={(e) => {
                    // 如果刚刚完成拖拽（200ms内），不触发点击
                    if (Date.now() - lastDropTimeRef.current < 200) {
                      return
                    }
                    e.stopPropagation() // 阻止事件冒泡，防止画布点击误触发
                    onImageSelect(img.id)
                  }}
                >
                  <img src={img.url || "/placeholder.svg"} alt={img.name || `拼图图片 ${img.id || ''}`} className="w-full h-full object-cover pointer-events-none select-none" draggable="false" />
                  <div className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button
                      className="w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg transition-all"
                      onClick={(e) => onDeleteImage(img.id, e)}
                      title="删除图片"
                      aria-label="删除图片"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                    </button>
                  </div>
                  {selectedImageIds.includes(img.id) && (
                    <div className="absolute inset-0 bg-blue-500/20 z-10"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center py-4 px-2">
              <ImageIcon size={32} className="text-gray-300 dark:text-gray-600 mx-auto mb-2" aria-label="空状态图标" aria-hidden="true" />
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">还没有上传图片</p>
              {dragDropHint && !isMobile && (
                <p className="mt-1 text-[10px] text-gray-400 dark:text-gray-500">
                  也可以直接拖拽图片到页面
                </p>
              )}
            </div>
          </div>
        )}
      </Card >
    </>
  )
}
