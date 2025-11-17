import { useState, useEffect, useCallback } from "react"

/**
 * 画布自动缩放管理 Hook
 * @param {Function} getCanvasSize - 获取画布尺寸的函数
 * @returns {Object} { scale }
 */
export function useAutoScale(getCanvasSize) {
  const [scale, setScale] = useState(1)

  // 计算合适的缩放比例，确保画布内容完整显示并保持正确比例
  const calculateScale = useCallback(() => {
    // 获取父容器而不是puzzle-canvas-container本身，避免循环依赖
    const parentContainer = document.querySelector(".puzzle-canvas-container")?.parentElement
    if (!parentContainer) return 1

    const canvasSize = getCanvasSize()
    // 考虑内边距和边框
    const availableWidth = parentContainer.clientWidth - 48 // 减去padding和border
    const availableHeight = parentContainer.clientHeight - 48 // 减去padding和border

    // 计算缩放比例，确保画布不会超出可用空间
    const scaleX = availableWidth / canvasSize.width
    const scaleY = availableHeight / canvasSize.height

    // 返回最小的缩放比例，确保整个画布都能显示并保持正确比例
    return Math.min(scaleX, scaleY, 1) // 不允许放大超过1倍
  }, [getCanvasSize])

  // 自动调整缩放比例
  useEffect(() => {
    const autoScale = calculateScale()
    setScale(autoScale)
  }, [calculateScale])

  // 监听窗口大小变化，自动调整缩放
  useEffect(() => {
    const handleResize = () => {
      requestAnimationFrame(() => {
        const autoScale = calculateScale()
        setScale(autoScale)
      })
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [calculateScale])

  return { scale, setScale, calculateScale }
}

