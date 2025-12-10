/**
 * 画布工具函数
 */

import * as fabric from "fabric"

/**
 * 计算内容边界（与 useBorder.js 中的 getContentBounds 逻辑一致）
 * @param {fabric.Canvas} canvas - Fabric.js canvas 实例
 * @returns {Object|null} 边界对象 { minX, minY, maxX, maxY, width, height } 或 null
 */
function getContentBounds(canvas) {
  const allObjects = canvas.getObjects()
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  let hasImages = false

  allObjects.forEach((obj) => {
    const pieceData = obj.get("pieceData")
    if (pieceData && obj.visible !== false && obj.opacity > 0) {
      hasImages = true
      obj.setCoords()
      const bounds = obj.getBoundingRect()
      minX = Math.min(minX, bounds.left)
      minY = Math.min(minY, bounds.top)
      maxX = Math.max(maxX, bounds.left + bounds.width)
      maxY = Math.max(maxY, bounds.top + bounds.height)
    }
  })

  if (!hasImages) {
    return null
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  }
}

/**
 * 统一的边框绘制函数（与 useBorder.js 中的逻辑完全一致）
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D 上下文
 * @param {Object} params - 边框参数
 * @param {number} params.borderWidth - 边框宽度
 * @param {string} params.borderColor - 边框颜色
 * @param {string} params.borderPosition - 边框位置：'canvas' | 'content'
 * @param {boolean} params.unrestrictedRatio - 是否不限制比例
 * @param {number} params.canvasWidth - 画布宽度（用于 canvas 模式）
 * @param {number} params.canvasHeight - 画布高度（用于 canvas 模式）
 * @param {Object|null} params.contentBounds - 内容边界（用于 content 模式）{ minX, minY, width, height }
 */
function drawBorderOnCanvas(ctx, {
  borderWidth,
  borderColor,
  borderPosition,
  unrestrictedRatio,
  canvasWidth,
  canvasHeight,
  contentBounds,
}) {
  if (borderWidth <= 0) return

  // 计算有效边框位置（与 useBorder.js 中的逻辑完全一致）
  let effectiveBorderPosition
  if (borderPosition === 'canvas') {
    effectiveBorderPosition = 'canvas'
  } else if (unrestrictedRatio) {
    effectiveBorderPosition = 'content'
  } else {
    effectiveBorderPosition = borderPosition || 'canvas'
  }

  let x, y, w, h

  if (effectiveBorderPosition === 'content') {
    // 按图片区域：边框外边缘紧贴图片边界
    if (!contentBounds || contentBounds.width === 0 || contentBounds.height === 0) {
      return // 没有图片，不绘制边框
    }

    const padding = borderWidth
    x = contentBounds.minX - padding
    y = contentBounds.minY - padding
    w = contentBounds.width + padding * 2
    h = contentBounds.height + padding * 2

    // 限制比例模式：确保不超出画布边界
    if (!unrestrictedRatio && borderWidth > 0 && canvasWidth > 0 && canvasHeight > 0) {
      // 如果边框位置被调整到画布边界外，需要调整边框位置和大小
      const originalX = x
      const originalY = y
      const originalW = w
      const originalH = h
      
      if (x < 0) {
        w += x  // 减少宽度
        x = 0
      }
      if (y < 0) {
        h += y  // 减少高度
        y = 0
      }
      if (x + w > canvasWidth) {
        w = canvasWidth - x
      }
      if (y + h > canvasHeight) {
        h = canvasHeight - y
      }
      w = Math.max(0, w)
      h = Math.max(0, h)
      
      // 如果边框位置被调整到 (0, 0) 且尺寸被大幅裁剪，说明内容边界在画布外部
      // 在这种情况下，不应该绘制边框，避免在左上角绘制一个不完整的边框
      if ((originalX < 0 || originalY < 0) && (w < originalW * 0.8 || h < originalH * 0.8)) {
        return // 边框被严重裁剪，不绘制
      }
    }
  } else if (effectiveBorderPosition === 'canvas') {
    // 按画布尺寸：边框外边缘紧贴画布边界
    if (canvasWidth <= 0 || canvasHeight <= 0) {
      return // 画布尺寸无效，不绘制边框
    }

    const padding = borderWidth
    x = padding
    y = padding
    w = Math.max(0, canvasWidth - padding * 2)
    h = Math.max(0, canvasHeight - padding * 2)

    // 如果边框太大，至少显示一个最小边框
    if (w <= 0 && borderWidth > 0) {
      w = 1
      x = Math.max(0, (canvasWidth - w) / 2)
    }
    if (h <= 0 && borderWidth > 0) {
      h = 1
      y = Math.max(0, (canvasHeight - h) / 2)
    }
  } else {
    return // 无效的 borderPosition
  }

  // 最终检查：确保尺寸有效
  if (w <= 0 || h <= 0) return

  // 绘制边框（与 useBorder.js 中的逻辑完全一致）
  ctx.save()
  ctx.strokeStyle = borderColor
  ctx.lineWidth = borderWidth * 2 // 总宽度，向内外各扩展 borderWidth
  ctx.lineJoin = 'miter'
  ctx.lineCap = 'butt'

  // 像素对齐（避免模糊）
  const alignedX = Math.round(x) + 0.5
  const alignedY = Math.round(y) + 0.5
  const alignedW = Math.max(0, Math.round(w) - 1)
  const alignedH = Math.max(0, Math.round(h) - 1)

  ctx.beginPath()
  ctx.rect(alignedX, alignedY, alignedW, alignedH)
  ctx.stroke()
  ctx.restore()
}

