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
    <div className="lg:hidden fixed right-3 top-1/2 -translate-y-1/2 z-50 animate-slide-in-right">
      <div className="bg-white/98 dark:bg-[#111111]/98 backdrop-blur-md rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] border border-gray-100/50 dark:border-gray-700/50 overflow-hidden flex flex-col transition-colors">
        {/* 上传按钮 - 始终显示 */}
        {onImageUpload && fileInputRef && (
          <label className={`w-16 h-16 flex flex-col items-center justify-center gap-1 transition-all duration-200 active:scale-95 ${
            isMaxReached
              ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
              : 'text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 active:text-blue-700 dark:active:text-blue-200 hover:bg-blue-50/80 dark:hover:bg-blue-900/50 active:bg-blue-100/80 dark:active:bg-blue-800/50 cursor-pointer'
          }`}>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onImageUpload}
              className="hidden"
              ref={fileInputRef}
              disabled={isMaxReached}
            />
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
              isMaxReached
                ? 'bg-gray-50 dark:bg-gray-800/50'
                : 'bg-blue-50 dark:bg-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-800/50 active:scale-90'
            }`}>
              <Plus size={18} strokeWidth={2} />
            </div>
            <span className="text-[10px] font-medium">上传</span>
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
            className="w-16 h-16 flex flex-col items-center justify-center gap-1 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 active:text-red-700 dark:active:text-red-200 hover:bg-red-50/80 dark:hover:bg-red-900/50 active:bg-red-100/80 dark:active:bg-red-800/50 transition-all duration-200 active:scale-95"
            title="删除"
          >
            <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/50 flex items-center justify-center transition-all duration-200 hover:bg-red-100 dark:hover:bg-red-800/50 active:scale-90">
              <Trash2 size={18} strokeWidth={2} />
            </div>
          </button>
        )}
      </div>
    </div>
  )
}

