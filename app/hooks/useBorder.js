import { useRef, useEffect } from "react"
import { loadFabric } from "../utils/fabricLoader"

/**
 * 边框管理 Hook（自定义绘制版 - 极致性能）
 * 使用自定义绘制方式，完全控制边框渲染，避免 stroke 扩展问题
 * 性能最优，零 GC 压力，支持完美像素对齐
 * 
 * @param {Object} params - 参数对象
 * @param {React.RefObject} params.fabricCanvasRef - Fabric.js canvas 实例的 ref
 * @param {number} params.borderWidth - 边框大小（0-50px）
 * @param {string} params.borderColor - 边框颜色
 * @param {string} params.borderPosition - 边框位置：'canvas' | 'content' - 画布边界 | 图片区域边界
 * @param {Array} params.images - 图片数组（用于计算内容区域，已废弃，通过 canvas.getObjects() 获取）
 * @param {boolean} params.isCanvasReady - 画布是否已初始化
 * @param {boolean} params.unrestrictedRatio - 是否不限制画布比例
 */
export function useBorder({
  fabricCanvasRef,
  borderWidth = 0,
  borderColor = '#d1d5db', // 默认浅灰色
  borderPosition = 'content', // 边框位置：'canvas' | 'content'
  images = [], // 保留参数以兼容，但不再使用
  isCanvasReady = false,
  unrestrictedRatio = false,
}) {
  // 不再需要对象引用，直接在画布级别绘制
  // 内容区域边界缓存
  const contentBoundsRef = useRef(null)
  // 防止循环更新的标志
  const isUpdatingRef = useRef(false)
  // 保存最新的 borderPosition 和 unrestrictedRatio，确保 drawBorder 使用最新值
  const borderPositionRef = useRef(borderPosition)
  const unrestrictedRatioRef = useRef(unrestrictedRatio)
  const borderWidthRef = useRef(borderWidth)
  const borderColorRef = useRef(borderColor)
  
  // 实时更新 ref 值
  useEffect(() => {
    borderPositionRef.current = borderPosition
    unrestrictedRatioRef.current = unrestrictedRatio
    borderWidthRef.current = borderWidth
    borderColorRef.current = borderColor
    
    
    // 当 borderPosition 或 unrestrictedRatio 变化时，强制触发重绘
    const canvas = fabricCanvasRef.current
    if (canvas && isCanvasReady) {
      canvas.requestRenderAll()
    }
  }, [borderPosition, unrestrictedRatio, borderWidth, borderColor, fabricCanvasRef, isCanvasReady])

  /**
   * 获取内容区域边界（简化版，实时计算）
   * @param {fabric.Canvas} canvas - Fabric.js canvas 实例
   * @returns {Object|null} 边界对象 { minX, minY, maxX, maxY, width, height } 或 null
   */
  const getContentBounds = (canvas) => {
    const allObjects = canvas.getObjects()
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    let hasImages = false

    allObjects.forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        hasImages = true
        // 更新坐标，确保边界框计算准确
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

  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !isCanvasReady) return

    let rafId = null

    /**
     * 在画布级别绘制边框（使用 before:render 事件，确保在对象和控制点之前绘制，避免遮挡控制点）
     */
    const drawBorder = (ctx) => {
      // 使用 ref 获取最新的值，确保始终使用最新的 borderPosition 和 unrestrictedRatio
      const currentBorderWidth = borderWidthRef.current
      const currentBorderPosition = borderPositionRef.current
      const currentUnrestrictedRatio = unrestrictedRatioRef.current
      const currentBorderColor = borderColorRef.current
      
      if (currentBorderWidth <= 0) return

      // 计算边框位置（使用最新的值，确保逻辑正确）
      // 优先级：如果用户明确设置了 borderPosition = 'canvas'，始终使用画布边界（最高优先级）
      // 否则，如果 unrestrictedRatio 为 true，使用 'content'
      // 否则使用用户设置的 borderPosition
      let effectiveBorderPosition
      
      // 最高优先级：用户明确要求使用画布边界
      if (currentBorderPosition === 'canvas') {
        effectiveBorderPosition = 'canvas'
      } 
      // 第二优先级：不限制比例时，使用图片边界
      else if (currentUnrestrictedRatio) {
        effectiveBorderPosition = 'content'
      } 
      // 默认：使用用户设置的 borderPosition
      else {
        effectiveBorderPosition = currentBorderPosition || 'canvas' // 默认使用画布边界
      }
      
      
      let x, y, w, h
      
      // 确保逻辑清晰：只处理有效的 borderPosition 值
      if (effectiveBorderPosition !== 'canvas' && effectiveBorderPosition !== 'content') {
        // 无效的 borderPosition 值，不绘制
        console.warn('[useBorder] 无效的 borderPosition:', effectiveBorderPosition)
        return
      }

      if (effectiveBorderPosition === 'content') {
        // 按图片区域：计算所有图片的边界
        const bounds = getContentBounds(canvas)
        
        if (!bounds || bounds.width === 0 || bounds.height === 0) {
          return // 没有图片，不绘制边框
        }

        // 边框外边缘紧贴图片边界
        const padding = currentBorderWidth
        x = bounds.minX - padding
        y = bounds.minY - padding
        w = bounds.width + padding * 2
        h = bounds.height + padding * 2

        // 限制比例模式：确保不超出画布边界
        if (!currentUnrestrictedRatio && currentBorderWidth > 0) {
          const canvasWidth = canvas.width
          const canvasHeight = canvas.height

          // 限制在画布范围内
          if (x < 0) {
            w += x
            x = 0
          }
          if (y < 0) {
            h += y
            y = 0
          }
          if (x + w > canvasWidth) {
            w = canvasWidth - x
          }
          if (y + h > canvasHeight) {
            h = canvasHeight - y
          }

          // 确保尺寸有效
          w = Math.max(0, w)
          h = Math.max(0, h)
        }
      } else if (effectiveBorderPosition === 'canvas') {
        // 按画布尺寸：使用整个画布
        const canvasWidth = canvas.width || 0
        const canvasHeight = canvas.height || 0
        
        // 检查画布尺寸是否有效
        if (canvasWidth <= 0 || canvasHeight <= 0) {
          return // 画布尺寸无效，不绘制边框
        }
        
        // 边框外边缘紧贴画布边界
        // 由于 stroke 会向内外各扩展 borderWidth，所以边框矩形的内边缘应该在画布边界向内 borderWidth
        const padding = currentBorderWidth
        x = padding
        y = padding
        w = Math.max(0, canvasWidth - padding * 2)
        h = Math.max(0, canvasHeight - padding * 2)
        
        // 如果边框太大（超过画布尺寸的一半），至少显示一个最小边框
        if (w <= 0 && currentBorderWidth > 0) {
          w = 1
          x = Math.max(0, (canvasWidth - w) / 2)
        }
        if (h <= 0 && currentBorderWidth > 0) {
          h = 1
          y = Math.max(0, (canvasHeight - h) / 2)
        }
        
      } else {
        // 未知的 borderPosition 值，不绘制
        console.warn('[useBorder] 未知的 borderPosition:', effectiveBorderPosition)
        return
      }

      // 最终检查：确保尺寸有效
      if (w <= 0 || h <= 0) return

      // 保存当前状态
      ctx.save()
      
      // 重置变换矩阵，使用绝对坐标（画布坐标系统）
      // 在 before:render 中，我们需要重置变换以确保坐标正确
      const vpt = canvas.viewportTransform
      if (vpt && (vpt[4] !== 0 || vpt[5] !== 0)) {
        // 如果有平移，需要调整坐标
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        // 注意：viewportTransform 的平移已经在画布坐标中，我们直接使用即可
      }
      
      // 设置边框样式
      ctx.strokeStyle = currentBorderColor
      ctx.lineWidth = currentBorderWidth * 2 // 总宽度，向内外各扩展 borderWidth
      ctx.lineJoin = 'miter'
      ctx.lineCap = 'butt'
      
      // 像素对齐（避免模糊）
      // 使用 0.5 偏移技巧，确保 stroke 在像素边界上
      const alignedX = Math.round(x) + 0.5
      const alignedY = Math.round(y) + 0.5
      const alignedW = Math.max(0, Math.round(w) - 1)
      const alignedH = Math.max(0, Math.round(h) - 1)

      // 绘制边框（使用 strokeRect，它会自动处理 stroke 的扩展）
      ctx.beginPath()
      ctx.rect(alignedX, alignedY, alignedW, alignedH)
      ctx.stroke()
      
      ctx.restore()
    }

    /**
     * 统一调度函数：触发重绘
     */
    const scheduleUpdate = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
      }
      rafId = requestAnimationFrame(() => {
        rafId = null
        canvas.requestRenderAll()
      })
    }

    // 统一的事件处理函数
    const handleCanvasChange = (e) => {
      // 防止循环更新
      if (isUpdatingRef.current) {
        return
      }
      // 清除内容边界缓存，强制重新计算
      contentBoundsRef.current = null
      // 使用防抖，避免频繁触发
      scheduleUpdate()
    }
    
    // 节流函数，避免过于频繁的更新
    let lastUpdateTime = 0
    const throttledScheduleUpdate = () => {
      const now = Date.now()
      if (now - lastUpdateTime > 16) { // 约 60fps
        lastUpdateTime = now
        scheduleUpdate()
      }
    }

    // 监听画布的 before:render 事件，在画布级别绘制边框
    // 使用 before:render 确保边框在对象和控制点之前绘制，避免遮挡控制点
    // 注意：背景会在 before:render 之前绘制，所以边框不会被背景遮挡
    const beforeRenderHandler = (opt) => {
      // 检查是否在导出中（通过 canvas 上的标志）
      // 如果在导出中，跳过边框绘制，避免重复绘制
      if (canvas._isExporting) {
        return
      }
      
      // 每次渲染时都使用最新的 borderWidth、borderPosition 和 unrestrictedRatio
      // 这些值来自 ref，确保始终使用最新值
      const currentBorderWidth = borderWidthRef.current
      if (currentBorderWidth > 0 && canvas) {
        try {
          const ctx = opt.ctx
          // 在画布渲染前绘制边框（这样边框会在对象和控制点之前，不会遮挡控制点）
          drawBorder(ctx)
        } catch (err) {
          console.error('[useBorder] Error drawing border:', err)
        }
      }
    }
    
    canvas.on('before:render', beforeRenderHandler)

    // 监听必要的事件（使用节流版本，避免过于频繁的更新）
    canvas.on('object:modified', handleCanvasChange)
    canvas.on('object:moving', throttledScheduleUpdate) // 拖动中使用节流版本
    canvas.on('object:added', handleCanvasChange)
    canvas.on('object:removed', handleCanvasChange)
    canvas.on('selection:cleared', handleCanvasChange)
    canvas.on('selection:created', handleCanvasChange)
    canvas.on('selection:updated', handleCanvasChange)
    
    // 初始渲染
    scheduleUpdate()

    // 监听画布尺寸变化
    let resizeObserver = null
    if (canvas.lowerCanvasEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        // 防止循环更新
        if (isUpdatingRef.current) {
          return
        }
        scheduleUpdate()
      })
      resizeObserver.observe(canvas.lowerCanvasEl)
    }

    // 清理函数
    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }

      canvas.off('before:render', beforeRenderHandler)
      canvas.off('object:modified', handleCanvasChange)
      canvas.off('object:moving', handleCanvasChange)
      canvas.off('object:added', handleCanvasChange)
      canvas.off('object:removed', handleCanvasChange)
      canvas.off('selection:cleared', handleCanvasChange)
      canvas.off('selection:created', handleCanvasChange)
      canvas.off('selection:updated', handleCanvasChange)

      if (resizeObserver) {
        resizeObserver.disconnect()
      }
    }
  }, [
    fabricCanvasRef,
    borderWidth,
    borderColor,
    borderPosition,
    isCanvasReady,
    unrestrictedRatio,
  ])

  // 返回刷新方法（可选）
  return {
    refreshBorder: () => {
      const canvas = fabricCanvasRef.current
      if (canvas) {
        // 清除缓存，强制重新计算
        contentBoundsRef.current = null
        canvas.requestRenderAll()
      }
    },
  }
}
