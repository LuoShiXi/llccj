import { useRef, useEffect } from "react"
import { loadFabric } from "../utils/fabricLoader"

/**
 * 边框管理 Hook
 * @param {Object} params - 参数对象
 * @param {React.RefObject} params.fabricCanvasRef - Fabric.js canvas 实例的 ref
 * @param {number} params.borderWidth - 边框大小（0-50px）
 * @param {string} params.borderColor - 边框颜色
 * @param {string} params.borderPosition - 边框位置：'canvas' | 'content' - 画布边界 | 图片区域边界
 * @param {Array} params.images - 图片数组（用于计算内容区域）
 * @param {boolean} params.isCanvasReady - 画布是否已初始化
 * @param {boolean} params.unrestrictedRatio - 是否不限制画布比例
 */
export function useBorder({
  fabricCanvasRef,
  borderWidth = 0,
  borderColor = '#d1d5db', // 默认浅灰色
  borderPosition = 'canvas', // 边框位置：'canvas' | 'content'
  images = [],
  isCanvasReady = false,
  unrestrictedRatio = false,
}) {
  // 边框对象引用（使用矩形或四条线）
  const borderRectRef = useRef(null)
  const borderLinesRef = useRef({
    top: null,
    right: null,
    bottom: null,
    left: null,
  })
  const borderCornersRef = useRef({
    topLeft: null,
    topRight: null,
    bottomLeft: null,
    bottomRight: null,
  })

  // 使用 ref 跟踪上一次的画布尺寸，用于检测尺寸变化
  const prevCanvasSizeRef = useRef({ width: 0, height: 0 })

  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !isCanvasReady) return

    // 使用 requestAnimationFrame 做节流，让更新更丝滑
    let rafId = null
    // 拖动时的节流定时器（使用更长的延迟以减少卡顿）
    let dragThrottleTimer = null
    // 跟踪是否正在拖动
    let isDragging = false

    const updateBorder = async () => {
      if (!canvas) return

      // 如果边框大小为0，移除边框
      if (borderWidth <= 0) {
        const rect = borderRectRef.current
        const lines = borderLinesRef.current
        const corners = borderCornersRef.current
        if (rect) {
          canvas.remove(rect)
          borderRectRef.current = null
        }
        if (lines.top) {
          canvas.remove(lines.top)
          canvas.remove(lines.right)
          canvas.remove(lines.bottom)
          canvas.remove(lines.left)
          lines.top = null
          lines.right = null
          lines.bottom = null
          lines.left = null
        }
        if (corners.topLeft) {
          canvas.remove(corners.topLeft)
          canvas.remove(corners.topRight)
          canvas.remove(corners.bottomLeft)
          canvas.remove(corners.bottomRight)
          corners.topLeft = null
          corners.topRight = null
          corners.bottomLeft = null
          corners.bottomRight = null
        }
        canvas.renderAll()
        return
      }

      // 确保 fabric 已加载
      const fabric = await loadFabric()

      // 不限制比例时，边框仅绘制在图片区域
      // 否则使用borderPosition参数
      const effectiveBorderPosition = unrestrictedRatio ? 'content' : borderPosition
      
      // 计算边框位置和尺寸
      let borderX = 0, borderY = 0, borderWidth_px = 0, borderHeight_px = 0

      if (effectiveBorderPosition === 'content') {
        // 按图片区域：计算所有图片的边界
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
        let hasImages = false

        // 强制更新所有对象的坐标，确保在拖动时获取最新位置
        canvas.getObjects().forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            hasImages = true
            // 强制更新坐标，确保获取最新的位置（特别是在拖动过程中）
            // 在 object:moving 事件中，对象位置可能还在更新，所以需要强制刷新坐标
            obj.setCoords()
            const bounds = obj.getBoundingRect()
            minX = Math.min(minX, bounds.left)
            minY = Math.min(minY, bounds.top)
            maxX = Math.max(maxX, bounds.left + bounds.width)
            maxY = Math.max(maxY, bounds.top + bounds.height)
          }
        })

        if (!hasImages) {
          // 没有图片，不显示边框
          const rect = borderRectRef.current
          const lines = borderLinesRef.current
          const corners = borderCornersRef.current
          if (rect) {
            canvas.remove(rect)
            borderRectRef.current = null
          }
          if (lines.top) {
            canvas.remove(lines.top)
            canvas.remove(lines.right)
            canvas.remove(lines.bottom)
            canvas.remove(lines.left)
            lines.top = null
            lines.right = null
            lines.bottom = null
            lines.left = null
          }
          if (corners.topLeft) {
            canvas.remove(corners.topLeft)
            canvas.remove(corners.topRight)
            canvas.remove(corners.bottomLeft)
            canvas.remove(corners.bottomRight)
            corners.topLeft = null
            corners.topRight = null
            corners.bottomLeft = null
            corners.bottomRight = null
          }
          canvas.renderAll()
          return
        }

        // 有图片，使用图片边界
        borderX = minX
        borderY = minY
        borderWidth_px = maxX - minX
        borderHeight_px = maxY - minY
        
        // 限制比例模式：确保图片边界+边框大小不超出画布边界
        // 分别计算上下左右边界（精确计算）
        if (!unrestrictedRatio && borderWidth > 0) {
          const canvasWidth = canvas.width
          const canvasHeight = canvas.height
          
          // 左边界：图片左边界 - 边框宽度应该 >= 0
          // 如果超出，调整边框起始位置，但保持图片边界不变
          const leftBorderStart = borderX - borderWidth
          if (leftBorderStart < 0) {
            // 边框需要向内收缩，但图片边界不变
            const adjustX = -leftBorderStart
            borderX = borderX + adjustX
            borderWidth_px = Math.max(0, borderWidth_px - adjustX)
          }
          
          // 右边界：图片右边界 + 边框宽度应该 <= canvas.width
          const rightBorderEnd = maxX + borderWidth
          if (rightBorderEnd > canvasWidth) {
            // 边框需要向内收缩
            const adjustX = rightBorderEnd - canvasWidth
            borderWidth_px = Math.max(0, borderWidth_px - adjustX)
          }
          
          // 上边界：图片上边界 - 边框宽度应该 >= 0
          const topBorderStart = borderY - borderWidth
          if (topBorderStart < 0) {
            // 边框需要向内收缩，但图片边界不变
            const adjustY = -topBorderStart
            borderY = borderY + adjustY
            borderHeight_px = Math.max(0, borderHeight_px - adjustY)
          }
          
          // 下边界：图片下边界 + 边框宽度应该 <= canvas.height
          const bottomBorderEnd = maxY + borderWidth
          if (bottomBorderEnd > canvasHeight) {
            // 边框需要向内收缩
            const adjustY = bottomBorderEnd - canvasHeight
            borderHeight_px = Math.max(0, borderHeight_px - adjustY)
          }
        }
      } else {
        // 按画布尺寸：使用整个画布
        borderX = 0
        borderY = 0
        borderWidth_px = canvas.width
        borderHeight_px = canvas.height
      }

      // 根据边框位置选择不同的绘制方式
      if (effectiveBorderPosition === 'content') {
        // 图片区域模式：使用四条线分别处理上下左右，向外绘制，确保四个角完整
        const lines = borderLinesRef.current
        const halfStroke = borderWidth / 2

        // 如果矩形已存在，先移除（如果之前是矩形模式）
        if (borderRectRef.current) {
          canvas.remove(borderRectRef.current)
          borderRectRef.current = null
        }

        // 如果线条已存在，先移除再重新创建，确保更新生效
        const corners = borderCornersRef.current
        if (lines.top) {
          canvas.remove(lines.top)
          lines.top = null
        }
        if (lines.bottom) {
          canvas.remove(lines.bottom)
          lines.bottom = null
        }
        if (lines.left) {
          canvas.remove(lines.left)
          lines.left = null
        }
        if (lines.right) {
          canvas.remove(lines.right)
          lines.right = null
        }
        // 移除角部矩形
        if (corners.topLeft) {
          canvas.remove(corners.topLeft)
          canvas.remove(corners.topRight)
          canvas.remove(corners.bottomLeft)
          canvas.remove(corners.bottomRight)
          corners.topLeft = null
          corners.topRight = null
          corners.bottomLeft = null
          corners.bottomRight = null
        }

        // 上边框：从图片上边界向上绘制（向外）
        // 线条中心在 borderY - halfStroke，这样 stroke 内边缘对齐 borderY
        // 线条延伸到角部外侧，确保角部完整
        lines.top = new fabric.Line(
          [borderX - borderWidth, borderY - halfStroke, borderX + borderWidth_px + borderWidth, borderY - halfStroke],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.top)

        // 下边框：从图片下边界向下绘制（向外）
        // 线条中心在 borderY + borderHeight_px + halfStroke，这样 stroke 内边缘对齐 borderY + borderHeight_px
        // 线条延伸到角部外侧，确保角部完整
        lines.bottom = new fabric.Line(
          [borderX - borderWidth, borderY + borderHeight_px + halfStroke, borderX + borderWidth_px + borderWidth, borderY + borderHeight_px + halfStroke],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.bottom)

        // 左边框：从图片左边界向左绘制（向外）
        // 线条中心在 borderX - halfStroke，这样 stroke 内边缘对齐 borderX
        // 线条延伸到角部外侧，确保角部完整
        lines.left = new fabric.Line(
          [borderX - halfStroke, borderY - borderWidth, borderX - halfStroke, borderY + borderHeight_px + borderWidth],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.left)

        // 右边框：从图片右边界向右绘制（向外）
        // 线条中心在 borderX + borderWidth_px + halfStroke，这样 stroke 内边缘对齐 borderX + borderWidth_px
        // 线条延伸到角部外侧，确保角部完整
        lines.right = new fabric.Line(
          [borderX + borderWidth_px + halfStroke, borderY - borderWidth, borderX + borderWidth_px + halfStroke, borderY + borderHeight_px + borderWidth],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.right)

        // 添加四个角部矩形，确保角部完整
        // 左上角
        corners.topLeft = new fabric.Rect({
          left: borderX - borderWidth,
          top: borderY - borderWidth,
          width: borderWidth,
          height: borderWidth,
          fill: borderColor,
          selectable: false,
          evented: false,
          excludeFromExport: false,
          objectCaching: false,
        })
        canvas.add(corners.topLeft)

        // 右上角
        corners.topRight = new fabric.Rect({
          left: borderX + borderWidth_px,
          top: borderY - borderWidth,
          width: borderWidth,
          height: borderWidth,
          fill: borderColor,
          selectable: false,
          evented: false,
          excludeFromExport: false,
          objectCaching: false,
        })
        canvas.add(corners.topRight)

        // 左下角
        corners.bottomLeft = new fabric.Rect({
          left: borderX - borderWidth,
          top: borderY + borderHeight_px,
          width: borderWidth,
          height: borderWidth,
          fill: borderColor,
          selectable: false,
          evented: false,
          excludeFromExport: false,
          objectCaching: false,
        })
        canvas.add(corners.bottomLeft)

        // 右下角
        corners.bottomRight = new fabric.Rect({
          left: borderX + borderWidth_px,
          top: borderY + borderHeight_px,
          width: borderWidth,
          height: borderWidth,
          fill: borderColor,
          selectable: false,
          evented: false,
          excludeFromExport: false,
          objectCaching: false,
        })
        canvas.add(corners.bottomRight)

        // 确保所有边框线和角部在最上层
        if (lines.top) canvas.bringObjectToFront(lines.top)
        if (lines.right) canvas.bringObjectToFront(lines.right)
        if (lines.bottom) canvas.bringObjectToFront(lines.bottom)
        if (lines.left) canvas.bringObjectToFront(lines.left)
        if (corners.topLeft) canvas.bringObjectToFront(corners.topLeft)
        if (corners.topRight) canvas.bringObjectToFront(corners.topRight)
        if (corners.bottomLeft) canvas.bringObjectToFront(corners.bottomLeft)
        if (corners.bottomRight) canvas.bringObjectToFront(corners.bottomRight)
        
        // 强制清除所有线条和角部的缓存
        if (lines.top) {
          lines.top.dirty = true
          if (lines.top._cacheCanvas) lines.top._cacheCanvas = null
        }
        if (lines.right) {
          lines.right.dirty = true
          if (lines.right._cacheCanvas) lines.right._cacheCanvas = null
        }
        if (lines.bottom) {
          lines.bottom.dirty = true
          if (lines.bottom._cacheCanvas) lines.bottom._cacheCanvas = null
        }
        if (lines.left) {
          lines.left.dirty = true
          if (lines.left._cacheCanvas) lines.left._cacheCanvas = null
        }
        if (corners.topLeft) {
          corners.topLeft.dirty = true
          if (corners.topLeft._cacheCanvas) corners.topLeft._cacheCanvas = null
        }
        if (corners.topRight) {
          corners.topRight.dirty = true
          if (corners.topRight._cacheCanvas) corners.topRight._cacheCanvas = null
        }
        if (corners.bottomLeft) {
          corners.bottomLeft.dirty = true
          if (corners.bottomLeft._cacheCanvas) corners.bottomLeft._cacheCanvas = null
        }
        if (corners.bottomRight) {
          corners.bottomRight.dirty = true
          if (corners.bottomRight._cacheCanvas) corners.bottomRight._cacheCanvas = null
        }
      } else {
        // 画布模式：使用四条线绘制边框，绘制在画布边界上（不超出边界）
        const lines = borderLinesRef.current
        const halfStroke = borderWidth / 2

        // 如果矩形已存在，先移除（如果之前是图片区域模式）
        if (borderRectRef.current) {
          canvas.remove(borderRectRef.current)
          borderRectRef.current = null
        }

        // 如果线条已存在，先移除再重新创建，确保更新生效
        if (lines.top) {
          canvas.remove(lines.top)
          lines.top = null
        }
        if (lines.bottom) {
          canvas.remove(lines.bottom)
          lines.bottom = null
        }
        if (lines.left) {
          canvas.remove(lines.left)
          lines.left = null
        }
        if (lines.right) {
          canvas.remove(lines.right)
          lines.right = null
        }
        
        // 移除角部矩形（如果从图片区域模式切换过来，确保角部被移除）
        const corners = borderCornersRef.current
        if (corners.topLeft) {
          canvas.remove(corners.topLeft)
          corners.topLeft = null
        }
        if (corners.topRight) {
          canvas.remove(corners.topRight)
          corners.topRight = null
        }
        if (corners.bottomLeft) {
          canvas.remove(corners.bottomLeft)
          corners.bottomLeft = null
        }
        if (corners.bottomRight) {
          canvas.remove(corners.bottomRight)
          corners.bottomRight = null
        }

        // 上边框：绘制在画布顶部边界上（向内）
        lines.top = new fabric.Line(
          [borderX, borderY + halfStroke, borderX + borderWidth_px, borderY + halfStroke],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.top)

        // 下边框：绘制在画布底部边界上（向内）
        lines.bottom = new fabric.Line(
          [borderX, borderY + borderHeight_px - halfStroke, borderX + borderWidth_px, borderY + borderHeight_px - halfStroke],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.bottom)

        // 左边框：绘制在画布左侧边界上（向内）
        lines.left = new fabric.Line(
          [borderX + halfStroke, borderY, borderX + halfStroke, borderY + borderHeight_px],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.left)

        // 右边框：绘制在画布右侧边界上（向内）
        lines.right = new fabric.Line(
          [borderX + borderWidth_px - halfStroke, borderY, borderX + borderWidth_px - halfStroke, borderY + borderHeight_px],
          {
            stroke: borderColor,
            strokeWidth: borderWidth,
            selectable: false,
            evented: false,
            excludeFromExport: false,
            objectCaching: false,
          }
        )
        canvas.add(lines.right)

        // 确保所有边框线在最上层
        if (lines.top) canvas.bringObjectToFront(lines.top)
        if (lines.right) canvas.bringObjectToFront(lines.right)
        if (lines.bottom) canvas.bringObjectToFront(lines.bottom)
        if (lines.left) canvas.bringObjectToFront(lines.left)
        
        // 强制清除所有线条的缓存
        if (lines.top) {
          lines.top.dirty = true
          if (lines.top._cacheCanvas) lines.top._cacheCanvas = null
        }
        if (lines.right) {
          lines.right.dirty = true
          if (lines.right._cacheCanvas) lines.right._cacheCanvas = null
        }
        if (lines.bottom) {
          lines.bottom.dirty = true
          if (lines.bottom._cacheCanvas) lines.bottom._cacheCanvas = null
        }
        if (lines.left) {
          lines.left.dirty = true
          if (lines.left._cacheCanvas) lines.left._cacheCanvas = null
        }
      }
      
      // 强制重新渲染，确保边框大小和颜色变化时立即生效
      canvas.renderAll()
      
      // 更新画布尺寸引用，用于检测尺寸变化
      prevCanvasSizeRef.current = {
        width: canvas.width,
        height: canvas.height
      }
    }

    // 统一调度函数：在下一帧更新边框
    // 改进：如果已有待处理的更新，取消它并重新调度，确保使用最新的状态
    const scheduleUpdate = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      rafId = requestAnimationFrame(() => {
        rafId = null
        updateBorder().catch(err => {
          console.error('Error updating border:', err)
        })
      })
    }
    
    // 拖动时的节流更新函数：使用延迟（约66ms）以减少卡顿
    // 在性能有限的服务器上，可以进一步增加延迟或完全跳过拖动时的更新
    const scheduleDragUpdate = () => {
      // 清除之前的定时器
      if (dragThrottleTimer !== null) {
        clearTimeout(dragThrottleTimer)
        dragThrottleTimer = null
      }
      // 使用 setTimeout 而不是 requestAnimationFrame，降低更新频率
      // 约66ms 延迟（约15次/秒）可以显著减少拖动时的卡顿，同时保持较好的响应性
      dragThrottleTimer = setTimeout(() => {
        dragThrottleTimer = null
        // 只有在仍在拖动时才更新（避免拖动结束后重复更新）
        if (isDragging) {
          scheduleUpdate()
        }
      }, 66) // 约66ms 延迟（约15次/秒），在拖动时减少更新频率，降低卡顿
    }
    
    // 初始时立即计算一次边框
    updateBorder().catch(err => {
      console.error('Error updating border:', err)
    })
    
    // 监听画布对象变化，更新边框（用 rAF 节流，拖拽时也比较丝滑）
    const handleObjectModified = () => {
      scheduleUpdate()
    }
    
    // 专门处理拖动事件：使用节流更新以减少卡顿
    const handleObjectMoving = () => {
      isDragging = true
      scheduleDragUpdate() // 使用节流更新，而不是立即更新
    }
    
    // 拖动结束事件：立即更新边框，确保最终位置正确
    const handleObjectMoved = () => {
      isDragging = false
      // 清除拖动时的节流定时器
      if (dragThrottleTimer !== null) {
        clearTimeout(dragThrottleTimer)
        dragThrottleTimer = null
      }
      // 拖动结束后立即更新边框
      scheduleUpdate()
    }
    
    // 监听画布尺寸变化（当比例切换时，画布尺寸会改变）
    const checkCanvasSizeChange = () => {
      if (!canvas) return
      const currentWidth = canvas.width
      const currentHeight = canvas.height
      const prevSize = prevCanvasSizeRef.current
      
      // 如果尺寸变化了，更新边框
      if (currentWidth !== prevSize.width || currentHeight !== prevSize.height) {
        prevCanvasSizeRef.current = { width: currentWidth, height: currentHeight }
        scheduleUpdate()
      }
    }
    
    // 选中状态变化时，立即更新边框（不使用防抖，保证及时性）
    const handleSelectionChange = () => {
      // 选中变化一般频率不高，直接调度到下一帧
      scheduleUpdate()
    }
    
    if (canvas) {
      canvas.on('object:modified', handleObjectModified)
      canvas.on('object:moving', handleObjectMoving) // 使用节流更新，减少拖动时的卡顿
      canvas.on('object:moved', handleObjectMoved) // 拖动结束后立即更新，确保最终位置正确
      canvas.on('object:scaling', handleObjectModified)
      canvas.on('object:rotating', handleObjectModified)
      
      // 监听选中状态变化，更新边框（选中变化可能影响图片区域边界）
      canvas.on('selection:created', handleSelectionChange)
      canvas.on('selection:updated', handleSelectionChange)
      canvas.on('selection:cleared', handleSelectionChange)
      
      // 监听对象添加和删除，更新边框（但排除边框对象本身，避免循环）
      const handleObjectAdded = (e) => {
        // 排除边框对象，避免循环更新
        const obj = e?.target
        if (obj && obj.selectable === false && obj.evented === false) {
          // 可能是边框对象，跳过
          return
        }
        handleObjectModified()
      }
      
      const handleObjectRemoved = (e) => {
        // 排除边框对象，避免循环更新
        const obj = e?.target
        if (obj && obj.selectable === false && obj.evented === false) {
          // 可能是边框对象，跳过
          return
        }
        handleObjectModified()
      }
      
      canvas.on('object:added', handleObjectAdded)
      canvas.on('object:removed', handleObjectRemoved)
      
      // 使用 ResizeObserver 监听画布尺寸变化，替代定时器
      let resizeObserver = null
      let sizeCheckInterval = null
      if (canvas.lowerCanvasEl && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          // 使用防抖，避免过于频繁的检查
          if (rafId !== null) {
            cancelAnimationFrame(rafId)
          }
          rafId = requestAnimationFrame(() => {
            checkCanvasSizeChange()
          })
        })
        resizeObserver.observe(canvas.lowerCanvasEl)
      } else {
        // 作为后备，使用较长的间隔定期检查
        sizeCheckInterval = setInterval(checkCanvasSizeChange, 500)
      }
      
      return () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId)
          rafId = null
        }
        if (dragThrottleTimer !== null) {
          clearTimeout(dragThrottleTimer)
          dragThrottleTimer = null
        }
        canvas.off('object:modified', handleObjectModified)
        canvas.off('object:moving', handleObjectMoving)
        canvas.off('object:moved', handleObjectMoved)
        canvas.off('object:scaling', handleObjectModified)
        canvas.off('object:rotating', handleObjectModified)
        canvas.off('selection:created', handleSelectionChange)
        canvas.off('selection:updated', handleSelectionChange)
        canvas.off('selection:cleared', handleSelectionChange)
        canvas.off('object:added', handleObjectAdded)
        canvas.off('object:removed', handleObjectRemoved)
        if (resizeObserver) {
          resizeObserver.disconnect()
        }
        if (sizeCheckInterval) {
          clearInterval(sizeCheckInterval)
        }
      }
    }
  }, [fabricCanvasRef, borderWidth, borderColor, borderPosition, images.length, isCanvasReady, unrestrictedRatio])

  return { borderLinesRef }
}