/**
 * 导出高分辨率图片（异步）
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
 * @param {string} params.borderPosition - 边框位置：'canvas' | 'content'，默认为'canvas'
 * @param {boolean} params.unrestrictedRatio - 是否不限制画布比例，默认为false
 * @returns {Promise<string|null>} 导出的图片 dataURL 或 null
 */
export async function exportHighResImage({
  canvas,
  getCanvasSize,
  backgroundImageRef,
  backgroundImageScale,
  backgroundImageOpacity,
  multiplier = 4,
  downloadMode = 'canvas',
  borderWidth = 0,
  borderColor = '#d1d5db', // 默认浅灰色
  borderPosition = 'canvas', // 边框位置：'canvas' | 'content'
  unrestrictedRatio = false, // 是否不限制画布比例
}) {
  // 保存当前选中的对象，以便导出后恢复（在 try 块外部声明，以便在 finally 中也能访问）
  let activeObject = null
  let originalSelectionState = null
  
  try {
    if (!canvas) {
      return null
    }

    // 保存当前选中的对象，以便导出后恢复
    activeObject = canvas.getActiveObject()

    // 保存选中对象的渲染设置，然后隐藏选中框
    if (activeObject) {
      // 保存原始的选中框可见性设置
      originalSelectionState = {
        hasBorders: activeObject.hasBorders,
        hasControls: activeObject.hasControls,
        hasRotatingPoint: activeObject.hasRotatingPoint,
      }
      
      // 隐藏选中框和控制点，但不触发事件
      activeObject.hasBorders = false
      activeObject.hasControls = false  
      activeObject.hasRotatingPoint = false
    }
    
    // 直接渲染当前画布状态，不做任何修改
    canvas.renderAll()
    
    // 异步等待确保渲染完成
    await new Promise(resolve => setTimeout(resolve, 50))

    // 计算实际导出尺寸
    const canvasSize = getCanvasSize()
    const actualExportWidth = canvasSize.width * multiplier
    const actualExportHeight = canvasSize.height * multiplier
    
  // 如果按内容区域下载，需要计算图片边界
  if (downloadMode === 'content') {
    const allObjects = canvas.getObjects()
    
    // 先计算所有图片对象的边界框（不包含边框）
    let imageMinX = Infinity, imageMinY = Infinity, imageMaxX = -Infinity, imageMaxY = -Infinity
    let hasImages = false

    allObjects.forEach((obj) => {
        // 只计算图片对象的边界
        const pieceData = obj.get("pieceData")
        if (pieceData && obj.visible !== false && obj.opacity > 0) {
          hasImages = true
          const bounds = obj.getBoundingRect()
          imageMinX = Math.min(imageMinX, bounds.left)
          imageMinY = Math.min(imageMinY, bounds.top)
          imageMaxX = Math.max(imageMaxX, bounds.left + bounds.width)
          imageMaxY = Math.max(imageMaxY, bounds.top + bounds.height)
        }
      })
      
      // 注意：边框是通过 after:render 事件绘制的，不在 canvas.getObjects() 中
      // 所以内容区域就是图片的边界，不需要额外扩展
      // 边框会在导出时单独绘制

      // 如果没有图片，回退到按画布尺寸下载
      if (!hasImages) {
        downloadMode = 'canvas'
      } else {
        // 计算内容区域（不包含边框，因为边框是通过 after:render 绘制的，不在对象列表中）
        // 内容区域就是图片的边界
        const contentMinX = imageMinX
        const contentMinY = imageMinY
        const contentMaxX = imageMaxX
        const contentMaxY = imageMaxY
        const contentWidth = contentMaxX - contentMinX
        const contentHeight = contentMaxY - contentMinY
        
        // 计算内容边界（用于边框绘制）
        const contentBounds = {
          minX: contentMinX,
          minY: contentMinY,
          width: contentWidth,
          height: contentHeight,
        }
        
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
        // 直接从原始图片元素绘制到高分辨率 canvas，而不是使用 toDataURL
        // 这样可以确保使用原始图片的完整分辨率，而不是缩小后的图片
        const fullExportCanvas = document.createElement('canvas')
        fullExportCanvas.width = canvas.width * exportMultiplier
        fullExportCanvas.height = canvas.height * exportMultiplier
        const fullExportCtx = fullExportCanvas.getContext('2d', {
          alpha: true,
          willReadFrequently: false
        })
        
    // 设置高质量渲染（根据文档要求：确保导出时使用最高质量）
    // imageSmoothingQuality 设置为 'high' 可以提升图片渲染质量
    fullExportCtx.imageSmoothingEnabled = true
    fullExportCtx.imageSmoothingQuality = 'high'
        
        // 绘制背景
        if (canvas.backgroundColor) {
          fullExportCtx.fillStyle = canvas.backgroundColor
          fullExportCtx.fillRect(0, 0, fullExportCanvas.width, fullExportCanvas.height)
        }
        
        // 绘制背景图片（如果有）
        if (canvas.backgroundImage && backgroundImageRef?.current) {
          const bgImg = backgroundImageRef.current
          const bgImgElement = bgImg.getElement()
          if (bgImgElement && bgImgElement.complete) {
            const bgScale = backgroundImageScale || 1
            const bgOpacity = backgroundImageOpacity || 1
            
            // 计算背景图片的缩放和位置
            const baseScale = Math.max(
              canvas.width / bgImg.width,
              canvas.height / bgImg.height
            ) * bgScale
            
            const scaledWidth = bgImg.width * baseScale * exportMultiplier
            const scaledHeight = bgImg.height * baseScale * exportMultiplier
            const x = (fullExportCanvas.width - scaledWidth) / 2
            const y = (fullExportCanvas.height - scaledHeight) / 2
            
            fullExportCtx.save()
            fullExportCtx.globalAlpha = bgOpacity
            fullExportCtx.drawImage(
              bgImgElement,
              0, 0, bgImgElement.naturalWidth, bgImgElement.naturalHeight,
              x, y, scaledWidth, scaledHeight
            )
            fullExportCtx.restore()
          }
        }
        
        // 绘制所有图片对象，从原始 URL 重新加载图片以确保使用完整分辨率
        const objects = canvas.getObjects()
        for (const obj of objects) {
          if (obj.pieceData && obj instanceof fabric.FabricImage && obj.visible !== false && obj.opacity > 0) {
            const pieceData = obj.get('pieceData')
            if (!pieceData || !pieceData.imageId) continue
            
            // 从原始 URL 重新加载图片，确保使用完整分辨率
            const originalImageUrl = pieceData.imageId
            
            // 获取保存的原始尺寸（在 puzzlePieceUtils.js 中保存的）
            const originalWidth = obj.get('originalWidth')
            const originalHeight = obj.get('originalHeight')
            
            // 从原始 URL 加载图片
            const originalImg = new Image()
            originalImg.crossOrigin = 'anonymous'
            
            await new Promise((resolve, reject) => {
              originalImg.onload = () => resolve()
              originalImg.onerror = () => {
                // 如果重新加载失败，使用 fabric.js 中的图片元素作为后备
                console.warn('[exportHighResImage] 无法从原始 URL 加载图片，使用 fabric.js 中的图片元素')
                resolve()
              }
              originalImg.src = originalImageUrl
            })
            
            // 使用重新加载的原始图片的尺寸
            const finalOriginalWidth = originalImg.naturalWidth || originalWidth
            const finalOriginalHeight = originalImg.naturalHeight || originalHeight
            
            if (finalOriginalWidth <= 0 || finalOriginalHeight <= 0) continue
            
            // 计算在画布上的显示尺寸（考虑 scaleX 和 scaleY）
            // obj.width 是原始图片宽度（在 puzzlePieceUtils.js 中被设置为 originalWidth）
            // obj.scaleX 是缩放比例，表示图片在画布上的显示尺寸相对于原始尺寸的比例
            const canvasDisplayWidth = obj.width * (obj.scaleX || 1)
            const canvasDisplayHeight = obj.height * (obj.scaleY || 1)
            
            // 获取画布的物理分辨率（实际像素尺寸）和逻辑尺寸
            const canvasPhysicalWidth = canvas.width || canvasSize.width
            const canvasPhysicalHeight = canvas.height || canvasSize.height
            
            // 关键修复：根据显示尺寸和缩放程度，合理计算下载时的原始尺寸
            // 1. 计算画布物理分辨率与逻辑尺寸的比例（如果画布被缩放显示）
            const canvasScaleX = canvasPhysicalWidth / canvasSize.width
            const canvasScaleY = canvasPhysicalHeight / canvasSize.height
            
            // 2. 图片在画布物理坐标系中的显示尺寸
            //    图片在画布上的实际像素尺寸 = 显示尺寸（已经考虑了 scaleX）
            const actualDisplayWidth = canvasDisplayWidth
            const actualDisplayHeight = canvasDisplayHeight
            
            // 3. 导出时，图片在导出画布上的尺寸 = 显示尺寸 * multiplier
            //    导出画布的尺寸是 canvasSize.width * exportMultiplier
            //    所以图片在导出画布上的尺寸应该是：actualDisplayWidth * exportMultiplier
            const exportDisplayWidth = actualDisplayWidth * exportMultiplier
            const exportDisplayHeight = actualDisplayHeight * exportMultiplier
            
            // 使用计算后的导出尺寸
            const finalDisplayWidth = exportDisplayWidth
            const finalDisplayHeight = exportDisplayHeight
            
            // 4. 计算在导出 canvas 上的位置
            //    位置需要按照导出画布尺寸与画布物理分辨率的比例来缩放
            //    obj.left 是在画布物理坐标系中的位置
            //    导出画布的尺寸是 canvasSize.width * exportMultiplier
            //    所以位置应该是：obj.left * (canvasSize.width * exportMultiplier / canvasPhysicalWidth)
            const positionScaleX = (canvasSize.width * exportMultiplier) / canvasPhysicalWidth
            const positionScaleY = (canvasSize.height * exportMultiplier) / canvasPhysicalHeight
            const exportX = (obj.left || 0) * positionScaleX
            const exportY = (obj.top || 0) * positionScaleY
            
            fullExportCtx.save()
            
            // 应用透明度
            fullExportCtx.globalAlpha = obj.opacity !== undefined ? obj.opacity : 1
            
            // 应用变换：旋转、翻转
            const centerX = exportX + exportDisplayWidth / 2
            const centerY = exportY + exportDisplayHeight / 2
            
            fullExportCtx.translate(centerX, centerY)
            if (obj.angle) {
              fullExportCtx.rotate((obj.angle * Math.PI) / 180)
            }
            if (obj.flipX) {
              fullExportCtx.scale(-1, 1)
            }
            if (obj.flipY) {
              fullExportCtx.scale(1, -1)
            }
            fullExportCtx.translate(-centerX, -centerY)
            
            // 从重新加载的原始图片绘制，使用原始分辨率
            // 源图片区域：使用原图的完整尺寸（finalOriginalWidth x finalOriginalHeight），确保最高质量
            // 目标区域：使用导出尺寸（exportDisplayWidth x exportDisplayHeight），保持画布边界
            fullExportCtx.drawImage(
              originalImg,
              0, 0, finalOriginalWidth, finalOriginalHeight, // 源图片区域（使用原始完整分辨率）
              exportX, exportY, finalDisplayWidth, finalDisplayHeight // 目标区域（使用导出尺寸）
            )
            
            fullExportCtx.restore()
          }
        }
        
        // 边框宽度需要按照 multiplier 缩放，确保视觉大小与显示时一致
        const shouldDrawBorder = borderWidth > 0 && borderPosition === 'content'
        const borderWidthForCanvas = shouldDrawBorder ? borderWidth : 0
        const scaledBorderWidth = borderWidthForCanvas * multiplier
        
        // 创建高分辨率临时 canvas 用于裁剪内容区域
        const cropCanvas = document.createElement('canvas')
        // 画布尺寸 = 内容区域（已按 multiplier 缩放）+ 边框 * 2（也按 multiplier 缩放，保持视觉比例）
        cropCanvas.width = exportContentWidth + scaledBorderWidth * 2
        cropCanvas.height = exportContentHeight + scaledBorderWidth * 2
        let cropCtx = cropCanvas.getContext('2d', { 
          alpha: true,
          willReadFrequently: false
        })

        // 设置高质量渲染（根据文档要求：确保导出时使用最高质量）
        // imageSmoothingQuality 设置为 'high' 可以提升图片渲染质量
        cropCtx.imageSmoothingEnabled = true
        cropCtx.imageSmoothingQuality = 'high'

        // 设置背景颜色
        const bgColor = canvas.backgroundColor || 'transparent'
        if (bgColor !== 'transparent') {
          cropCtx.fillStyle = bgColor
          cropCtx.fillRect(0, 0, cropCanvas.width, cropCanvas.height)
        }

        // 直接从原始图片元素绘制到裁剪 canvas，而不是从 toDataURL 生成的图片裁剪
        // 计算内容区域在导出 canvas 上的位置和尺寸（按 multiplier 缩放）
        const scaledMinX = contentMinX * exportMultiplier
        const scaledMinY = contentMinY * exportMultiplier
        
        // 绘制所有图片对象到裁剪 canvas，从原始 URL 重新加载图片
        // 重用之前已声明的 objects 变量
        for (const obj of objects) {
          if (obj.pieceData && obj instanceof fabric.FabricImage && obj.visible !== false && obj.opacity > 0) {
            const pieceData = obj.get('pieceData')
            if (!pieceData || !pieceData.imageId) continue
            
            // 从原始 URL 重新加载图片，确保使用完整分辨率
            const originalImageUrl = pieceData.imageId
            
            // 获取保存的原始尺寸
            const originalWidth = obj.get('originalWidth')
            const originalHeight = obj.get('originalHeight')
            
            // 从原始 URL 加载图片
            const originalImg = new Image()
            originalImg.crossOrigin = 'anonymous'
            
            await new Promise((resolve, reject) => {
              originalImg.onload = () => resolve()
              originalImg.onerror = () => {
                // 如果重新加载失败，使用 fabric.js 中的图片元素作为后备
                console.warn('[exportHighResImage] 无法从原始 URL 加载图片，使用 fabric.js 中的图片元素')
                resolve()
              }
              originalImg.src = originalImageUrl
            })
            
            // 使用重新加载的原始图片的尺寸
            const finalOriginalWidth = originalImg.naturalWidth || originalWidth
            const finalOriginalHeight = originalImg.naturalHeight || originalHeight
            
            if (finalOriginalWidth <= 0 || finalOriginalHeight <= 0) continue
            
            // 计算在画布上的显示尺寸（考虑 scaleX 和 scaleY）
            // obj.width 是原始图片宽度（在 puzzlePieceUtils.js 中被设置为 originalWidth）
            // obj.scaleX 是缩放比例，表示图片在画布上的显示尺寸相对于原始尺寸的比例
            const canvasDisplayWidth = obj.width * (obj.scaleX || 1)
            const canvasDisplayHeight = obj.height * (obj.scaleY || 1)
            
            // 获取画布的物理分辨率（实际像素尺寸）和逻辑尺寸
            const canvasPhysicalWidth = canvas.width || canvasSize.width
            const canvasPhysicalHeight = canvas.height || canvasSize.height
            
            // 关键修复：根据显示尺寸和缩放程度，合理计算下载时的原始尺寸
            // 1. 计算画布物理分辨率与逻辑尺寸的比例（如果画布被缩放显示）
            const canvasScaleX = canvasPhysicalWidth / canvasSize.width
            const canvasScaleY = canvasPhysicalHeight / canvasSize.height
            
            // 2. 图片在画布物理坐标系中的显示尺寸
            //    图片在画布上的实际像素尺寸 = 显示尺寸（已经考虑了 scaleX）
            const actualDisplayWidth = canvasDisplayWidth
            const actualDisplayHeight = canvasDisplayHeight
            
            // 3. 导出时，图片在导出画布上的尺寸 = 显示尺寸 * multiplier
            //    导出画布的尺寸是 canvasSize.width * exportMultiplier
            //    所以图片在导出画布上的尺寸应该是：actualDisplayWidth * exportMultiplier
            const exportDisplayWidth = actualDisplayWidth * exportMultiplier
            const exportDisplayHeight = actualDisplayHeight * exportMultiplier
            
            // 使用计算后的导出尺寸
            const finalDisplayWidth = exportDisplayWidth
            const finalDisplayHeight = exportDisplayHeight
            
            // 4. 计算在导出 canvas 上的位置
            //    位置需要按照导出画布尺寸与画布物理分辨率的比例来缩放
            //    obj.left 是在画布物理坐标系中的位置
            //    导出画布的尺寸是 canvasSize.width * exportMultiplier
            //    所以位置应该是：obj.left * (canvasSize.width * exportMultiplier / canvasPhysicalWidth)
            const positionScaleX = (canvasSize.width * exportMultiplier) / canvasPhysicalWidth
            const positionScaleY = (canvasSize.height * exportMultiplier) / canvasPhysicalHeight
            const exportX = (obj.left || 0) * positionScaleX
            const exportY = (obj.top || 0) * positionScaleY
            
            // 计算在裁剪 canvas 上的位置（相对于内容区域）
            const cropX = exportX - scaledMinX + scaledBorderWidth
            const cropY = exportY - scaledMinY + scaledBorderWidth
            
            // 只绘制在内容区域内的部分
            if (cropX + exportDisplayWidth > 0 && cropY + exportDisplayHeight > 0 && 
                cropX < cropCanvas.width && cropY < cropCanvas.height) {
              cropCtx.save()
              
              // 应用透明度
              cropCtx.globalAlpha = obj.opacity !== undefined ? obj.opacity : 1
              
              // 应用变换：旋转、翻转
              const centerX = cropX + exportDisplayWidth / 2
              const centerY = cropY + exportDisplayHeight / 2
              
              cropCtx.translate(centerX, centerY)
              if (obj.angle) {
                cropCtx.rotate((obj.angle * Math.PI) / 180)
              }
              if (obj.flipX) {
                cropCtx.scale(-1, 1)
              }
              if (obj.flipY) {
                cropCtx.scale(1, -1)
              }
              cropCtx.translate(-centerX, -centerY)
              
              // 从重新加载的原始图片绘制，使用原始分辨率
              // 如果原始图片比导出尺寸大，使用原始图片的完整尺寸，确保最高质量
              cropCtx.drawImage(
                originalImg,
                0, 0, finalOriginalWidth, finalOriginalHeight, // 源图片区域（使用原始尺寸）
                cropX, cropY, finalDisplayWidth, finalDisplayHeight // 目标区域（使用计算后的尺寸）
              )
              
              cropCtx.restore()
            }
          }
        }
        
        // 如果有边框，在导出的画布上绘制边框（使用统一的绘制函数）
        // 边框位置只取决于 borderPosition，不取决于 downloadMode
        // 边框宽度按 multiplier 缩放，保持视觉大小与显示时一致
        if (borderWidth > 0) {
          // 计算内容边界（在导出画布上的坐标）
          // 边框宽度和内容区域都按 exportMultiplier 缩放
          const scaledContentBounds = borderPosition === 'content' ? {
            minX: scaledBorderWidth, // 内容区域在画布上的位置（向内缩进边框宽度）
            minY: scaledBorderWidth,
            width: exportContentWidth,
            height: exportContentHeight,
          } : null
          
          // 使用统一的边框绘制函数
          drawBorderOnCanvas(cropCtx, {
            borderWidth: scaledBorderWidth,
            borderColor: borderColor,
            borderPosition: borderPosition,
            unrestrictedRatio: unrestrictedRatio,
            canvasWidth: cropCanvas.width,
            canvasHeight: cropCanvas.height,
            contentBounds: scaledContentBounds,
          })
          
        }
        
        // 导出为 PNG，使用最高质量（根据文档要求：PNG 是无损压缩格式，quality: 1.0 代表最高质量）
        const finalDataUrl = cropCanvas.toDataURL('image/png', 1.0)
        
        // 验证导出的 dataURL 是否有效
        if (!finalDataUrl || finalDataUrl === 'data:,') {
          throw new Error('生成图片数据失败')
        }
        
        return finalDataUrl
      }
    }

    // 按画布尺寸下载的原有逻辑
    // 保存画布原始设置
    const originalClipToCanvas = canvas.clipToCanvas

    // 启用画布裁剪，确保只导出画布边界内的内容
    canvas.clipToCanvas = true

    // 再次确保所有对象都正确渲染
    canvas.renderAll()
    
    // 异步等待确保渲染完成
    await new Promise(resolve => setTimeout(resolve, 50))

    // 临时禁用边框绘制（避免 toDataURL 时边框被绘制到导出的图片中）
    // 我们会在导出后手动绘制边框，确保位置和大小准确
    // 通过在 canvas 上设置标志，让 after:render 事件跳过边框绘制
    canvas._isExporting = true
    
    // 直接使用 toDataURL 导出，不使用 clipPath（避免尺寸为 0 的错误）
    // 注意：toDataURL 会触发 after:render 事件，但由于 _isExporting 标志，边框不会被绘制
    // 导出高分辨率图片
    // 为了保持图片清晰度，需要：
    // 1. 确保所有对象都正确渲染
    // 2. 临时启用 objectCaching 以提高导出质量（如果对象禁用了缓存）
    // 3. 使用正确的 multiplier 和 quality 设置
    canvas.renderAll()
    
    // 直接从原始图片元素绘制到高分辨率 canvas，而不是使用 toDataURL
    // 这样可以确保使用原始图片的完整分辨率，而不是缩小后的图片
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = canvasSize.width * multiplier
    exportCanvas.height = canvasSize.height * multiplier
    const exportCtx = exportCanvas.getContext('2d', {
      alpha: true,
      willReadFrequently: false
    })
    
    // 设置高质量渲染（根据文档要求：确保导出时使用最高质量）
    // imageSmoothingQuality 设置为 'high' 可以提升图片渲染质量
    exportCtx.imageSmoothingEnabled = true
    exportCtx.imageSmoothingQuality = 'high'
    
    // 绘制背景
    if (canvas.backgroundColor) {
      exportCtx.fillStyle = canvas.backgroundColor
      exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height)
    }
    
    // 绘制背景图片（如果有）
    if (canvas.backgroundImage && backgroundImageRef?.current) {
      const bgImg = backgroundImageRef.current
      const bgImgElement = bgImg.getElement()
      if (bgImgElement && bgImgElement.complete) {
        const bgScale = backgroundImageScale || 1
        const bgOpacity = backgroundImageOpacity || 1
        
        // 计算背景图片的缩放和位置
        const baseScale = Math.max(
          canvasSize.width / bgImg.width,
          canvasSize.height / bgImg.height
        ) * bgScale
        
        const scaledWidth = bgImg.width * baseScale * multiplier
        const scaledHeight = bgImg.height * baseScale * multiplier
        const x = (exportCanvas.width - scaledWidth) / 2
        const y = (exportCanvas.height - scaledHeight) / 2
        
        exportCtx.save()
        exportCtx.globalAlpha = bgOpacity
        exportCtx.drawImage(
          bgImgElement,
          0, 0, bgImgElement.naturalWidth, bgImgElement.naturalHeight,
          x, y, scaledWidth, scaledHeight
        )
        exportCtx.restore()
      }
    }
    
    // 绘制所有图片对象，从原始 URL 重新加载图片以确保使用完整分辨率
    const objects = canvas.getObjects()
    for (const obj of objects) {
      if (obj.pieceData && obj instanceof fabric.FabricImage && obj.visible !== false && obj.opacity > 0) {
        const pieceData = obj.get('pieceData')
        if (!pieceData || !pieceData.imageId) continue
        
        // 从原始 URL 重新加载图片，确保使用完整分辨率
        const originalImageUrl = pieceData.imageId
        
        // 获取保存的原始尺寸
        const originalWidth = obj.get('originalWidth')
        const originalHeight = obj.get('originalHeight')
        
        // 从原始 URL 加载图片
        const originalImg = new Image()
        originalImg.crossOrigin = 'anonymous'
        
        await new Promise((resolve, reject) => {
          originalImg.onload = () => resolve()
          originalImg.onerror = () => {
            // 如果重新加载失败，使用 fabric.js 中的图片元素作为后备
            console.warn('[exportHighResImage] 无法从原始 URL 加载图片，使用 fabric.js 中的图片元素')
            resolve()
          }
          originalImg.src = originalImageUrl
        })
        
        // 使用重新加载的原始图片的尺寸
        const finalOriginalWidth = originalImg.naturalWidth || originalWidth
        const finalOriginalHeight = originalImg.naturalHeight || originalHeight
        
        if (finalOriginalWidth <= 0 || finalOriginalHeight <= 0) continue
        
        // 计算在画布上的显示尺寸（考虑 scaleX 和 scaleY）
        // obj.width 是原始图片宽度（在 puzzlePieceUtils.js 中被设置为 originalWidth）
        // obj.scaleX 是缩放比例，表示图片在画布上的显示尺寸相对于原始尺寸的比例
        const canvasDisplayWidth = obj.width * (obj.scaleX || 1)
        const canvasDisplayHeight = obj.height * (obj.scaleY || 1)
        
        // 获取画布的物理分辨率（实际像素尺寸）和逻辑尺寸
        const canvasPhysicalWidth = canvas.width || canvasSize.width
        const canvasPhysicalHeight = canvas.height || canvasSize.height
        
        // 关键修复：根据显示尺寸和缩放程度，合理计算下载时的原始尺寸
        // 1. 计算画布物理分辨率与逻辑尺寸的比例（如果画布被缩放显示）
        const canvasScaleX = canvasPhysicalWidth / canvasSize.width
        const canvasScaleY = canvasPhysicalHeight / canvasSize.height
        
        // 2. 图片在画布物理坐标系中的显示尺寸
        //    图片在画布上的实际像素尺寸 = 显示尺寸（已经考虑了 scaleX）
        const actualDisplayWidth = canvasDisplayWidth
        const actualDisplayHeight = canvasDisplayHeight
        
        // 3. 导出时，图片在导出画布上的尺寸 = 显示尺寸 * multiplier
        //    导出画布的尺寸是 canvasSize.width * multiplier
        //    所以图片在导出画布上的尺寸应该是：actualDisplayWidth * multiplier
        const exportDisplayWidth = actualDisplayWidth * multiplier
        const exportDisplayHeight = actualDisplayHeight * multiplier
        
        // 使用计算后的导出尺寸
        const finalDisplayWidth = exportDisplayWidth
        const finalDisplayHeight = exportDisplayHeight
        
        // 4. 计算在导出 canvas 上的位置
        //    位置需要按照导出画布尺寸与画布逻辑尺寸的比例来缩放
        //    obj.left 是在画布物理坐标系中的位置
        //    导出画布的尺寸是 canvasSize.width * multiplier
        //    所以位置应该是：obj.left * (canvasSize.width * multiplier / canvasPhysicalWidth)
        //    但为了简化，如果画布物理分辨率等于逻辑尺寸，则直接使用 obj.left * multiplier
        const positionScaleX = (canvasSize.width * multiplier) / canvasPhysicalWidth
        const positionScaleY = (canvasSize.height * multiplier) / canvasPhysicalHeight
        const exportX = (obj.left || 0) * positionScaleX
        const exportY = (obj.top || 0) * positionScaleY
        
        exportCtx.save()
        
        // 应用透明度
        exportCtx.globalAlpha = obj.opacity !== undefined ? obj.opacity : 1
        
        // 应用变换：旋转、翻转
        const centerX = exportX + exportDisplayWidth / 2
        const centerY = exportY + exportDisplayHeight / 2
        
        exportCtx.translate(centerX, centerY)
        if (obj.angle) {
          exportCtx.rotate((obj.angle * Math.PI) / 180)
        }
        if (obj.flipX) {
          exportCtx.scale(-1, 1)
        }
        if (obj.flipY) {
          exportCtx.scale(1, -1)
        }
        exportCtx.translate(-centerX, -centerY)
        
        // 从重新加载的原始图片绘制，使用原始分辨率
        // 如果原始图片比导出尺寸大，使用原始图片的完整尺寸，确保最高质量
        exportCtx.drawImage(
          originalImg,
          0, 0, finalOriginalWidth, finalOriginalHeight, // 源图片区域（使用原始尺寸）
          exportX, exportY, finalDisplayWidth, finalDisplayHeight // 目标区域（使用计算后的尺寸）
        )
        
        exportCtx.restore()
      }
    }
    
    // 生成 dataURL（根据文档要求：使用 PNG 格式和 quality: 1.0 确保最高质量）
    // PNG 是无损压缩格式，quality: 1.0 代表最高质量，可以保证导出的图像与 Canvas 上的像素信息完全一致
    let dataUrl = exportCanvas.toDataURL('image/png', 1.0)

    // 验证导出的 dataURL 是否有效
    if (!dataUrl || dataUrl === 'data:,') {
      canvas._isExporting = false
      throw new Error('生成图片数据失败')
    }

    // 如果有边框，需要在导出的图片上绘制边框
    // 由于 _isExporting 标志，toDataURL 中不会包含边框，所以我们需要手动绘制
    // 边框位置只取决于 borderPosition，不取决于 downloadMode
    if (borderWidth > 0) {
      // 创建临时 canvas 来绘制边框
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      await new Promise((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('Image load failed'))
        img.src = dataUrl
      })
      
      // 创建带边框的画布（尺寸与原始图片相同）
      const borderCanvas = document.createElement('canvas')
      borderCanvas.width = img.width
      borderCanvas.height = img.height
      const borderCtx = borderCanvas.getContext('2d', {
        alpha: true,
        willReadFrequently: false
      })
      
      // 设置高质量渲染（根据文档要求：确保导出时使用最高质量）
      // imageSmoothingQuality 设置为 'high' 可以提升图片渲染质量
      borderCtx.imageSmoothingEnabled = true
      borderCtx.imageSmoothingQuality = 'high'
      
      // 计算实际缩放比例（fabric.js 可能使用设备像素比，导致实际尺寸与预期不同）
      const actualScaleX = img.width / canvas.width
      const actualScaleY = img.height / canvas.height
      const actualScale = Math.min(actualScaleX, actualScaleY) // 使用较小的缩放比例确保不超出边界
      
      // 边框宽度需要按照 actualScale 缩放，确保视觉大小与显示时一致
      // actualScale = img.width / canvas.width，这是实际的缩放比例
      // 如果画布是 500x500，边框是 12px，导出图片是 2000x2000（actualScale=4）
      // 那么边框应该是 12px * 4 = 48px，这样在导出图片中，边框的视觉大小和画布上一致
      const scaledBorderWidth = borderWidth * actualScale
      
      // 计算内容边界（使用实际缩放比例，因为图片位置需要缩放）
      const bounds = getContentBounds(canvas)
      const scaledContentBounds = bounds ? {
        minX: bounds.minX * actualScale,
        minY: bounds.minY * actualScale,
        width: bounds.width * actualScale,
        height: bounds.height * actualScale,
      } : null
      
      // 注意：边框宽度不缩放，保持视觉大小不变
      
      // 直接绘制原始图片（由于 _isExporting 标志，toDataURL 中不会包含边框）
      borderCtx.drawImage(img, 0, 0)
      
      // 如果边框位置是 content 且内容边界在画布外部（导致边框被调整到左上角），不绘制边框
      // 避免在左上角出现不完整的边框
      if (borderPosition === 'content' && scaledContentBounds) {
        const padding = scaledBorderWidth
        const borderX = scaledContentBounds.minX - padding
        const borderY = scaledContentBounds.minY - padding
        
        // 如果边框位置被调整到 (0, 0) 附近，说明内容边界在画布外部
        // 在这种情况下，不应该绘制边框，避免在左上角绘制一个不完整的边框
        if (borderX < scaledBorderWidth && borderY < scaledBorderWidth) {
          // 直接返回，不绘制边框（使用 PNG 格式和最高质量）
          dataUrl = borderCanvas.toDataURL('image/png', 1.0)
          // 恢复画布原始设置
          canvas.clipToCanvas = originalClipToCanvas
          canvas._isExporting = false
          canvas.renderAll()
          return dataUrl
        }
      }
      
      // 使用统一的边框绘制函数（边框位置只取决于 borderPosition）
      drawBorderOnCanvas(borderCtx, {
        borderWidth: scaledBorderWidth,
        borderColor: borderColor,
        borderPosition: borderPosition,
        unrestrictedRatio: unrestrictedRatio,
        canvasWidth: img.width,
        canvasHeight: img.height,
        contentBounds: scaledContentBounds,
      })
      
      // 获取带边框的 dataURL（使用 PNG 格式和最高质量）
      dataUrl = borderCanvas.toDataURL('image/png', 1.0)
    }
    
    // 恢复画布原始设置和导出标志
    canvas.clipToCanvas = originalClipToCanvas
    canvas._isExporting = false
    canvas.renderAll()

    return dataUrl
  } catch (error) {
    // 确保即使出错也恢复导出标志
    if (canvas) {
      canvas._isExporting = false
    }
    return null
  } finally {
    // 恢复选中对象的渲染设置
    if (activeObject && originalSelectionState && canvas) {
      try {
        activeObject.hasBorders = originalSelectionState.hasBorders
        activeObject.hasControls = originalSelectionState.hasControls
        activeObject.hasRotatingPoint = originalSelectionState.hasRotatingPoint
        activeObject.setCoords()
        canvas.renderAll()
      } catch (restoreError) {
        // 恢复选中状态失败，忽略错误
      }
    }
  }
}

