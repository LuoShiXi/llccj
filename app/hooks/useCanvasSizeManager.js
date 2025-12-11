import { useEffect, useRef } from "react"

/**
 * 画布尺寸管理 Hook
 * 处理固定比例模式下的画布尺寸更新
 * 核心功能：按照去除控制面板和全局head后的剩余空间按比例显示，不能超出剩余空间
 */
export function useCanvasSizeManager({
  fabricCanvasRef,
  canvasRef,
  gridBackgroundRef,
  getCanvasSize,
  aspectRatio,
  unrestrictedRatio,
  borderWidth = 0,
  positionedPiecesRef,
  loadedImagesRef,
}) {
  const updateCanvasSizeRef = useRef(null)
  const borderWidthRef = useRef(borderWidth)
  
  // 实时更新 ref 值
  useEffect(() => {
    borderWidthRef.current = borderWidth
  }, [borderWidth])

  // 固定比例模式下的画布尺寸更新
  useEffect(() => {
    if (unrestrictedRatio) return

    const canvas = fabricCanvasRef.current
    if (!canvas || !canvasRef.current) return

    // 监听容器尺寸变化（控制面板展开/收起时）
    let containerResizeObserver = null
    const outerContainer = canvasRef.current?.parentElement?.parentElement?.parentElement
    if (outerContainer && typeof ResizeObserver !== 'undefined') {
      containerResizeObserver = new ResizeObserver(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (updateCanvasSizeRef.current) {
              updateCanvasSizeRef.current()
            }
          })
        })
      })
      containerResizeObserver.observe(outerContainer)
    }

    /**
     * 更新画布尺寸
     * 核心逻辑：按照去除控制面板和全局head后的剩余空间按比例显示，不能超出剩余空间
     */
    const updateCanvasSize = () => {
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return
      
      // 获取计算好的画布尺寸（已经基于剩余空间计算）
      const canvasSize = getCanvasSize(aspectRatio)
      const requiredWidth = Math.floor(canvasSize.width)
      const requiredHeight = Math.floor(canvasSize.height)

      // 关键架构：画布物理分辨率 = 显示尺寸
      // 这样边距计算基于显示尺寸，合理且直观
      // 图片通过 scaleX/scaleY 缩小显示，保持原始宽高比
      // 导出时从原始 URL 重新加载图片，使用完整分辨率绘制，确保导出质量
      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      // 更新 canvas wrapper 尺寸（.puzzle-canvas-container）
      if (!canvasRef.current) return
      const canvasWrapper = canvasRef.current.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = `${requiredWidth}px`
        canvasWrapper.style.height = `${requiredHeight}px`
        canvasWrapper.style.minWidth = `${requiredWidth}px`
        canvasWrapper.style.minHeight = `${requiredHeight}px`
        canvasWrapper.style.maxWidth = `${requiredWidth}px`
        canvasWrapper.style.maxHeight = `${requiredHeight}px`
      }

      // 更新 canvas DOM 元素尺寸
      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = `${requiredWidth}px`
        canvas.lowerCanvasEl.style.height = `${requiredHeight}px`
      }
      if (canvas.upperCanvasEl) {
        canvas.upperCanvasEl.style.width = `${requiredWidth}px`
        canvas.upperCanvasEl.style.height = `${requiredHeight}px`
      }

      // 更新网格背景尺寸
      if (gridBackgroundRef.current) {
        gridBackgroundRef.current.style.width = `${requiredWidth}px`
        gridBackgroundRef.current.style.height = `${requiredHeight}px`
      }

      // 如果有边框，限制图片不能超出画布边界
      const objects = canvas.getObjects().filter(obj => {
        const pieceData = obj.get("pieceData")
        return pieceData && pieceData.imageId
      })

      if (objects.length > 0 && borderWidthRef.current > 0) {
        const currentBorderWidth = borderWidthRef.current
        // 边距计算基于画布显示尺寸（requiredWidth/requiredHeight），而不是图片物理尺寸
        // 这样边距在屏幕上显示的大小是合理的
        const leftBound = Math.max(0, currentBorderWidth)
        const rightBound = Math.max(leftBound, requiredWidth - currentBorderWidth)
        const topBound = Math.max(0, currentBorderWidth)
        const bottomBound = Math.max(topBound, requiredHeight - currentBorderWidth)
        
        // 调整超出边界的图片位置
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            obj.setCoords()
            const bounds = obj.getBoundingRect()
            
            const boundsLeft = Math.floor(bounds.left)
            const boundsRight = Math.floor(bounds.left + bounds.width)
            const boundsTop = Math.floor(bounds.top)
            const boundsBottom = Math.floor(bounds.top + bounds.height)
            
            let newLeft = obj.left
            let newTop = obj.top
            
            if (boundsLeft < leftBound) {
              newLeft = obj.left + (leftBound - boundsLeft)
            }
            if (boundsRight > rightBound) {
              newLeft = obj.left - (boundsRight - rightBound)
            }
            if (boundsTop < topBound) {
              newTop = obj.top + (topBound - boundsTop)
            }
            if (boundsBottom > bottomBound) {
              newTop = obj.top - (boundsBottom - bottomBound)
            }
            
            if (newLeft !== obj.left || newTop !== obj.top) {
              obj.set({
                left: Math.round(newLeft),
                top: Math.round(newTop),
              })
              obj.setCoords()
            }
          }
        })
      }

      // 重置 viewportTransform，确保没有平移
      const vpt = canvas.viewportTransform
      if (vpt) {
        canvas.viewportTransform[4] = 0
        canvas.viewportTransform[5] = 0
      }

      canvas.renderAll()
    }

    updateCanvasSizeRef.current = updateCanvasSize

    // 当 aspectRatio 变化时，立即更新画布尺寸
    // 等待一帧确保容器尺寸已更新
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        updateCanvasSize()
      })
    })

    return () => {
      if (containerResizeObserver) {
        containerResizeObserver.disconnect()
      }
    }
  }, [aspectRatio, getCanvasSize, unrestrictedRatio, fabricCanvasRef, canvasRef, gridBackgroundRef, borderWidth])

  // 不限制比例模式下的画布尺寸更新
  useEffect(() => {
    if (!unrestrictedRatio) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    // 监听容器尺寸变化
    let containerResizeObserver = null
    const outerContainer = canvasRef.current?.parentElement?.parentElement?.parentElement
    if (outerContainer && typeof ResizeObserver !== 'undefined') {
      containerResizeObserver = new ResizeObserver(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (updateCanvasSizeRef.current) {
              updateCanvasSizeRef.current()
            }
          })
        })
      })
      containerResizeObserver.observe(outerContainer)
    }

    const updateCanvasSize = () => {
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return
      if (!canvasRef.current) return

      // 不限制比例时，获取父容器的实际尺寸
      const parentContainer = canvasRef.current?.parentElement?.parentElement
      let requiredWidth = 1000
      let requiredHeight = 1000
      
      if (parentContainer) {
        requiredWidth = parentContainer.clientWidth || parentContainer.offsetWidth
        requiredHeight = parentContainer.clientHeight || parentContainer.offsetHeight
        
        if (requiredWidth <= 0) requiredWidth = 1000
        if (requiredHeight <= 0) requiredHeight = 1000
      }

      // 重置 viewportTransform
      const vpt = canvas.viewportTransform
      if (vpt) {
        canvas.viewportTransform[4] = 0
        canvas.viewportTransform[5] = 0
      }

      // 设置 canvas 尺寸
      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      const canvasWrapper = canvasRef.current?.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = '100%'
        canvasWrapper.style.height = '100%'
        canvasWrapper.style.position = 'relative'
        canvasWrapper.style.overflow = 'visible'
      }

      // 更新画布容器
      const canvasContainer = canvasRef.current?.parentElement
      if (canvasContainer) {
        canvasContainer.style.setProperty('--canvas-width', `${requiredWidth}px`)
        canvasContainer.style.setProperty('--canvas-height', `${requiredHeight}px`)
      }

      // 更新网格背景
      if (gridBackgroundRef.current) {
        gridBackgroundRef.current.style.width = '100%'
        gridBackgroundRef.current.style.height = '100%'
        gridBackgroundRef.current.style.top = '0'
        gridBackgroundRef.current.style.left = '0'
        gridBackgroundRef.current.style.position = 'absolute'
      }

      // 更新 canvas 元素
      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = '100%'
        canvas.lowerCanvasEl.style.height = '100%'
        canvas.lowerCanvasEl.style.display = 'block'
      }
      if (canvas.upperCanvasEl) {
        canvas.upperCanvasEl.style.width = '100%'
        canvas.upperCanvasEl.style.height = '100%'
        canvas.upperCanvasEl.style.display = 'block'
        canvas.upperCanvasEl.style.visibility = 'visible'
        canvas.upperCanvasEl.style.opacity = '1'
        canvas.upperCanvasEl.style.pointerEvents = 'auto'
        canvas.upperCanvasEl.style.zIndex = '100'
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const canvasContainer = document.querySelector('.puzzle-canvas-container')
          if (canvasContainer) {
            canvasContainer.style.setProperty('margin', '0', 'important')
            canvasContainer.style.setProperty('width', '100%', 'important')
            canvasContainer.style.setProperty('height', '100%', 'important')
            canvasContainer.style.setProperty('min-width', '0', 'important')
            canvasContainer.style.setProperty('min-height', '0', 'important')
            canvasContainer.style.setProperty('max-width', 'none', 'important')
            canvasContainer.style.setProperty('max-height', 'none', 'important')
            canvasContainer.style.setProperty('overflow', 'visible', 'important')
            canvasContainer.style.setProperty('display', 'block', 'important')
            canvasContainer.style.setProperty('flex-shrink', '0', 'important')
            canvasContainer.style.setProperty('flex-grow', '0', 'important')
            
            canvasContainer.style.setProperty('--canvas-width', `${requiredWidth}px`)
            canvasContainer.style.setProperty('--canvas-height', `${requiredHeight}px`)
          }
        })
      })

      canvas.renderAll()
    }

    updateCanvasSizeRef.current = updateCanvasSize

    // 立即执行一次
    if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
      updateCanvasSize()
    }

    return () => {
      if (containerResizeObserver) {
        containerResizeObserver.disconnect()
      }
    }
  }, [unrestrictedRatio, getCanvasSize, aspectRatio, fabricCanvasRef, canvasRef, gridBackgroundRef])

  return { updateCanvasSizeRef }
}
