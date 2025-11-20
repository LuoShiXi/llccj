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
    
    // 检测是否为移动端（屏幕宽度小于768px）
    const isMobile = window.innerWidth < 768
    // 移动端使用更大的基础尺寸，确保不同比例有明显区别
    const baseSize = isMobile ? Math.max(viewportWidth, viewportHeight) * 0.9 : Math.max(viewportWidth, viewportHeight)

    // 根据选择的比例计算实际尺寸，大幅提高最大尺寸限制
    switch (currentRatio) {
      case "1:1":
        // 正方形 - 严格1:1比例，最大尺寸从900提升到2400
        const squareSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 2400)
        return { width: squareSize, height: squareSize }
      case "16:9":
        // 宽屏 - 严格16:9比例
        if (isMobile) {
          // 移动端：固定使用屏幕宽度，高度按16:9计算
          const mobileWidth = Math.min(viewportWidth * 0.9, 600)
          const mobileHeight = Math.floor(mobileWidth * 9 / 16)
          return { width: mobileWidth, height: mobileHeight }
        } else {
          // PC端：最大宽度3200
          const targetWidth16x9 = Math.min(viewportWidth, 3200)
          const targetHeight16x9 = Math.round((targetWidth16x9 * 9) / 16)
          if (targetHeight16x9 < minHeight) {
            return { width: Math.round((minHeight * 16) / 9), height: minHeight }
          }
          return { width: targetWidth16x9, height: targetHeight16x9 }
        }
      case "4:3":
        // 标准屏 - 严格4:3比例
        if (isMobile) {
          // 移动端：固定使用屏幕宽度，高度按4:3计算
          const mobileWidth = Math.min(viewportWidth * 0.9, 600)
          const mobileHeight = Math.floor(mobileWidth * 3 / 4)
          return { width: mobileWidth, height: mobileHeight }
        } else {
          // PC端：最大宽度2800
          const targetWidth4x3 = Math.min(viewportWidth, 2800)
          const targetHeight4x3 = Math.round((targetWidth4x3 * 3) / 4)
          if (targetHeight4x3 < minHeight) {
            return { width: Math.round((minHeight * 4) / 3), height: minHeight }
          }
          return { width: targetWidth4x3, height: targetHeight4x3 }
        }
      case "9:16":
        // 竖屏 - 严格9:16比例
        if (isMobile) {
          // 移动端：使用较小宽度，确保竖屏效果明显
          // 使用屏幕宽度的0.7倍作为基准
          const baseWidth = viewportWidth * 0.7
          const targetWidth9x16 = Math.max(baseWidth, minWidth)
          const targetHeight9x16 = Math.round((targetWidth9x16 * 16) / 9)
          // 确保高度不超过可用空间
          const maxHeight = viewportHeight * 0.8
          if (targetHeight9x16 > maxHeight) {
            return { width: Math.round((maxHeight * 9) / 16), height: maxHeight }
          }
          return { width: targetWidth9x16, height: targetHeight9x16 }
        } else {
          // PC端：最大高度3200
          const targetHeight9x16 = Math.min(viewportHeight, 3200)
          const targetWidth9x16 = Math.round((targetHeight9x16 * 9) / 16)
          if (targetWidth9x16 < minWidth) {
            return { width: minWidth, height: Math.round((minWidth * 16) / 9) }
          }
          return { width: targetWidth9x16, height: targetHeight9x16 }
        }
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

