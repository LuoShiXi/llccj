import React from "react"
import { Trash2, Plus } from "lucide-react"

/**
 * 浮动操作面板组件（移动端）
 * @param {Object} props - 组件属性
 * @param {boolean} props.previewMode - 是否为预览模式
 * @param {string|null} props.selectedImageId - 当前选中的图片ID
 * @param {Function} props.onImageUpload - 上传图片的回调函数
 * @param {React.RefObject} props.fileInputRef - 文件输入框的引用
 * @param {Function} props.onDeleteImage - 删除图片的回调函数
 * @param {Function} props.onClearSelection - 清除选中状态的回调函数
 * @param {number} props.currentImageCount - 当前图片数量
 * @param {number} props.maxImages - 最大图片数量
 */
export default function FloatingActionPanel({
  previewMode,
  selectedImageId,
  onImageUpload,
  fileInputRef,
  onDeleteImage,
  onClearSelection,
  currentImageCount = 0,
  maxImages = 10,
}) {
  if (previewMode) return null
  
  const isMaxReached = currentImageCount >= maxImages

  return (
    <div className="lg:hidden fixed right-2 top-1/2 -translate-y-1/2 z-50 animate-slide-in-right">
      <div className="flex flex-col gap-2">
        {/* 上传按钮 - 始终显示 */}
        {onImageUpload && fileInputRef && (
          <label 
            className={`w-12 h-12 flex items-center justify-center transition-all duration-200 active:scale-95 rounded-full ${
              isMaxReached
                ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                : 'text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 active:text-blue-700 dark:active:text-blue-200 cursor-pointer'
            }`}
            aria-label="上传图片"
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onImageUpload}
              className="hidden"
              ref={fileInputRef}
              disabled={isMaxReached}
            />
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-sm ${
              isMaxReached
                ? 'bg-gray-50/80 dark:bg-gray-800/50'
                : 'bg-blue-50/80 dark:bg-blue-900/50 hover:bg-blue-100/80 dark:hover:bg-blue-800/50 active:scale-90'
            }`}>
              <Plus size={20} strokeWidth={2} aria-hidden="true" />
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
                onClearSelection && onClearSelection()
              }
            }}
            className="w-12 h-12 flex items-center justify-center text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 active:text-red-700 dark:active:text-red-200 transition-all duration-200 active:scale-95 rounded-full"
            aria-label="删除选中的图片"
          >
            <div className="w-12 h-12 rounded-full bg-red-50/80 dark:bg-red-900/50 flex items-center justify-center transition-all duration-200 hover:bg-red-100/80 dark:hover:bg-red-800/50 active:scale-90 backdrop-blur-sm">
              <Trash2 size={20} strokeWidth={2} aria-hidden="true" />
            </div>
          </button>
        )}
      </div>
    </div>
  )
}

