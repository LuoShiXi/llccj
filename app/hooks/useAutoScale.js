import { useState, useEffect, useCallback } from "react"

/**
 * 画布自动缩放管理 Hook
 * 
 * 注意：现在的设计中，画布尺寸已经在 useCanvasSize 中精确计算，
 * 直接填充可用空间，不需要再进行缩放。
 * 
 * 这个 Hook 主要保留用于：
 * 1. 兼容性（避免破坏现有代码）
 * 2. 未来可能需要的手动缩放功能
 * 
 * @param {Function} getCanvasSize - 获取画布尺寸的函数
 * @returns {Object} { scale, setScale, calculateScale }
 */
export function useAutoScale(getCanvasSize) {
  // 固定 scale 为 1，因为画布尺寸已经是精确计算的
  const [scale, setScale] = useState(1)

  /**
   * 计算缩放比例
   * 
   * 新的实现：
   * - 由于 getCanvasSize() 已经返回了精确适配可用空间的尺寸
   * - 我们不需要再计算缩放比例
   * - 始终返回 1（即不缩放）
   */
  const calculateScale = useCallback(() => {
    // 画布尺寸已经在 useCanvasSize 中精确计算
    // 无需额外缩放，直接返回 1
    return 1
  }, [getCanvasSize])

  // 初始化时设置 scale 为 1
  useEffect(() => {
    setScale(1)
  }, [calculateScale])

  // 监听窗口大小变化
  // 虽然我们不再需要动态缩放，但保留这个监听器以便：
  // 1. 触发 getCanvasSize 的重新计算（通过依赖项）
  // 2. 未来可能的扩展需求
  useEffect(() => {
    const handleResize = () => {
      requestAnimationFrame(() => {
        // 窗口大小变化时，getCanvasSize 会自动重新计算
        // 我们只需要确保 scale 保持为 1
        setScale(1)
      })
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [calculateScale])

  return { scale, setScale, calculateScale }
}

