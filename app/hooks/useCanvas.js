import { useEffect, useRef } from "react"
import * as fabric from "fabric"

// 拖动速度阈值，超过此速度不进行吸附
const VELOCITY_THRESHOLD = 150

/**
 * 画布初始化和事件管理 Hook
 * @param {Object} params - 参数对象
 * @param {React.RefObject} params.canvasRef - Canvas DOM 元素引用
 * @param {React.RefObject} params.fabricCanvasRef - Fabric.js Canvas 实例引用
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {string} params.backgroundColor - 背景颜色
 * @param {boolean} params.previewMode - 是否为预览模式
 * @param {Function} params.calculateScale - 计算缩放比例的函数
 * @param {Function} params.setScale - 设置缩放比例的函数
 * @param {Function} params.setSelectedImageId - 设置选中图片ID的函数
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {Object} params.positionedPiecesRef - 已定位图片的位置信息引用
 * @param {Object} params.loadedImagesRef - 已加载图片的引用
 * @param {Object} params.magneticSnapParamsRef - 磁性吸附参数引用
 * @param {Function} params.calculateMagneticSnap - 计算磁性吸附位置的函数
 * @param {Object} params.imageSpacingRef - 图片间距参数引用
 * @param {Function} params.applySpacingConstraint - 应用图片间距约束的函数
 * @returns {Object} { dragStateRef }
 */
