import { useEffect, useRef } from "react"

/**
 * 画布比例变化处理 Hook
 * 当 aspectRatio 变化时，重新计算画布尺寸并保持图片的相对位置
 */
export function useAspectRatioHandler({
  fabricCanvasRef,
  aspectRatio,
  getCanvasSize,
  setScale,
  calculateScale,
  positionedPiecesRef,
  loadedImagesRef,
  setForceReloadImages,
  canvasRef,
  gridBackgroundRef,
  updateCanvasSizeRef,
}) {
  const prevAspectRatioRef = useRef(aspectRatio)
  
  useEffect(() => {
    if (!aspectRatio) return
    
    // 如果比例没有变化，不处理
    if (prevAspectRatioRef.current === aspectRatio) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) {
      prevAspectRatioRef.current = aspectRatio
      return
    }
    
    const objects = canvas.getObjects().filter(obj => {
      const pieceData = obj.get("pieceData")
      return pieceData && pieceData.imageId
    })
    
    // 如果有图片，保存它们的相对位置（相对于画布中心）
    if (objects.length > 0) {
      const oldSize = getCanvasSize(prevAspectRatioRef.current)
      const oldCenterX = oldSize.width / 2
      const oldCenterY = oldSize.height / 2
      
      // 保存每个图片相对于旧画布中心的位置
      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          const offsetX = obj.left - oldCenterX
          const offsetY = obj.top - oldCenterY
          
          positionedPiecesRef.current[pieceData.imageId] = {
            ...positionedPiecesRef.current[pieceData.imageId],
            offsetX: offsetX,
            offsetY: offsetY,
            scaleX: obj.scaleX,
            scaleY: obj.scaleY,
            angle: obj.angle || 0,
          }
        }
      })
      
      // 清空画布，准备重新加载图片
      canvas.clear()
      loadedImagesRef.current = {}
    }
    
    // 更新画布尺寸
    // 等待一帧确保容器尺寸已更新
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        // 更新画布尺寸
        if (updateCanvasSizeRef && updateCanvasSizeRef.current) {
          updateCanvasSizeRef.current(false)
        }
        
        // 更新比例引用
        prevAspectRatioRef.current = aspectRatio
        
        // 如果有图片，触发重新加载（图片会在新画布上按相对位置显示）
        if (objects.length > 0) {
          setTimeout(() => {
            setForceReloadImages(prev => prev + 1)
            const newScale = calculateScale()
            setScale(newScale)
          }, 100)
        } else {
          // 没有图片时，重置缩放
          setScale(1)
        }
      })
    })
  }, [aspectRatio, getCanvasSize, setScale, calculateScale, fabricCanvasRef, positionedPiecesRef, loadedImagesRef, setForceReloadImages, updateCanvasSizeRef])
}
