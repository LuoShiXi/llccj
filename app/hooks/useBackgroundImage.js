import { useRef, useEffect } from "react"
import * as fabric from "fabric"

/**
 * 背景图片管理 Hook
 * @param {Object} params - 参数对象
 * @param {React.RefObject} params.fabricCanvasRef - Fabric.js canvas 实例的 ref
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {string} params.backgroundImage - 背景图片URL
 * @param {string} params.backgroundColor - 背景颜色
 * @param {number} params.backgroundImageScale - 背景图片缩放比例
 * @param {number} params.backgroundImageOpacity - 背景图片透明度
 * @param {string} params.aspectRatio - 画布比例
 * @returns {Object} { backgroundImageRef }
 */
export function useBackgroundImage({
  fabricCanvasRef,
  getCanvasSize,
  backgroundImage,
  backgroundColor,
  backgroundImageScale,
  backgroundImageOpacity,
  aspectRatio,
}) {
  const backgroundImageRef = useRef(null)

  // 处理背景图片变化的副作用 - 固定比例填充画布
  useEffect(() => {
    const canvas = fabricCanvasRef?.current
    if (!canvas) return

    // 移除旧的背景图片
    if (backgroundImageRef.current) {
      canvas.backgroundImage = null
      backgroundImageRef.current = null
      canvas.renderAll()
    }

    // 如果有新的背景图片，加载并设置为背景
    if (backgroundImage) {
      // 先设置背景为透明，这样背景图片才能显示
      canvas.backgroundColor = null

      // 在 canvas 初始化完成后调用
      fabric.FabricImage.fromURL(backgroundImage, { crossOrigin: "anonymous" })
        .then((img) => {
          if (!img || !canvas) return

          const canvasSize = getCanvasSize()

          // 计算基础缩放比例以实现 cover 效果（覆盖整个画布）
          const baseScale = Math.max(canvasSize.width / img.width, canvasSize.height / img.height)
          
          // 应用用户设置的缩放比例
          const finalScale = baseScale * backgroundImageScale
          
          // 保存原始尺寸，用于后续缩放计算
          img.set({
            originalWidth: img.width,
            originalHeight: img.height,
          })

          // 设置图片属性：居中并缩放，应用透明度
          img.set({
            scaleX: finalScale,
            scaleY: finalScale,
            left: canvasSize.width / 2,
            top: canvasSize.height / 2,
            originX: 'center',
            originY: 'center',
            opacity: backgroundImageOpacity,
            selectable: false,
            evented: false,
          })

          // 直接设置 backgroundImage 属性（fabric.js v6 的正确方法）
          canvas.backgroundImage = img
          canvas.renderAll()

          backgroundImageRef.current = img
        })
        .catch((err) => {
          console.error("Failed to load background image:", err)
        })
    } else {
      // 如果没有背景图片，更新背景颜色
      // 保存当前画布上的所有对象数量
      const objectsCount = canvas.getObjects().length
      
      let bgColor = backgroundColor
      if (bgColor === "transparent") {
        bgColor = null
      } else if (!bgColor) {
        bgColor = "#f8fafc"
      }
      
      // 检查背景颜色是否真的变化了
      if (canvas.backgroundColor !== bgColor) {
        canvas.backgroundColor = bgColor
        
        // 确保所有对象仍然在画布上（防止意外丢失）
        requestAnimationFrame(() => {
          const objectsAfter = canvas.getObjects()
          if (objectsAfter.length < objectsCount) {
            console.warn('[useBackgroundImage] 检测到对象丢失，对象数量从', objectsCount, '减少到', objectsAfter.length)
          }
          canvas.renderAll()
        })
      } else {
        canvas.renderAll()
      }
    }
  }, [fabricCanvasRef, backgroundImage, backgroundColor, getCanvasSize, backgroundImageScale, backgroundImageOpacity, aspectRatio])

  // 当背景图缩放或透明度变化时，更新已存在的背景图
  useEffect(() => {
    const canvas = fabricCanvasRef?.current
    if (!canvas || !backgroundImageRef.current || !backgroundImage) return

    const img = backgroundImageRef.current
    const canvasSize = getCanvasSize()

    // 获取原始图片尺寸（如果已缩放，需要除以当前缩放比例）
    const originalWidth = img.get('originalWidth') || img.width / (img.scaleX || 1)
    const originalHeight = img.get('originalHeight') || img.height / (img.scaleY || 1)

    // 重新计算缩放比例
    const baseScale = Math.max(canvasSize.width / originalWidth, canvasSize.height / originalHeight)
    const finalScale = baseScale * backgroundImageScale

    // 更新背景图的缩放和透明度
    img.set({
      scaleX: finalScale,
      scaleY: finalScale,
      opacity: backgroundImageOpacity,
    })

    canvas.renderAll()
  }, [fabricCanvasRef, backgroundImageScale, backgroundImageOpacity, aspectRatio, backgroundImage, getCanvasSize])

  // 处理背景颜色变化的副作用（当没有背景图片时）
  useEffect(() => {
    const canvas = fabricCanvasRef?.current
    if (!canvas || backgroundImage) return // 如果有背景图片，不更新背景颜色

    // 保存当前画布上的所有对象
    const existingObjects = canvas.getObjects()
    const objectsCount = existingObjects.length

    let bgColor = backgroundColor
    if (bgColor === "transparent") {
      bgColor = null
    } else if (!bgColor) {
      bgColor = "#f8fafc"
    }
    
    // 检查背景颜色是否真的变化了
    if (canvas.backgroundColor === bgColor) {
      return // 没有变化，不需要更新
    }
    
    // 如果是 RGB 格式或其他颜色格式，保持不变
    canvas.backgroundColor = bgColor
    
    // 确保所有对象仍然在画布上（防止意外丢失）
    requestAnimationFrame(() => {
      const objectsAfter = canvas.getObjects()
      if (objectsAfter.length < objectsCount) {
        console.warn('[useBackgroundImage] 检测到对象丢失，尝试恢复')
        // 这里应该由 useCanvas 或 useImageManagement 来处理对象恢复
        // 我们只负责更新背景颜色
      }
      canvas.renderAll()
    })
  }, [fabricCanvasRef, backgroundColor, backgroundImage])

  return { backgroundImageRef }
}