export function useCanvas({
  canvasRef,
  fabricCanvasRef,
  getCanvasSize,
  backgroundColor,
  previewMode,
  calculateScale,
  setScale,
  setSelectedImageId,
  positionedPiecesRef,
  loadedImagesRef,
  magneticSnapParamsRef,
  calculateMagneticSnap,
  imageSpacingRef,
  applySpacingConstraint,
}) {
  // 用于跟踪拖动状态
  const dragStateRef = useRef({
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
    isSnapped: false,
  })

  useEffect(() => {
    // 确保只有在 canvasRef 有效时才初始化
    if (!canvasRef.current) return

    // 如果画布已经存在，只更新必要的属性，不要重新初始化（避免清空已加载的图片）
    if (fabricCanvasRef.current && fabricCanvasRef.current.lowerCanvasEl) {
      const canvas = fabricCanvasRef.current
      console.log('[useCanvas] 画布已存在，只更新属性，不重新初始化')
      
      // 更新背景颜色（如果需要）
      let bgColor = backgroundColor
      if (bgColor === "transparent") {
        bgColor = null // fabric.js 中 null 表示透明
      } else if (!bgColor) {
        bgColor = "#f8fafc"
      }
      const bgColorChanged = canvas.backgroundColor !== bgColor
      if (bgColorChanged) {
        canvas.backgroundColor = bgColor
        console.log('[useCanvas] 更新背景颜色:', bgColor)
      }
      
      // 更新选择模式（如果需要）
      if (canvas.selection !== !previewMode) {
        canvas.selection = !previewMode
      }
      
      // 确保所有已加载的对象都在画布上
      const existingObjects = canvas.getObjects()
      const loadedObjects = Object.values(loadedImagesRef.current)
        .map(img => img.fabricObject)
        .filter(Boolean)
        .filter(obj => obj && obj.getElement && obj.getElement()) // 确保对象仍然有效
      
      // 检查是否有对象丢失
      let hasMissingObjects = false
      const missingObjects = []
      loadedObjects.forEach(obj => {
        if (!existingObjects.includes(obj)) {
          hasMissingObjects = true
          missingObjects.push(obj)
          console.warn('[useCanvas] 发现丢失的对象，重新添加到画布:', obj.get('pieceData')?.imageId)
          // 确保对象可见
          if (obj.visible === false) {
            obj.set('visible', true)
          }
          // 立即添加到画布，不要延迟
          canvas.add(obj)
        } else {
          // 即使对象在画布上，也确保可见
          if (obj.visible === false) {
            obj.set('visible', true)
          }
        }
      })
      
      // 如果有丢失的对象，立即渲染以确保它们显示
      if (hasMissingObjects) {
        console.warn('[useCanvas] 重新添加了', missingObjects.length, '个丢失的对象')
        // 立即渲染，不要延迟
        canvas.renderAll()
      }
      
      // 如果背景颜色变化，在下一帧渲染（避免与对象添加冲突）
      if (bgColorChanged) {
        requestAnimationFrame(() => {
          canvas.renderAll()
        })
      } else if (!hasMissingObjects) {
        // 如果没有变化，确保画布渲染
        canvas.renderAll()
      }
      return
    }

    // 获取当前画布尺寸并创建画布
    const canvasSize = getCanvasSize()

    // 确定背景颜色
    let bgColor = backgroundColor
    if (bgColor === "transparent") {
      bgColor = null // fabric.js 中 null 表示透明
    } else if (!bgColor) {
      bgColor = "#f8fafc"
    }

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: canvasSize.width,
      height: canvasSize.height,
      backgroundColor: bgColor,
      selection: !previewMode,
      // 优化渲染设置
      renderOnAddRemove: true,
      preserveObjectStacking: true,
      // 提高图像渲染质量
      enableRetinaScaling: true,
      // 保持图像完整性
      clipToCanvas: false,
      // 提高渲染质量的关键设置
      statefulCache: false,
      // 确保高质量文本渲染
      textAlign: "left",
      textBaseline: "top",
      // 提高性能同时保持质量
      fireRightClick: true,
      stopContextMenu: false,
    })

    fabricCanvasRef.current = canvas
    
    // 重要：如果之前有已加载的图片，需要重新添加到新画布上
    const existingLoadedImages = Object.values(loadedImagesRef.current)
      .map(img => img.fabricObject)
      .filter(Boolean)
      .filter(obj => obj && obj.getElement && obj.getElement()) // 确保对象仍然有效
    
    if (existingLoadedImages.length > 0) {
      console.warn('[useCanvas] 画布重新初始化，重新添加已存在的对象:', existingLoadedImages.length)
      // 使用 requestAnimationFrame 确保在下一帧执行，避免渲染冲突
      requestAnimationFrame(() => {
        existingLoadedImages.forEach(obj => {
          if (obj && obj.getElement && obj.getElement()) {
            // 确保对象可见
            if (obj.visible === false) {
              obj.set('visible', true)
            }
            // 检查对象是否已经在画布上
            const objects = canvas.getObjects()
            if (!objects.includes(obj)) {
              // 重新添加到画布
              canvas.add(obj)
              console.log('[useCanvas] 重新添加对象到画布:', obj.get('pieceData')?.imageId)
            }
          }
        })
        // 渲染画布
        canvas.renderAll()
      })
    } else {
      // 首次初始化，清空引用
      loadedImagesRef.current = {}
    }
    // 注意：不在这里清空 positionedPiecesRef，以保留图片位置信息

    // 初始化拖动状态
    const handleMouseDown = (e) => {
      if (e.target) {
        const obj = e.target
        // 确保对象可见（防止在点击时消失）
        if (obj.visible === false) {
          obj.set('visible', true)
        }
        // 确保对象在画布上
        const objects = canvas.getObjects()
        if (!objects.includes(obj)) {
          console.warn('[useCanvas] 对象不在画布上，重新添加:', obj)
          canvas.add(obj)
        }
        dragStateRef.current.lastX = obj.left
        dragStateRef.current.lastY = obj.top
        dragStateRef.current.lastTime = Date.now()
        dragStateRef.current.velocity = 0
        dragStateRef.current.isSnapped = false
      } else {
        // 如果点击的是空白区域，清除选中
        canvas.discardActiveObject()
      }
    }
    canvas.on("mouse:down", handleMouseDown)

    // 监听拼图块移动中的事件 - 智能磁性吸附和间距限制
    canvas.on("object:moving", (e) => {
      const obj = e.target
      if (!obj) return

      // 确保对象可见（防止在拖动时消失）
      if (obj.visible === false) {
        obj.set('visible', true)
      }

      // 计算拖动速度
      const currentTime = Date.now()
      const deltaTime = currentTime - dragStateRef.current.lastTime

      if (deltaTime > 0) {
        const deltaX = obj.left - dragStateRef.current.lastX
        const deltaY = obj.top - dragStateRef.current.lastY
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
        const velocity = distance / deltaTime * 1000 // 像素/秒

        dragStateRef.current.velocity = velocity
        dragStateRef.current.lastX = obj.left
        dragStateRef.current.lastY = obj.top
        dragStateRef.current.lastTime = currentTime

        // 使用 ref 中的最新参数值
        const snapEnabled = magneticSnapParamsRef.current.enabled
        const spacing = imageSpacingRef.current

        // 如果间距非0，屏蔽吸附功能并限制图片间距离
        if (spacing > 0) {
          const constraint = applySpacingConstraint(canvas, obj, dragStateRef)
          if (constraint) {
            obj.set({
              left: constraint.left,
              top: constraint.top,
            })
            obj.setCoords()
            // 更新拖动状态
            dragStateRef.current.lastX = constraint.left
            dragStateRef.current.lastY = constraint.top
            // 应用约束后需要重新渲染
            canvas.requestRenderAll()
          }
          dragStateRef.current.isSnapped = false
        } else {
          // 间距为0时，使用原有的吸附逻辑
          // 只在慢速拖动且启用吸附时进行磁性吸附检测
          if (snapEnabled && velocity < VELOCITY_THRESHOLD) {
            const snapResult = calculateMagneticSnap(canvas, obj)

            if (snapResult) {
              // 应用吸附位置
              obj.set({
                left: snapResult.left,
                top: snapResult.top,
              })
              obj.setCoords()
              dragStateRef.current.isSnapped = true
              // 应用吸附后需要重新渲染
              canvas.requestRenderAll()
            } else {
              dragStateRef.current.isSnapped = false
            }
          } else {
            // 快速拖动或未启用吸附时，允许自由移动和重叠
            dragStateRef.current.isSnapped = false
          }
        }
      }

      // 注意：Fabric.js 在 object:moving 时会自动渲染，不需要手动调用 renderAll()
      // 只在应用约束或吸附时才调用 requestRenderAll()
    })

    // 监听拼图块移动结束的事件
    canvas.on("object:moved", (e) => {
      const obj = e.target
      if (!obj) return

      const pieceData = obj.get("pieceData")
      if (!pieceData) return

      // 保存当前位置和变换信息（使用相对于画布中心的偏移量）
      const currentCanvasSize = getCanvasSize()
      const centerX = currentCanvasSize.width / 2
      const centerY = currentCanvasSize.height / 2
      const offsetX = obj.left - centerX
      const offsetY = obj.top - centerY

      positionedPiecesRef.current = {
        ...positionedPiecesRef.current,
        [pieceData.imageId]: {
          offsetX: offsetX,
          offsetY: offsetY,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          angle: obj.angle || 0,
        },
      }

      // 更新loadedImagesRef中的位置信息
      if (loadedImagesRef.current[pieceData.imageId]) {
        loadedImagesRef.current[pieceData.imageId].left = obj.left
        loadedImagesRef.current[pieceData.imageId].top = obj.top
        loadedImagesRef.current[pieceData.imageId].scaleX = obj.scaleX
        loadedImagesRef.current[pieceData.imageId].scaleY = obj.scaleY
        loadedImagesRef.current[pieceData.imageId].angle = obj.angle || 0
      }

      // 重置拖动状态
      dragStateRef.current.velocity = 0
      dragStateRef.current.isSnapped = false

      // 确保对象可见
      if (obj.visible === false) {
        obj.set('visible', true)
      }

      // Fabric.js 会自动渲染，但为了确保状态更新，可以调用 renderAll()
      canvas.renderAll()
    })

    // 监听对象缩放和旋转事件
    canvas.on("object:modified", (e) => {
      const obj = e.target
      if (!obj) return

      const pieceData = obj.get("pieceData")
      if (!pieceData) return

      // 保存缩放、旋转等变换信息（使用相对于画布中心的偏移量）
      const currentCanvasSize = getCanvasSize()
      const centerX = currentCanvasSize.width / 2
      const centerY = currentCanvasSize.height / 2
      const offsetX = obj.left - centerX
      const offsetY = obj.top - centerY

      positionedPiecesRef.current = {
        ...positionedPiecesRef.current,
        [pieceData.imageId]: {
          ...positionedPiecesRef.current[pieceData.imageId],
          offsetX: offsetX,
          offsetY: offsetY,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          angle: obj.angle || 0,
        },
      }

      // 同时更新loadedImagesRef
      if (loadedImagesRef.current[pieceData.imageId]) {
        loadedImagesRef.current[pieceData.imageId].left = obj.left
        loadedImagesRef.current[pieceData.imageId].top = obj.top
        loadedImagesRef.current[pieceData.imageId].scaleX = obj.scaleX
        loadedImagesRef.current[pieceData.imageId].scaleY = obj.scaleY
        loadedImagesRef.current[pieceData.imageId].angle = obj.angle || 0
      }

      // 确保对象可见
      if (obj.visible === false) {
        obj.set('visible', true)
      }
    })

    // 监听画布选中对象的事件
    const handleSelectionCreated = () => {
      const activeObject = canvas.getActiveObject()
      if (activeObject) {
        // 确保选中的对象可见
        if (activeObject.visible === false) {
          activeObject.set('visible', true)
        }
        // 确保对象在画布上
        const objects = canvas.getObjects()
        if (!objects.includes(activeObject)) {
          console.warn('[useCanvas] 选中的对象不在画布上，重新添加:', activeObject)
          canvas.add(activeObject)
        }
        const pieceData = activeObject.get("pieceData")
        if (pieceData && pieceData.imageId) {
          setSelectedImageId(pieceData.imageId)
        }
      }
    }

    const handleSelectionUpdated = () => {
      const activeObject = canvas.getActiveObject()
      if (activeObject) {
        // 确保选中的对象可见
        if (activeObject.visible === false) {
          activeObject.set('visible', true)
        }
        // 确保对象在画布上
        const objects = canvas.getObjects()
        if (!objects.includes(activeObject)) {
          console.warn('[useCanvas] 更新的选中对象不在画布上，重新添加:', activeObject)
          canvas.add(activeObject)
        }
        const pieceData = activeObject.get("pieceData")
        if (pieceData && pieceData.imageId) {
          setSelectedImageId(pieceData.imageId)
        }
      } else {
        setSelectedImageId(null)
      }
    }

    const handleSelectionCleared = () => {
      setSelectedImageId(null)
    }

    canvas.on("selection:created", handleSelectionCreated)
    canvas.on("selection:updated", handleSelectionUpdated)
    canvas.on("selection:cleared", handleSelectionCleared)
    // 注意：mouse:down 事件已经在上面处理了，这里不再重复添加

    // 初始化完成后，设置 canvas 的显示尺寸
    requestAnimationFrame(() => {
      // 确保 canvas 已准备好（检查关键属性是否存在）
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) {
        return
      }

      const currentScale = calculateScale()
      const currentCanvasSize = getCanvasSize()
      const containerWidth = currentCanvasSize.width * currentScale
      const containerHeight = currentCanvasSize.height * currentScale

      const canvasWrapper = canvasRef.current?.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = `${containerWidth}px`
        canvasWrapper.style.height = `${containerHeight}px`
        canvasWrapper.style.overflow = 'hidden'
        canvasWrapper.style.position = 'relative'
      }

      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = `${containerWidth}px`
        canvas.lowerCanvasEl.style.height = `${containerHeight}px`
      }
      if (canvas.upperCanvasEl) {
        canvas.upperCanvasEl.style.width = `${containerWidth}px`
        canvas.upperCanvasEl.style.height = `${containerHeight}px`
      }

      // 确保 context 存在后再渲染
      try {
        canvas.renderAll()
      } catch (error) {
        console.warn("Canvas render error:", error)
      }
    })

    // 组件卸载时清理画布实例和事件监听
    return () => {
      try {
        // 检查 canvas 是否存在且有效
        if (canvas && canvas.lowerCanvasEl) {
          canvas.dispose()
        }
      } catch (error) {
        console.warn("Canvas dispose error:", error)
      }
    }
  }, [
    canvasRef,
    // 只保留真正需要触发画布重新初始化的依赖项
    backgroundColor,
    previewMode,
    // 注意：不将函数作为依赖项，避免频繁重新初始化画布
    // fabricCanvasRef, getCanvasSize, calculateScale, setScale, setSelectedImageId 等
    // positionedPiecesRef, loadedImagesRef, magneticSnapParamsRef, imageSpacingRef 是 ref，引用不会变化
    // calculateMagneticSnap, applySpacingConstraint 等函数不应该导致画布重新初始化
  ])

  return { dragStateRef }
}

