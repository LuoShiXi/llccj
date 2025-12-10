import { useEffect, useRef } from "react"
import { loadFabric } from "../utils/fabricLoader"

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
    setScale: _setScale,
    setSelectedImageId,
  positionedPiecesRef,
  loadedImagesRef,
  magneticSnapParamsRef,
  calculateMagneticSnap,
  imageSpacingRef,
  applySpacingConstraint,
  borderWidth = 0, // 边框大小，当 > 0 时限制图片不能超出画布边界减去边框宽度
  unrestrictedRatio = false, // 是否不限制画布比例
  disableImageSelection = false, // 是否禁用图片选择（当图库展开时）
}) {
  // 用于跟踪拖动状态
  const dragStateRef = useRef({
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
    isSnapped: false,
  })
  
  // 使用 ref 存储 borderWidth 和 unrestrictedRatio，确保事件处理函数能访问最新值
  const borderWidthRef = useRef(borderWidth)
  const unrestrictedRatioRef = useRef(unrestrictedRatio)
  
  // 实时更新 ref 值
  useEffect(() => {
    borderWidthRef.current = borderWidth
  }, [borderWidth])
  
  useEffect(() => {
    unrestrictedRatioRef.current = unrestrictedRatio
  }, [unrestrictedRatio])
  
  // 注释掉：当 borderWidth 变化时不再自动调整图片位置，避免丢失旋转等状态
  // 用户可以手动拖动图片来调整位置，拖动时会自动限制在边界内
  // useEffect(() => {
  //   const currentUnrestrictedRatio = unrestrictedRatioRef.current
  //   if (currentUnrestrictedRatio) return
  //   
  //   const canvas = fabricCanvasRef.current
  //   if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return
  //   
  //   // 延迟执行，确保画布已完全初始化
  //   const timer = setTimeout(() => {
  //     const objects = canvas.getObjects().filter(obj => {
  //       const pieceData = obj.get("pieceData")
  //       return pieceData && pieceData.imageId
  //     })
  //     
  //     if (objects.length === 0) return
  //     
  //     const canvasWidth = Math.floor(canvas.width)
  //     const canvasHeight = Math.floor(canvas.height)
  //     const currentBorderWidth = borderWidthRef.current
  //     
  //     // 计算边界
  //     const leftBound = Math.floor(Math.max(0, currentBorderWidth))
  //     const rightBound = Math.floor(Math.max(leftBound, canvasWidth - currentBorderWidth))
  //     const topBound = Math.floor(Math.max(0, currentBorderWidth))
  //     const bottomBound = Math.floor(Math.max(topBound, canvasHeight - currentBorderWidth))
  //     
  //     // 调整所有图片位置
  //     objects.forEach((obj) => {
  //       obj.setCoords()
  //       const bounds = obj.getBoundingRect()
  //       const boundsLeft = Math.floor(bounds.left)
  //       const boundsRight = Math.floor(bounds.left + bounds.width)
  //       const boundsTop = Math.floor(bounds.top)
  //       const boundsBottom = Math.floor(bounds.top + bounds.height)
  //       
  //       let needsAdjust = false
  //       let newLeft = obj.left
  //       let newTop = obj.top
  //       
  //       if (boundsLeft < leftBound) {
  //         newLeft = obj.left + (leftBound - boundsLeft)
  //         needsAdjust = true
  //       }
  //       if (boundsRight > rightBound) {
  //         newLeft = obj.left - (boundsRight - rightBound)
  //         needsAdjust = true
  //       }
  //       if (boundsTop < topBound) {
  //         newTop = obj.top + (topBound - boundsTop)
  //         needsAdjust = true
  //       }
  //       if (boundsBottom > bottomBound) {
  //         newTop = obj.top - (boundsBottom - bottomBound)
  //         needsAdjust = true
  //       }
  //       
  //       if (needsAdjust) {
  //         // 只更新位置，保留所有其他属性（旋转、缩放等）
  //         obj.left = Math.round(newLeft)
  //         obj.top = Math.round(newTop)
  //         obj.setCoords()
  //       }
  //     })
  //     
  //     canvas.renderAll()
  //   }, 100)
  //   
  //   return () => clearTimeout(timer)
  // }, [borderWidth, unrestrictedRatio, fabricCanvasRef])

  useEffect(() => {
    // 确保只有在 canvasRef 有效时才初始化
    if (!canvasRef.current) return

    // 如果画布已经存在，只更新必要的属性，不要重新初始化（避免清空已加载的图片）
    if (fabricCanvasRef.current && fabricCanvasRef.current.lowerCanvasEl) {
      const canvas = fabricCanvasRef.current
      
      // ⚠️ 重要：不在这里更新背景颜色！背景颜色的更新完全由 useBackgroundImage 处理
      // 避免在这里和 useBackgroundImage 中重复处理，导致渲染冲突
      
      // 更新选择模式（如果需要）
      const shouldDisableSelection = previewMode || disableImageSelection
      if (canvas.selection === shouldDisableSelection) {
        canvas.selection = !shouldDisableSelection
      }
      
      // 更新所有图片对象的 selectable 和 evented 属性
      const objects = canvas.getObjects()
      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          obj.set({
            selectable: !shouldDisableSelection,
            evented: !shouldDisableSelection,
            hasControls: !shouldDisableSelection,
            hasBorders: !shouldDisableSelection,
          })
        }
      })
      
      // 如果有选中的对象，取消选中
      if (shouldDisableSelection && canvas.getActiveObject()) {
        canvas.discardActiveObject()
      }
      
      canvas.renderAll()
      
      return
    }

    // 动态加载 fabric.js（按需加载）
    loadFabric()
      .then((fabric) => {
        // 再次检查 canvasRef 是否仍然有效（可能在异步加载期间被卸载）
        if (!canvasRef.current) {
          console.warn('[useCanvas] Canvas ref is no longer valid after fabric loaded')
          return
        }

        // 再次检查画布是否已经存在（可能在异步加载期间被初始化）
        if (fabricCanvasRef.current && fabricCanvasRef.current.lowerCanvasEl) {
          return
        }

        // 检查 canvas DOM 元素是否已经被 fabric 初始化（通过检查是否有 fabric 实例）
        if (canvasRef.current.__canvas) {
          console.warn('[useCanvas] Canvas element already has a fabric instance, disposing old one')
          try {
            const oldCanvas = canvasRef.current.__canvas
            if (oldCanvas && oldCanvas.dispose) {
              oldCanvas.dispose()
            }
          } catch (error) {
            console.warn('[useCanvas] Error disposing old canvas:', error)
          }
        }

        // 获取当前画布尺寸并创建画布
        const canvasSize = getCanvasSize()
        
        // 注意：画布尺寸应该根据屏幕计算，而不是根据图片大小
        // Canvas 的物理分辨率应该基于屏幕显示尺寸，设置一个合理的上限（比如 4096x4096）
        // 画布尺寸应该独立于图片大小，完全由屏幕尺寸决定
        const maxCanvasWidth = Math.min(canvasSize.width, 4096)
        const maxCanvasHeight = Math.min(canvasSize.height, 4096)

        // 确定背景颜色
        let bgColor = backgroundColor
        if (bgColor === "transparent") {
          bgColor = null // fabric.js 中 null 表示透明
        } else if (!bgColor) {
          bgColor = "#f8fafc"
        }

        const shouldDisableSelection = previewMode || disableImageSelection
        const canvas = new fabric.Canvas(canvasRef.current, {
          // 关键：使用屏幕计算的尺寸作为 Canvas 的物理分辨率
          width: maxCanvasWidth,
          height: maxCanvasHeight,
          backgroundColor: bgColor,
          selection: !shouldDisableSelection,
          // 优化渲染设置
          renderOnAddRemove: true,
          preserveObjectStacking: true,
          // 提高图像渲染质量（根据文档要求：支持 devicePixelRatio，确保在高分辨率屏幕上显示清晰）
          // enableRetinaScaling: true 会自动处理 devicePixelRatio，让 Canvas 的物理尺寸适应 Retina 屏幕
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
          // 移动端触摸事件支持
          allowTouchScrolling: false,
          enablePointerEvents: true,
        })

    fabricCanvasRef.current = canvas
    
    // 重要：如果之前有已加载的图片，需要重新添加到新画布上
    const existingLoadedImages = Object.values(loadedImagesRef.current)
      .map(img => img.fabricObject)
      .filter(Boolean)
      .filter(obj => obj && obj.getElement && obj.getElement()) // 确保对象仍然有效
    
    if (existingLoadedImages.length > 0) {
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
        dragStateRef.current.lastX = obj.left
        dragStateRef.current.lastY = obj.top
        dragStateRef.current.lastTime = Date.now()
        dragStateRef.current.velocity = 0
        dragStateRef.current.isSnapped = false
        
        // 检查是否为旋转后的多选对象
        const isActiveSelection = obj.type === 'activeSelection' && obj._objects && obj._objects.length > 1
        const isRotatedSelection = isActiveSelection && Math.abs(obj.angle || 0) > 0.01
        
        // 对于旋转后的多选对象，标记为特殊处理
        if (isRotatedSelection) {
          obj._isRotatedSelection = true
        }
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

      // 检查是否为多选对象（ActiveSelection）
      // Fabric.js 中 ActiveSelection 的类型可能是 'activeSelection' 或类名（如 '_Jo'）
      const isActiveSelection = (obj.type === 'activeSelection' || obj.constructor?.name === 'ActiveSelection') && obj._objects && obj._objects.length > 1
      const hasRotation = Math.abs(obj.angle || 0) > 0.01
      const isRotatedSelection = isActiveSelection && hasRotation

      // 对于旋转后的多选对象，完全不处理，让 Fabric.js 自己处理
      if (isRotatedSelection) {
        return // 立即返回，不做任何操作
      }
      
      // 对于任何有旋转的多选对象，也跳过
      if (isActiveSelection && hasRotation) {
        return
      }
      
      // 额外检查：如果没有 pieceData 且有 _objects，也可能是多选对象
      const pieceData = obj.get?.('pieceData')
      if (!pieceData && obj._objects && obj._objects.length > 1 && hasRotation) {
        return
      }

      // 使用 ref 中的最新参数值
      const snapEnabled = magneticSnapParamsRef.current.enabled
      const spacing = imageSpacingRef.current

      // 如果间距非0，限制图片间距离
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
        }
        dragStateRef.current.isSnapped = false
      } else {
        // 间距为0时，使用磁性吸附逻辑
        if (snapEnabled) {
          // 计算拖动速度（用于判断是否快速拖动）
          const currentTime = Date.now()
          const deltaTime = currentTime - dragStateRef.current.lastTime
          let velocity = 0
          
          if (deltaTime > 0) {
            const deltaX = obj.left - dragStateRef.current.lastX
            const deltaY = obj.top - dragStateRef.current.lastY
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
            velocity = distance / deltaTime * 1000 // 像素/秒
            dragStateRef.current.velocity = velocity
          }

          // 只在慢速拖动时进行吸附（快速拖动时允许自由移动）
          if (velocity < VELOCITY_THRESHOLD) {
            // 计算磁性吸附
            const snapResult = calculateMagneticSnap(canvas, obj)

            if (snapResult) {
              // 检查是否应该应用吸附（避免向左或向上移动时吸附）
              const deltaX = snapResult.left - obj.left
              const deltaY = snapResult.top - obj.top
              
              // 如果吸附会导致向左或向上移动，不应用吸附
              if (deltaX >= 0 && deltaY >= 0) {
                // 应用吸附位置
                obj.set({
                  left: snapResult.left,
                  top: snapResult.top,
                })
                obj.setCoords()
              }
            }
          }
          
          // 更新拖动状态
          if (deltaTime > 0) {
            dragStateRef.current.lastX = obj.left
            dragStateRef.current.lastY = obj.top
            dragStateRef.current.lastTime = currentTime
          }
        } else {
          // 未启用吸附时，允许自由移动
          dragStateRef.current.isSnapped = false
        }
      }

      // 限制图片和边框不能超出画布边界（两种模式都限制）
      // 使用 ref 获取最新的 borderWidth 值，确保实时响应边框宽度变化
      const currentBorderWidth = borderWidthRef.current
      const currentUnrestrictedRatio = unrestrictedRatioRef.current
      
      if (canvas) {
        obj.setCoords()
        const bounds = obj.getBoundingRect()
        const canvasWidth = Math.floor(canvas.width)
        const canvasHeight = Math.floor(canvas.height)
        
        // 分别精确计算上下左右边界（精确到像素，使用最新的 borderWidth 值）
        const leftBound = Math.floor(Math.max(0, currentBorderWidth))
        const rightBound = Math.floor(Math.max(leftBound, canvasWidth - currentBorderWidth))
        const topBound = Math.floor(Math.max(0, currentBorderWidth))
        const bottomBound = Math.floor(Math.max(topBound, canvasHeight - currentBorderWidth))
        
        // 获取边界框的精确坐标（使用 Math.floor 确保整数）
        const boundsLeft = Math.floor(bounds.left)
        const boundsRight = Math.floor(bounds.left + bounds.width)
        const boundsTop = Math.floor(bounds.top)
        const boundsBottom = Math.floor(bounds.top + bounds.height)
        
        let newLeft = obj.left
        let newTop = obj.top
        let needsConstraint = false

        // 左边界：图片左边缘应该 >= leftBound（精确到像素）
        if (boundsLeft < leftBound) {
          const adjustX = leftBound - boundsLeft
          newLeft = obj.left + adjustX
          needsConstraint = true
        }
        
        // 右边界：图片右边缘应该 <= rightBound（精确到像素）
        if (boundsRight > rightBound) {
          const adjustX = boundsRight - rightBound
          newLeft = obj.left - adjustX
          needsConstraint = true
        }
        
        // 上边界：图片上边缘应该 >= topBound（精确到像素）
        if (boundsTop < topBound) {
          const adjustY = topBound - boundsTop
          newTop = obj.top + adjustY
          needsConstraint = true
        }
        
        // 下边界：图片下边缘应该 <= bottomBound（精确到像素）
        if (boundsBottom > bottomBound) {
          const adjustY = boundsBottom - bottomBound
          newTop = obj.top - adjustY
          needsConstraint = true
        }

        if (needsConstraint) {
          // 使用 Math.round 确保位置是整数像素
          obj.set({
            left: Math.round(newLeft),
            top: Math.round(newTop),
          })
          obj.setCoords()
          // 验证调整后的位置是否在边界内
          obj.setCoords()
          const newBounds = obj.getBoundingRect()
          const newBoundsLeft = Math.floor(newBounds.left)
          const newBoundsRight = Math.floor(newBounds.left + newBounds.width)
          const newBoundsTop = Math.floor(newBounds.top)
          const newBoundsBottom = Math.floor(newBounds.top + newBounds.height)
          
          // 如果调整后仍然超出边界，进行二次修正
          if (newBoundsLeft < leftBound || newBoundsRight > rightBound || 
              newBoundsTop < topBound || newBoundsBottom > bottomBound) {
            let finalLeft = obj.left
            let finalTop = obj.top
            
            if (newBoundsLeft < leftBound) {
              finalLeft = obj.left + (leftBound - newBoundsLeft)
            }
            if (newBoundsRight > rightBound) {
              finalLeft = obj.left - (newBoundsRight - rightBound)
            }
            if (newBoundsTop < topBound) {
              finalTop = obj.top + (topBound - newBoundsTop)
            }
            if (newBoundsBottom > bottomBound) {
              finalTop = obj.top - (newBoundsBottom - bottomBound)
            }
            
            obj.set({
              left: Math.round(finalLeft),
              top: Math.round(finalTop),
            })
            obj.setCoords()
            newLeft = finalLeft
            newTop = finalTop
          }
          
          // 更新拖动状态
          dragStateRef.current.lastX = newLeft
          dragStateRef.current.lastY = newTop
        }
      }

      // 强制更新坐标，防止控制点分离（特别是在负坐标时）
      // 直接更新坐标，确保控制点正确显示
      if (obj && obj.setCoords) {
        obj.setCoords()
      }

      // 注意：Fabric.js 在 object:moving 时会自动渲染，不需要手动调用 renderAll()
    })

    // 监听拼图块移动结束的事件
    canvas.on("object:moved", (e) => {
      const obj = e.target
      if (!obj) return

      // 检查是否为多选对象（ActiveSelection）
      const isActiveSelection = obj.type === 'activeSelection' && obj._objects && obj._objects.length > 1
      const isRotatedSelection = isActiveSelection && Math.abs(obj.angle || 0) > 0.01

      // 对于旋转后的多选对象，完全不处理，让 Fabric.js 自己处理
      if (isRotatedSelection) {
        // 清理标记
        delete obj._isRotatedSelection
        
        // 重置拖动状态
        dragStateRef.current.velocity = 0
        dragStateRef.current.isSnapped = false
        
        return // 立即返回，不做任何操作
      }

      const pieceData = obj.get("pieceData")
      if (!pieceData) {
        // 如果是多选对象（但未旋转），需要更新所有子对象的位置信息
        if (isActiveSelection && obj._objects) {
          obj._objects.forEach((subObj) => {
            const subPieceData = subObj.get("pieceData")
            if (subPieceData) {
              const currentCanvasSize = getCanvasSize()
              const centerX = currentCanvasSize.width / 2
              const centerY = currentCanvasSize.height / 2
              const offsetX = subObj.left - centerX
              const offsetY = subObj.top - centerY

              positionedPiecesRef.current = {
                ...positionedPiecesRef.current,
                [subPieceData.imageId]: {
                  offsetX: offsetX,
                  offsetY: offsetY,
                  scaleX: subObj.scaleX,
                  scaleY: subObj.scaleY,
                  angle: subObj.angle || 0,
                },
              }

              if (loadedImagesRef.current[subPieceData.imageId]) {
                loadedImagesRef.current[subPieceData.imageId].left = subObj.left
                loadedImagesRef.current[subPieceData.imageId].top = subObj.top
                loadedImagesRef.current[subPieceData.imageId].scaleX = subObj.scaleX
                loadedImagesRef.current[subPieceData.imageId].scaleY = subObj.scaleY
                loadedImagesRef.current[subPieceData.imageId].angle = subObj.angle || 0
              }
            }
          })
        }
        
        // 重置拖动状态
        dragStateRef.current.velocity = 0
        dragStateRef.current.isSnapped = false
        return
      }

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

      // 对于非多选对象或未旋转的多选对象，正常渲染
      if (!(isActiveSelection && obj.angle !== 0)) {
        canvas.renderAll()
      }
    })

    // 在缩放和旋转时也限制边界（精确控制）
    // 使用 ref 获取最新的 borderWidth 值，确保实时响应边框宽度变化
    const constrainObjectBounds = (obj) => {
      const currentBorderWidth = borderWidthRef.current
      
      if (!canvas) return
      
      obj.setCoords()
      const bounds = obj.getBoundingRect()
      const canvasWidth = Math.floor(canvas.width)
      const canvasHeight = Math.floor(canvas.height)
      
      // 分别精确计算上下左右边界（精确到像素，使用最新的 borderWidth 值）
      const leftBound = Math.floor(Math.max(0, currentBorderWidth))
      const rightBound = Math.floor(Math.max(leftBound, canvasWidth - currentBorderWidth))
      const topBound = Math.floor(Math.max(0, currentBorderWidth))
      const bottomBound = Math.floor(Math.max(topBound, canvasHeight - currentBorderWidth))
      
      // 获取边界框的精确坐标
      const boundsLeft = Math.floor(bounds.left)
      const boundsRight = Math.floor(bounds.left + bounds.width)
      const boundsTop = Math.floor(bounds.top)
      const boundsBottom = Math.floor(bounds.top + bounds.height)
      
      let newLeft = obj.left
      let newTop = obj.top
      let needsConstraint = false

      // 左边界：图片左边缘应该 >= leftBound
      if (boundsLeft < leftBound) {
        const adjustX = leftBound - boundsLeft
        newLeft = obj.left + adjustX
        needsConstraint = true
      }
      
      // 右边界：图片右边缘应该 <= rightBound
      if (boundsRight > rightBound) {
        const adjustX = boundsRight - rightBound
        newLeft = obj.left - adjustX
        needsConstraint = true
      }
      
      // 上边界：图片上边缘应该 >= topBound
      if (boundsTop < topBound) {
        const adjustY = topBound - boundsTop
        newTop = obj.top + adjustY
        needsConstraint = true
      }
      
      // 下边界：图片下边缘应该 <= bottomBound
      if (boundsBottom > bottomBound) {
        const adjustY = boundsBottom - bottomBound
        newTop = obj.top - adjustY
        needsConstraint = true
      }

      if (needsConstraint) {
        obj.set({
          left: Math.round(newLeft),
          top: Math.round(newTop),
        })
        obj.setCoords()
        
        // 验证并二次修正
        obj.setCoords()
        const newBounds = obj.getBoundingRect()
        const newBoundsLeft = Math.floor(newBounds.left)
        const newBoundsRight = Math.floor(newBounds.left + newBounds.width)
        const newBoundsTop = Math.floor(newBounds.top)
        const newBoundsBottom = Math.floor(newBounds.top + newBounds.height)
        
        if (newBoundsLeft < leftBound || newBoundsRight > rightBound || 
            newBoundsTop < topBound || newBoundsBottom > bottomBound) {
          let finalLeft = obj.left
          let finalTop = obj.top
          
          if (newBoundsLeft < leftBound) {
            finalLeft = obj.left + (leftBound - newBoundsLeft)
          }
          if (newBoundsRight > rightBound) {
            finalLeft = obj.left - (newBoundsRight - rightBound)
          }
          if (newBoundsTop < topBound) {
            finalTop = obj.top + (topBound - newBoundsTop)
          }
          if (newBoundsBottom > bottomBound) {
            finalTop = obj.top - (newBoundsBottom - bottomBound)
          }
          
          obj.set({
            left: Math.round(finalLeft),
            top: Math.round(finalTop),
          })
          obj.setCoords()
        }
      }
    }

    // 监听缩放事件
    canvas.on("object:scaling", (e) => {
      const obj = e.target
      if (!obj) return
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        constrainObjectBounds(obj)
      }
    })

    // 监听旋转事件
    canvas.on("object:rotating", (e) => {
      const obj = e.target
      if (!obj) return
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        constrainObjectBounds(obj)
      }
    })

    // 监听对象缩放和旋转事件
    canvas.on("object:modified", (e) => {
      const obj = e.target
      if (!obj) return
      
      // 限制比例模式下，确保修改后也在边界内
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        constrainObjectBounds(obj)
      }

      // 检查是否为多选对象（ActiveSelection）
      const isActiveSelection = obj.type === 'activeSelection' && obj._objects && obj._objects.length > 1
      const isRotatedSelection = isActiveSelection && Math.abs(obj.angle || 0) > 0.01

      // 对于旋转后的多选对象，完全跳过坐标更新，让 Fabric.js 自己处理
      if (isRotatedSelection) {
        // 不进行任何坐标更新，完全依赖 Fabric.js 的自动处理
        // 这样可以避免坐标计算导致的跳动
      } else if (isActiveSelection && obj._objects) {
        // 对于未旋转的多选对象，正常更新
        obj._objects.forEach((subObj) => {
          if (subObj && subObj.setCoords) {
            subObj.setCoords()
          }
        })
        obj.setCoords()
      }

      if (!pieceData) {
        // 如果是多选对象，需要更新所有子对象的位置信息
        if (isActiveSelection && obj._objects) {
          obj._objects.forEach((subObj) => {
            const subPieceData = subObj.get("pieceData")
            if (subPieceData) {
              const currentCanvasSize = getCanvasSize()
              const centerX = currentCanvasSize.width / 2
              const centerY = currentCanvasSize.height / 2
              const offsetX = subObj.left - centerX
              const offsetY = subObj.top - centerY

              positionedPiecesRef.current = {
                ...positionedPiecesRef.current,
                [subPieceData.imageId]: {
                  ...positionedPiecesRef.current[subPieceData.imageId],
                  offsetX: offsetX,
                  offsetY: offsetY,
                  scaleX: subObj.scaleX,
                  scaleY: subObj.scaleY,
                  angle: subObj.angle || 0,
                },
              }

              if (loadedImagesRef.current[subPieceData.imageId]) {
                loadedImagesRef.current[subPieceData.imageId].left = subObj.left
                loadedImagesRef.current[subPieceData.imageId].top = subObj.top
                loadedImagesRef.current[subPieceData.imageId].scaleX = subObj.scaleX
                loadedImagesRef.current[subPieceData.imageId].scaleY = subObj.scaleY
                loadedImagesRef.current[subPieceData.imageId].angle = subObj.angle || 0
              }
            }
          })
        }
        return
      }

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
    })

    // 监听画布选中对象的事件
    const handleSelectionCreated = () => {
      const activeObject = canvas.getActiveObject()
      if (activeObject) {
        const pieceData = activeObject.get("pieceData")
        if (pieceData && pieceData.imageId) {
          setSelectedImageId(pieceData.imageId)
        }
      }
    }

    const handleSelectionUpdated = () => {
      const activeObject = canvas.getActiveObject()
      if (activeObject) {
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
    // 关键：根据文档，Canvas 的物理分辨率（width/height）保持为原图分辨率以保证质量
    // 但 CSS 显示尺寸（style.width/height）设置为合适的显示大小，让它适应屏幕
    requestAnimationFrame(() => {
      // 确保 canvas 已准备好（检查关键属性是否存在）
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) {
        return
      }

      const currentScale = calculateScale()
      const currentCanvasSize = getCanvasSize()
      // CSS 显示尺寸：使用计算后的显示尺寸，适应屏幕
      const displayWidth = currentCanvasSize.width * currentScale
      const displayHeight = currentCanvasSize.height * currentScale

      const canvasWrapper = canvasRef.current?.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = `${displayWidth}px`
        canvasWrapper.style.height = `${displayHeight}px`
        // 改为 visible，允许控制点超出画布边界显示（控制点通常在对象边界外）
        canvasWrapper.style.overflow = 'visible'
        canvasWrapper.style.position = 'relative'
      }

      // 关键修复：设置 Canvas 的 CSS 显示尺寸，让它适应屏幕，但不影响内部像素密度
      // Canvas 的物理分辨率（canvas.width/height）已经设置为原图分辨率，保证质量
      // 这里只设置 CSS 显示尺寸，让它在屏幕上显示合适的大小
      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = `${displayWidth}px`
        canvas.lowerCanvasEl.style.height = `${displayHeight}px`
      }
      if (canvas.upperCanvasEl) {
        // upperCanvasEl 用于显示控制点，保持与 lowerCanvasEl 相同的尺寸
        // fabric.js 会自动处理控制点的定位，我们只需要确保容器 overflow 为 visible
        canvas.upperCanvasEl.style.width = `${displayWidth}px`
        canvas.upperCanvasEl.style.height = `${displayHeight}px`
        // 确保 upperCanvasEl 可见且可以接收事件
        canvas.upperCanvasEl.style.position = 'absolute'
        canvas.upperCanvasEl.style.left = '0'
        canvas.upperCanvasEl.style.top = '0'
        canvas.upperCanvasEl.style.pointerEvents = 'auto'
        // 确保控制点的 z-index 高于图库区域（图库是 z-40 和 z-50）
        canvas.upperCanvasEl.style.zIndex = '100'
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
      })
      .catch((error) => {
        console.error('Failed to load fabric.js:', error)
      })
  }, [
    canvasRef,
    // 只保留真正需要触发画布重新初始化的依赖项
    // ⚠️ 重要：移除 backgroundColor 依赖，避免背景颜色变化时重新初始化画布
    // 背景颜色的更新由 useBackgroundImage hook 专门处理
    previewMode,
    disableImageSelection, // 当禁用图片选择状态变化时，需要更新画布
    // 注意：不将函数作为依赖项，避免频繁重新初始化画布
    // fabricCanvasRef, getCanvasSize, calculateScale, setScale, setSelectedImageId 等
    // positionedPiecesRef, loadedImagesRef, magneticSnapParamsRef, imageSpacingRef 是 ref，引用不会变化
    // calculateMagneticSnap, applySpacingConstraint 等函数不应该导致画布重新初始化
  ])

  return { dragStateRef }
}

