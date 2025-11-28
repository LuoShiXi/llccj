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
 * @param {string} params.borderColor - 边框颜色，默认为'#000000'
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
  borderColor = '#000000',
  customSize = null, // 自定义尺寸 { width, height }，如果提供则使用此尺寸而不是 multiplier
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

    // 计算实际导出尺寸
    let actualExportWidth, actualExportHeight
    if (customSize && customSize.width && customSize.height) {
      // 使用自定义尺寸
      actualExportWidth = customSize.width
      actualExportHeight = customSize.height
    } else {
      // 使用 multiplier 计算尺寸
      const canvasSize = getCanvasSize()
      actualExportWidth = canvasSize.width * multiplier
      actualExportHeight = canvasSize.height * multiplier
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
        // 不添加边距，只包含图片区域
        const contentWidth = maxX - minX
        const contentHeight = maxY - minY

        // 不修改原始 canvas，而是先导出整个高分辨率画布，再裁剪内容区域
        // 这样可以保持与画布下载相同的高分辨率处理逻辑
        
        // 先使用与画布下载完全相同的方法导出整个画布（高分辨率）
        canvas.renderAll()
        
        // 计算导出时的 multiplier 和内容区域尺寸
        const canvasSize = getCanvasSize()
        let exportMultiplier, exportContentWidth, exportContentHeight
        
        if (customSize && customSize.width && customSize.height) {
          // 使用自定义尺寸
          exportMultiplier = customSize.width / canvasSize.width
          // 按内容区域的比例计算导出尺寸
          const contentRatio = contentWidth / contentHeight
          const canvasRatio = canvasSize.width / canvasSize.height
          if (Math.abs((customSize.width / customSize.height) - canvasRatio) < 0.01) {
            // 比例一致，按比例缩放
            const scale = customSize.width / canvasSize.width
            exportContentWidth = contentWidth * scale
            exportContentHeight = contentHeight * scale
          } else {
            // 比例不一致，按内容区域比例计算
            if (contentRatio > (customSize.width / customSize.height)) {
              exportContentWidth = customSize.width
              exportContentHeight = customSize.width / contentRatio
            } else {
              exportContentHeight = customSize.height
              exportContentWidth = customSize.height * contentRatio
            }
          }
        } else {
          // 使用 multiplier
          exportMultiplier = multiplier
          exportContentWidth = contentWidth * multiplier
          exportContentHeight = contentHeight * multiplier
        }
        
        console.log('=== Content Export Debug ===')
        console.log('Canvas size:', canvas.width, 'x', canvas.height)
        console.log('Content bounds:', minX, minY, maxX, maxY)
        console.log('Content size:', contentWidth, 'x', contentHeight)
        console.log('Custom size:', customSize)
        console.log('Multiplier:', multiplier)
        console.log('Export multiplier:', exportMultiplier)
        console.log('Expected output size:', exportContentWidth, 'x', exportContentHeight)
        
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
          // 计算高分辨率下的裁剪区域坐标
          // fullImg 的尺寸是 canvas.width * exportMultiplier x canvas.height * exportMultiplier
          const scaledMinX = minX * exportMultiplier
          const scaledMinY = minY * exportMultiplier
          const scaledWidth = exportContentWidth
          const scaledHeight = exportContentHeight
          
          console.log('Full canvas exported - Size:', fullImg.naturalWidth, 'x', fullImg.naturalHeight)
          console.log('Expected full size:', canvas.width * exportMultiplier, 'x', canvas.height * exportMultiplier)
          console.log('Crop region (high-res):', scaledMinX, scaledMinY, scaledWidth, scaledHeight)
          console.log('Output canvas size:', cropCanvas.width, 'x', cropCanvas.height)
          
          // 验证裁剪区域不超出边界
          if (scaledMinX + scaledWidth > fullImg.naturalWidth || 
              scaledMinY + scaledHeight > fullImg.naturalHeight) {
            console.error('Crop region exceeds image bounds!')
            console.error('Image bounds:', fullImg.naturalWidth, 'x', fullImg.naturalHeight)
            console.error('Crop region end:', scaledMinX + scaledWidth, scaledMinY + scaledHeight)
          }
          
          // 从高分辨率图片中裁剪出内容区域
          // 使用 drawImage 的 9 参数版本，1:1 像素复制，确保不损失分辨率
          cropCtx.drawImage(
            fullImg,
            scaledMinX,           // 源图片的 x 坐标（高分辨率）
            scaledMinY,           // 源图片的 y 坐标（高分辨率）
            scaledWidth,          // 源图片的宽度（高分辨率）
            scaledHeight,         // 源图片的高度（高分辨率）
            0,                    // 目标 canvas 的 x 坐标
            0,                    // 目标 canvas 的 y 坐标
            scaledWidth,          // 目标 canvas 的宽度（与源相同，1:1复制）
            scaledHeight          // 目标 canvas 的高度（与源相同，1:1复制）
          )
          
          console.log('Crop completed - Final canvas size:', cropCanvas.width, 'x', cropCanvas.height)
          
          // 导出为 PNG，使用最高质量
          const finalDataUrl = cropCanvas.toDataURL('image/png', 1.0)
          console.log('Final dataURL length:', finalDataUrl.length)
          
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
          // 创建裁剪路径（内容区域）
          const clipRect = new fabric.Rect({
            left: minX,
            top: minY,
            width: contentWidth,
            height: contentHeight,
            absolutePositioned: true,
          })
          
          canvas.clipPath = clipRect
          canvas.clipToCanvas = false
          canvas.renderAll()
          
          // 使用 toDataURL 导出裁剪后的高分辨率图片
          const clippedDataUrl = canvas.toDataURL({
            format: 'png',
            multiplier: multiplier,
            quality: 1,
            enableRetinaScaling: true,
            left: minX,
            top: minY,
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
          
          console.log('Exported using clipPath method')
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

    // 计算实际使用的 multiplier
    let actualMultiplier = multiplier
    const canvasSize = getCanvasSize()
    if (customSize && customSize.width && customSize.height) {
      // 使用自定义像素，计算 multiplier
      actualMultiplier = customSize.width / canvasSize.width
      console.log('Custom pixel export:', {
        canvasSize: { width: canvasSize.width, height: canvasSize.height },
        customSize: { width: customSize.width, height: customSize.height },
        multiplier: actualMultiplier,
        actualExportSize: { width: actualExportWidth, height: actualExportHeight }
      })
    } else {
      // 使用默认 multiplier（像素值倍数，如 4x）
      console.log('Default pixel export (using multiplier):', {
        canvasSize: { width: canvasSize.width, height: canvasSize.height },
        multiplier: actualMultiplier,
        actualExportSize: { width: actualExportWidth, height: actualExportHeight },
        note: 'Exporting at pixel resolution, not display size'
      })
    }

    // 直接使用 toDataURL 导出，不使用 clipPath（避免尺寸为 0 的错误）
    const dataUrl = canvas.toDataURL({
      format: 'png',
      multiplier: actualMultiplier,
      quality: 1,
      enableRetinaScaling: true,
    })

    // 如果使用自定义尺寸，需要进一步处理以确保输出尺寸精确
    if (customSize && customSize.width && customSize.height) {
      // 创建一个新的 canvas，精确设置为自定义尺寸
      const finalCanvas = document.createElement('canvas')
      finalCanvas.width = actualExportWidth
      finalCanvas.height = actualExportHeight
      const finalCtx = finalCanvas.getContext('2d', { 
        alpha: true,
        willReadFrequently: false
      })
      
      // 禁用图像平滑，确保像素级精确
      finalCtx.imageSmoothingEnabled = false
      
      // 设置背景颜色
      const bgColor = canvas.backgroundColor || 'transparent'
      if (bgColor !== 'transparent') {
        finalCtx.fillStyle = bgColor
        finalCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height)
      }
      
      // 加载导出的图片并绘制到最终 canvas
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.src = dataUrl
      
      // 等待图片加载
      let waitCount = 0
      while (!img.complete && waitCount < 20) {
        const start = Date.now()
        while (Date.now() - start < 10) {}
        waitCount++
      }
      
      if (img.complete) {
        // 将图片绘制到最终 canvas，精确匹配自定义尺寸
        finalCtx.drawImage(img, 0, 0, finalCanvas.width, finalCanvas.height)
        const finalDataUrl = finalCanvas.toDataURL('image/png', 1.0)
        
        // 恢复画布原始设置
        canvas.clipToCanvas = originalClipToCanvas
        canvas.renderAll()

        // 恢复之前选中的对象
        if (activeObject) {
          canvas.setActiveObject(activeObject)
          canvas.renderAll()
        }
        
        console.log('Final export size:', finalCanvas.width, 'x', finalCanvas.height)
        return finalDataUrl
      }
    }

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

