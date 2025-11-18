/**
 * 画布工具函数
 */

import * as fabric from "fabric"

/**
 * 导出高分辨率图片
 * @param {Object} params - 导出参数
 * @param {fabric.Canvas} params.canvas - Fabric.js canvas 实例
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {Object} params.backgroundImageRef - 背景图片引用
 * @param {number} params.backgroundImageScale - 背景图片缩放比例
 * @param {number} params.backgroundImageOpacity - 背景图片透明度
 * @param {number} params.multiplier - 导出分辨率倍数，默认为4
 * @param {string} params.downloadMode - 下载方式：'canvas' | 'content'，默认为'canvas'
 * @returns {string|null} 导出的图片 dataURL 或 null
 */
export function exportHighResImage({
  canvas,
  getCanvasSize,
  backgroundImageRef,
  backgroundImageScale,
  backgroundImageOpacity,
  multiplier = 4,
  downloadMode = 'canvas'
}) {
  try {
    if (!canvas) {
      console.error("Fabric.js canvas not found")
      return null
    }

    // 确保背景图的状态是最新的（缩放和透明度）
    if (backgroundImageRef?.current) {
      const img = backgroundImageRef.current
      const canvasSize = getCanvasSize()
      const originalWidth = img.get('originalWidth') || img.width / (img.scaleX || 1)
      const originalHeight = img.get('originalHeight') || img.height / (img.scaleY || 1)
      const baseScale = Math.max(canvasSize.width / originalWidth, canvasSize.height / originalHeight)
      const finalScale = baseScale * backgroundImageScale
      
      img.set({
        scaleX: finalScale,
        scaleY: finalScale,
        opacity: backgroundImageOpacity,
      })
    }

    // 清除选中状态，确保导出时不会影响对象位置
    canvas.discardActiveObject()
    
    // 调试：检查所有对象位置
    const allObjects = canvas.getObjects()
    console.log("导出前对象检查 - 总对象数:", allObjects.length)
    allObjects.forEach((obj, index) => {
      const pieceData = obj.get ? obj.get("pieceData") : null
      console.log(`对象 ${index}:`, {
        type: obj.type,
        left: obj.left,
        top: obj.top,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        angle: obj.angle,
        hasPieceData: !!pieceData,
        width: obj.width,
        height: obj.height
      })
    })
    
    // 确保所有对象都正确渲染
    // 禁用对象缓存以确保导出清晰，并强制刷新对象状态
    canvas.getObjects().forEach((obj) => {
      if (obj && typeof obj.set === 'function') {
        // 确保对象的位置和变换都是最新的
        obj.setCoords() // 更新对象的坐标
        
        obj.set({
          objectCaching: false,
          dirty: true, // 标记为需要重新渲染
          statefullCache: false, // 禁用状态缓存
        })
      }
    })
    
    // 确保画布已完全渲染
    canvas.renderAll()
    
    // 等待一小段时间确保渲染完成
    // 这对于确保所有对象都正确渲染很重要
    const startTime = Date.now()
    while (Date.now() - startTime < 50) {
      // 空循环等待，确保渲染完成
    }

    // 如果按内容区域下载，需要计算图片边界
    if (downloadMode === 'content') {
      // 计算所有图片的边界框
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      let hasImages = false

      canvas.getObjects().forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          hasImages = true
          const bounds = obj.getBoundingRect()
          minX = Math.min(minX, bounds.left)
          minY = Math.min(minY, bounds.top)
          maxX = Math.max(maxX, bounds.left + bounds.width)
          maxY = Math.max(maxY, bounds.top + bounds.height)
        }
      })

      // 如果没有图片，回退到按画布尺寸下载
      if (!hasImages) {
        downloadMode = 'canvas'
      } else {
        // 添加一些边距（可选，这里添加10px边距）
        const padding = 10
        minX = Math.max(0, minX - padding)
        minY = Math.max(0, minY - padding)
        maxX = Math.min(canvas.width, maxX + padding)
        maxY = Math.min(canvas.height, maxY + padding)

        const contentWidth = maxX - minX
        const contentHeight = maxY - minY

        // 先导出整个画布（高分辨率），然后裁剪
        canvas.renderAll()
        
        // 使用 canvas.toDataURL 导出高分辨率图片
        // 注意：toDataURL 会根据 multiplier 自动缩放
        const fullCanvasDataUrl = canvas.toDataURL({
          format: 'png',
          multiplier: multiplier,
          quality: 1,
          enableRetinaScaling: true,
        })

        // 创建一个临时 canvas 用于裁剪
        const cropCanvas = document.createElement('canvas')
        cropCanvas.width = contentWidth * multiplier
        cropCanvas.height = contentHeight * multiplier
        const cropCtx = cropCanvas.getContext('2d')

        // 设置背景颜色
        const bgColor = canvas.backgroundColor || 'transparent'
        if (bgColor !== 'transparent') {
          cropCtx.fillStyle = bgColor
          cropCtx.fillRect(0, 0, cropCanvas.width, cropCanvas.height)
        }

        // 使用导出的高分辨率 dataURL 进行裁剪
        // 对于 dataURL，浏览器通常可以立即解析，所以我们可以直接使用
        const fullImg = new Image()
        fullImg.crossOrigin = 'anonymous'
        fullImg.src = fullCanvasDataUrl
        
        // 对于 dataURL，complete 通常立即为 true
        // 如果不行，等待一小段时间（最多 100ms）
        let waitCount = 0
        while (!fullImg.complete && waitCount < 10) {
          // 同步等待（不推荐，但为了保持函数同步）
          const start = Date.now()
          while (Date.now() - start < 10) {
            // 空循环等待
          }
          waitCount++
        }
        
        if (fullImg.complete && fullImg.naturalWidth > 0) {
          // 计算高分辨率下的裁剪区域
          const scaledMinX = minX * multiplier
          const scaledMinY = minY * multiplier
          const scaledWidth = contentWidth * multiplier
          const scaledHeight = contentHeight * multiplier
          
          cropCtx.imageSmoothingEnabled = true
          cropCtx.imageSmoothingQuality = 'high'
          cropCtx.drawImage(
            fullImg,
            scaledMinX,
            scaledMinY,
            scaledWidth,
            scaledHeight,
            0,
            0,
            scaledWidth,
            scaledHeight
          )
          
          return cropCanvas.toDataURL('image/png', 1.0)
        }
        
        // 如果图片未立即加载完成，使用 lowerCanvasEl（降级方案）
        // 注意：这可能不是高分辨率的，但可以立即使用
        const sourceCanvas = canvas.lowerCanvasEl
        if (sourceCanvas && sourceCanvas.width && sourceCanvas.height) {
          // 计算源 canvas 的实际尺寸和缩放比例
          // lowerCanvasEl 的实际尺寸可能与 canvas.width/height 不同
          const actualCanvasWidth = sourceCanvas.width
          const actualCanvasHeight = sourceCanvas.height
          const scaleX = actualCanvasWidth / canvas.width
          const scaleY = actualCanvasHeight / canvas.height
          
          // 使用较小的缩放比例以确保不超出边界
          const scale = Math.min(scaleX, scaleY)

          // 从源 canvas 裁剪并放大到目标分辨率
          cropCtx.imageSmoothingEnabled = true
          cropCtx.imageSmoothingQuality = 'high'
          cropCtx.drawImage(
            sourceCanvas,
            minX * scale,
            minY * scale,
            contentWidth * scale,
            contentHeight * scale,
            0,
            0,
            contentWidth * multiplier,
            contentHeight * multiplier
          )

          return cropCanvas.toDataURL('image/png', 1.0)
        }

        // 如果都失败，返回完整画布（降级处理）
        console.warn("Content area export: using fallback, returning full canvas")
        return fullCanvasDataUrl
      }
    }

    // 按画布尺寸下载的原有逻辑
    // 保存画布原始设置
    const originalClipToCanvas = canvas.clipToCanvas

    // 启用画布裁剪，确保只导出画布边界内的内容
    canvas.clipToCanvas = true

    // 再次确保所有对象都正确渲染
    canvas.renderAll()
    
    // 等待一小段时间确保渲染完成
    const renderStartTime = Date.now()
    while (Date.now() - renderStartTime < 50) {
      // 空循环等待，确保渲染完成
    }

    // 直接使用 toDataURL 导出，不使用 clipPath（避免尺寸为 0 的错误）
    const dataUrl = canvas.toDataURL({
      format: 'png',
      multiplier: multiplier,
      quality: 1,
      enableRetinaScaling: true,
    })

    // 恢复画布原始设置
    canvas.clipToCanvas = originalClipToCanvas
    canvas.renderAll()

    return dataUrl
  } catch (error) {
    console.error("Error during export:", error)
    return null
  }
}

