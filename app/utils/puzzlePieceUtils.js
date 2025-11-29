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

  // 处理 FabricImage 特定的设置
  if (fabricObj instanceof fabric.FabricImage) {
    // 获取图片元素的原始像素尺寸
    const imgElement = fabricObj.getElement()
    const originalWidth = imgElement ? (imgElement.naturalWidth || imgElement.width || fabricObj.width) : fabricObj.width
    const originalHeight = imgElement ? (imgElement.naturalHeight || imgElement.height || fabricObj.height) : fabricObj.height
    
    // 保存原始图像尺寸信息，用于导出时恢复
    fabricObj.set({
      originalWidth: originalWidth,
      originalHeight: originalHeight,
    })

    // 检查是否有保存的缩放信息和位置信息
    const savedPosition = positionedPiecesRef.current[piece.imageId]
    let displayScaleX, displayScaleY, savedAngle = 0
    let savedOpacity = 1
    let savedFlipX = false
    let savedFlipY = false
    let savedVisible = true
    let hasSavedTransform = false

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

    // 如果是新图片（没有保存的变换信息），且位置在画布中心附近，则精确居中
    if (!hasSavedTransform) {
      const canvasSize = getCanvasSize()
      const roughCenterX = canvasSize.width / 2
      const roughCenterY = canvasSize.height / 2
      const distanceFromCenter = Math.sqrt(
        Math.pow(piece.currentX - roughCenterX, 2) +
        Math.pow(piece.currentY - roughCenterY, 2)
      )

      if (distanceFromCenter < 100) {
        // 计算真正的居中位置（考虑实际显示尺寸）
        const actualDisplayWidth = fabricObj.width * displayScaleX
        const actualDisplayHeight = fabricObj.height * displayScaleY
        piece.currentX = Math.round((canvasSize.width - actualDisplayWidth) / 2)
        piece.currentY = Math.round((canvasSize.height - actualDisplayHeight) / 2)
      }
    }

    // 设置图片元素的高质量渲染样式（重用之前获取的 imgElement）
    if (imgElement) {
      imgElement.style.imageRendering = "optimizeQuality"
      imgElement.setAttribute("crossOrigin", "anonymous")
    }
  }

  // 应用通用设置（合并所有属性到一次 set 调用）
  fabricObj.set({
    // 位置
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

