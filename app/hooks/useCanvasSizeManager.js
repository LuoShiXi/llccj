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
  borderWidth = 0, // 边框大小，当 > 0 时禁止画布扩展
  positionedPiecesRef, // 位置信息引用，用于同步状态
  loadedImagesRef, // 已加载图片引用，用于同步状态
}) {
  const updateCanvasSizeRef = useRef(null)
  
  // 使用 ref 存储 borderWidth，确保事件处理函数能访问最新值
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
        case "16:10":
          ratioW = 16
          ratioH = 10
          break
        case "3:2":
          ratioW = 3
          ratioH = 2
          break
        case "4:3":
          ratioW = 4
          ratioH = 3
          break
        case "9:16":
          ratioW = 9
          ratioH = 16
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
          // 确保 overflow 为 visible，允许控制点超出画布边界显示
          canvasWrapper.style.overflow = 'visible'
          canvasWrapper.style.position = 'relative'
        }

        if (canvas.lowerCanvasEl) {
          canvas.lowerCanvasEl.style.width = `${baseWidth}px`
          canvas.lowerCanvasEl.style.height = `${baseHeight}px`
        }
        if (canvas.upperCanvasEl) {
          canvas.upperCanvasEl.style.width = `${baseWidth}px`
          canvas.upperCanvasEl.style.height = `${baseHeight}px`
          // 确保控制点的 z-index 高于图库区域（图库是 z-40 和 z-50）
          canvas.upperCanvasEl.style.zIndex = '100'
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

      // 先计算所有图片的实际边界框（不限制）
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

      // 限制比例模式：严格限制图片和边框不能超出画布边界
      // 分别精确计算上下左右边界（精确到像素，使用最新的 borderWidth 值）
      const currentBorderWidth = borderWidthRef.current
      const leftBound = Math.floor(Math.max(0, currentBorderWidth))
      const rightBound = Math.floor(Math.max(leftBound, baseWidth - currentBorderWidth))
      const topBound = Math.floor(Math.max(0, currentBorderWidth))
      const bottomBound = Math.floor(Math.max(topBound, baseHeight - currentBorderWidth))
      
      // 实际调整超出边界的图片位置，确保图片和边框都不超出画布
      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          obj.setCoords()
          const bounds = obj.getBoundingRect()
          
          // 获取边界框的精确坐标（使用 Math.floor 确保整数）
          const boundsLeft = Math.floor(bounds.left)
          const boundsRight = Math.floor(bounds.left + bounds.width)
          const boundsTop = Math.floor(bounds.top)
          const boundsBottom = Math.floor(bounds.top + bounds.height)
          
          let needsAdjust = false
          let newLeft = obj.left
          let newTop = obj.top
          
          // 左边界：图片左边缘应该 >= leftBound（精确到像素）
          if (boundsLeft < leftBound) {
            const adjustX = leftBound - boundsLeft
            newLeft = obj.left + adjustX
            needsAdjust = true
          }
          
          // 右边界：图片右边缘应该 <= rightBound（精确到像素）
          if (boundsRight > rightBound) {
            const adjustX = boundsRight - rightBound
            newLeft = obj.left - adjustX
            needsAdjust = true
          }
          
          // 上边界：图片上边缘应该 >= topBound（精确到像素）
          if (boundsTop < topBound) {
            const adjustY = topBound - boundsTop
            newTop = obj.top + adjustY
            needsAdjust = true
          }
          
          // 下边界：图片下边缘应该 <= bottomBound（精确到像素）
          if (boundsBottom > bottomBound) {
            const adjustY = boundsBottom - bottomBound
            newTop = obj.top - adjustY
            needsAdjust = true
          }
          
          if (needsAdjust) {
            obj.set({
              left: Math.round(newLeft),
              top: Math.round(newTop),
            })
            obj.setCoords()
            
            // 验证调整后的位置（二次修正确保精确）
            obj.setCoords()
            const newBounds = obj.getBoundingRect()
            const newBoundsLeft = Math.floor(newBounds.left)
            const newBoundsRight = Math.floor(newBounds.left + newBounds.width)
            const newBoundsTop = Math.floor(newBounds.top)
            const newBoundsBottom = Math.floor(newBounds.top + newBounds.height)
            
            if (newBoundsLeft < leftBound || newBoundsRight > rightBound || 
                newBoundsTop < topBound || newBoundsBottom > bottomBound) {
              let finalLeft = obj.left
              let finalTop = obj.top
              
              if (newBoundsLeft < leftBound) {
                finalLeft = obj.left + (leftBound - newBoundsLeft)
              }
              if (newBoundsRight > rightBound) {
                finalLeft = obj.left - (newBoundsRight - rightBound)
              }
              if (newBoundsTop < topBound) {
                finalTop = obj.top + (topBound - newBoundsTop)
              }
              if (newBoundsBottom > bottomBound) {
                finalTop = obj.top - (newBoundsBottom - bottomBound)
              }
              
              obj.set({
                left: Math.round(finalLeft),
                top: Math.round(finalTop),
              })
              obj.setCoords()
            }
          }
        }
      })
      
      // 重新计算边界框（调整后）
      minX = Infinity
      minY = Infinity
      maxX = -Infinity
      maxY = -Infinity
      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          obj.setCoords()
          const bounds = obj.getBoundingRect()
          minX = Math.min(minX, bounds.left)
          minY = Math.min(minY, bounds.top)
          maxX = Math.max(maxX, bounds.left + bounds.width)
          maxY = Math.max(maxY, bounds.top + bounds.height)
        }
      })
      
      // 确保边界框在限制范围内
      if (minX < leftBound) minX = leftBound
      if (maxX > rightBound) maxX = rightBound
      if (minY < topBound) minY = topBound
      if (maxY > bottomBound) maxY = bottomBound

      // 初始化 requiredWidth  and requiredHeight
      // 限制比例模式：画布尺寸固定为基础尺寸，不扩展
      let requiredWidth = baseWidth
      let requiredHeight = baseHeight

      requiredWidth = Math.floor(requiredWidth)
      requiredHeight = Math.floor(requiredHeight)

      // 限制比例模式：不使用 viewportTransform 平移，图片必须限制在画布内
      const vpt = canvas.viewportTransform
      if (vpt) {
        canvas.viewportTransform[4] = 0
        canvas.viewportTransform[5] = 0
      }

      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      const canvasWrapper = canvasRef.current.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = `${requiredWidth}px`
        canvasWrapper.style.height = `${requiredHeight}px`
        // 确保 overflow 为 visible，允许控制点超出画布边界显示
        canvasWrapper.style.overflow = 'visible'
        canvasWrapper.style.position = 'relative'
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
        // 确保控制点的 z-index 高于图库区域（图库是 z-40 和 z-50）
        canvas.upperCanvasEl.style.zIndex = '100'
      }

      canvas.renderAll()
    }

    updateCanvasSizeRef.current = updateCanvasSize

    const timer = setTimeout(() => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }, 100)

    // 节流：拖动过程中实时更新画布尺寸（自动扩展）
    let movingUpdateTimer = null
    const handleObjectMoving = () => {
      // 清除之前的定时器
      if (movingUpdateTimer) {
        clearTimeout(movingUpdateTimer)
      }
      // 节流：每 100ms 更新一次，避免过于频繁
      movingUpdateTimer = setTimeout(() => {
        if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
          updateCanvasSize(true) // 传递 isDragging = true
        }
      }, 100)
    }

    const handleObjectMoved = () => {
      // 清除拖动中的定时器
      if (movingUpdateTimer) {
        clearTimeout(movingUpdateTimer)
        movingUpdateTimer = null
      }
      // 拖动结束后，立即更新画布尺寸以适应新的图片位置（自动扩展）
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        requestAnimationFrame(() => {
          updateCanvasSize(false)
        })
      }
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
  }, [aspectRatio, getCanvasSize, unrestrictedRatio, forceReloadImages, isCanvasReady, fabricCanvasRef, canvasRef, gridBackgroundRef, borderWidth])

  // 不限制比例模式下的画布尺寸更新（固定尺寸，不扩展）
  useEffect(() => {
    if (!unrestrictedRatio) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    const updateCanvasSize = () => {
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) {
        return
      }

      // 不限制比例时，获取父容器的实际尺寸
      const parentContainer = canvasRef.current?.parentElement?.parentElement
      let requiredWidth = 1000
      let requiredHeight = 1000
      
      if (parentContainer) {
        // 使用父容器的实际尺寸
        requiredWidth = parentContainer.clientWidth || parentContainer.offsetWidth
        requiredHeight = parentContainer.clientHeight || parentContainer.offsetHeight
        
        // 确保尺寸有效
        if (requiredWidth <= 0) requiredWidth = 1000
        if (requiredHeight <= 0) requiredHeight = 1000
      }

      // 重置 viewportTransform，确保没有平移（不限制比例时，画布应该从 (0,0) 开始）
      const vpt = canvas.viewportTransform
      if (vpt) {
        // viewportTransform 是一个 6 元素的数组：[scaleX, skewY, skewX, scaleY, translateX, translateY]
        // 重置平移部分（索引 4 和 5）为 0，保持缩放为 1
        canvas.viewportTransform[4] = 0
        canvas.viewportTransform[5] = 0
      }

      // 设置 canvas 的实际像素尺寸（这是关键，canvas 需要明确的像素值）
      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      // 确保 canvas wrapper 正确设置
      const canvasWrapper = canvasRef.current?.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = '100%'
        canvasWrapper.style.height = '100%'
        canvasWrapper.style.position = 'relative'
        canvasWrapper.style.overflow = 'visible'
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const canvasContainer = document.querySelector('.puzzle-canvas-container')
          if (canvasContainer) {
            // 确保画布容器没有 margin，紧贴父容器边缘
            canvasContainer.style.setProperty('margin', '0', 'important')
            canvasContainer.style.setProperty('margin-top', '0', 'important')
            canvasContainer.style.setProperty('margin-bottom', '0', 'important')
            canvasContainer.style.setProperty('margin-left', '0', 'important')
            canvasContainer.style.setProperty('margin-right', '0', 'important')
            
            // 不限制比例时，使用 100% 占满父容器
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
            
            // 使用实际尺寸设置 CSS 变量
            canvasContainer.style.setProperty('--canvas-width', `${requiredWidth}px`)
            canvasContainer.style.setProperty('--canvas-height', `${requiredHeight}px`)
            
            if (gridBackgroundRef.current) {
              gridBackgroundRef.current.style.width = '100%'
              gridBackgroundRef.current.style.height = '100%'
            }
          }
        })
      })

      // 设置 canvas 元素的显示尺寸为 100%，但实际像素尺寸已通过 setWidth/setHeight 设置
      // 这是关键：upperCanvasEl 用于显示选中控制点，必须正确设置尺寸
      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = '100%'
        canvas.lowerCanvasEl.style.height = '100%'
        canvas.lowerCanvasEl.style.display = 'block'
      }
      if (canvas.upperCanvasEl) {
        // upperCanvasEl 用于显示选中控制点，必须正确设置
        canvas.upperCanvasEl.style.width = '100%'
        canvas.upperCanvasEl.style.height = '100%'
        canvas.upperCanvasEl.style.display = 'block'
        // 确保 upperCanvasEl 可见，用于显示选中控制点
        canvas.upperCanvasEl.style.visibility = 'visible'
        canvas.upperCanvasEl.style.opacity = '1'
        canvas.upperCanvasEl.style.pointerEvents = 'auto'
        // 确保控制点的 z-index 高于图库区域（图库是 z-40 和 z-50）
        canvas.upperCanvasEl.style.zIndex = '100'
      }

      // 确保所有对象都可见，并检查位置是否在可见区域内
      const objects = canvas.getObjects()
      const centerX = requiredWidth / 2
      const centerY = requiredHeight / 2
      
      objects.forEach(obj => {
        // 确保对象可见
        if (obj.visible === false) {
          obj.set('visible', true)
        }
        
        // 检查对象位置是否在可见区域内
        // 如果对象位置超出了画布范围（可能是基于旧的 getCanvasSize 计算的），移动到画布中心
        const objLeft = obj.left || 0
        const objTop = obj.top || 0
        const objWidth = (obj.width || 0) * (obj.scaleX || 1)
        const objHeight = (obj.height || 0) * (obj.scaleY || 1)
        
        // 检查对象是否完全在画布外（考虑一些边距）
        const margin = 50
        const isOutOfBounds = 
          objLeft + objWidth < -margin ||
          objLeft > requiredWidth + margin ||
          objTop + objHeight < -margin ||
          objTop > requiredHeight + margin
        
        // 如果对象在画布外，移动到画布中心
        if (isOutOfBounds) {
          // 移动到画布中心（考虑对象实际尺寸）
          const newLeft = centerX - objWidth / 2
          const newTop = centerY - objHeight / 2
          
          obj.set({
            left: newLeft,
            top: newTop,
          })
          
          // 更新位置信息引用（如果存在）
          const pieceData = obj.get("pieceData")
          if (pieceData && pieceData.imageId) {
            const offsetX = newLeft - centerX
            const offsetY = newTop - centerY
            if (positionedPiecesRef && positionedPiecesRef.current) {
              positionedPiecesRef.current[pieceData.imageId] = {
                ...positionedPiecesRef.current[pieceData.imageId],
                offsetX: offsetX,
                offsetY: offsetY,
              }
            }
          }
        }
        
        // 重新计算坐标
        if (obj.setCoords) {
          obj.setCoords()
        }
      })
      
      // 强制渲染，确保所有内容都显示
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // 再次确保所有对象可见
          canvas.getObjects().forEach(obj => {
            if (obj.visible === false) {
              obj.set('visible', true)
            }
            if (obj.setCoords) {
              obj.setCoords()
            }
          })
          
          // 渲染画布
          canvas.renderAll()
          
          // 如果有选中的对象，确保它可见并正确显示控制点
          const activeObject = canvas.getActiveObject()
          if (activeObject) {
            // 强制更新选中对象的坐标和控制点
            activeObject.setCoords()
            // 确保控制点可见（根据 canvas 的 selection 状态）
            const isSelectionEnabled = canvas.selection !== false
            activeObject.set({
              hasControls: isSelectionEnabled,
              hasBorders: isSelectionEnabled,
              selectable: isSelectionEnabled,
              evented: isSelectionEnabled,
            })
            // 强制重新设置选中对象，触发控制点渲染
            canvas.discardActiveObject()
            // 延迟一下再设置，确保 canvas 尺寸已更新
            setTimeout(() => {
              canvas.setActiveObject(activeObject)
              canvas.renderAll()
              // 再次强制更新坐标和渲染
              activeObject.setCoords()
              canvas.renderAll()
            }, 0)
          }
        })
      })
    }

    updateCanvasSizeRef.current = updateCanvasSize

    const timer = setTimeout(() => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }, 100)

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

    // 监听选中对象变化，确保选中对象正确显示
    const handleSelectionCreated = () => {
      const activeObject = canvas.getActiveObject()
      if (activeObject) {
        // 延迟更新，确保 canvas 尺寸已更新
        setTimeout(() => {
          activeObject.setCoords()
          canvas.renderAll()
        }, 10)
      }
    }
    
    const handleSelectionUpdated = () => {
      const activeObject = canvas.getActiveObject()
      if (activeObject) {
        activeObject.setCoords()
        canvas.renderAll()
      }
    }

    canvas.on('object:added', handleObjectAdded)
    canvas.on('object:removed', handleObjectRemoved)
    canvas.on('images:arranged', handleImagesArranged)
    canvas.on('selection:created', handleSelectionCreated)
    canvas.on('selection:updated', handleSelectionUpdated)

    return () => {
      clearTimeout(timer)
      canvas.off('object:added', handleObjectAdded)
      canvas.off('object:removed', handleObjectRemoved)
      canvas.off('images:arranged', handleImagesArranged)
      canvas.off('selection:created', handleSelectionCreated)
      canvas.off('selection:updated', handleSelectionUpdated)
    }
  }, [unrestrictedRatio, getCanvasSize, aspectRatio, forceReloadImages, isCanvasReady, fabricCanvasRef, canvasRef, gridBackgroundRef])

  return { updateCanvasSizeRef }
}

