"use client"

import { useRef } from "react"
import { Card } from "./ui/Card"
import { Plus, Trash2, ImageIcon } from "lucide-react"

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
}) {
  const fileInputRef = useRef(null)

  if (!isOpen) return null

  return (
    <>
      {/* 移动端：底部缩略图条 */}
      {mobileActiveTab === 'images' && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
          {/* 标题栏和上传按钮 */}
          <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200">
            <span className="text-xs font-semibold text-gray-800">
              图片库 ({images.length}/{maxImages})
            </span>
            <label className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg cursor-pointer transition-all text-xs font-medium active:scale-95">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onImageUpload}
                className="hidden"
                ref={fileInputRef}
              />
              <Plus size={16} />
              <span>上传</span>
            </label>
          </div>

          {/* 缩略图水平滚动列表 */}
          {images.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide">
            {images.map((img, index) => (
              <div
                key={img.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move'
                  e.dataTransfer.setData('text/plain', index.toString())
                  if (e.currentTarget instanceof HTMLElement) {
                    e.currentTarget.style.opacity = '0.6'
                    e.currentTarget.style.cursor = 'grabbing'
                  }
                }}
                onDragEnd={(e) => {
                  if (e.currentTarget instanceof HTMLElement) {
                    e.currentTarget.style.opacity = ''
                    e.currentTarget.style.cursor = ''
                  }
                  const allItems = e.currentTarget.parentElement?.children || []
                  Array.from(allItems).forEach((item) => {
                    if (item instanceof HTMLElement) {
                      item.style.borderColor = ''
                      item.style.backgroundColor = ''
                    }
                  })
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  e.dataTransfer.dropEffect = 'move'
                  if (e.currentTarget instanceof HTMLElement) {
                    e.currentTarget.style.borderColor = '#60a5fa'
                    e.currentTarget.style.backgroundColor = 'rgba(219, 234, 254, 0.3)'
                  }
                }}
                onDragLeave={(e) => {
                  if (e.currentTarget instanceof HTMLElement) {
                    e.currentTarget.style.borderColor = ''
                    e.currentTarget.style.backgroundColor = ''
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (e.currentTarget && e.currentTarget instanceof HTMLElement) {
                    e.currentTarget.style.borderColor = ''
                    e.currentTarget.style.backgroundColor = ''
                    if (e.currentTarget.dataset) {
                      e.currentTarget.dataset.justDragged = 'true'
                      setTimeout(() => {
                        if (e.currentTarget && e.currentTarget.dataset) {
                          delete e.currentTarget.dataset.justDragged
                        }
                      }, 100)
                    }
                  }
                  const fromIndex = parseInt(e.dataTransfer.getData('text/plain'))
                  const toIndex = index
                  if (fromIndex !== toIndex && !isNaN(fromIndex) && onImageReorder) {
                    onImageReorder(fromIndex, toIndex)
                  }
                }}
                className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border cursor-grab active:cursor-grabbing transition-all duration-200 group
                  ${
                    selectedImageIds.includes(img.id)
                      ? "border-blue-400 shadow-md"
                      : "border-gray-300"
                  }`}
                onClick={(e) => {
                  if (e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.justDragged === 'true') {
                    return
                  }
                  onImageSelect(img.id)
                }}
              >
                <img src={img.url || "/placeholder.svg"} alt={img.name} className="w-full h-full object-cover pointer-events-none select-none" draggable="false" />
                {/* 移动端：始终显示删除按钮 */}
                <div className="absolute top-0.5 right-0.5 z-10">
                  <button
                    className="w-5 h-5 bg-red-500/90 active:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg transition-all active:scale-90"
                    onClick={(e) => {
                      e.stopPropagation()
                      // 移动端删除前先确认
                      if (window.confirm('确定要删除这张图片吗？')) {
                        onDeleteImage(img.id, e)
                      }
                    }}
                    title="删除图片"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
                {selectedImageIds.includes(img.id) && (
                  <div className="absolute inset-0 bg-blue-500/20 z-10"></div>
                )}
              </div>
            ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-6">
              <div className="text-center">
                <ImageIcon size={24} className="text-gray-300 mx-auto mb-1" />
                <p className="text-xs text-gray-500 font-medium">还没有上传图片</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 桌面端：保持原有的侧边栏面板 */}
      <Card 
        className="
          hidden lg:flex
          w-[240px] xl:w-[300px]
          bg-white border border-gray-200 shadow-lg flex-col overflow-hidden
          p-3 sm:p-4
          rounded-xl
        "
      >
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <h2 className="text-base lg:text-lg font-semibold text-gray-800">图片库</h2>
          <span className="text-xs lg:text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
            {images.length}/{maxImages}
          </span>
        </div>

        {/* 上传按钮 */}
        <div className="mb-3 flex-shrink-0">
          <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-blue-300 rounded-xl cursor-pointer bg-blue-50/50 hover:bg-blue-100/50 hover:border-blue-400 transition-all duration-200">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onImageUpload}
              className="hidden"
              ref={fileInputRef}
            />
            <Plus size={24} className="text-blue-500 mb-1" />
            <p className="text-xs lg:text-sm text-gray-700 font-medium">点击上传图片</p>
          </label>
        </div>

        {images.length > 0 ? (
          <div className="flex-1 overflow-y-auto min-h-0">
            <h3 className="text-xs lg:text-sm font-medium text-gray-700 mb-2 sticky top-0 bg-white">已上传图片</h3>
            <div className="grid grid-cols-2 gap-2">
              {images.map((img, index) => (
                <div
                  key={img.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', index.toString())
                    if (e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.opacity = '0.6'
                      e.currentTarget.style.cursor = 'grabbing'
                    }
                  }}
                  onDragEnd={(e) => {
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
                    e.preventDefault()
                    e.stopPropagation()
                    e.dataTransfer.dropEffect = 'move'
                    if (e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.borderColor = '#60a5fa'
                      e.currentTarget.style.backgroundColor = 'rgba(219, 234, 254, 0.3)'
                    }
                  }}
                  onDragLeave={(e) => {
                    if (e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.borderColor = ''
                      e.currentTarget.style.backgroundColor = ''
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    if (e.currentTarget && e.currentTarget instanceof HTMLElement) {
                      e.currentTarget.style.borderColor = ''
                      e.currentTarget.style.backgroundColor = ''
                      // 标记刚刚完成拖拽，避免触发点击
                      if (e.currentTarget.dataset) {
                        e.currentTarget.dataset.justDragged = 'true'
                        setTimeout(() => {
                          if (e.currentTarget && e.currentTarget.dataset) {
                            delete e.currentTarget.dataset.justDragged
                          }
                        }, 100)
                      }
                    }
                    const fromIndex = parseInt(e.dataTransfer.getData('text/plain'))
                    const toIndex = index
                    if (fromIndex !== toIndex && !isNaN(fromIndex) && onImageReorder) {
                      onImageReorder(fromIndex, toIndex)
                    }
                  }}
                  className={`relative rounded-lg overflow-hidden border cursor-grab active:cursor-grabbing transition-all duration-200 group h-20
                    ${
                      selectedImageIds.includes(img.id)
                        ? "border-blue-400 shadow-md"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  onClick={(e) => {
                    // 如果刚刚完成拖拽，不触发点击
                    if (e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.justDragged === 'true') {
                      return
                    }
                    onImageSelect(img.id)
                  }}
                >
                  <img src={img.url || "/placeholder.svg"} alt={img.name} className="w-full h-full object-cover pointer-events-none select-none" draggable="false" />
                  <div className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button
                      className="w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg transition-all"
                      onClick={(e) => onDeleteImage(img.id, e)}
                      title="删除图片"
                    >
                      <Trash2 size={12} />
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
              <ImageIcon size={32} className="text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500 font-medium">还没有上传图片</p>
            </div>
          </div>
        )}
      </Card>
    </>
  )
}

