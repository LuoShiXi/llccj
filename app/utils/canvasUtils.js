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
 * @param {number} params.borderWidth - 边框大小（0-50px），默认为0
 * @param {string} params.borderColor - 边框颜色，默认为'#d1d5db'（浅灰色）
 * @returns {string|null} 导出的图片 dataURL 或 null
 */
export function exportHighResImage({
  canvas,
  getCanvasSize,
  backgroundImageRef,
  backgroundImageScale,
  backgroundImageOpacity,
  multiplier = 4,
  downloadMode = 'canvas',
  borderWidth = 0,
  borderColor = '#d1d5db', // 默认浅灰色
}) {
  // 保存当前选中的对象，以便导出后恢复（在 try 块外部声明，以便在 catch 中也能访问）
  let activeObject = null
  
  try {
    if (!canvas) {
      console.error("Fabric.js canvas not found")
      return null
    }

    // 保存当前选中的对象，以便导出后恢复
    activeObject = canvas.getActiveObject()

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

    // 计算实际导出尺寸
    const canvasSize = getCanvasSize()
    const actualExportWidth = canvasSize.width * multiplier
    const actualExportHeight = canvasSize.height * multiplier
    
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
        // 计算内容区域，如果有边框，需要扩展区域以包含边框
        // 边框是向外绘制的，所以需要扩展 borderWidth 像素
        const borderPadding = borderWidth > 0 ? borderWidth : 0
        const contentMinX = minX - borderPadding
        const contentMinY = minY - borderPadding
        const contentMaxX = maxX + borderPadding
        const contentMaxY = maxY + borderPadding
        const contentWidth = contentMaxX - contentMinX
        const contentHeight = contentMaxY - contentMinY

        // 不修改原始 canvas，而是先导出整个高分辨率画布，再裁剪内容区域
        // 这样可以保持与画布下载相同的高分辨率处理逻辑
        
        // 先使用与画布下载完全相同的方法导出整个画布（高分辨率）
        canvas.renderAll()
        
        // 计算导出时的 multiplier 和内容区域尺寸
        const canvasSize = getCanvasSize()
        const exportMultiplier = multiplier
        const exportContentWidth = contentWidth * multiplier
        const exportContentHeight = contentHeight * multiplier
        
        // 使用与画布下载相同的 toDataURL 方法导出高分辨率图片
        const fullCanvasDataUrl = canvas.toDataURL({
          format: 'png',
          multiplier: exportMultiplier,
          quality: 1,
          enableRetinaScaling: true,
        })
        
        // 创建高分辨率临时 canvas 用于裁剪内容区域
        const cropCanvas = document.createElement('canvas')
        cropCanvas.width = exportContentWidth
        cropCanvas.height = exportContentHeight
        const cropCtx = cropCanvas.getContext('2d', { 
          alpha: true,
          willReadFrequently: false
        })

        // 禁用图像平滑，确保像素级精确裁剪，不损失分辨率
        cropCtx.imageSmoothingEnabled = false

        // 设置背景颜色
        const bgColor = canvas.backgroundColor || 'transparent'
        if (bgColor !== 'transparent') {
          cropCtx.fillStyle = bgColor
          cropCtx.fillRect(0, 0, cropCanvas.width, cropCanvas.height)
        }

        // 从高分辨率图片中裁剪内容区域
        // 注意：fullCanvasDataUrl 已经是高分辨率的（尺寸 = canvas.width * multiplier x canvas.height * multiplier）
        const fullImg = new Image()
        fullImg.crossOrigin = 'anonymous'
        fullImg.src = fullCanvasDataUrl
        
        // 等待图片加载完成（对于 dataURL，通常立即完成）
        let waitCount = 0
        while (!fullImg.complete && waitCount < 20) {
          const start = Date.now()
          while (Date.now() - start < 10) {
            // 空循环等待
          }
          waitCount++
        }
        
        if (fullImg.complete && fullImg.naturalWidth > 0) {
          // 计算高分辨率下的裁剪区域坐标（包含边框）
          // fullImg 的尺寸是 canvas.width * exportMultiplier x canvas.height * exportMultiplier
          const scaledMinX = contentMinX * exportMultiplier
          const scaledMinY = contentMinY * exportMultiplier
          
          // 计算内容区域（包含边框）在高分辨率画布上的实际尺寸
          const scaledContentWidth = contentWidth * exportMultiplier
          const scaledContentHeight = contentHeight * exportMultiplier
          
          
          // 验证裁剪区域不超出边界
          if (scaledMinX + scaledContentWidth > fullImg.naturalWidth || 
              scaledMinY + scaledContentHeight > fullImg.naturalHeight) {
            console.error('Crop region exceeds image bounds!')
            console.error('Image bounds:', fullImg.naturalWidth, 'x', fullImg.naturalHeight)
            console.error('Crop region end:', scaledMinX + scaledContentWidth, scaledMinY + scaledContentHeight)
          }
          
          // 从高分辨率图片中裁剪出内容区域
          // 使用 drawImage 的 9 参数版本，从高分辨率画布裁剪到目标尺寸
          cropCtx.drawImage(
            fullImg,
            scaledMinX,              // 源图片的 x 坐标（高分辨率）
            scaledMinY,              // 源图片的 y 坐标（高分辨率）
            scaledContentWidth,      // 源图片的宽度（高分辨率）
            scaledContentHeight,     // 源图片的高度（高分辨率）
            0,                       // 目标 canvas 的 x 坐标
            0,                       // 目标 canvas 的 y 坐标
            exportContentWidth,      // 目标 canvas 的宽度
            exportContentHeight      // 目标 canvas 的高度
          )
          
          // 导出为 PNG，使用最高质量
          const finalDataUrl = cropCanvas.toDataURL('image/png', 1.0)
          
          // 恢复之前选中的对象
          if (activeObject) {
            canvas.setActiveObject(activeObject)
            canvas.renderAll()
          }
          
          return finalDataUrl
        }
        
        // 如果图片加载失败，使用降级方案：直接从 fabric canvas 使用 clipPath 导出
        console.warn("Content export: Image not loaded, using fabric clipPath method")
        
        // 保存原始状态
        const originalClipPath = canvas.clipPath
        const originalClipToCanvas = canvas.clipToCanvas
        
        try {
          // 创建裁剪路径（内容区域，包含边框）
          const clipRect = new fabric.Rect({
            left: contentMinX,
            top: contentMinY,
            width: contentWidth,
            height: contentHeight,
            absolutePositioned: true,
          })
          
          canvas.clipPath = clipRect
          canvas.clipToCanvas = false
          canvas.renderAll()
          
          // 使用 toDataURL 导出裁剪后的高分辨率图片（包含边框）
          const clippedDataUrl = canvas.toDataURL({
            format: 'png',
            multiplier: multiplier,
            quality: 1,
            enableRetinaScaling: true,
            left: contentMinX,
            top: contentMinY,
            width: contentWidth,
            height: contentHeight,
          })
          
          // 恢复原始状态
          canvas.clipPath = originalClipPath
          canvas.clipToCanvas = originalClipToCanvas
          canvas.renderAll()
          
          // 恢复之前选中的对象
          if (activeObject) {
            canvas.setActiveObject(activeObject)
            canvas.renderAll()
          }
          
          return clippedDataUrl
        } catch (error) {
          console.error('clipPath export failed:', error)
          
          // 恢复原始状态
          canvas.clipPath = originalClipPath
          canvas.clipToCanvas = originalClipToCanvas
          canvas.renderAll()
          
          // 恢复之前选中的对象
          if (activeObject) {
            canvas.setActiveObject(activeObject)
            canvas.renderAll()
          }
          
          // 最终降级：返回完整画布
          return fullCanvasDataUrl
        }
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

    // 恢复之前选中的对象
    if (activeObject) {
      canvas.setActiveObject(activeObject)
      canvas.renderAll()
    }

    return dataUrl
  } catch (error) {
    console.error("Error during export:", error)
    
    // 即使出错也要恢复选中状态
    if (activeObject) {
      try {
        canvas.setActiveObject(activeObject)
        canvas.renderAll()
      } catch (restoreError) {
        console.error("Error restoring selection:", restoreError)
      }
    }
    
    return null
  }
}

