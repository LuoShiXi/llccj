import { useCallback } from "react"

/**
 * 拼图块生成和管理 Hook
 * @param {Object} params - 参数对象
 * @param {Array} params.images - 图片数组
 * @param {number} params.maxImages - 最大图片数量
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {Object} params.positionedPiecesRef - 已定位图片的位置信息引用
 * @returns {Object} { generatePiecesFromImages }
 */
export function usePuzzlePieces({
  images,
  maxImages,
  getCanvasSize,
  positionedPiecesRef,
}) {
  /**
   * 根据传入的 images 数组生成拼图块数据
   * @returns {Array} 拼图块数据数组
   */
  const generatePiecesFromImages = useCallback(() => {
    // 如果没有传入有效的图片数组，返回空数组
    if (!images || !Array.isArray(images) || images.length === 0) {
      return []
    }

    // 确保最多只有maxImages个拼图块
    const validImages = images.slice(0, maxImages)
    const puzzlePieces = []
    const pieceSize = 80 // 减小拼图块尺寸以适应更多图片

    // 获取当前画布尺寸
    const canvasSize = getCanvasSize()

    // 计算画布中心坐标（所有新图片默认放在中心）
    const centerX = Math.round(canvasSize.width / 2 - pieceSize / 2)
    const centerY = Math.round(canvasSize.height / 2 - pieceSize / 2)

    // 为每个图片创建拼图块数据对象并添加到数组中
    validImages.forEach((imageData, index) => {
      // 确定图片 URL - 处理传入的可能是 URL 字符串或包含 url 属性的对象
      let imageUrl = ""
      if (typeof imageData === "string") {
        imageUrl = imageData
      } else if (imageData && typeof imageData === "object") {
        imageUrl = imageData.url || imageData.src || ""
      }

      if (!imageUrl) {
        console.warn(`Invalid image data at index ${index}: no valid URL found`)
        return
      }

      // 验证 URL 格式
      try {
        new URL(imageUrl, window.location.origin)
      } catch (error) {
        console.warn(`Invalid URL format at index ${index}: ${imageUrl}`, error)
      }

      // 为每个图片创建一个稳定的标识符 - 只基于URL
      // 这样在图片顺序变化时，仍然能匹配到之前保存的位置信息
      const imageId = imageUrl

      // 检查图片是否已有保存的位置信息（使用偏移量）
      const savedPosition = positionedPiecesRef.current[imageId]
      const hasSavedOffset = savedPosition && (savedPosition.offsetX !== undefined && savedPosition.offsetY !== undefined)

      // 计算最终位置
      let finalX, finalY

      if (hasSavedOffset) {
        // 使用偏移量计算新的绝对位置（相对于新画布中心）
        const newCenterX = canvasSize.width / 2
        const newCenterY = canvasSize.height / 2
        finalX = newCenterX + savedPosition.offsetX
        finalY = newCenterY + savedPosition.offsetY
      } else {
        // 使用默认位置（画布中心）
        finalX = centerX
        finalY = centerY
      }

      // 创建拼图块数据对象并添加到数组中
      puzzlePieces.push({
        id: `piece-${index + 1}`,
        imageId: imageId, // 使用URL作为唯一标识
        imageIndex: index, // 保存在 images 数组中的索引
        currentX: finalX,
        currentY: finalY,
        imageUrl: imageUrl,
        width: pieceSize,
        height: pieceSize,
      })
    })
    return puzzlePieces
  }, [images, maxImages, getCanvasSize, positionedPiecesRef])

  return { generatePiecesFromImages }
}

