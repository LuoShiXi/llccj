import { useEffect, useRef } from "react"

/**
 * 画布比例变化处理 Hook
 * 当 aspectRatio prop 变化时，重新计算画布尺寸并重新定位图片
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
}) {
  const prevAspectRatioRef = useRef(aspectRatio)
  
  useEffect(() => {
    if (!aspectRatio) return
    
    if (prevAspectRatioRef.current === aspectRatio) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) {
      prevAspectRatioRef.current = aspectRatio
      return
    }
    
    if (canvas.getObjects().length === 0) {
      const newSize = getCanvasSize(aspectRatio)
      canvas.setWidth(newSize.width)
      canvas.setHeight(newSize.height)
      canvas.renderAll()
      prevAspectRatioRef.current = aspectRatio
      return
    }
    
    const oldSize = getCanvasSize(prevAspectRatioRef.current)
    const oldCenterX = oldSize.width / 2
    const oldCenterY = oldSize.height / 2

    canvas.getObjects().forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        const offsetX = obj.left - oldCenterX
        const offsetY = obj.top - oldCenterY

        positionedPiecesRef.current[pieceData.imageId] = {
          offsetX: offsetX,
          offsetY: offsetY,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          angle: obj.angle || 0,
        }
      }
    })

    canvas.clear()
    loadedImagesRef.current = {}

    const newSize = getCanvasSize(aspectRatio)
    canvas.setWidth(newSize.width)
    canvas.setHeight(newSize.height)

    setScale(1)
    canvas.renderAll()

    prevAspectRatioRef.current = aspectRatio
    
    setTimeout(() => {
      setForceReloadImages(prev => prev + 1)
      const newScale = calculateScale()
      setScale(newScale)
      
      setTimeout(() => {
        const canvas = fabricCanvasRef.current
        if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return
        
        const objects = canvas.getObjects().filter(obj => {
          const pieceData = obj.get("pieceData")
          return pieceData && pieceData.imageId
        })
        
        if (objects.length === 0) return
        
        requestAnimationFrame(() => {
          if (canvas.fire) {
            canvas.fire('object:added')
          }
          canvas.renderAll()
        })
      }, 500)
      
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      if (canvasContainer) {
        canvasContainer.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' })
      }
    }, 10)
  }, [aspectRatio, getCanvasSize, setScale, calculateScale, fabricCanvasRef, positionedPiecesRef, loadedImagesRef, setForceReloadImages])
}

