"use client"

import { useState, useRef, useEffect } from "react"
import { X } from "lucide-react"

/**
 * 移动端可拖拽底部面板组件
 * @param {Object} props
 * @param {boolean} props.isOpen - 面板是否打开
 * @param {Function} props.onClose - 关闭面板的回调
 * @param {string} props.title - 面板标题
 * @param {React.ReactNode} props.children - 面板内容
 */
export default function MobileBottomSheet({
  isOpen,
  onClose,
  title,
  children,
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const sheetRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    if (!isOpen) {
      setCurrentY(0)
      setIsDragging(false)
    }
  }, [isOpen])

  const handleTouchStart = (e) => {
    // 只允许在标题栏区域拖拽，按钮和输入框不触发拖拽
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('[role="button"]')) {
      return
    }
    setIsDragging(true)
    setStartY(e.touches[0].clientY)
    e.preventDefault()
  }

  const handleTouchMove = (e) => {
    if (!isDragging) return
    const touchY = e.touches[0].clientY
    const deltaY = touchY - startY
    // 只允许向下拖拽
    if (deltaY > 0) {
      setCurrentY(deltaY)
    }
    e.preventDefault()
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    setIsDragging(false)
    
    const threshold = 100 // 拖拽阈值（像素）
    
    if (currentY > threshold) {
      // 向下拖拽超过阈值，关闭面板
      onClose()
    }
    
    setCurrentY(0)
  }

  if (!isOpen) return null

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 bg-black/30 z-[65] backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* 底部面板 */}
      <div
        ref={sheetRef}
        className="lg:hidden fixed left-0 right-0 z-[70] bg-white dark:bg-[#111111] rounded-t-3xl shadow-2xl transition-all duration-300 ease-out flex flex-col"
        style={{
          bottom: 0,
          maxHeight: '90vh',
          transform: isDragging ? `translateY(${currentY}px)` : 'translateY(0)',
        }}
      >
        {/* 拖拽指示器和标题栏 */}
        <div 
          className="flex flex-col items-center pt-3 pb-2 cursor-grab active:cursor-grabbing select-none flex-shrink-0"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="w-12 h-1.5 bg-gray-300 dark:bg-[#2a2a2a] rounded-full mb-2" />
          <div className="flex items-center justify-between w-full px-4">
            <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">{title}</h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors touch-none"
              onTouchStart={(e) => e.stopPropagation()}
            >
              <X size={18} className="text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* 内容区域 - 根据内容自动调整高度，超出时滚动 */}
        <div 
          ref={contentRef}
          className="px-4 pb-6 overflow-y-auto"
          style={{
            maxHeight: 'calc(90vh - 80px)', // 减去标题栏高度
          }}
        >
          {children}
        </div>
      </div>
    </>
  )
}

