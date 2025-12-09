import * as fabric from "fabric"

/**
 * 设置拼图块的工具函数
 * @param {Object} params - 参数对象
 * @param {fabric.FabricImage} params.fabricObj - Fabric.js 图片对象
 * @param {Object} params.piece - 拼图块数据
 * @param {fabric.Canvas} params.canvas - Fabric.js canvas 实例
 * @param {boolean} params.previewMode - 是否为预览模式
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {Function} params.onImageDoubleClick - 图片双击回调函数
 * @param {Object} params.positionedPiecesRef - 已定位图片的位置信息引用
 * @param {Object} params.loadedImagesRef - 已加载图片的引用
 */
export function setupPuzzlePiece({
  fabricObj,
  piece,
  canvas,
  previewMode,
  getCanvasSize,
  onImageDoubleClick,
  positionedPiecesRef,
  loadedImagesRef,
}) {
  if (!fabricObj || !piece || !canvas) return

  // 检查是否有保存的变换信息（在块外定义，以便后续使用）
  const savedPosition = positionedPiecesRef.current[piece.imageId]
  let hasSavedTransform = false
  let displayScaleX = 1
  let displayScaleY = 1
  let imgElement = null

  // 处理 FabricImage 特定的设置
  if (fabricObj instanceof fabric.FabricImage) {
    // 获取图片元素的原始像素尺寸
    imgElement = fabricObj.getElement()
    const originalWidth = imgElement ? (imgElement.naturalWidth || imgElement.width || fabricObj.width) : fabricObj.width
    const originalHeight = imgElement ? (imgElement.naturalHeight || imgElement.height || fabricObj.height) : fabricObj.height
    
    // 保存原始图像尺寸信息，用于导出时恢复
    fabricObj.set({
      originalWidth: originalWidth,
      originalHeight: originalHeight,
    })

    // 检查是否有保存的缩放信息和位置信息
    let savedAngle = 0
    let savedOpacity = 1
    let savedFlipX = false
    let savedFlipY = false
    let savedVisible = true

    if (savedPosition && savedPosition.scaleX !== undefined && savedPosition.scaleY !== undefined) {
      // 使用保存的缩放比例和所有状态参数
      displayScaleX = savedPosition.scaleX
      displayScaleY = savedPosition.scaleY
      savedAngle = savedPosition.angle || 0
      savedOpacity = savedPosition.opacity !== undefined ? savedPosition.opacity : 1
      savedFlipX = savedPosition.flipX || false
      savedFlipY = savedPosition.flipY || false
      savedVisible = savedPosition.visible !== undefined ? savedPosition.visible : true
      hasSavedTransform = true
    } else {
      // 计算合适的显示缩放比例，保持图片清晰度
      const targetDisplaySize = 150
      const scaleX = targetDisplaySize / fabricObj.width
      const scaleY = targetDisplaySize / fabricObj.height
      const displayScale = Math.min(1, Math.min(scaleX, scaleY)) // 不放大原图，但可以缩小
      displayScaleX = displayScale
      displayScaleY = displayScale
    }

    // 应用显示缩放和所有状态参数
    fabricObj.set({
      scaleX: displayScaleX,
      scaleY: displayScaleY,
      angle: savedAngle,
      opacity: savedOpacity,
      flipX: savedFlipX,
      flipY: savedFlipY,
      visible: savedVisible,
    })

    // 设置图片元素的高质量渲染样式（重用之前获取的 imgElement）
    if (imgElement) {
      imgElement.style.imageRendering = "optimizeQuality"
      imgElement.setAttribute("crossOrigin", "anonymous")
    }
  }

  // 应用通用设置（合并所有属性到一次 set 调用）
  fabricObj.set({
    // 位置（先使用 piece 中的位置，如果是新图片会在后面重新计算）
    left: piece.currentX,
    top: piece.currentY,
    // 交互控制
    selectable: !previewMode,
    evented: !previewMode,
    hasControls: !previewMode,
    hasBorders: !previewMode,
    lockMovementX: previewMode,
    lockMovementY: previewMode,
    lockUniScaling: false,
    lockScalingFlip: true,
    lockRotation: false,
    // 可见性 - 确保对象始终可见
    visible: true,
    // 触摸和指针事件支持
    hoverCursor: 'move',
    moveCursor: 'move',
    // 样式
    cornerStyle: "circle",
    cornerColor: "#6366f1",
    cornerSize: 8,
    transparentCorners: false,
    borderColor: "#6366f1",
    shadow: new fabric.Shadow({
      color: "rgba(0,0,0,0.2)",
      blur: 8,
      offsetX: 2,
      offsetY: 2,
    }),
    // 渲染质量设置
    objectCaching: false,
    filtering: "bilinear",
    noScaleCache: true,
    imageSmoothingEnabled: true,
    imageSmoothingQuality: "high",
    preserveObjectStacking: true,
  })

  // 如果是新图片，确保位置正确居中（在设置所有属性后重新计算）
  if (!hasSavedTransform && fabricObj instanceof fabric.FabricImage && imgElement) {
    // 计算居中位置的函数
    const calculateCenterPosition = () => {
      // 确保图片尺寸已正确设置
      fabricObj.setCoords()
      
      // 获取画布尺寸（这个函数会考虑控制面板的影响）
      const canvasSize = getCanvasSize()
      
      // 获取图片的实际显示尺寸
      // 使用 getScaledWidth() 和 getScaledHeight() 获取考虑缩放后的实际显示尺寸
      const actualDisplayWidth = fabricObj.getScaledWidth()
      const actualDisplayHeight = fabricObj.getScaledHeight()
      
      // 计算居中位置：画布中心 - 图片显示尺寸的一半
      // 在 Fabric.js 中，left 和 top 是对象的原点位置（通常是左上角）
      const centerX = Math.round((canvasSize.width - actualDisplayWidth) / 2)
      const centerY = Math.round((canvasSize.height - actualDisplayHeight) / 2)
      
      // 更新位置
      fabricObj.set({
        left: centerX,
        top: centerY,
      })
      fabricObj.setCoords()
      
      // 更新 piece 的位置信息
      piece.currentX = centerX
      piece.currentY = centerY
      
      // 更新 loadedImagesRef
      if (loadedImagesRef.current[piece.imageId]) {
        loadedImagesRef.current[piece.imageId].left = centerX
        loadedImagesRef.current[piece.imageId].top = centerY
      }
    }

    // 使用 requestAnimationFrame 确保在下一帧计算，此时所有属性都已应用
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (imgElement && imgElement.complete && imgElement.naturalWidth > 0) {
          // 图片已完全加载，立即计算居中位置
          calculateCenterPosition()
          canvas.renderAll()
        } else if (imgElement) {
          // 图片还在加载，等待加载完成后再设置位置
          const originalOnload = imgElement.onload
          imgElement.onload = () => {
            if (originalOnload) originalOnload()
            // 延迟一帧确保图片尺寸已更新
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                calculateCenterPosition()
                canvas.renderAll()
              })
            })
          }
        }
      })
    })
  }

  // 存储拼图块数据
  fabricObj.set("pieceData", piece)

  // 添加双击事件监听（同时支持鼠标和触摸）
  fabricObj.set("_lastClickTime", 0)
  fabricObj.set("_isDragging", false)
  
  // 跟踪是否在拖拽
  fabricObj.on("moving", () => {
    fabricObj.set("_isDragging", true)
  })
  
  fabricObj.on("mouseup", () => {
    // 延迟重置拖拽状态，避免影响双击检测
    setTimeout(() => {
      fabricObj.set("_isDragging", false)
    }, 50)
  })
  
  const handlePointerDown = (e) => {
    // 如果正在拖拽，不触发双击
    if (fabricObj.get("_isDragging")) {
      return
    }
    
    const currentTime = new Date().getTime()
    const lastTime = fabricObj.get("_lastClickTime") || 0
    const timeDiff = currentTime - lastTime

    if (timeDiff < 300 && timeDiff > 0) {
      // 双击检测成功
      if (onImageDoubleClick) {
        const pieceData = fabricObj.get("pieceData")
        if (pieceData && pieceData.imageIndex !== undefined) {
          onImageDoubleClick(pieceData.imageId, pieceData.imageIndex)
        } else {
          console.warn('[puzzlePieceUtils] Piece data or imageIndex is missing:', pieceData)
        }
      } else {
        console.warn('[puzzlePieceUtils] onImageDoubleClick callback is not provided')
      }
      fabricObj.set("_lastClickTime", 0) // 重置
    } else {
      fabricObj.set("_lastClickTime", currentTime)
    }
  }
  
  // 监听鼠标和触摸事件
  fabricObj.on("mousedown", handlePointerDown)
  fabricObj.on("touchstart", handlePointerDown)

  // 保存fabric对象引用到loadedImagesRef中
  loadedImagesRef.current[piece.imageId] = {
    fabricObject: fabricObj,
    left: piece.currentX,
    top: piece.currentY,
  }

  // 添加到画布并渲染
  canvas.add(fabricObj)

  // 根据图片索引调整层级：索引越小的图片，显示层级越高（显示在前面）
  const imageIndex = piece.imageIndex
  if (imageIndex !== undefined) {
    // 设置一个临时属性用于排序
    fabricObj.set('sortIndex', imageIndex)
  }

  // 强制高质量渲染
  try {
    const ctx = canvas.getContext()
    if (ctx) {
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
    }
    canvas.renderAll({ quality: 1.0 })
  } catch (error) {
    console.warn("Canvas context not ready:", error)
    canvas.renderAll()
  }
}

