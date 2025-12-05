"use client"

import { ImageIcon, Settings } from "lucide-react"

/**
 * 面板切换按钮组件 - 移动端使用
 * @param {Object} props
 * @param {boolean} props.leftPanelOpen - 左侧面板是否展开
 * @param {boolean} props.rightPanelOpen - 右侧面板是否展开
 * @param {Function} props.onLeftPanelToggle - 切换左侧面板的回调
 * @param {Function} props.onRightPanelToggle - 切换右侧面板的回调
 */
export default function PanelToggleButtons({
  leftPanelOpen,
  rightPanelOpen,
  onLeftPanelToggle,
  onRightPanelToggle,
}) {
  // 只在两个面板都关闭时显示打开按钮
  if (leftPanelOpen || rightPanelOpen) {
    return null
  }
  
  return (
    <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex gap-2">
      <button
        onClick={onLeftPanelToggle}
        className="px-4 py-2.5 bg-white border-2 border-sky-300 text-sky-700 rounded-full shadow-xl hover:bg-sky-50 transition-all flex items-center gap-2 font-medium text-sm backdrop-blur-sm"
        title="打开图片库"
        aria-label="打开图片库"
      >
        <ImageIcon size={18} aria-hidden="true" />
        <span>图片库</span>
      </button>
      <button
        onClick={onRightPanelToggle}
        className="px-4 py-2.5 bg-white border-2 border-emerald-300 text-emerald-700 rounded-full shadow-xl hover:bg-emerald-50 transition-all flex items-center gap-2 font-medium text-sm backdrop-blur-sm"
        title="打开设置"
        aria-label="打开设置"
      >
        <Settings size={18} aria-hidden="true" />
        <span>设置</span>
      </button>
    </div>
  )
}

