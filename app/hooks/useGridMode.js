import { useEffect, useRef, useCallback } from "react"
import * as fabric from "fabric"

/**
 * 格子模式管理 Hook
 * 处理格子模式下的占位格子和图片填充逻辑
 */
export function useGridMode({
  fabricCanvasRef,
  collageMode,
  gridTemplate,
  images,
  getCanvasSize,
  loadedImagesRef,
  positionedPiecesRef,
}) {
  const gridPlaceholdersRef = useRef([]) // 占位格子对象数组
  const gridCellsRef = useRef([]) // 格子单元格信息数组
  const imagesRef = useRef(images) // 图片数组的引用，避免不必要的重新渲染

  // 清除占位格子
  const clearGridPlaceholders = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    gridPlaceholdersRef.current.forEach(placeholder => {
      canvas.remove(placeholder)
    })
    gridPlaceholdersRef.current = []
    gridCellsRef.current = []
    canvas.renderAll()
  }, [fabricCanvasRef])

  // 创建占位格子
  const createGridPlaceholders = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !gridTemplate || collageMode !== 'grid') return

    // 清除旧的占位格子
    clearGridPlaceholders()

    const canvasSize = getCanvasSize()
    const { rows, cols } = gridTemplate
    const totalCells = rows * cols

    // 计算格子尺寸和间距
    // 格子边界与画布边界重合，padding 设为 0
    const padding = 0
    const gap = 2 // 格子之间的间距（cover格式，间距很小）
    const availableWidth = canvasSize.width - padding * 2
    const availableHeight = canvasSize.height - padding * 2
    
    const cellWidth = (availableWidth - gap * (cols - 1)) / cols
    const cellHeight = (availableHeight - gap * (rows - 1)) / rows

    // 存储格子单元格信息
    gridCellsRef.current = []

    // 创建占位格子
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = padding + col * (cellWidth + gap)
        const y = padding + row * (cellHeight + gap)
        const index = row * cols + col

        // 创建占位矩形
        const placeholder = new fabric.Rect({
          left: x,
          top: y,
          width: cellWidth,
          height: cellHeight,
          fill: 'rgba(200, 200, 200, 0.1)',
          stroke: 'rgba(150, 150, 150, 0.3)',
          strokeWidth: 1,
          strokeDashArray: [5, 5],
          selectable: false,
          evented: false,
          excludeFromExport: true, // 导出时不包含占位格子
          gridCellIndex: index,
        })

        canvas.add(placeholder)
        gridPlaceholdersRef.current.push(placeholder)

        // 存储格子单元格信息
        gridCellsRef.current.push({
          index,
          row,
          col,
          x,
          y,
          width: cellWidth,
          height: cellHeight,
        })
      }
    }

    canvas.renderAll()
  }, [fabricCanvasRef, collageMode, gridTemplate, getCanvasSize, clearGridPlaceholders])

  // 获取图片对应的格子
  const getImageCell = useCallback((fabricObj) => {
    if (!fabricObj || collageMode !== 'grid' || !gridTemplate) return null
    
    // 通过图片的 imageId 找到对应的格子索引
    const pieceData = fabricObj.get?.('pieceData')
    if (!pieceData || !pieceData.imageId) return null
    
    const currentImages = imagesRef.current
    const imageIndex = currentImages.findIndex(url => url === pieceData.imageId)
    if (imageIndex === -1 || imageIndex >= gridCellsRef.current.length) return null
    
    return gridCellsRef.current[imageIndex]
  }, [collageMode, gridTemplate])

  // 约束图片位置和尺寸，确保不超出格子边界
  const constrainImageToCell = useCallback((fabricObj, cell) => {
    if (!fabricObj || !cell) return
    
    // 格子边界
    const cellLeft = cell.x
    const cellRight = cell.x + cell.width
    const cellTop = cell.y
    const cellBottom = cell.y + cell.height
    
    // 获取图片的边界框（考虑旋转和缩放）
    fabricObj.setCoords()
    const boundingRect = fabricObj.getBoundingRect()
    
    const boundingWidth = boundingRect.width
    const boundingHeight = boundingRect.height
    const imgLeft = boundingRect.left
    const imgRight = imgLeft + boundingWidth
    const imgTop = boundingRect.top
    const imgBottom = imgTop + boundingHeight
    
    let newLeft = fabricObj.left
    let newTop = fabricObj.top
    let newScaleX = fabricObj.scaleX || 1
    let newScaleY = fabricObj.scaleY || 1
    let needsUpdate = false
    
    // 首先检查缩放是否过大（基于边界框）
    if (boundingWidth > cell.width || boundingHeight > cell.height) {
      // 图片尺寸过大，需要缩小
      const scaleXByWidth = cell.width / boundingWidth
      const scaleYByHeight = cell.height / boundingHeight
      // 选择较小的缩放比例，确保图片完全在格子内
      const maxScale = Math.min(scaleXByWidth, scaleYByHeight)
      newScaleX = newScaleX * maxScale
      newScaleY = newScaleY * maxScale
      needsUpdate = true
    }
    
    // 如果缩放改变了，需要重新计算边界框
    if (needsUpdate) {
      fabricObj.set({
        scaleX: newScaleX,
        scaleY: newScaleY,
      })
      fabricObj.setCoords()
      // 重新获取边界框
      const newBoundingRect = fabricObj.getBoundingRect()
      const newBoundingWidth = newBoundingRect.width
      const newBoundingHeight = newBoundingRect.height
      const newImgLeft = newBoundingRect.left
      const newImgRight = newImgLeft + newBoundingWidth
      const newImgTop = newBoundingRect.top
      const newImgBottom = newImgTop + newBoundingHeight
      
      // 计算边界框相对于 left/top 的偏移
      const offsetX = newBoundingRect.left - fabricObj.left
      const offsetY = newBoundingRect.top - fabricObj.top
      
      // 约束位置，确保边界框不超出格子
      if (newImgLeft < cellLeft) {
        newLeft = cellLeft - offsetX
        needsUpdate = true
      } else if (newImgRight > cellRight) {
        newLeft = cellRight - newBoundingWidth - offsetX
        needsUpdate = true
      }
      
      if (newImgTop < cellTop) {
        newTop = cellTop - offsetY
        needsUpdate = true
      } else if (newImgBottom > cellBottom) {
        newTop = cellBottom - newBoundingHeight - offsetY
        needsUpdate = true
      }
    } else {
      // 缩放合适，只需要约束位置
      const offsetX = boundingRect.left - fabricObj.left
      const offsetY = boundingRect.top - fabricObj.top
      
      if (imgLeft < cellLeft) {
        newLeft = cellLeft - offsetX
        needsUpdate = true
      } else if (imgRight > cellRight) {
        newLeft = cellRight - boundingWidth - offsetX
        needsUpdate = true
      }
      
      if (imgTop < cellTop) {
        newTop = cellTop - offsetY
        needsUpdate = true
      } else if (imgBottom > cellBottom) {
        newTop = cellBottom - boundingHeight - offsetY
        needsUpdate = true
      }
    }
    
    if (needsUpdate) {
      fabricObj.set({
        left: newLeft,
        top: newTop,
        scaleX: newScaleX,
        scaleY: newScaleY,
      })
      fabricObj.setCoords()
    }
  }, [])

  // 在格子模式下排列图片
  const arrangeImagesInGrid = useCallback((canvasArg, getCanvasSizeArg, positionedPiecesRefArg, loadedImagesRefArg, updateCanvasSizeRefArg) => {
    // 支持两种调用方式：
    // 1. 无参数调用（从 useGridMode 内部调用）
    // 2. 有参数调用（从 useImageManagement 调用，保持兼容性）
    const canvas = canvasArg || fabricCanvasRef.current
    if (!canvas || !gridTemplate || collageMode !== 'grid') {
      console.log(`[useGridMode] arrangeImagesInGrid skipped - canvas: ${!!canvas}, gridTemplate: ${!!gridTemplate}, collageMode: ${collageMode}`)
      return
    }

    const cells = gridCellsRef.current
    if (cells.length === 0) {
      console.log(`[useGridMode] arrangeImagesInGrid skipped - no cells (${cells.length})`)
      return
    }
    
    console.log(`[useGridMode] arrangeImagesInGrid called with ${cells.length} cells`)

    // 获取最新的 images 数组
    const currentImages = imagesRef.current
    console.log(`[useGridMode] currentImages:`, currentImages)
    console.log(`[useGridMode] loadedImagesRef keys:`, Object.keys(loadedImagesRef.current))

    // 获取当前已加载的图片，按照图片在 images 数组中的顺序排序（从左到右）
    // loadedImagesRef 的 key 就是 imageId (URL)，所以我们需要从 key 中获取
    const allLoadedImages = Object.entries(loadedImagesRef.current)
      .filter(([imageId, item]) => item && item.fabricObject)
      .map(([imageId, item]) => ({
        imageId: imageId, // 使用 key 作为 imageId
        fabricObject: item.fabricObject,
      }))
    
    console.log(`[useGridMode] Found ${allLoadedImages.length} loaded images with fabricObject`)
    console.log(`[useGridMode] All loaded images imageIds:`, allLoadedImages.map(img => img.imageId))
    
    const loadedImages = allLoadedImages
      .filter(item => {
        // 只保留在 currentImages 中的图片
        const isIncluded = currentImages.includes(item.imageId)
        if (!isIncluded) {
          console.log(`[useGridMode] Filtering out image ${item.imageId} (not in currentImages)`)
        }
        return isIncluded
      })
      .sort((a, b) => {
        const indexA = currentImages.findIndex(url => url === a.imageId)
        const indexB = currentImages.findIndex(url => url === b.imageId)
        // 如果找不到，返回一个很大的数字，确保它们排在后面
        const finalIndexA = indexA === -1 ? 999999 : indexA
        const finalIndexB = indexB === -1 ? 999999 : indexB
        console.log(`[useGridMode] Sorting: ${a.imageId} (index ${finalIndexA}) vs ${b.imageId} (index ${finalIndexB})`)
        return finalIndexA - finalIndexB
      })
    
    console.log(`[useGridMode] After filtering and sorting, ${loadedImages.length} images to arrange`)
    console.log(`[useGridMode] Sorted imageIds:`, loadedImages.map((img, idx) => `${idx}: ${img.imageId}`))

    // 处理所有已加载的图片
    loadedImages.forEach((loadedImage, arrayIndex) => {
      const fabricObj = loadedImage.fabricObject
      if (!fabricObj) {
        console.warn(`[useGridMode] fabricObj is null for image ${loadedImage.imageId}`)
        return
      }

      // arrayIndex 是数组中的索引，应该对应格子的索引
      if (arrayIndex >= cells.length) {
        // 超出格子数量，隐藏图片
        console.log(`[useGridMode] Hiding image ${loadedImage.imageId} (arrayIndex ${arrayIndex} >= ${cells.length})`)
        fabricObj.set({
          visible: false,
          selectable: false,
          evented: false,
        })
        return
      }

      const cell = cells[arrayIndex]
      if (!cell) {
        console.warn(`[useGridMode] Cell is null for arrayIndex ${arrayIndex}`)
        return
      }
      
      console.log(`[useGridMode] Arranging image ${loadedImage.imageId} at arrayIndex ${arrayIndex}, cell index ${cell.index}, cell:`, cell)

      // 计算图片在格子中的尺寸（contain格式：完整显示在格子内，保持宽高比）
      const cellAspect = cell.width / cell.height
      
      // 获取图片原始尺寸
      // 在 Fabric.js 中，fabricObj.width 和 fabricObj.height 是图片的原始尺寸（未缩放）
      // 实际显示尺寸 = width * scaleX 和 height * scaleY
      // 我们需要使用原始尺寸来计算新的缩放比例
      const originalWidth = fabricObj.get('originalWidth')
      const originalHeight = fabricObj.get('originalHeight')
      const imgElement = fabricObj.getElement?.()
      
      let imgWidth, imgHeight, imgAspect
      
      // 优先使用 originalWidth/originalHeight（如果存在）
      if (originalWidth && originalHeight) {
        imgWidth = originalWidth
        imgHeight = originalHeight
      } else if (imgElement && imgElement.naturalWidth && imgElement.naturalHeight) {
        // 使用图片元素的自然尺寸
        imgWidth = imgElement.naturalWidth
        imgHeight = imgElement.naturalHeight
      } else if (fabricObj.width && fabricObj.height) {
        // 使用 fabricObj 的原始尺寸（这些是未缩放的原始尺寸）
        imgWidth = fabricObj.width
        imgHeight = fabricObj.height
      } else {
        // 默认值
        imgWidth = 100
        imgHeight = 100
      }
      
      imgAspect = imgWidth / imgHeight
      
      console.log(`[useGridMode] Image ${loadedImage.imageId} - originalWidth: ${imgWidth}, originalHeight: ${imgHeight}, aspect: ${imgAspect}, cell: ${cell.width}x${cell.height}, cellAspect: ${cellAspect}`)

      // 计算 contain 格式的缩放比例：选择较小的缩放比例，确保图片完整显示在格子内
      let scaleX, scaleY
      if (imgAspect > cellAspect) {
        // 图片更宽，以宽度为准（图片宽度要适配格子宽度）
        scaleX = cell.width / imgWidth
        scaleY = scaleX // 保持宽高比
      } else {
        // 图片更高，以高度为准（图片高度要适配格子高度）
        scaleY = cell.height / imgHeight
        scaleX = scaleY // 保持宽高比
      }
      
      console.log(`[useGridMode] Calculated scaleX: ${scaleX}, scaleY: ${scaleY}`)

      // 计算缩放后的图片尺寸
      const scaledWidth = imgWidth * scaleX
      const scaledHeight = imgHeight * scaleY

      // 检查图片对象的 origin 设置
      const originX = fabricObj.originX || 'left'
      const originY = fabricObj.originY || 'top'
      
      // 计算图片在格子中的位置（居中）
      // 在 contain 模式下，图片应该完全在格子内，保持宽高比，居中显示
      // 图片的 left/top 是相对于左上角的（默认 origin 是 'left' 和 'top'）
      const imgX = cell.x + (cell.width - scaledWidth) / 2
      const imgY = cell.y + (cell.height - scaledHeight) / 2
      
      // 确保图片不超出格子边界（contain 模式下理论上不会超出，但为了保险起见）
      const finalImgX = Math.max(cell.x, Math.min(imgX, cell.x + cell.width - scaledWidth))
      const finalImgY = Math.max(cell.y, Math.min(imgY, cell.y + cell.height - scaledHeight))
      
      console.log(`[useGridMode] Image position - imgX: ${finalImgX}, imgY: ${finalImgY}, scaledWidth: ${scaledWidth}, scaledHeight: ${scaledHeight}`)

      // 在 contain 模式下，图片应该完全在格子内，不需要裁剪路径
      // 更新图片位置和尺寸
      // 先重置缩放，再设置新的缩放
      fabricObj.set({
        left: finalImgX,
        top: finalImgY,
        scaleX: 1, // 先重置为1
        scaleY: 1, // 先重置为1
        clipPath: null, // 移除裁剪路径
      })
      
      // 然后设置新的缩放
      fabricObj.set({
        scaleX: scaleX,
        scaleY: scaleY,
        visible: true,
        selectable: true,
        evented: true,
      })
      
      // 强制更新坐标和渲染
      fabricObj.setCoords()
      
      console.log(`[useGridMode] Image ${loadedImage.imageId} arranged at cell ${arrayIndex}`)

      // 更新位置信息
      const canvasSize = getCanvasSize()
      const centerX = canvasSize.width / 2
      const centerY = canvasSize.height / 2
      
      positionedPiecesRef.current[loadedImage.imageId] = {
        offsetX: finalImgX - centerX,
        offsetY: finalImgY - centerY,
        scaleX: scaleX,
        scaleY: scaleY,
        angle: fabricObj.angle || 0,
      }
    })

    // 调整所有图片的层级，确保按照 arrayIndex 顺序显示
    // 在 Fabric.js 中，后添加的对象显示在上层
    // 我们希望 arrayIndex 小的图片显示在上层（这样更符合视觉习惯）
    const imageObjects = loadedImages.map((loadedImage, idx) => ({
      obj: loadedImage.fabricObject,
      arrayIndex: idx,
    }))
    
    // 按照 arrayIndex 从小到大排序，然后依次移到前面
    // 这样 arrayIndex 小的会显示在上层
    imageObjects
      .sort((a, b) => a.arrayIndex - b.arrayIndex)
      .forEach((item) => {
        if (item.obj && canvas.getObjects().includes(item.obj)) {
          // 使用 canvas.bringObjectToFront 确保显示在上层
          canvas.bringObjectToFront(item.obj)
        }
      })

    canvas.renderAll()
  }, [fabricCanvasRef, collageMode, gridTemplate, getCanvasSize, loadedImagesRef, positionedPiecesRef])

  // 在格子模式下添加图片约束事件监听
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    // 只在格子模式下添加约束
    if (collageMode !== 'grid' || !gridTemplate) {
      return
    }

    // 处理图片移动时的约束
    const handleObjectMoving = (e) => {
      const obj = e.target
      if (!obj) return
      
      // 检查是否有 pieceData（图片对象）
      const pieceData = obj.get?.('pieceData')
      if (!pieceData) return
      
      const cell = getImageCell(obj)
      if (cell) {
        constrainImageToCell(obj, cell)
      }
    }

    // 处理图片缩放时的约束
    const handleObjectScaling = (e) => {
      const obj = e.target
      if (!obj) return
      
      // 检查是否有 pieceData（图片对象）
      const pieceData = obj.get?.('pieceData')
      if (!pieceData) return
      
      const cell = getImageCell(obj)
      if (cell) {
        constrainImageToCell(obj, cell)
      }
    }

    canvas.on('object:moving', handleObjectMoving)
    canvas.on('object:scaling', handleObjectScaling)

    return () => {
      canvas.off('object:moving', handleObjectMoving)
      canvas.off('object:scaling', handleObjectScaling)
    }
  }, [collageMode, gridTemplate, getImageCell, constrainImageToCell, fabricCanvasRef])

  // 当格子模式或模板变化时，创建占位格子并立即排列图片
  useEffect(() => {
    if (collageMode === 'grid' && gridTemplate) {
      const timer = setTimeout(() => {
        createGridPlaceholders()
        // 创建格子后立即排列图片
        setTimeout(() => {
          arrangeImagesInGrid()
        }, 50)
      }, 100)
      return () => clearTimeout(timer)
    } else {
      // 切换到自由模式时，清除所有图片的裁剪路径并显示所有图片
      const canvas = fabricCanvasRef.current
      if (canvas) {
        Object.values(loadedImagesRef.current).forEach(loadedImage => {
          if (loadedImage && loadedImage.fabricObject) {
            loadedImage.fabricObject.set({
              clipPath: null,
              visible: true,
            })
          }
        })
        canvas.renderAll()
      }
      clearGridPlaceholders()
    }
    // 只依赖 collageMode 和 gridTemplate，避免不必要的重新渲染
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collageMode, gridTemplate])

  // 同步更新 imagesRef
  useEffect(() => {
    imagesRef.current = images
  }, [images])

  useEffect(() => {
    if (collageMode === 'grid' && gridTemplate && gridCellsRef.current.length > 0) {
      const timer = setTimeout(() => {
        arrangeImagesInGrid()
      }, 200)
      return () => clearTimeout(timer)
    }
    // 使用 imagesRef 而不是直接依赖 images，减少不必要的更新
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images.length, collageMode, gridTemplate, arrangeImagesInGrid])

  return {
    gridCellsRef,
    arrangeImagesInGrid,
    clearGridPlaceholders,
  }
}

