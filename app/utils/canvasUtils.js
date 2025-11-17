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
 * @returns {string|null} 导出的图片 dataURL 或 null
 */
export function exportHighResImage({
  canvas,
  getCanvasSize,
  backgroundImageRef,
  backgroundImageScale,
  backgroundImageOpacity,
  multiplier = 4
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

    // 禁用对象缓存以确保导出清晰
    canvas.getObjects().forEach((obj) => {
      if (obj && typeof obj.set === 'function') {
        obj.set('objectCaching', false)
      }
    })

    // 保存画布原始设置
    const originalClipPath = canvas.clipPath
    const originalClipToCanvas = canvas.clipToCanvas

    // 启用画布裁剪，确保只导出画布边界内的内容
    canvas.clipToCanvas = true

    // 同时设置 clipPath 作为双重保险（使用实际画布尺寸）
    canvas.clipPath = new fabric.Rect({
      left: 0,
      top: 0,
      width: canvas.width,
      height: canvas.height,
      absolutePositioned: true,
    })

    canvas.renderAll()

    // 导出画布内容（clipToCanvas 和 clipPath 都会生效）
    const dataUrl = canvas.toDataURL({
      format: 'png',
      multiplier: multiplier,
      quality: 1,
      enableRetinaScaling: true,
    })

    // 恢复画布原始设置
    canvas.clipPath = originalClipPath
    canvas.clipToCanvas = originalClipToCanvas
    canvas.renderAll()

    return dataUrl
  } catch (error) {
    console.error("Error during export:", error)
    return null
  }
}

