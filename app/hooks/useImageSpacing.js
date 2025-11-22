import { useRef, useEffect } from "react"

/**
 * 图片间距控制 Hook
 * @param {number} imageSpacing - 图片间距（0-20）
 * @param {boolean} autoArrange - 是否启用自动排列，默认为 false
 * @param {number} columns - 自动排列时的列数，默认为 3
 * @param {number} rows - 自动排列时的行数，默认为 null（自动计算）
 * @param {Function} onImagesExceedLimit - 当图片超出行列限制时的回调函数 (imageUrls: string[])
 * @returns {Object} { imageSpacingRef, applySpacingConstraint, arrangeImagesInGrid }
 */
export function useImageSpacing(imageSpacing = 0, autoArrange = false, columns = 3, rows = null, onImagesExceedLimit = null) {
  // 用 ref 存储图片间距参数
  const imageSpacingRef = useRef(imageSpacing)
  const autoArrangeRef = useRef(autoArrange)
  const columnsRef = useRef(columns)
  const rowsRef = useRef(rows)

  // 监听参数变化，更新 ref
  useEffect(() => {
    imageSpacingRef.current = imageSpacing
  }, [imageSpacing])

  useEffect(() => {
    autoArrangeRef.current = autoArrange
  }, [autoArrange])

  useEffect(() => {
    columnsRef.current = columns
  }, [columns])

  useEffect(() => {
    rowsRef.current = rows
  }, [rows])

  /**
   * 应用图片间距约束
   * @param {fabric.Canvas} canvas - Fabric.js canvas 实例
   * @param {fabric.Object} obj - 正在移动的对象
   * @param {Object} dragStateRef - 拖动状态引用
   * @returns {Object|null} 约束后的位置 {left, top} 或 null（如果不需要约束）
   */
  const applySpacingConstraint = (canvas, obj, dragStateRef) => {
    const spacing = imageSpacingRef.current
    if (spacing <= 0) return null

    // 对于旋转后的多选对象，直接跳过约束计算
    // Fabric.js 中 ActiveSelection 的类型可能是 'activeSelection' 或类名（如 '_Jo'）
    const isActiveSelection = (obj.type === 'activeSelection' || obj.constructor?.name === 'ActiveSelection') && obj._objects && obj._objects.length > 1
    const hasRotation = Math.abs(obj.angle || 0) > 0.01
    
    if (isActiveSelection && hasRotation) {
      console.log('[applySpacingConstraint] Skipping rotated selection, type:', obj.type, 'constructor:', obj.constructor?.name, 'angle:', obj.angle)
      return null // 不应用任何约束
    }
    
    // 额外检查：如果没有 pieceData 且有 _objects，也可能是多选对象
    const pieceData = obj.get?.('pieceData')
    if (!pieceData && obj._objects && obj._objects.length > 1 && hasRotation) {
      console.log('[applySpacingConstraint] Skipping rotated multi-object (no pieceData), type:', obj.type, 'angle:', obj.angle)
      return null
    }
    
    // 对于旋转后的单张图片，也跳过约束计算，因为 getBoundingRect() 在旋转后计算不准确
    if (hasRotation && pieceData) {
      console.log('[applySpacingConstraint] Skipping rotated single object, angle:', obj.angle)
      return null
    }

    // 先更新坐标，确保边界框计算准确
    obj.setCoords()
    const currentBounds = obj.getBoundingRect()
    const objects = canvas.getObjects()
    
    // 保存之前的位置
    const prevX = dragStateRef.current.lastX
    const prevY = dragStateRef.current.lastY
    
    let constrainedX = obj.left
    let constrainedY = obj.top
    let needsConstraint = false

    // 用于累积多个对象的约束，取最严格的约束
    let minX = -Infinity
    let maxX = Infinity
    let minY = -Infinity
    let maxY = Infinity

    for (const otherObj of objects) {
      if (otherObj === obj) continue

      // 确保其他对象的坐标也是最新的
      otherObj.setCoords()
      const otherBounds = otherObj.getBoundingRect()
      
      // 计算两个矩形的边界（基于当前拖动位置）
      const r1Left = currentBounds.left
      const r1Right = currentBounds.left + currentBounds.width
      const r1Top = currentBounds.top
      const r1Bottom = currentBounds.top + currentBounds.height
        
      const r2Left = otherBounds.left
      const r2Right = otherBounds.left + otherBounds.width
      const r2Top = otherBounds.top
      const r2Bottom = otherBounds.top + otherBounds.height

      // 计算水平方向的距离
      let horizontalDist = 0
      if (r1Right <= r2Left) {
        horizontalDist = r2Left - r1Right
      } else if (r1Left >= r2Right) {
        horizontalDist = r1Left - r2Right
      } else {
        horizontalDist = 0
      }

      // 计算垂直方向的距离
      let verticalDist = 0
      if (r1Bottom <= r2Top) {
        verticalDist = r2Top - r1Bottom
      } else if (r1Top >= r2Bottom) {
        verticalDist = r1Top - r2Bottom
      } else {
        verticalDist = 0
      }

      // 检查两个图片是否在水平或垂直方向对齐
      const horizontalOverlap = Math.min(r1Right, r2Right) - Math.max(r1Left, r2Left)
      const verticalOverlap = Math.min(r1Bottom, r2Bottom) - Math.max(r1Top, r2Top)
      const hasHorizontalOverlap = horizontalOverlap > 0
      const hasVerticalOverlap = verticalOverlap > 0
      
      // 根据重叠情况判断是否需要限制
      let shouldConstrain = false
      
      // 如果两个图片是上下排列（水平方向有重叠），检查垂直距离
      if (hasHorizontalOverlap && !hasVerticalOverlap) {
        shouldConstrain = verticalDist < spacing
      }
      // 如果两个图片是左右排列（垂直方向有重叠），检查水平距离
      else if (hasVerticalOverlap && !hasHorizontalOverlap) {
        shouldConstrain = horizontalDist < spacing
      }
      // 如果两个图片是对角排列（没有重叠），检查两个方向的距离
      else if (!hasHorizontalOverlap && !hasVerticalOverlap) {
        shouldConstrain = (horizontalDist < spacing || verticalDist < spacing)
      }
      
      if (shouldConstrain) {
        needsConstraint = true
        
        // 如果两个图片是上下排列（水平方向有重叠），只限制垂直方向
        if (hasHorizontalOverlap && !hasVerticalOverlap) {
          if (r1Bottom <= r2Top) {
            // 当前对象在上方，限制不能太靠近下方对象
            const maxYValue = r2Top - currentBounds.height - spacing
            maxY = Math.min(maxY, maxYValue)
          } else if (r1Top >= r2Bottom) {
            // 当前对象在下方，限制不能太靠近上方对象
            const minYValue = r2Bottom + spacing
            minY = Math.max(minY, minYValue)
          } else {
            // 如果已经重叠，根据中心点位置决定推向哪边
            const center1Y = (r1Top + r1Bottom) / 2
            const center2Y = (r2Top + r2Bottom) / 2
            if (center1Y < center2Y) {
              const maxYValue = r2Top - currentBounds.height - spacing
              maxY = Math.min(maxY, maxYValue)
            } else {
              const minYValue = r2Bottom + spacing
              minY = Math.max(minY, minYValue)
            }
          }
        }
        // 如果两个图片是左右排列（垂直方向有重叠），只限制水平方向
        else if (hasVerticalOverlap && !hasHorizontalOverlap) {
          if (r1Right <= r2Left) {
            // 当前对象在左侧，限制不能太靠近右侧对象
            const maxXValue = r2Left - currentBounds.width - spacing
            maxX = Math.min(maxX, maxXValue)
          } else if (r1Left >= r2Right) {
            // 当前对象在右侧，限制不能太靠近左侧对象
            const minXValue = r2Right + spacing
            minX = Math.max(minX, minXValue)
          } else {
            // 如果已经重叠，根据中心点位置决定推向哪边
            const center1X = (r1Left + r1Right) / 2
            const center2X = (r2Left + r2Right) / 2
            if (center1X < center2X) {
              const maxXValue = r2Left - currentBounds.width - spacing
              maxX = Math.min(maxX, maxXValue)
            } else {
              const minXValue = r2Right + spacing
              minX = Math.max(minX, minXValue)
            }
          }
        }
        // 如果两个图片是斜对角排列（两个方向都没有重叠），需要同时限制两个方向
        else if (!hasHorizontalOverlap && !hasVerticalOverlap) {
          if (horizontalDist < spacing && verticalDist < spacing) {
            // 两个方向都需要限制
            if (r1Right <= r2Left) {
              const maxXValue = r2Left - currentBounds.width - spacing
              maxX = Math.min(maxX, maxXValue)
            } else if (r1Left >= r2Right) {
              const minXValue = r2Right + spacing
              minX = Math.max(minX, minXValue)
            }
            
            if (r1Bottom <= r2Top) {
              const maxYValue = r2Top - currentBounds.height - spacing
              maxY = Math.min(maxY, maxYValue)
            } else if (r1Top >= r2Bottom) {
              const minYValue = r2Bottom + spacing
              minY = Math.max(minY, minYValue)
            }
          }
          else if (horizontalDist < spacing) {
            // 只限制水平方向
            if (r1Right <= r2Left) {
              const maxXValue = r2Left - currentBounds.width - spacing
              maxX = Math.min(maxX, maxXValue)
            } else if (r1Left >= r2Right) {
              const minXValue = r2Right + spacing
              minX = Math.max(minX, minXValue)
            }
          }
          else if (verticalDist < spacing) {
            // 只限制垂直方向
            if (r1Bottom <= r2Top) {
              const maxYValue = r2Top - currentBounds.height - spacing
              maxY = Math.min(maxY, maxYValue)
            } else if (r1Top >= r2Bottom) {
              const minYValue = r2Bottom + spacing
              minY = Math.max(minY, minYValue)
            }
          }
        }
      }
    }

    // 应用累积的约束
    if (needsConstraint) {
      // 应用水平约束
      if (minX !== -Infinity && constrainedX < minX) {
        constrainedX = minX
      }
      if (maxX !== Infinity && constrainedX > maxX) {
        constrainedX = maxX
      }
      
      // 应用垂直约束
      if (minY !== -Infinity && constrainedY < minY) {
        constrainedY = minY
      }
      if (maxY !== Infinity && constrainedY > maxY) {
        constrainedY = maxY
      }
    }

    // 如果需要限制，返回约束后的位置
    if (needsConstraint && (constrainedX !== obj.left || constrainedY !== obj.top)) {
      return { left: constrainedX, top: constrainedY }
    }

    return null
  }

  /**
   * 按照网格布局自动排列图片
   * @param {fabric.Canvas} canvas - Fabric.js canvas 实例
   * @param {Function} getCanvasSize - 获取画布尺寸的函数
   * @param {Object} positionedPiecesRef - 已定位图片的位置信息引用（可选）
   * @param {Object} loadedImagesRef - 已加载图片的引用（可选）
   * @param {Function} updateCanvasSizeCallback - 更新画布尺寸的回调函数（可选）
   * @returns {void}
   */
  const arrangeImagesInGrid = (canvas, getCanvasSize, positionedPiecesRef, loadedImagesRef, updateCanvasSizeCallback) => {
    if (!autoArrangeRef.current) return

    const spacing = imageSpacingRef.current
    const cols = columnsRef.current
    const objects = canvas.getObjects().filter(obj => {
      // 只排列图片对象，排除背景等其他对象
      const pieceData = obj.get?.("pieceData")
      return pieceData && pieceData.imageId
    })

    if (objects.length === 0) return

    // 按 imageIndex 排序，确保排列顺序一致
    objects.sort((a, b) => {
      const indexA = a.get("pieceData")?.imageIndex ?? 0
      const indexB = b.get("pieceData")?.imageIndex ?? 0
      return indexA - indexB
    })

    // 获取画布尺寸
    // 使用实际的 Fabric.js canvas 尺寸，而不是可见区域尺寸
    // 这样可以确保居中计算基于实际的画布尺寸
    const canvasWidth = canvas.width || canvas.getWidth()
    const canvasHeight = canvas.height || canvas.getHeight()

    // 计算每行的数量（列数）和行数
    const numCols = Math.max(1, cols)
    const specifiedRows = rowsRef.current
    
    // 先获取所有图片的实际尺寸，用于计算布局
    const imageSizes = objects.map(obj => {
      obj.setCoords()
      const bounds = obj.getBoundingRect()
      return {
        width: bounds.width,
        height: bounds.height,
      }
    })

    // 计算实际需要的行数（根据图片数量和列数）
    // 如果指定了行数，使用指定的行数；否则根据列数和图片数量自动计算
    const actualRowsNeeded = Math.ceil(objects.length / numCols)
    const numRows = specifiedRows !== null && specifiedRows > 0 
      ? Math.max(1, specifiedRows)
      : actualRowsNeeded
    
    // 如果同时指定了行数和列数，只排列前 numRows * numCols 张图片
    // 超出部分的图片需要隐藏
    const maxImagesToArrange = specifiedRows !== null && specifiedRows > 0 
      ? numRows * numCols 
      : objects.length
    
    // 计算实际排列时需要的行数
    const totalRows = specifiedRows !== null && specifiedRows > 0
      ? numRows  // 如果指定了行数，使用指定的行数
      : actualRowsNeeded  // 否则根据图片数量计算
    
    // 需要排列的图片（前 maxImagesToArrange 张）
    const imagesToArrange = objects.slice(0, maxImagesToArrange)
    // 需要隐藏的图片（超出部分，按索引从大到小排序）
    const imagesToHide = objects.slice(maxImagesToArrange)
      .sort((a, b) => {
        const indexA = a.get("pieceData")?.imageIndex ?? 0
        const indexB = b.get("pieceData")?.imageIndex ?? 0
        return indexB - indexA  // 从大到小排序
      })

    // 计算每列的最大宽度（基于需要排列的图片）
    // imagesToArrange 是 objects.slice(0, maxImagesToArrange)，所以索引对应
    const columnWidths = []
    for (let col = 0; col < numCols; col++) {
      let maxWidth = 0
      for (let row = 0; row < totalRows; row++) {
        const index = row * numCols + col
        if (index < imagesToArrange.length && index < imageSizes.length) {
          maxWidth = Math.max(maxWidth, imageSizes[index].width)
        }
      }
      columnWidths.push(maxWidth)
    }
    
    // 计算每行的最大高度（基于需要排列的图片）
    const rowHeights = []
    for (let row = 0; row < totalRows; row++) {
      let maxHeight = 0
      for (let col = 0; col < numCols; col++) {
        const index = row * numCols + col
        if (index < imagesToArrange.length && index < imageSizes.length) {
          maxHeight = Math.max(maxHeight, imageSizes[index].height)
        }
      }
      rowHeights.push(maxHeight)
    }

    // 计算网格布局的总宽度和总高度
    // 使用完整列数计算总宽度，确保整个网格完全居中
    const totalGridWidth = columnWidths.reduce((sum, w) => sum + w, 0) + (numCols - 1) * spacing
    const totalGridHeight = rowHeights.reduce((sum, h) => sum + h, 0) + (totalRows - 1) * spacing

    // 计算起始位置（居中显示）
    // 确保图片整体在画布中上下左右都居中
    const startX = Math.max(0, (canvasWidth - totalGridWidth) / 2)
    const startY = Math.max(0, (canvasHeight - totalGridHeight) / 2)

    // 计算每列的起始X位置
    const columnStartX = [startX]
    for (let col = 1; col < numCols; col++) {
      columnStartX[col] = columnStartX[col - 1] + columnWidths[col - 1] + spacing
    }

    // 计算每行的起始Y位置（包括所有需要的行）
    const rowStartY = [startY]
    for (let row = 1; row < totalRows; row++) {
      rowStartY[row] = rowStartY[row - 1] + rowHeights[row - 1] + spacing
    }

    // 如果有多余图片需要隐藏，先收集这些图片的URL，然后通知父组件
    // 注意：只在自动排列时调用回调，避免用户手动操作画布时触发弹窗
    if (imagesToHide.length > 0 && onImagesExceedLimit && autoArrangeRef.current) {
      const imageUrlsToUnselect = imagesToHide.map(obj => {
        const pieceData = obj.get("pieceData")
        return pieceData?.imageId || null
      }).filter(url => url !== null)
      
      // 调用回调函数，通知父组件需要取消选中的图片
      if (imageUrlsToUnselect.length > 0) {
        // 使用 setTimeout 延迟调用，避免在用户操作画布时立即弹窗
        setTimeout(() => {
          onImagesExceedLimit(imageUrlsToUnselect)
        }, 100)
      }
    }

    // 隐藏超出部分的图片（按索引从大到小）
    imagesToHide.forEach((obj) => {
      obj.set('visible', false)
      obj.setCoords()
    })

    // 为需要排列的图片计算位置
    imagesToArrange.forEach((obj, arrangeIndex) => {
      // 按照行列坐标排列：row = Math.floor(arrangeIndex / numCols), col = arrangeIndex % numCols
      const row = Math.floor(arrangeIndex / numCols)
      const col = arrangeIndex % numCols

      // 确保图片可见
      obj.set('visible', true)

      // 获取图片的实际显示尺寸
      // arrangeIndex 对应 imagesToArrange 中的索引，也对应 imageSizes 中的索引
      const actualWidth = arrangeIndex < imageSizes.length 
        ? imageSizes[arrangeIndex].width 
        : obj.getBoundingRect().width
      const actualHeight = arrangeIndex < imageSizes.length 
        ? imageSizes[arrangeIndex].height 
        : obj.getBoundingRect().height

      // 检查是否是最后一行，且最后一行图片数量不足
      const isLastRow = row === totalRows - 1
      const lastRowItemCount = imagesToArrange.length % numCols
      const isIncompleteLastRow = isLastRow && lastRowItemCount > 0 && lastRowItemCount < numCols

      let cellLeft, cellTop, cellWidth, cellHeight

      if (isIncompleteLastRow) {
        // 最后一行图片数量不足时，从左向右依次排列（不居中）
        // 计算该列在最后一行中的位置（从左侧开始）
        let colOffsetX = 0
        for (let c = 0; c < col; c++) {
          colOffsetX += columnWidths[c] + spacing
        }
        
        // 直接从左侧开始排列，不居中
        cellLeft = startX + colOffsetX
        cellTop = rowStartY[row]
        cellWidth = columnWidths[col]
        cellHeight = rowHeights[row]
      } else {
        // 正常情况：使用标准网格位置
        cellLeft = columnStartX[col]
        cellTop = rowStartY[row]
        cellWidth = columnWidths[col]
        cellHeight = rowHeights[row]
      }

      // 图片在单元格中居中
      const actualLeft = cellLeft + (cellWidth - actualWidth) / 2
      const actualTop = cellTop + (cellHeight - actualHeight) / 2

      // 更新图片位置
      obj.set({
        left: actualLeft,
        top: actualTop,
      })
      obj.setCoords()

      // 更新位置信息引用
      const pieceData = obj.get("pieceData")
      if (pieceData && pieceData.imageId) {
        // 更新 loadedImagesRef
        if (loadedImagesRef && loadedImagesRef.current) {
          if (loadedImagesRef.current[pieceData.imageId]) {
            loadedImagesRef.current[pieceData.imageId].left = actualLeft
            loadedImagesRef.current[pieceData.imageId].top = actualTop
          }
        }

        // 更新 positionedPiecesRef（使用相对于画布中心的偏移量）
        if (positionedPiecesRef && positionedPiecesRef.current) {
          // 使用实际的 Fabric.js canvas 尺寸来计算中心点
          const centerX = canvasWidth / 2
          const centerY = canvasHeight / 2
          const offsetX = actualLeft - centerX
          const offsetY = actualTop - centerY

          positionedPiecesRef.current = {
            ...positionedPiecesRef.current,
            [pieceData.imageId]: {
              offsetX: offsetX,
              offsetY: offsetY,
              scaleX: obj.scaleX,
              scaleY: obj.scaleY,
              angle: obj.angle || 0,
            },
          }
        }
      }
    })

    // 计算所有可见图片的实际边界框，确保整体居中
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    imagesToArrange.forEach((obj) => {
      obj.setCoords()
      const bounds = obj.getBoundingRect()
      minX = Math.min(minX, bounds.left)
      minY = Math.min(minY, bounds.top)
      maxX = Math.max(maxX, bounds.left + bounds.width)
      maxY = Math.max(maxY, bounds.top + bounds.height)
    })

    // 计算图片整体的实际尺寸
    const actualGridWidth = maxX - minX
    const actualGridHeight = maxY - minY

    // 计算需要移动的偏移量，使整体在画布中居中
    const targetCenterX = canvasWidth / 2
    const targetCenterY = canvasHeight / 2
    const currentCenterX = minX + actualGridWidth / 2
    const currentCenterY = minY + actualGridHeight / 2
    const offsetX = targetCenterX - currentCenterX
    const offsetY = targetCenterY - currentCenterY

    // 如果偏移量不为0，移动所有图片使整体居中
    if (Math.abs(offsetX) > 0.1 || Math.abs(offsetY) > 0.1) {
      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData && pieceData.imageId) {
          obj.set({
            left: obj.left + offsetX,
            top: obj.top + offsetY,
          })
          obj.setCoords()

          // 更新位置信息引用
          if (loadedImagesRef && loadedImagesRef.current) {
            if (loadedImagesRef.current[pieceData.imageId]) {
              loadedImagesRef.current[pieceData.imageId].left = obj.left
              loadedImagesRef.current[pieceData.imageId].top = obj.top
            }
          }

          // 更新 positionedPiecesRef
          if (positionedPiecesRef && positionedPiecesRef.current) {
            const canvasSize = getCanvasSize()
            const centerX = canvasSize.width / 2
            const centerY = canvasSize.height / 2
            const newOffsetX = obj.left - centerX
            const newOffsetY = obj.top - centerY

            positionedPiecesRef.current = {
              ...positionedPiecesRef.current,
              [pieceData.imageId]: {
                offsetX: newOffsetX,
                offsetY: newOffsetY,
                scaleX: obj.scaleX,
                scaleY: obj.scaleY,
                angle: obj.angle || 0,
              },
            }
          }
        }
      })
    }

    // 渲染画布
    canvas.renderAll()
    
    // 在移动图片后，重新计算边界框（因为图片位置可能已经改变）
    // 强制更新所有对象的坐标
    objects.forEach((obj) => {
      obj.setCoords()
    })
    
    // 重新计算边界框（使用已声明的变量，重新赋值）
    minX = Infinity
    minY = Infinity
    maxX = -Infinity
    maxY = -Infinity
    objects.forEach((obj) => {
      const bounds = obj.getBoundingRect()
      minX = Math.min(minX, bounds.left)
      minY = Math.min(minY, bounds.top)
      maxX = Math.max(maxX, bounds.left + bounds.width)
      maxY = Math.max(maxY, bounds.top + bounds.height)
    })
    
    // 触发 images:arranged 事件，确保画布尺寸更新逻辑能够执行
    // 这个事件会被 PuzzleCanvas 中的 useEffect 监听，触发画布尺寸更新
    if (canvas.fire) {
      // 使用 requestAnimationFrame 确保在下一帧执行，让图片有足够时间渲染
      requestAnimationFrame(() => {
        canvas.fire('images:arranged')
      })
    }
  }

  return { imageSpacingRef, applySpacingConstraint, arrangeImagesInGrid }
}

