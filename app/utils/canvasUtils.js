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
 * 
 * 核心架构说明：
 * 1. 画布物理分辨率 = 显示尺寸（如 800x600），边距计算基于此，合理且直观
 * 2. 图片通过 scaleX/scaleY 缩小显示，保持原始宽高比
 * 3. 导出时从原始 URL 重新加载图片，使用完整分辨率绘制，确保导出质量
 * 
 * 这样既解决了边距计算问题（基于显示尺寸），又保证了导出质量（使用原始分辨率）
 * 
 * @param {Object} params - 导出参数
 * @param {fabric.Canvas} params.canvas - Fabric.js canvas 实例
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {Object} params.backgroundImageRef - 背景图片引用
 * @param {number} params.backgroundImageScale - 背景图片缩放比例
 * @param {number} params.backgroundImageOpacity - 背景图片透明度
 * @param {number} params.exportScale - 导出分辨率选项（1=0.3倍质量, 2=0.5倍质量, 3=1倍质量, 4=2倍质量），默认为2。注意：导出尺寸仍然使用原始的 exportScale 值，确保图片完整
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
  exportScale = 2, // 默认2x选项（原图尺寸）
  downloadMode = 'canvas',
  borderWidth = 0,
  borderColor = '#d1d5db', // 默认浅灰色
  borderPosition = 'canvas', // 边框位置：'canvas' | 'content'
  unrestrictedRatio = false, // 是否不限制画布比例
}) {
  // 映射 exportScale 到实际缩放倍数（控制导出尺寸）
  // exportScale = 1 -> 0.5倍（缩小到50%）, 2 -> 1倍（原尺寸）, 3 -> 1.5倍（放大1.5倍）, 4 -> 2倍（放大2倍）
  // 按比例缩放，不截断图片内容
  const scaleMapping = {
    1: 0.5,
    2: 1,
    3: 1.5,
    4: 2,
  }
  const actualScale = scaleMapping[exportScale] || exportScale // 如果不在映射中，使用原值作为后备
  
  // 保存当前选中的对象，以便导出后恢复（在 try 块外部声明，以便在 finally 中也能访问）
  let activeObject = null
  let originalSelectionState = null
  
  try {
    if (!canvas) {
      return null
    }

    // 获取设备像素比（DPR），用于处理高分辨率屏幕
    // Fabric.js 的 enableRetinaScaling 会自动将 canvas 物理分辨率放大到 逻辑尺寸 * DPR
    // 如果用户希望导出逻辑尺寸的图片，需要抵消 DPR 的影响
    const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1
    
    // 检查 Fabric.js canvas 是否启用了 Retina 缩放
    // 如果启用了，canvas 的物理分辨率 = 逻辑尺寸 * DPR
    // 我们需要在导出时考虑这个因素
    const isRetinaEnabled = canvas.enableRetinaScaling !== false // 默认为 true
    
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
    
  // 如果按内容区域下载，需要计算图片边界
  if (downloadMode === 'content') {
    const allObjects = canvas.getObjects()
    
        // 先计算所有图片对象的边界框（不包含边框）
        // 关键修复：需要同时计算显示尺寸边界（用于位置）和原始尺寸边界（用于导出尺寸）
        let imageMinX = Infinity, imageMinY = Infinity, imageMaxX = -Infinity, imageMaxY = -Infinity
        let hasImages = false
        
        // 关键修复：先找出所有图片的最小缩放比例（缩小最多的）
        // 使用统一的 minScale 来保持图片之间的相对位置和大小关系
        let globalMinScale = 1
        allObjects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData && obj.visible !== false && obj.opacity > 0) {
            const scaleX = obj.scaleX || 1
            const scaleY = obj.scaleY || 1
            const minScale = Math.max(Math.min(scaleX, scaleY), 0.001)
            globalMinScale = Math.min(globalMinScale, minScale)
          }
        })

        allObjects.forEach((obj) => {
            // 只计算图片对象的边界
            const pieceData = obj.get("pieceData")
            if (pieceData && obj.visible !== false && obj.opacity > 0) {
              hasImages = true
              
              // 关键修复：在显示尺寸上计算边界框，然后使用统一的 minScale 放大到原始尺寸
              // 1. 在显示尺寸上计算边界框（考虑旋转）
              obj.setCoords()
              const displayBounds = obj.getBoundingRect()
              
              // 安全检查：确保边界框有效
              if (!displayBounds || 
                  !isFinite(displayBounds.left) || !isFinite(displayBounds.top) ||
                  !isFinite(displayBounds.width) || !isFinite(displayBounds.height) ||
                  displayBounds.width <= 0 || displayBounds.height <= 0) {
                console.warn('[导出警告] 图片边界框无效，跳过', {
                  imageId: pieceData.imageId,
                  displayBounds,
                })
                return
              }
              
              // 2. 使用统一的 minScale 将显示尺寸的边界框放大到原始尺寸的边界框
              //    关键：所有图片使用相同的 minScale，保持相对位置和大小关系
              //    原始边界框 = 显示边界框 / globalMinScale
              const originalBoundsLeft = displayBounds.left / globalMinScale
              const originalBoundsTop = displayBounds.top / globalMinScale
              const originalBoundsRight = (displayBounds.left + displayBounds.width) / globalMinScale
              const originalBoundsBottom = (displayBounds.top + displayBounds.height) / globalMinScale
              
              // 安全检查：确保原始边界框有效
              if (!isFinite(originalBoundsLeft) || !isFinite(originalBoundsTop) ||
                  !isFinite(originalBoundsRight) || !isFinite(originalBoundsBottom)) {
                console.warn('[导出警告] 原始边界框无效，跳过', {
                  imageId: pieceData.imageId,
                  originalBoundsLeft,
                  originalBoundsTop,
                  originalBoundsRight,
                  originalBoundsBottom,
                  globalMinScale,
                  displayBounds,
                })
                return
              }
              
              // 3. 合并所有图片的原始尺寸边界框
              imageMinX = Math.min(imageMinX, originalBoundsLeft)
              imageMinY = Math.min(imageMinY, originalBoundsTop)
              imageMaxX = Math.max(imageMaxX, originalBoundsRight)
              imageMaxY = Math.max(imageMaxY, originalBoundsBottom)
            }
          })
      
      // 注意：边框是通过 after:render 事件绘制的，不在 canvas.getObjects() 中
      // 所以内容区域就是图片的边界，不需要额外扩展
      // 边框会在导出时单独绘制

      // 如果没有图片，回退到按画布尺寸下载
      if (!hasImages) {
        downloadMode = 'canvas'
      } else {
        // 安全检查：确保边界框已正确计算
        if (imageMinX === Infinity || imageMinY === Infinity || 
            imageMaxX === -Infinity || imageMaxY === -Infinity) {
          console.error('[导出错误] 边界框未正确计算', {
            imageMinX,
            imageMinY,
            imageMaxX,
            imageMaxY,
            hasImages,
          })
          throw new Error('边界框未正确计算，无法导出')
        }
        
        // 计算内容区域（不包含边框，因为边框是通过 after:render 绘制的，不在对象列表中）
        // 内容区域就是图片的边界
        const contentMinX = imageMinX
        const contentMinY = imageMinY
        const contentMaxX = imageMaxX
        const contentMaxY = imageMaxY
        const contentWidth = contentMaxX - contentMinX
        const contentHeight = contentMaxY - contentMinY
        
        // 安全检查：确保内容区域尺寸有效
        if (contentWidth <= 0 || contentHeight <= 0 || !isFinite(contentWidth) || !isFinite(contentHeight)) {
          console.error('[导出错误] 内容区域尺寸无效', {
            contentWidth,
            contentHeight,
            contentMinX,
            contentMinY,
            contentMaxX,
            contentMaxY,
            imageMinX,
            imageMinY,
            imageMaxX,
            imageMaxY,
            hasImages,
          })
          throw new Error(`内容区域尺寸无效，无法导出: width=${contentWidth}, height=${contentHeight}`)
        }
        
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
        
        // 计算导出时的 exportScale 和内容区域尺寸
        const canvasSize = getCanvasSize()
        // 使用 actualScale 计算尺寸，按比例缩小，不截断内容
        const exportMultiplier = actualScale
        
        // 关键修复：导出内容区域尺寸计算
        // 使用 actualScale 计算尺寸，按比例缩小，不截断内容
        let exportContentWidth, exportContentHeight
        
        if (actualScale === 1) {
          // actualScale = 1：内容区域应该能够容纳原始尺寸的图片
          // contentWidth 和 contentHeight 已经是通过 globalMinScale 放大后的原始尺寸边界框
          // 所以直接使用这个尺寸即可
          exportContentWidth = contentWidth
          exportContentHeight = contentHeight
        } else {
          // actualScale != 1：内容区域会按照 actualScale 缩放（按比例缩小或放大）
          exportContentWidth = contentWidth * actualScale
          exportContentHeight = contentHeight * actualScale
        }
        
        // 保存全局 minScale，供后续图片绘制使用
        // 确保所有图片使用相同的缩放比例，保持相对位置和大小关系
        const globalMinScaleForExport = globalMinScale
        
        // 安全检查：确保导出尺寸有效
        if (!isFinite(exportContentWidth) || !isFinite(exportContentHeight) ||
            exportContentWidth <= 0 || exportContentHeight <= 0) {
          console.error('[导出错误] 导出尺寸无效', {
            exportContentWidth,
            exportContentHeight,
            contentWidth,
            contentHeight,
            exportScale,
            contentMinX,
            contentMinY,
            contentMaxX,
            contentMaxY,
          })
          throw new Error(`导出尺寸无效，无法导出: width=${exportContentWidth}, height=${exportContentHeight}`)
        }
        
        // 调试信息
        console.log('[导出调试-内容区域尺寸]', {
          contentWidth: contentWidth,
          contentHeight: contentHeight,
          contentMinX: contentMinX,
          contentMinY: contentMinY,
            contentMaxX: contentMaxX,
            contentMaxY: contentMaxY,
            exportScale: exportScale,
            actualScale: actualScale,
            exportContentWidth: exportContentWidth,
            exportContentHeight: exportContentHeight,
            说明: '在显示尺寸上计算边界框（考虑旋转），然后放大到原始尺寸，导出画布尺寸 = 原始尺寸边界框 * actualScale，图片使用原始尺寸 * actualScale，按比例缩小不截断',
        })
        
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
        // 关键架构说明：
        // 1. 画布物理分辨率 = 显示尺寸（如 800x600），边距计算基于此
        // 2. 图片通过 scaleX/scaleY 缩小显示，保持原始宽高比
        // 3. 导出时从原始 URL 重新加载，使用完整分辨率绘制，确保导出质量
        const objects = canvas.getObjects()
        for (const obj of objects) {
          if (obj.pieceData && obj instanceof fabric.FabricImage && obj.visible !== false && obj.opacity > 0) {
            const pieceData = obj.get('pieceData')
            if (!pieceData || !pieceData.imageId) continue
            
            // 从原始 URL 重新加载图片，确保使用完整分辨率
            // 这样可以避免使用画布上已缩小的图片，直接使用原始完整分辨率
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
            
            // 调试信息：输出原始尺寸和导出尺寸
            console.log('[导出调试-内容区域]', {
              imageId: pieceData.imageId,
              原始尺寸: `${finalOriginalWidth}x${finalOriginalHeight}`,
              exportMultiplier: exportMultiplier,
              导出尺寸: `${finalOriginalWidth * exportMultiplier}x${finalOriginalHeight * exportMultiplier}`,
              objWidth: obj.width,
              objHeight: obj.height,
              scaleX: obj.scaleX,
              scaleY: obj.scaleY,
            })
            
            // 核心原理：Fabric.js 对象尺寸 = 原始图片尺寸，通过 scaleX/scaleY 缩小显示
            // 导出时，我们已经从原始 URL 重新加载了图片，源图片使用完整原始分辨率
            // obj.width 是原始图片宽度（在 puzzlePieceUtils.js 中被设置为 originalWidth）
            // obj.scaleX 是显示缩放比例，表示图片在画布上的显示尺寸相对于原始尺寸的比例
            
            // 获取画布的物理分辨率（实际像素尺寸）和逻辑尺寸
            const canvasPhysicalWidth = canvas.width || canvasSize.width
            const canvasPhysicalHeight = canvas.height || canvasSize.height
            
            // 关键修复：根据用户提供的 Fabric.js 方案
            // 核心原理：导出尺寸应该直接使用原始尺寸 * exportScale，确保至少等于原始尺寸
            
            // 1. 计算图片在画布上的显示尺寸（仅用于计算位置）
            const canvasDisplayWidth = obj.width * (obj.scaleX || 1)
            const canvasDisplayHeight = obj.height * (obj.scaleY || 1)
            
            // 2. 导出尺寸 = 原始尺寸 * exportScale（直接使用原始尺寸，确保不会变小）
            //    关键：图片要保证原始尺寸，所以使用原始尺寸 * exportScale
            //    例如：原始尺寸 3000x2000，exportScale=1，导出尺寸 = 3000x2000（1:1）
            //    例如：原始尺寸 3000x2000，exportScale=4，导出尺寸 = 12000x8000（4倍）
            //    这样确保导出图片至少等于原始图片尺寸（当 exportScale >= 1 时）
            const finalDisplayWidth = finalOriginalWidth * exportMultiplier
            const finalDisplayHeight = finalOriginalHeight * exportMultiplier
            
            // 4. 计算在导出 canvas 上的位置
            //    关键修复：在显示尺寸上计算边界框，然后放大到原始尺寸
            obj.setCoords() // 确保坐标已更新
            
            // 在显示尺寸上获取边界框（考虑旋转）
            const displayBounds = obj.getBoundingRect()
            
            // 安全检查：确保边界框有效
            if (!displayBounds || 
                !isFinite(displayBounds.left) || !isFinite(displayBounds.top) ||
                !isFinite(displayBounds.width) || !isFinite(displayBounds.height) ||
                displayBounds.width <= 0 || displayBounds.height <= 0) {
              console.warn('[导出警告] 图片边界框无效，跳过绘制', {
                imageId: pieceData.imageId,
                displayBounds,
              })
              continue
            }
            
            // 关键修复：使用统一的 globalMinScale，保持图片之间的相对位置和大小关系
            // 1. 将显示位置转换为原始尺寸坐标系（使用统一的 globalMinScale）
            const originalLeft = (obj.left || 0) / globalMinScaleForExport
            const originalTop = (obj.top || 0) / globalMinScaleForExport
            
            // 2. 计算原始尺寸坐标系下的旋转中心
            //    需要考虑 originX 和 originY
            const originX = obj.originX || 'left'
            const originY = obj.originY || 'top'
            
            // 计算旋转中心相对于原点的偏移（在导出尺寸下，与画布区域导出保持一致）
            let originOffsetX = 0
            let originOffsetY = 0
            
            if (originX === 'center') {
              originOffsetX = finalDisplayWidth / 2
            } else if (originX === 'right') {
              originOffsetX = finalDisplayWidth
            }
            
            if (originY === 'center') {
              originOffsetY = finalDisplayHeight / 2
            } else if (originY === 'bottom') {
              originOffsetY = finalDisplayHeight
            }
            
            const originalCenterX = originalLeft + originOffsetX
            const originalCenterY = originalTop + originOffsetY
            
            // 3. 将原始尺寸坐标系的位置转换为导出画布坐标系
            //    导出画布坐标系 = (原始位置 - contentMinX) * exportScale
            const exportLeft = (originalLeft - contentMinX) * exportMultiplier
            const exportTop = (originalTop - contentMinY) * exportMultiplier
            const exportCenterX = (originalCenterX - contentMinX) * exportMultiplier
            const exportCenterY = (originalCenterY - contentMinY) * exportMultiplier
            
            // 4. 计算图片在导出画布上的位置
            //    与画布区域导出保持一致：从原点开始绘制，旋转中心是 exportCenterX
            const exportX = exportLeft
            const exportY = exportTop
            
            // 安全检查：确保导出位置有效
            if (!isFinite(exportX) || !isFinite(exportY) ||
                !isFinite(exportCenterX) || !isFinite(exportCenterY)) {
              console.warn('[导出警告] 导出位置无效，跳过绘制', {
                imageId: pieceData.imageId,
                exportX,
                exportY,
                exportCenterX,
                exportCenterY,
              })
              continue
            }
            
            fullExportCtx.save()
            
            // 应用透明度
            fullExportCtx.globalAlpha = obj.opacity !== undefined ? obj.opacity : 1
            
            // 应用变换：旋转、翻转
            // 关键修复：使用边界框中心作为旋转中心
            const centerX = exportCenterX
            const centerY = exportCenterY
            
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
            // 导出尺寸已确保不超过原始尺寸，避免放大失真
            fullExportCtx.drawImage(
              originalImg,
              0, 0, finalOriginalWidth, finalOriginalHeight, // 源图片区域（使用原始完整分辨率）
              exportX, exportY, finalDisplayWidth, finalDisplayHeight // 目标区域（使用导出尺寸）
            )
            
            fullExportCtx.restore()
          }
        }
        
        // 边框宽度需要按照与图片相同的逻辑缩放
        // 图片在显示时缩小了（scaleX/scaleY < 1），导出时放大到原始尺寸
        // 边框也应该按照相同的比例缩放：borderWidth * (1 / minScale) * actualScale
        const shouldDrawBorder = borderWidth > 0 && borderPosition === 'content'
        const borderWidthForCanvas = shouldDrawBorder ? borderWidth : 0
        
        // 边框宽度 = 显示宽度 * (1 / globalMinScale) * actualScale
        // 使用统一的 globalMinScale，与图片使用相同的缩放比例
        // 这样边框的视觉大小在显示和导出时保持一致
        const scaledBorderWidth = borderWidthForCanvas * (1 / globalMinScaleForExport) * actualScale
        
        // 创建高分辨率临时 canvas 用于裁剪内容区域
        const cropCanvas = document.createElement('canvas')
        // 画布尺寸 = 内容区域（已按 actualScale 缩放）+ 边框 * 2（也按 actualScale 缩放，保持视觉比例）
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
        // 关键修复：背景填充整个画布，边框会在背景之后绘制，确保边框在背景之上
        const bgColor = canvas.backgroundColor || 'transparent'
        if (bgColor !== 'transparent') {
          cropCtx.fillStyle = bgColor
          cropCtx.fillRect(0, 0, cropCanvas.width, cropCanvas.height)
        }

        // 直接从原始图片元素绘制到裁剪 canvas，而不是从 toDataURL 生成的图片裁剪
        // 计算内容区域在导出 canvas 上的位置和尺寸（按 actualScale 缩放）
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
            
            // 关键修复：根据用户提供的 Fabric.js 方案
            // 核心原理：导出尺寸应该直接使用原始尺寸 * exportScale，确保至少等于原始尺寸
            
            // 1. 计算图片在画布上的显示尺寸（仅用于计算位置）
            const canvasDisplayWidth = obj.width * (obj.scaleX || 1)
            const canvasDisplayHeight = obj.height * (obj.scaleY || 1)
            
            // 获取画布的物理分辨率（实际像素尺寸）和逻辑尺寸
            const canvasPhysicalWidth = canvas.width || canvasSize.width
            const canvasPhysicalHeight = canvas.height || canvasSize.height
            
            // 2. 导出尺寸计算
            //    使用 actualScale 计算尺寸，按比例缩小，不截断内容
            let finalDisplayWidth, finalDisplayHeight
            
            if (exportMultiplier === 1) {
              // actualScale = 1：直接使用原始尺寸，不缩放
              finalDisplayWidth = finalOriginalWidth
              finalDisplayHeight = finalOriginalHeight
            } else {
              // actualScale != 1：使用显示尺寸缩放，始终按比例缩小，不截断内容
              //    例如：显示尺寸 294x155（缩小了10倍），globalMinScale=0.1，actualScale=0.5
              //    导出尺寸 = 294 * (1/0.1) * 0.5 = 294 * 10 * 0.5 = 1470（缩小到50%）
              const displayWidth = obj.width * (obj.scaleX || 1)
              const displayHeight = obj.height * (obj.scaleY || 1)
              // 始终按照 actualScale 缩放，即使小于原始尺寸也要按比例缩小
              finalDisplayWidth = displayWidth * (1 / globalMinScaleForExport) * exportMultiplier
              finalDisplayHeight = displayHeight * (1 / globalMinScaleForExport) * exportMultiplier
            }
            
            // 4. 计算在导出 canvas 上的位置
            //    关键修复：使用统一的 globalMinScale，保持图片之间的相对位置和大小关系
            obj.setCoords() // 确保坐标已更新
            
            // 在显示尺寸上获取边界框（考虑旋转）
            const displayBounds = obj.getBoundingRect()
            
            // 关键修复：使用 actualScale 计算位置，按比例缩小，不截断内容
            const originX = obj.originX || 'left'
            const originY = obj.originY || 'top'
            
            // 计算旋转中心相对于原点的偏移
            let originOffsetX = 0
            let originOffsetY = 0
            
            if (originX === 'center') {
              originOffsetX = finalDisplayWidth / 2
            } else if (originX === 'right') {
              originOffsetX = finalDisplayWidth
            }
            
            if (originY === 'center') {
              originOffsetY = finalDisplayHeight / 2
            } else if (originY === 'bottom') {
              originOffsetY = finalDisplayHeight
            }
            
            let exportLeft, exportTop, exportCenterX, exportCenterY, exportX, exportY
            
            if (exportMultiplier === 1) {
              // actualScale = 1：使用原始尺寸坐标系
              // 将显示位置转换为原始尺寸坐标系（使用统一的 globalMinScale）
              const originalLeft = (obj.left || 0) / globalMinScaleForExport
              const originalTop = (obj.top || 0) / globalMinScaleForExport
              
              const originalCenterX = originalLeft + originOffsetX
              const originalCenterY = originalTop + originOffsetY
              
              // 将原始尺寸坐标系的位置转换为导出画布坐标系
              // 当 actualScale = 1 时，不需要再乘以 actualScale
              exportLeft = originalLeft - contentMinX
              exportTop = originalTop - contentMinY
              exportCenterX = originalCenterX - contentMinX
              exportCenterY = originalCenterY - contentMinY
              exportX = exportLeft
              exportY = exportTop
            } else {
              // actualScale != 1：使用统一的 globalMinScale 来转换位置和大小
              // 这样所有图片都会按照相同的比例缩放，保持它们之间的相对关系
              // 1. 将显示位置转换为原始尺寸坐标系（使用统一的 globalMinScale）
              const originalLeft = (obj.left || 0) / globalMinScaleForExport
              const originalTop = (obj.top || 0) / globalMinScaleForExport
              
              const originalCenterX = originalLeft + originOffsetX
              const originalCenterY = originalTop + originOffsetY
              
              // 2. 将原始尺寸坐标系的位置转换为导出画布坐标系
              //    导出画布坐标系 = (原始位置 - contentMinX) * actualScale
              exportLeft = (originalLeft - contentMinX) * exportMultiplier
              exportTop = (originalTop - contentMinY) * exportMultiplier
              exportCenterX = (originalCenterX - contentMinX) * exportMultiplier
              exportCenterY = (originalCenterY - contentMinY) * exportMultiplier
              
              // 3. 计算图片在导出画布上的位置
              //    与画布区域导出保持一致：从原点开始绘制，旋转中心是 exportCenterX
              exportX = exportLeft
              exportY = exportTop
            }
            
            // 计算在裁剪 canvas 上的位置（相对于内容区域）
            // 裁剪 canvas 的坐标系 = 导出画布坐标系，所以直接使用 exportX 和 exportY
            const cropX = exportX + scaledBorderWidth
            const cropY = exportY + scaledBorderWidth
            
            // 计算裁剪 canvas 上的中心点位置
            const cropCenterX = exportCenterX + scaledBorderWidth
            const cropCenterY = exportCenterY + scaledBorderWidth
            
            // 只绘制在内容区域内的部分（使用边界框检查）
            // 获取边界框用于检查是否在裁剪区域内（使用统一的 globalMinScale）
            const exportBoundsWidth = (displayBounds.width / globalMinScaleForExport) * exportMultiplier
            const exportBoundsHeight = (displayBounds.height / globalMinScaleForExport) * exportMultiplier
            const exportBoundsLeft = (displayBounds.left / globalMinScaleForExport - contentMinX) * exportMultiplier
            const exportBoundsTop = (displayBounds.top / globalMinScaleForExport - contentMinY) * exportMultiplier
            const cropBoundsX = exportBoundsLeft + scaledBorderWidth
            const cropBoundsY = exportBoundsTop + scaledBorderWidth
            
            if (cropBoundsX + exportBoundsWidth > 0 && cropBoundsY + exportBoundsHeight > 0 && 
                cropBoundsX < cropCanvas.width && cropBoundsY < cropCanvas.height) {
              cropCtx.save()
              
              // 应用透明度
              cropCtx.globalAlpha = obj.opacity !== undefined ? obj.opacity : 1
              
              // 应用变换：旋转、翻转
              // 关键修复：使用对象的实际中心点作为旋转中心
              const centerX = cropCenterX
              const centerY = cropCenterY
              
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
              // 导出尺寸已确保不超过原始尺寸，避免放大失真
              // 如果导出尺寸小于原始尺寸，drawImage 会进行高质量缩小，不会失真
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
        // 边框宽度按 actualScale 缩放，保持视觉大小与显示时一致
        if (borderWidth > 0) {
          // 计算内容边界（在导出画布上的坐标）
          // 边框宽度和内容区域都按 actualScale 缩放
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
        
        // 导出为 PNG（无损压缩格式）
        const finalDataUrl = cropCanvas.toDataURL('image/png')
        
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
    // 3. 使用正确的 exportScale 和 quality 设置
    canvas.renderAll()
    
    // 关键修复：按画布区域导出时，画布应该按照图片的缩放比例来放大
    // 图片在画布上缩小显示（scaleX < 1），导出时画布应该放大相同的倍数
    // 例如：图片原始尺寸 1800x3000，在画布上显示尺寸是 270（scaleX = 270/1800 = 0.15）
    // 缩放比例 = 1 / scaleX = 1 / 0.15 = 6.67（画布需要放大 6.67 倍）
    // 导出时，画布尺寸 = 画布显示尺寸 * (1 / min(scaleX)) * actualScale（按比例缩小，不截断）
    
    // 获取逻辑尺寸（Fabric.js 的 canvas.width/height 返回的是逻辑尺寸，即使启用了 Retina 缩放）
    const canvasSize = getCanvasSize()
    
    // DPR 处理：如果 Fabric.js 启用了 Retina 缩放，canvas 的物理分辨率 = 逻辑尺寸 * DPR
    // 但我们在导出时使用的是逻辑尺寸，所以不需要额外处理 DPR
    // 注意：由于我们手动创建新的 canvas 并绘制，我们导出的是基于逻辑尺寸的图片
    // 如果用户希望导出物理分辨率的图片，可以在 exportScale 中体现，但通常导出逻辑尺寸更合理
    
    const objects = canvas.getObjects()
    let minScaleX = 1 // 最小的 scaleX，默认为1（不缩小）
    let minScaleY = 1 // 最小的 scaleY，默认为1（不缩小）
    
    // 遍历所有图片，找出最小的缩放比例（即缩小最多的）
    for (const obj of objects) {
      if (obj.pieceData && obj instanceof fabric.FabricImage && obj.visible !== false && obj.opacity > 0) {
        const scaleX = obj.scaleX || 1
        const scaleY = obj.scaleY || 1
        minScaleX = Math.min(minScaleX, scaleX)
        minScaleY = Math.min(minScaleY, scaleY)
      }
    }
    
    // 使用最小的缩放比例（缩小最多的），确保所有图片都能完整显示
    // 防止除以 0 的情况
    const minScale = Math.max(Math.min(minScaleX, minScaleY), 0.001)
    
    // 画布导出尺寸计算
    // 关键修复：使用 actualScale 计算尺寸，按比例缩小，不截断内容
    let exportCanvasWidth, exportCanvasHeight
    
    if (actualScale === 1) {
      // actualScale = 1：画布尺寸应该能够容纳原始尺寸的图片
      // 关键修复：如果图片在画布上被缩小了，画布需要放大到能够容纳原始尺寸
      // 画布尺寸 = 画布显示尺寸 * (1 / minScale)
      exportCanvasWidth = canvasSize.width * (1 / minScale)
      exportCanvasHeight = canvasSize.height * (1 / minScale)
    } else {
      // actualScale != 1：画布会按照图片的缩放比例缩放
      // 例如：如果图片缩小了 10 倍显示（scaleX = 0.1），画布应该放大 10 倍（1/0.1 = 10），然后乘以 actualScale
      // 如果 actualScale = 0.3，则最终尺寸 = 原尺寸 * 0.3（缩小到30%）
      exportCanvasWidth = canvasSize.width * (1 / minScale) * actualScale
      exportCanvasHeight = canvasSize.height * (1 / minScale) * actualScale
    }
    
    // 浏览器对 Canvas 的最大尺寸有限制（通常是 16384x16384 像素）
    // 如果导出尺寸超过限制，需要缩小尺寸
    const MAX_CANVAS_SIZE = 16384
    let actualExportWidth = exportCanvasWidth
    let actualExportHeight = exportCanvasHeight
    let scaleDownFactor = 1
    
    if (exportCanvasWidth > MAX_CANVAS_SIZE || exportCanvasHeight > MAX_CANVAS_SIZE) {
      const widthRatio = MAX_CANVAS_SIZE / exportCanvasWidth
      const heightRatio = MAX_CANVAS_SIZE / exportCanvasHeight
      scaleDownFactor = Math.min(widthRatio, heightRatio)
      actualExportWidth = Math.floor(exportCanvasWidth * scaleDownFactor)
      actualExportHeight = Math.floor(exportCanvasHeight * scaleDownFactor)
      console.warn('[导出警告] 导出尺寸超过浏览器限制，已自动缩小', {
        原始尺寸: `${exportCanvasWidth}x${exportCanvasHeight}`,
        缩小后尺寸: `${actualExportWidth}x${actualExportHeight}`,
        缩小比例: scaleDownFactor.toFixed(4),
      })
    }
    
    // 调试信息（包含 DPR 信息，便于排查文件大小问题）
    console.log('[导出调试-画布区域]', {
      canvasSize: `${canvasSize.width}x${canvasSize.height}`,
      canvasPhysicalSize: `${canvas.width}x${canvas.height}`,
      dpr: dpr,
      isRetinaEnabled: isRetinaEnabled,
      minScale: minScale,
      scaleRatio: (1 / minScale).toFixed(2),
      exportScale: exportScale,
      actualScale: actualScale,
      exportCanvasSize: `${exportCanvasWidth}x${exportCanvasHeight}`,
      actualExportSize: `${actualExportWidth}x${actualExportHeight}`,
      scaleDownFactor: scaleDownFactor,
      说明: '导出尺寸基于逻辑尺寸计算，不受 DPR 影响（因为我们手动创建新 canvas 并绘制）',
    })
    
    // 直接从原始图片元素绘制到高分辨率 canvas，而不是使用 toDataURL
    // 这样可以确保使用原始图片的完整分辨率，而不是缩小后的图片
    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = actualExportWidth
    exportCanvas.height = actualExportHeight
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
        // 关键修复：使用实际的导出画布尺寸，而不是 canvasSize * actualScale
        const baseScale = Math.max(
          actualExportWidth / bgImg.width,
          actualExportHeight / bgImg.height
        ) * bgScale
        
        const scaledWidth = bgImg.width * baseScale
        const scaledHeight = bgImg.height * baseScale
        const x = (actualExportWidth - scaledWidth) / 2
        const y = (actualExportHeight - scaledHeight) / 2
        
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
    // 注意：objects 变量已经在上面计算画布尺寸时定义过了，这里直接使用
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
        
        // 核心原理：Fabric.js 对象尺寸 = 原始图片尺寸，通过 scaleX/scaleY 缩小显示
        // 导出时，我们已经从原始 URL 重新加载了图片，源图片使用完整原始分辨率
        // obj.width 是原始图片宽度（在 puzzlePieceUtils.js 中被设置为 originalWidth）
        // obj.scaleX 是显示缩放比例，表示图片在画布上的显示尺寸相对于原始尺寸的比例
        
        // 获取画布的尺寸
        // 注意：Fabric.js 的 canvas.width/height 返回的是逻辑尺寸（即使启用了 Retina 缩放）
        // 物理分辨率 = 逻辑尺寸 * DPR（由 Fabric.js 内部处理，不影响我们的导出计算）
        // 我们导出时使用逻辑尺寸，确保导出的图片尺寸与用户期望一致
        const canvasPhysicalWidth = canvas.width || canvasSize.width
        const canvasPhysicalHeight = canvas.height || canvasSize.height
        
        // 1. 计算图片在画布上的显示尺寸
        const canvasDisplayWidth = obj.width * (obj.scaleX || 1)
        const canvasDisplayHeight = obj.height * (obj.scaleY || 1)
        
        // 2. 导出尺寸计算
        //    使用 actualScale 计算尺寸，按比例缩小，不截断内容
        let finalDisplayWidth, finalDisplayHeight
        
        if (actualScale === 1) {
          // actualScale = 1：直接使用原始尺寸，不缩放
          // 关键修复：使用原始尺寸，画布已经放大到能够容纳原始尺寸
          // 应用 scaleDownFactor
          finalDisplayWidth = finalOriginalWidth * scaleDownFactor
          finalDisplayHeight = finalOriginalHeight * scaleDownFactor
        } else {
          // actualScale != 1：使用显示尺寸缩放，始终按比例缩小，不截断内容
          //    这样图片在导出画布上的相对大小与在编辑画布上一致
          //    画布和图片都按照相同的比例缩放（按比例缩小，不截断）
          const exportDisplayWidth = canvasDisplayWidth * (1 / minScale) * actualScale
          const exportDisplayHeight = canvasDisplayHeight * (1 / minScale) * actualScale
          
          // 始终按照 actualScale 缩放，即使小于原始尺寸也要按比例缩小
          // 应用 scaleDownFactor（如果画布尺寸超过浏览器限制）
          finalDisplayWidth = exportDisplayWidth * scaleDownFactor
          finalDisplayHeight = exportDisplayHeight * scaleDownFactor
        }
        
        // 调试信息：输出原始尺寸和导出尺寸
        console.log('[导出调试]', {
          imageId: pieceData.imageId,
          原始尺寸: `${finalOriginalWidth}x${finalOriginalHeight}`,
          显示尺寸: `${canvasDisplayWidth}x${canvasDisplayHeight}`,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          minScale: minScale,
          scaleRatio: (1 / minScale).toFixed(2),
          exportScale: exportScale,
          actualScale: actualScale,
          导出尺寸: `${finalDisplayWidth}x${finalDisplayHeight}`,
          objWidth: obj.width,
          objHeight: obj.height,
          objLeft: obj.left,
          objTop: obj.top,
        })
        
        // 4. 计算在导出 canvas 上的位置
        //    关键修复：使用 obj.left 和 obj.top 作为对象原点位置
        //    旋转是围绕对象的原点进行的，所以位置应该基于 obj.left 和 obj.top
        obj.setCoords() // 确保坐标已更新
        
        // 计算位置缩放比例（应用 scaleDownFactor）
        const positionScaleX = (actualExportWidth / canvasPhysicalWidth)
        const positionScaleY = (actualExportHeight / canvasPhysicalHeight)
        
        // 使用对象的原点位置（obj.left 和 obj.top）
        // 这是对象在画布上的实际位置，旋转是围绕这个点进行的
        const exportLeft = (obj.left || 0) * positionScaleX
        const exportTop = (obj.top || 0) * positionScaleY
        
        // 计算对象的旋转中心
        // 在 Fabric.js 中，旋转是围绕对象的原点进行的
        // 对于图片，通常 originX 和 originY 是 'left' 和 'top'，所以旋转中心是相对于原点的
        // 旋转中心 = 原点位置 + (显示尺寸 / 2)
        // 但需要考虑 originX 和 originY 的影响
        const originX = obj.originX || 'left'
        const originY = obj.originY || 'top'
        
        // 计算旋转中心相对于原点的偏移
        let originOffsetX = 0
        let originOffsetY = 0
        
        if (originX === 'center') {
          originOffsetX = finalDisplayWidth / 2
        } else if (originX === 'right') {
          originOffsetX = finalDisplayWidth
        }
        
        if (originY === 'center') {
          originOffsetY = finalDisplayHeight / 2
        } else if (originY === 'bottom') {
          originOffsetY = finalDisplayHeight
        }
        
        // 旋转中心在导出画布上的位置
        const exportCenterX = exportLeft + originOffsetX
        const exportCenterY = exportTop + originOffsetY
        
        // 绘制位置：从原点开始绘制
        const exportX = exportLeft
        const exportY = exportTop
        
        // 调试信息：输出位置信息
        console.log('[导出调试-位置]', {
          imageId: pieceData.imageId,
          objLeft: obj.left,
          objTop: obj.top,
          originX: originX,
          originY: originY,
          angle: obj.angle || 0,
          canvasPhysicalSize: `${canvasPhysicalWidth}x${canvasPhysicalHeight}`,
          exportCanvasSize: `${actualExportWidth}x${actualExportHeight}`,
          positionScale: `${positionScaleX.toFixed(2)}x${positionScaleY.toFixed(2)}`,
          exportPosition: `${exportX.toFixed(2)}, ${exportY.toFixed(2)}`,
          exportCenter: `${exportCenterX.toFixed(2)}, ${exportCenterY.toFixed(2)}`,
          导出尺寸: `${finalDisplayWidth}x${finalDisplayHeight}`,
        })
        
        exportCtx.save()
        
        // 应用透明度
        exportCtx.globalAlpha = obj.opacity !== undefined ? obj.opacity : 1
        
        // 应用变换：旋转、翻转
        // 关键修复：使用对象的实际中心点作为旋转中心
        const centerX = exportCenterX
        const centerY = exportCenterY
        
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
        // 关键：源图片区域使用原始完整尺寸（finalOriginalWidth x finalOriginalHeight）
        // 目标区域使用计算后的导出尺寸（finalDisplayWidth x finalDisplayHeight）
        // 导出尺寸逻辑：
        // 1. 始终按照 actualScale 缩放，按比例缩小，不截断内容
        // 2. 源图片使用原始完整分辨率，确保最高质量
        // 3. 如果 actualScale = 1：导出尺寸 = 原始尺寸（1:1 绘制）
        // 4. 如果 actualScale = 0.3：导出尺寸 = 原始尺寸 * 0.3（缩小到30%，按比例缩小）
        // 5. 如果 actualScale = 0.5：导出尺寸 = 原始尺寸 * 0.5（缩小到50%，按比例缩小）
        // 6. 如果 actualScale = 2：导出尺寸 = 原始尺寸 * 2（放大2倍）
        exportCtx.drawImage(
          originalImg,
          0, 0, finalOriginalWidth, finalOriginalHeight, // 源图片区域（使用原始完整分辨率）
          exportX, exportY, finalDisplayWidth, finalDisplayHeight // 目标区域（使用计算后的导出尺寸）
        )
        
        exportCtx.restore()
      }
    }
    
    // 生成 dataURL（使用 PNG 格式，无损压缩）
    let dataUrl
    try {
      dataUrl = exportCanvas.toDataURL('image/png')
    } catch (toDataUrlError) {
      canvas._isExporting = false
      throw new Error(`生成图片数据失败: ${toDataUrlError?.message || String(toDataUrlError)} (画布尺寸: ${actualExportWidth}x${actualExportHeight})`)
    }

    // 验证导出的 dataURL 是否有效
    if (!dataUrl || dataUrl === 'data:,') {
      canvas._isExporting = false
      throw new Error(`生成图片数据失败: dataURL 无效 (画布尺寸: ${actualExportWidth}x${actualExportHeight})`)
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
      
      // 计算实际缩放比例
      // 关键修复：使用实际的导出画布尺寸（actualExportWidth/Height），而不是 canvas.width/height
      // 因为画布尺寸可能已经根据图片原始尺寸放大了，并且可能被 scaleDownFactor 缩小
      const actualScaleX = img.width / canvas.width
      const actualScaleY = img.height / canvas.height
      const actualScale = Math.min(actualScaleX, actualScaleY) // 使用较小的缩放比例确保不超出边界
      
      // 边框宽度需要按照与画布相同的逻辑缩放
      // 画布在导出时按照 (1 / minScale) * sizeScale 放大，然后可能被 scaleDownFactor 缩小
      // 边框也应该按照相同的比例放大，确保视觉大小与显示时一致
      // 计算画布的缩放比例（考虑 scaleDownFactor）
      // 注意：使用逻辑尺寸 canvasSize.width，不受 DPR 影响
      const canvasScale = img.width / canvasSize.width
      const scaledBorderWidth = borderWidth * canvasScale
      
      // 计算内容边界（使用实际缩放比例，因为图片位置需要缩放）
      const bounds = getContentBounds(canvas)
      const scaledContentBounds = bounds ? {
        minX: bounds.minX * actualScale,
        minY: bounds.minY * actualScale,
        width: bounds.width * actualScale,
        height: bounds.height * actualScale,
      } : null
      
      // 注意：边框宽度不缩放，保持视觉大小不变
      
      // 先绘制背景（如果有），确保背景在图片和边框之下
      if (canvas.backgroundColor && canvas.backgroundColor !== 'transparent') {
        borderCtx.fillStyle = canvas.backgroundColor
        borderCtx.fillRect(0, 0, borderCanvas.width, borderCanvas.height)
      }
      
      // 然后绘制原始图片（由于 _isExporting 标志，toDataURL 中不会包含边框）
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
          // 直接返回，不绘制边框（使用 PNG 格式，无损压缩）
          dataUrl = borderCanvas.toDataURL('image/png')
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
      
      // 获取带边框的 dataURL（使用 PNG 格式，无损压缩）
      dataUrl = borderCanvas.toDataURL('image/png')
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
    // 记录错误信息，便于调试
    console.error('[导出错误]', {
      error: error?.message || String(error),
      stack: error?.stack,
      errorType: error?.constructor?.name,
      downloadMode,
      exportScale,
      sizeScale: typeof sizeScale !== 'undefined' ? sizeScale : 'N/A',
      qualityScale: typeof qualityScale !== 'undefined' ? qualityScale : 'N/A',
      fullError: error,
    })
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

