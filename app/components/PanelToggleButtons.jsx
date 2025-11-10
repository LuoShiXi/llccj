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
  return (
    <div className="lg:hidden fixed top-4 right-4 z-30 flex gap-2">
      <button
        onClick={onLeftPanelToggle}
        className={`p-2 rounded-full shadow-lg transition-all ${
          leftPanelOpen ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'
        }`}
        title="切换图片库"
      >
        <ImageIcon size={20} />
      </button>
      <button
        onClick={onRightPanelToggle}
        className={`p-2 rounded-full shadow-lg transition-all ${
          rightPanelOpen ? 'bg-purple-500 text-white' : 'bg-white text-gray-700'
        }`}
        title="切换设置面板"
      >
        <Settings size={20} />
      </button>
    </div>
  )
}

