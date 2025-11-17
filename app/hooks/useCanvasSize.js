import { useState, useCallback } from "react"

/**
 * 画布尺寸和比例管理 Hook
 * @param {number} maxImages - 最大图片数量
 * @returns {Object} { aspectRatio, setAspectRatio, getCanvasSize, aspectRatioOptions }
 */
export function useCanvasSize(maxImages = 20) {
  const [aspectRatio, setAspectRatio] = useState("1:1")

  // 可用的画布比例选项
  const aspectRatioOptions = [
    { key: "1:1", label: "1:1 (正方形)" },
    { key: "16:9", label: "16:9 (宽屏)" },
    { key: "4:3", label: "4:3 (标准)" },
    { key: "9:16", label: "9:16 (竖屏)" },
  ]

  // 计算画布的实际尺寸，确保所有拼图都能完整显示并保持正确比例
  const getCanvasSize = useCallback((ratio) => {
    // 如果传入了比例参数，使用传入的；否则使用当前状态
    const currentRatio = ratio || aspectRatio
    const pieceSize = 150 // 增大拼图块尺寸以提高图片质量
    const gap = 10

    // 计算网格大小
    const gridSize = Math.ceil(Math.sqrt(maxImages))

    // 计算所需的最小画布尺寸（基于拼图块数量）
    const minWidth = gridSize * (pieceSize + gap) + 100 // +100 为边距
    const minHeight = gridSize * (pieceSize + gap) + 100

    // 扩大可用空间 - 使用更大比例的视口空间，并增加最大尺寸限制
    const viewportWidth = window.innerWidth * 0.95 // 从80%提升到95%
    const viewportHeight = window.innerHeight * 0.85 // 从70%提升到85%

    // 根据选择的比例计算实际尺寸，大幅提高最大尺寸限制
    switch (currentRatio) {
      case "1:1":
        // 正方形 - 严格1:1比例，最大尺寸从900提升到2400
        const squareSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 2400)
        return { width: squareSize, height: squareSize }
      case "16:9":
        // 宽屏 - 严格16:9比例，最大宽度从1200提升到3200
        const targetWidth16x9 = Math.min(viewportWidth, 3200)
        const targetHeight16x9 = Math.round((targetWidth16x9 * 9) / 16)
        // 确保高度足够显示所有拼图
        if (targetHeight16x9 < minHeight) {
          return { width: Math.round((minHeight * 16) / 9), height: minHeight }
        }
        return { width: targetWidth16x9, height: targetHeight16x9 }
      case "4:3":
        // 标准屏 - 严格4:3比例，最大宽度从1000提升到2800
        const targetWidth4x3 = Math.min(viewportWidth, 2800)
        const targetHeight4x3 = Math.round((targetWidth4x3 * 3) / 4)
        // 确保高度足够显示所有拼图
        if (targetHeight4x3 < minHeight) {
          return { width: Math.round((minHeight * 4) / 3), height: minHeight }
        }
        return { width: targetWidth4x3, height: targetHeight4x3 }
      case "9:16":
        // 竖屏 - 严格9:16比例，最大高度从1200提升到3200
        const targetHeight9x16 = Math.min(viewportHeight, 3200)
        const targetWidth9x16 = Math.round((targetHeight9x16 * 9) / 16)
        // 确保宽度足够显示所有拼图
        if (targetWidth9x16 < minWidth) {
          return { width: minWidth, height: Math.round((minWidth * 16) / 9) }
        }
        return { width: targetWidth9x16, height: targetHeight9x16 }
      default:
        // 默认使用正方形，最大尺寸2400
        const defaultSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 2400)
        return { width: defaultSize, height: defaultSize }
    }
  }, [aspectRatio, maxImages])

  return {
    aspectRatio,
    setAspectRatio,
    getCanvasSize,
    aspectRatioOptions,
  }
}

