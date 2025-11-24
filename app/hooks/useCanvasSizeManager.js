import { useEffect, useRef } from "react"

/**
 * 画布尺寸管理 Hook
 * 处理固定比例和不限制比例两种模式下的画布尺寸更新
 */
export function useCanvasSizeManager({
  fabricCanvasRef,
  canvasRef,
  gridBackgroundRef,
  getCanvasSize,
  aspectRatio,
  unrestrictedRatio,
  forceReloadImages,
  isCanvasReady,
}) {
  const updateCanvasSizeRef = useRef(null)

  // 固定比例模式下的画布尺寸更新
  useEffect(() => {
    if (unrestrictedRatio) return

    const canvas = fabricCanvasRef.current
    if (!canvas || !canvasRef.current) return

    const updateCanvasSize = (isDragging = false) => {
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return

      const objects = canvas.getObjects().filter(obj => {
        const pieceData = obj.get("pieceData")
        return pieceData && pieceData.imageId
      })

      const baseCanvasSize = getCanvasSize(aspectRatio)
      const baseWidth = baseCanvasSize.width
      const baseHeight = baseCanvasSize.height

      // 解析宽高比
      let ratioW, ratioH
      switch (aspectRatio) {
        case "1:1":
          ratioW = 1
          ratioH = 1
          break
        case "16:9":
          ratioW = 16
          ratioH = 9
          break
        case "9:16":
          ratioW = 9
          ratioH = 16
          break
        case "4:3":
          ratioW = 4
          ratioH = 3
          break
        default:
          ratioW = 1
          ratioH = 1
      }

      if (objects.length === 0) {
        canvas.setWidth(baseWidth)
        canvas.setHeight(baseHeight)
        
        const canvasWrapper = canvasRef.current.parentElement
        if (canvasWrapper) {
          canvasWrapper.style.width = `${baseWidth}px`
          canvasWrapper.style.height = `${baseHeight}px`
        }

        if (canvas.lowerCanvasEl) {
          canvas.lowerCanvasEl.style.width = `${baseWidth}px`
          canvas.lowerCanvasEl.style.height = `${baseHeight}px`
        }
        if (canvas.upperCanvasEl) {
          canvas.upperCanvasEl.style.width = `${baseWidth}px`
          canvas.upperCanvasEl.style.height = `${baseHeight}px`
        }

        canvas.renderAll()
        return
      }

      // 计算所有图片的边界框
      if (!isDragging) {
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            obj.setCoords()
          }
        })
        canvas.renderAll()
      }
      
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      const activeObject = canvas.getActiveObject()

      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          if (!isDragging || obj === activeObject) {
            obj.setCoords()
          }
          const bounds = obj.getBoundingRect()
          minX = Math.min(minX, bounds.left)
          minY = Math.min(minY, bounds.top)
          maxX = Math.max(maxX, bounds.left + bounds.width)
          maxY = Math.max(maxY, bounds.top + bounds.height)
        }
      })

      const contentWidth = maxX - Math.min(0, minX)
      const contentHeight = maxY - Math.min(0, minY)

      let requiredWidth, requiredHeight

      const widthBasedWidth = contentWidth
      const widthBasedHeight = (contentWidth * ratioH) / ratioW
      const widthBasedCanContain = widthBasedHeight >= contentHeight

      const heightBasedHeight = contentHeight
      const heightBasedWidth = (contentHeight * ratioW) / ratioH
      const heightBasedCanContain = heightBasedWidth >= contentWidth

      if (widthBasedCanContain && heightBasedCanContain) {
        const widthBasedArea = widthBasedWidth * widthBasedHeight
        const heightBasedArea = heightBasedWidth * heightBasedHeight
        if (widthBasedArea <= heightBasedArea) {
          requiredWidth = widthBasedWidth
          requiredHeight = widthBasedHeight
        } else {
          requiredWidth = heightBasedWidth
          requiredHeight = heightBasedHeight
        }
      } else if (widthBasedCanContain) {
        requiredWidth = widthBasedWidth
        requiredHeight = widthBasedHeight
      } else if (heightBasedCanContain) {
        requiredWidth = heightBasedWidth
        requiredHeight = heightBasedHeight
      } else {
        if (widthBasedHeight >= heightBasedWidth) {
          requiredWidth = widthBasedWidth
          requiredHeight = widthBasedHeight
        } else {
          requiredWidth = heightBasedWidth
          requiredHeight = heightBasedHeight
        }
      }
      
      if (requiredWidth < baseWidth || requiredHeight < baseHeight) {
        requiredWidth = baseWidth
        requiredHeight = baseHeight
      }

      requiredWidth = Math.floor(requiredWidth)
      requiredHeight = Math.floor(requiredHeight)

      if (minX < 0 || minY < 0) {
        const vpt = canvas.viewportTransform
        if (!vpt) {
          canvas.viewportTransform = [1, 0, 0, 1, 0, 0]
        }
        canvas.viewportTransform[4] = -Math.min(0, minX)
        canvas.viewportTransform[5] = -Math.min(0, minY)
      } else {
        const vpt = canvas.viewportTransform
        if (vpt) {
          canvas.viewportTransform[4] = 0
          canvas.viewportTransform[5] = 0
        }
      }

      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      const canvasWrapper = canvasRef.current.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = `${requiredWidth}px`
        canvasWrapper.style.height = `${requiredHeight}px`
      }

      if (gridBackgroundRef.current) {
        gridBackgroundRef.current.style.width = `${requiredWidth}px`
        gridBackgroundRef.current.style.height = `${requiredHeight}px`
      }

      requestAnimationFrame(() => {
        const canvasContainer = document.querySelector('.puzzle-canvas-container')
        
        if (canvasContainer) {
          canvasContainer.style.setProperty('width', `${requiredWidth}px`, 'important')
          canvasContainer.style.setProperty('height', `${requiredHeight}px`, 'important')
          canvasContainer.style.setProperty('min-width', `${requiredWidth}px`, 'important')
          canvasContainer.style.setProperty('min-height', `${requiredHeight}px`, 'important')
          canvasContainer.style.setProperty('max-width', `${requiredWidth}px`, 'important')
          canvasContainer.style.setProperty('max-height', `${requiredHeight}px`, 'important')
          canvasContainer.style.setProperty('overflow', 'visible', 'important')
          canvasContainer.style.setProperty('display', 'block', 'important')
          canvasContainer.style.setProperty('flex-shrink', '0', 'important')
          
          canvasContainer.offsetHeight
          
          canvasContainer.style.setProperty('--canvas-width', `${requiredWidth}px`)
          canvasContainer.style.setProperty('--canvas-height', `${requiredHeight}px`)
          
          if (gridBackgroundRef.current) {
            gridBackgroundRef.current.style.width = `${requiredWidth}px`
            gridBackgroundRef.current.style.height = `${requiredHeight}px`
          }
        }
      })

      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = `${requiredWidth}px`
        canvas.lowerCanvasEl.style.height = `${requiredHeight}px`
      }
      if (canvas.upperCanvasEl) {
        canvas.upperCanvasEl.style.width = `${requiredWidth}px`
        canvas.upperCanvasEl.style.height = `${requiredHeight}px`
      }

      canvas.renderAll()
    }

    updateCanvasSizeRef.current = updateCanvasSize

    const timer = setTimeout(() => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }, 100)

    const handleObjectMoved = () => {
      // 拖动结束后不再自动扩展画布
    }

    const handleObjectAdded = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            updateCanvasSize()
          }, 50)
        })
      }
    }

    const handleObjectRemoved = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }

    const handleImagesArranged = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTimeout(() => {
              updateCanvasSize()
            }, 150)
          })
        })
      }
    }

    canvas.on('object:moved', handleObjectMoved)
    canvas.on('object:added', handleObjectAdded)
    canvas.on('object:removed', handleObjectRemoved)
    canvas.on('images:arranged', handleImagesArranged)

    return () => {
      clearTimeout(timer)
      canvas.off('object:moved', handleObjectMoved)
      canvas.off('object:added', handleObjectAdded)
      canvas.off('object:removed', handleObjectRemoved)
      canvas.off('images:arranged', handleImagesArranged)
    }
  }, [aspectRatio, getCanvasSize, unrestrictedRatio, forceReloadImages, isCanvasReady, fabricCanvasRef, canvasRef, gridBackgroundRef])

  // 不限制比例模式下的画布尺寸更新
  useEffect(() => {
    if (!unrestrictedRatio) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    const updateCanvasSize = (isDragging = false) => {
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) {
        return
      }

      const objects = canvas.getObjects()
      if (objects.length === 0) {
        const canvasSize = getCanvasSize(aspectRatio)
        canvas.setWidth(canvasSize.width)
        canvas.setHeight(canvasSize.height)
        
        const canvasContainer = document.querySelector('.puzzle-canvas-container')
        if (canvasContainer) {
          canvasContainer.style.setProperty('width', '100%', 'important')
          canvasContainer.style.setProperty('height', '100%', 'important')
          canvasContainer.style.setProperty('min-width', `${canvasSize.width}px`, 'important')
          canvasContainer.style.setProperty('min-height', `${canvasSize.height}px`, 'important')
          canvasContainer.style.setProperty('max-width', 'none', 'important')
          canvasContainer.style.setProperty('max-height', 'none', 'important')
          canvasContainer.style.setProperty('overflow', 'hidden', 'important')
          canvasContainer.style.setProperty('display', 'block', 'important')
          canvasContainer.style.setProperty('margin', '0', 'important')
        }
        
        const canvasWrapper = canvasRef.current?.parentElement
        if (canvasWrapper) {
          canvasWrapper.style.width = `${canvasSize.width}px`
          canvasWrapper.style.height = `${canvasSize.height}px`
        }
        
        if (canvas.lowerCanvasEl) {
          canvas.lowerCanvasEl.style.width = `${canvasSize.width}px`
          canvas.lowerCanvasEl.style.height = `${canvasSize.height}px`
        }
        if (canvas.upperCanvasEl) {
          canvas.upperCanvasEl.style.width = `${canvasSize.width}px`
          canvas.upperCanvasEl.style.height = `${canvasSize.height}px`
        }

        canvas.renderAll()
        return
      }

      if (!isDragging) {
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            obj.setCoords()
          }
        })
        canvas.renderAll()
      }
      
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      const activeObject = canvas.getActiveObject()

      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          if (!isDragging || obj === activeObject) {
            obj.setCoords() 
          }
          const bounds = obj.getBoundingRect()
          minX = Math.min(minX, bounds.left)
          minY = Math.min(minY, bounds.top)
          maxX = Math.max(maxX, bounds.left + bounds.width)
          maxY = Math.max(maxY, bounds.top + bounds.height)
        }
      })

      const visibleSize = getCanvasSize(aspectRatio)
      const minWidth = visibleSize.width
      const minHeight = visibleSize.height

      let requiredWidth, requiredHeight
      
      requiredWidth = Math.max(minWidth, maxX - Math.min(0, minX))
      requiredHeight = Math.max(minHeight, maxY - Math.min(0, minY))

      if (minX < 0 || minY < 0) {
        const vpt = canvas.viewportTransform
        if (!vpt) {
          canvas.viewportTransform = [1, 0, 0, 1, 0, 0]
        }
        canvas.viewportTransform[4] = -Math.min(0, minX)
        canvas.viewportTransform[5] = -Math.min(0, minY)
      } else {
        const vpt = canvas.viewportTransform
        if (vpt) {
          canvas.viewportTransform[4] = 0
          canvas.viewportTransform[5] = 0
        }
      }

      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      const canvasWrapper = canvasRef.current?.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = `${requiredWidth}px`
        canvasWrapper.style.height = `${requiredHeight}px`
      }

      const parentPadding = 6 * 2
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      const availableWidth = canvasContainer?.parentElement?.clientWidth || requiredWidth
      const containerWidth = Math.max(availableWidth - parentPadding, requiredWidth)
      const gridHeight = Math.max(minHeight, requiredHeight)
      
      if (gridBackgroundRef.current) {
        gridBackgroundRef.current.style.width = `${containerWidth}px`
        gridBackgroundRef.current.style.height = `${gridHeight}px`
      }

      requestAnimationFrame(() => {
        const canvasContainer = document.querySelector('.puzzle-canvas-container')
        if (canvasContainer) {
          canvasContainer.style.setProperty('width', '100%', 'important')
          canvasContainer.style.setProperty('height', '100%', 'important')
          canvasContainer.style.setProperty('min-width', `${Math.max(minWidth, requiredWidth)}px`, 'important')
          canvasContainer.style.setProperty('min-height', `${Math.max(minHeight, requiredHeight)}px`, 'important')
          canvasContainer.style.setProperty('max-width', 'none', 'important')
          canvasContainer.style.setProperty('max-height', 'none', 'important')
          canvasContainer.style.setProperty('overflow', 'visible', 'important')
          canvasContainer.style.setProperty('display', 'block', 'important')
          canvasContainer.style.setProperty('flex-shrink', '0', 'important')
          
          const containerWidth = canvasContainer.clientWidth || requiredWidth
          const containerHeight = canvasContainer.clientHeight || Math.max(minHeight, requiredHeight)
          
          canvasContainer.style.setProperty('--canvas-width', `${containerWidth}px`)
          canvasContainer.style.setProperty('--canvas-height', `${containerHeight}px`)
          
          if (gridBackgroundRef.current) {
            gridBackgroundRef.current.style.width = `${containerWidth}px`
            gridBackgroundRef.current.style.height = `${containerHeight}px`
          }
        }
      })

      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = `${requiredWidth}px`
        canvas.lowerCanvasEl.style.height = `${requiredHeight}px`
      }
      if (canvas.upperCanvasEl) {
        canvas.upperCanvasEl.style.width = `${requiredWidth}px`
        canvas.upperCanvasEl.style.height = `${requiredHeight}px`
      }

      canvas.renderAll()
    }

    updateCanvasSizeRef.current = updateCanvasSize

    const timer = setTimeout(() => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }, 100)

    const handleObjectMoved = () => {
      // 拖动结束后不再自动扩展画布
    }

    const handleObjectAdded = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            updateCanvasSize()
          }, 50)
        })
      }
    }

    const handleObjectRemoved = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }

    const handleImagesArranged = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTimeout(() => {
              const objects = canvas.getObjects().filter(obj => {
                const pieceData = obj.get("pieceData")
                return pieceData && pieceData.imageId
              })
              objects.forEach((obj) => {
                obj.setCoords()
              })
              canvas.renderAll()
              updateCanvasSize()
            }, 200)
          })
        })
      }
    }

    canvas.on('object:moved', handleObjectMoved)
    canvas.on('object:added', handleObjectAdded)
    canvas.on('object:removed', handleObjectRemoved)
    canvas.on('images:arranged', handleImagesArranged)

    return () => {
      clearTimeout(timer)
      canvas.off('object:moved', handleObjectMoved)
      canvas.off('object:added', handleObjectAdded)
      canvas.off('object:removed', handleObjectRemoved)
      canvas.off('images:arranged', handleImagesArranged)
    }
  }, [unrestrictedRatio, getCanvasSize, aspectRatio, forceReloadImages, isCanvasReady, fabricCanvasRef, canvasRef, gridBackgroundRef])

  return { updateCanvasSizeRef }
}

