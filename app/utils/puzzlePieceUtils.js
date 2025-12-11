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
  unrestrictedRatio = false, // 是否不限制画布比例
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
    // 获取图片元素的原始像素尺寸（关键：使用 naturalWidth/naturalHeight 获取原始分辨率）
    imgElement = fabricObj.getElement()
    // 优先使用 naturalWidth/naturalHeight，这是图片的原始像素尺寸，不会被缩放影响
    const originalWidth = imgElement ? (imgElement.naturalWidth || imgElement.width || fabricObj.width) : fabricObj.width
    const originalHeight = imgElement ? (imgElement.naturalHeight || imgElement.height || fabricObj.height) : fabricObj.height
    
    // 保存原始图像尺寸信息，用于导出时恢复（确保导出时使用完整分辨率）
    fabricObj.set({
      originalWidth: originalWidth,
      originalHeight: originalHeight,
    })
    

    // 关键修复：首先确保 Fabric.js 对象的 width/height 直接使用原图尺寸，保持原图比例
    // 必须在计算缩放之前设置，确保后续计算基于正确的尺寸
    if (fabricObj instanceof fabric.FabricImage && imgElement) {
      // 强制设置 width/height 为原图尺寸，确保保持原图宽高比
      // 这必须在计算 displayScale 之前完成，因为后续计算需要基于正确的 width/height
      // 同时重置 scaleX/scaleY 为 1，确保从干净的状态开始
      // 关键：使用 setCoords() 确保坐标系统正确更新
      const needsUpdate = fabricObj.width !== originalWidth || 
                          fabricObj.height !== originalHeight || 
                          fabricObj.scaleX !== 1 || 
                          fabricObj.scaleY !== 1
      
      if (needsUpdate) {
        // 先获取当前值用于日志
        const oldWidth = fabricObj.width
        const oldHeight = fabricObj.height
        const oldScaleX = fabricObj.scaleX
        const oldScaleY = fabricObj.scaleY
        
        // 强制设置，不使用 fabricObj.set()，直接赋值确保不被其他逻辑影响
        fabricObj.width = originalWidth
        fabricObj.height = originalHeight
        fabricObj.scaleX = 1
        fabricObj.scaleY = 1
        
        // 更新坐标系统
        fabricObj.setCoords()
        
      }
      
      // 验证设置后的宽高比
      const currentAspectRatio = fabricObj.width / fabricObj.height
      const originalAspectRatio = originalWidth / originalHeight
      if (Math.abs(currentAspectRatio - originalAspectRatio) > 0.01) {
        // 强制修正
        const correctHeight = originalWidth / originalAspectRatio
        fabricObj.width = originalWidth
        fabricObj.height = correctHeight
        fabricObj.setCoords()
      }
    }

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
      // 关键修复：根据文档，Canvas 的物理分辨率保持为原图分辨率以保证质量
      // 但图片在画布上的显示尺寸需要按照画布的实际大小进行缩放，不要太大
      // 计算合适的显示缩放比例，保持原图比例，让图片在画布上显示合适的大小
      
      // 获取 Canvas 的 CSS 显示尺寸（这是实际在屏幕上显示的尺寸）
      // 这比 getCanvasSize() 返回的逻辑尺寸更准确，因为它反映了 Canvas 的实际显示大小
      const canvasPhysicalWidth = canvas.width || 0
      const canvasPhysicalHeight = canvas.height || 0
      const canvasDisplayWidth = canvas.lowerCanvasEl ? parseFloat(canvas.lowerCanvasEl.style.width) || canvasPhysicalWidth : canvasPhysicalWidth
      const canvasDisplayHeight = canvas.lowerCanvasEl ? parseFloat(canvas.lowerCanvasEl.style.height) || canvasPhysicalHeight : canvasPhysicalHeight
      
      // 如果 Canvas CSS 显示尺寸还没有设置（为 0 或 NaN），使用 getCanvasSize() 作为后备
      const effectiveCanvasWidth = (canvasDisplayWidth > 0 && !isNaN(canvasDisplayWidth)) ? canvasDisplayWidth : (getCanvasSize().width || 800)
      const effectiveCanvasHeight = (canvasDisplayHeight > 0 && !isNaN(canvasDisplayHeight)) ? canvasDisplayHeight : (getCanvasSize().height || 600)
      
      // 关键修复：必须使用 originalWidth/originalHeight（来自 naturalWidth/naturalHeight）来计算缩放
      // 不要使用 fabricObj.width/height，因为它们可能已经被 Fabric.js 设置为画布尺寸
      // 即使我们之前设置了 fabricObj.width/height = originalWidth/originalHeight，
      // 为了确保万无一失，我们直接使用 originalWidth/originalHeight 来计算
      
      // 目标显示尺寸：根据屏幕尺寸动态调整，确保图片显示合适的大小
      // 注意：这里使用 Canvas CSS 显示尺寸，因为图片的显示是在 Canvas 的 CSS 显示坐标系中
      // 使用 Tailwind 的 lg 断点（1024px）来区分移动端和桌面端，与 CSS 断点保持一致
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024
      
      let targetDisplaySize
      if (isMobile && unrestrictedRatio) {
        // 移动端不限制比例：画布占满容器，使用屏幕尺寸的较大比例，确保图片显示足够大
        // 使用屏幕宽度或高度的较大值，确保图片在移动端显示足够大
        const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 800
        const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 600
        // 使用屏幕较小边的70%，让图片在移动端显示更大
        const screenMin = Math.min(screenWidth, screenHeight)
        targetDisplaySize = screenMin * 0.7
      } else if (isMobile) {
        // 移动端限制比例：使用画布较小边的50%
        targetDisplaySize = Math.min(effectiveCanvasWidth, effectiveCanvasHeight) * 0.5
      } else {
        // 桌面端：使用画布较小边的35%
        targetDisplaySize = Math.min(effectiveCanvasWidth, effectiveCanvasHeight) * 0.35
      }
      
      // 计算缩放比例，保持原图比例
      // 关键：使用 originalWidth/originalHeight（来自 naturalWidth/naturalHeight）来计算
      // 这样可以确保保持原图的宽高比，不会按照画布比例变形
      const scaleX = targetDisplaySize / originalWidth
      const scaleY = targetDisplaySize / originalHeight
      // 使用较小的缩放比例，确保图片能完整显示在画布内，同时保持原图宽高比
      const displayScale = Math.min(1, Math.min(scaleX, scaleY)) // 不放大原图，但可以缩小
      
      // 关键：确保 scaleX 和 scaleY 相等，保持原图宽高比
      displayScaleX = displayScale
      displayScaleY = displayScale
      
      
      // 关键说明：画布的物理分辨率 = 显示尺寸（由 useCanvasSizeManager 设置）
      // 这样边距计算基于显示尺寸，合理且直观
      // 图片通过 scaleX/scaleY 缩小显示，保持原始宽高比
      // 导出时从原始 URL 重新加载图片，使用完整分辨率绘制，确保导出质量
    }
    
    // 应用显示缩放和所有状态参数
    // 关键：确保 scaleX 和 scaleY 完全相等，保持原图宽高比
    fabricObj.set({
      scaleX: displayScaleX,
      scaleY: displayScaleY,
      angle: savedAngle,
      opacity: savedOpacity,
      flipX: savedFlipX,
      flipY: savedFlipY,
      visible: savedVisible,
    })
    
    // 立即验证并强制修正，确保 scaleX 和 scaleY 相等
    if (fabricObj instanceof fabric.FabricImage) {
      // 再次确保 scaleX 和 scaleY 相等（防止被其他代码修改）
      if (Math.abs(fabricObj.scaleX - fabricObj.scaleY) > 0.0001) {
        const correctedScale = (fabricObj.scaleX + fabricObj.scaleY) / 2
        fabricObj.set({
          scaleX: correctedScale,
          scaleY: correctedScale,
        })
        
      }
      
      // 验证最终宽高比
      const finalDisplayWidth = fabricObj.width * fabricObj.scaleX
      const finalDisplayHeight = fabricObj.height * fabricObj.scaleY
      const finalAspectRatio = finalDisplayWidth / finalDisplayHeight
      const originalAspectRatio = originalWidth / originalHeight
      
      if (Math.abs(finalAspectRatio - originalAspectRatio) > 0.01) {
        // 宽高比不匹配，但不在开发环境输出错误日志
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
    // 样式 - 固定控制点大小（因为屏幕或画布大小是固定的）
    cornerStyle: "circle",
    cornerColor: "#6366f1",
    cornerSize: 15,
    transparentCorners: false,
    borderColor: "#6366f1",
    borderScaleFactor: 2,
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
      
      // 关键修复：使用 Canvas 的物理分辨率来计算居中位置
      // Canvas 的物理分辨率（canvas.width/height）已经设置为原图分辨率
      // 所以居中位置应该基于 Canvas 的物理分辨率，而不是显示尺寸
      const canvasPhysicalWidth = canvas.width || 0
      const canvasPhysicalHeight = canvas.height || 0
      
      // 如果 Canvas 物理分辨率无效，回退到显示尺寸
      const canvasWidth = canvasPhysicalWidth > 0 ? canvasPhysicalWidth : getCanvasSize().width
      const canvasHeight = canvasPhysicalHeight > 0 ? canvasPhysicalHeight : getCanvasSize().height
      
      // 获取图片的实际显示尺寸（在 Canvas 物理分辨率坐标系中）
      // 使用 getScaledWidth() 和 getScaledHeight() 获取考虑缩放后的实际显示尺寸
      const actualDisplayWidth = fabricObj.getScaledWidth()
      const actualDisplayHeight = fabricObj.getScaledHeight()
      
      // 计算居中位置：Canvas 物理分辨率中心 - 图片显示尺寸的一半
      // 在 Fabric.js 中，left 和 top 是对象的原点位置（通常是左上角）
      const centerX = Math.round((canvasWidth - actualDisplayWidth) / 2)
      const centerY = Math.round((canvasHeight - actualDisplayHeight) / 2)
      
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

  // 添加唯一 ID 以追踪对象生命周期
  const objectId = `obj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  fabricObj._debugObjectId = objectId
  
  // 使用全局锁防止并发添加同一个 imageId 的对象
  if (!window._fabricAddingImages) {
    window._fabricAddingImages = new Set()
  }
  
  // 如果正在添加这个 imageId，等待已存在的对象完成添加
  if (window._fabricAddingImages.has(piece.imageId)) {
    // 等待一段时间后查找已添加的对象
    setTimeout(() => {
      const existingObj = canvas.getObjects().find(obj => {
        const objPieceData = obj.get('pieceData')
        return objPieceData && objPieceData.imageId === piece.imageId
      })
      
      if (existingObj) {
        // 更新 loadedImagesRef 以确保引用正确
        if (loadedImagesRef && loadedImagesRef.current) {
          loadedImagesRef.current[piece.imageId] = {
            fabricObject: existingObj,
            left: existingObj.left,
            top: existingObj.top,
          }
        }
      }
    }, 150)
    return
  }
  
  // 标记正在添加
  window._fabricAddingImages.add(piece.imageId)
  
  try {
    // 在添加到画布前，检查是否已存在相同 imageId 的对象
    // 如果存在，先删除旧对象（避免重复）
    const existingObjects = canvas.getObjects().filter(obj => {
      const objPieceData = obj.get('pieceData')
      return objPieceData && objPieceData.imageId === piece.imageId
    })
    
    if (existingObjects.length > 0) {
      existingObjects.forEach(oldObj => {
        canvas.remove(oldObj)
      })
      // 立即渲染以确保删除生效
      canvas.renderAll()
      
      // 但是！如果旧对象有旋转等状态，应该保留到新对象上
      // 获取第一个旧对象的状态
      const oldState = existingObjects[0]
      if (oldState) {
        // 关键：确保 scaleX 和 scaleY 相等，保持原图宽高比
        // 如果旧对象的 scaleX 和 scaleY 不相等，使用平均值
        const oldScaleX = oldState.scaleX || 1
        const oldScaleY = oldState.scaleY || 1
        const correctedScale = Math.abs(oldScaleX - oldScaleY) > 0.0001 
          ? (oldScaleX + oldScaleY) / 2  // 如果不相等，使用平均值
          : oldScaleX  // 如果相等，直接使用
        
        // 将旧对象的状态应用到新对象，但确保 scaleX = scaleY
        fabricObj.set({
          angle: oldState.angle || 0,
          left: oldState.left,
          top: oldState.top,
          scaleX: correctedScale,
          scaleY: correctedScale,  // 确保相等，保持原图宽高比
        })
        fabricObj.setCoords()
      }
    }
    
    // 添加到画布并渲染
    canvas.add(fabricObj)
    
    // 关键：在添加到画布后，再次确保 scaleX 和 scaleY 相等，保持原图宽高比
    if (fabricObj instanceof fabric.FabricImage) {
      // 延迟验证，确保在画布渲染后检查
      requestAnimationFrame(() => {
        if (Math.abs(fabricObj.scaleX - fabricObj.scaleY) > 0.0001) {
          const correctedScale = (fabricObj.scaleX + fabricObj.scaleY) / 2
          fabricObj.set({
            scaleX: correctedScale,
            scaleY: correctedScale,
          })
          fabricObj.setCoords()
          
          canvas.renderAll()
        }
      })
    }
    
    canvas.renderAll()
  } finally {
    // 延迟释放锁，给画布一些时间完成添加
    setTimeout(() => {
      window._fabricAddingImages.delete(piece.imageId)
    }, 100)
  }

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

