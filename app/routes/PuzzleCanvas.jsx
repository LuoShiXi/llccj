"use client"

// 导入必要的 React 钩子、Fabric.js 库、UI 组件和图标
import React, { useState, useRef, useEffect, useCallback, useImperativeHandle } from "react"
import * as fabric from "fabric"
import CropOverlay from "./CropOverlay"

// 全局样式组件，使用标准的React样式方法
const GlobalStyles = () => {
  useEffect(() => {
    if (!document.getElementById("puzzle-canvas-styles")) {
      const styleElement = document.createElement("style")
      styleElement.id = "puzzle-canvas-styles"
      styleElement.textContent = `
        @media (max-width: 768px) {
          .flex.flex-wrap.items-center.justify-between.gap-4.mb-6.min-w-0 {
            flex-direction: column;
            align-items: stretch !important;
          }
          
          .flex.gap-2.flex-shrink-0 {
            margin-top: 1rem;
            justify-content: flex-end;
          }
        }
      `
      document.head.appendChild(styleElement)

      return () => {
        const element = document.getElementById("puzzle-canvas-styles")
        if (element) {
          document.head.removeChild(element)
        }
      }
    }
  }, [])

  return null
}

/**
 * 拼图画布组件
 * @param {Object} props - 组件属性
 * @param {Array} props.images - 传入的图片数组，用于创建拼图块
 * @param {Function} props.onComplete - 拼图完成时的回调函数
 * @param {number} props.maxImages - 最大支持的图片数量，默认为20
 * @param {boolean} props.magneticSnapEnabled - 是否启用磁性吸附，默认为true
 * @param {number} props.magneticSnapDistance - 磁性吸附距离，默认为10
 */
function PuzzleCanvas({ images = [], onComplete, maxImages = 20, previewMode = false, magneticSnapEnabled = true, magneticSnapDistance = 10 }, ref) {
  // canvas DOM 元素的引用
  const canvasRef = useRef(null)
  // Fabric.js Canvas 实例的引用
  const fabricCanvasRef = useRef(null)
  // 拼图是否完成的状态
  const [isComplete, setIsComplete] = useState(false)
  // 当前正在拖动的拼图块
  const [draggedPiece, setDraggedPiece] = useState(null)
  // 保存已定位图片的位置信息（使用ref避免触发重新渲染）
  const positionedPiecesRef = useRef({})
  // 保存当前所有已加载图片的引用及其位置信息
  const loadedImagesRef = useRef({})
  // 当前选择的画布尺寸比例
  const [aspectRatio, setAspectRatio] = useState("1:1")
  // 画布缩放比例
  const [scale, setScale] = useState(1)
  // 保存原始图片数据的引用
  const originalImagesRef = useRef({})
  // 强制重新加载图片的触发器
  const [forceReloadImages, setForceReloadImages] = useState(0)

  // 设置画布缩放 - 优化版，确保在缩放时保持图像质量
  const setCanvasScale = useCallback((newScale) => {
    if (newScale < 0.1) newScale = 0.1
    if (newScale > 5) newScale = 5
    setScale(newScale)

    // 确保在缩放后重新渲染并保持高质量
    const canvas = fabricCanvasRef.current
    if (canvas) {
      // 临时禁用对象缓存以获得更好的缩放质量
      canvas.forEachObject((obj) => {
        obj.set("objectCaching", false)
      })
      canvas.renderAll({ quality: 1.0 })

      // 缩放后恢复缓存状态以保持性能
      setTimeout(() => {
        canvas.forEachObject((obj) => {
          obj.set("objectCaching", false) // 保持禁用缓存以获得更好的质量
        })
        canvas.renderAll({ quality: 1.0 })
      }, 0)
    }
  }, [])
  // 裁剪功能相关状态
  const [isCropMode, setIsCropMode] = useState(false)
  const [cropTarget, setCropTarget] = useState(null)
  const [cropArea, setCropArea] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const cropOverlayRef = useRef(null)
  // 新增:选中图片对象和操作按钮位置
  const [selectedObj, setSelectedObj] = useState(null)
  // 新增:裁剪弹窗状态
  const [showCropModal, setShowCropModal] = useState(false)
  const cropCanvasRef = useRef(null)

  // 颜色数组，用于生成拼图块的占位颜色
  const colors = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#6366f1"]

  // 可用的画布比例选项
  const aspectRatioOptions = [
    { key: "1:1", label: "1:1 (正方形)" },
    { key: "16:9", label: "16:9 (宽屏)" },
    { key: "4:3", label: "4:3 (标准)" },
    { key: "9:16", label: "9:16 (竖屏)" },
  ]

  // 计算画布的实际尺寸，确保所有拼图都能完整显示并保持正确比例
  const getCanvasSize = () => {
    const maxImages = 20
    const pieceSize = 150 // 增大拼图块尺寸以提高图片质量
    const gap = 10
    const baseSize = 1200 // 增大基础尺寸以适应更大的拼图块

    // 计算网格大小
    const gridSize = Math.ceil(Math.sqrt(maxImages))

    // 计算所需的最小画布尺寸（基于拼图块数量）
    const minWidth = gridSize * (pieceSize + gap) + 100 // +100 为边距
    const minHeight = gridSize * (pieceSize + gap) + 100

    // 基于视口和比例计算最大允许尺寸
    const viewportWidth = window.innerWidth * 0.8 // 使用视口宽度的80%
    const viewportHeight = window.innerHeight * 0.7 // 使用视口高度的70%

    // 根据选择的比例计算实际尺寸，确保严格按照所选比例
    switch (aspectRatio) {
      case "1:1":
        // 正方形 - 严格1:1比例
        const squareSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 900)
        return { width: squareSize, height: squareSize }
      case "16:9":
        // 宽屏 - 严格16:9比例
        const targetWidth16x9 = Math.min(viewportWidth, 1200)
        const targetHeight16x9 = Math.round((targetWidth16x9 * 9) / 16)
        // 确保高度足够显示所有拼图
        if (targetHeight16x9 < minHeight) {
          return { width: Math.round((minHeight * 16) / 9), height: minHeight }
        }
        return { width: targetWidth16x9, height: targetHeight16x9 }
      case "4:3":
        // 标准屏 - 严格4:3比例
        const targetWidth4x3 = Math.min(viewportWidth, 1000)
        const targetHeight4x3 = Math.round((targetWidth4x3 * 3) / 4)
        // 确保高度足够显示所有拼图
        if (targetHeight4x3 < minHeight) {
          return { width: Math.round((minHeight * 4) / 3), height: minHeight }
        }
        return { width: targetWidth4x3, height: targetHeight4x3 }
      case "9:16":
        // 竖屏 - 严格9:16比例
        const targetHeight9x16 = Math.min(viewportHeight, 1200)
        const targetWidth9x16 = Math.round((targetHeight9x16 * 9) / 16)
        // 确保宽度足够显示所有拼图
        if (targetWidth9x16 < minWidth) {
          return { width: minWidth, height: Math.round((minWidth * 16) / 9) }
        }
        return { width: targetWidth9x16, height: targetHeight9x16 }
      default:
        // 默认使用正方形
        const defaultSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 900)
        return { width: defaultSize, height: defaultSize }
    }
  }

  const handleAspectRatioChange = useCallback((newRatio) => {
    if (newRatio !== aspectRatio) {
      setAspectRatio(newRatio)
      // 重置缩放比例
      setScale(1)
      // 重置裁剪模式和选中状态
      if (isCropMode) {
        exitCropMode()
      }
      setSelectedObj(null)
      console.log(`[PuzzleCanvas] 切换画布比例为: ${newRatio}`)
      
      // 直接重置画布
      const canvas = fabricCanvasRef.current
      if (canvas) {
        // 清除画布
        canvas.clear()
        
        // 更新画布尺寸
        const newSize = getCanvasSize()
        canvas.setWidth(newSize.width)
        canvas.setHeight(newSize.height)
        
        // 清空引用
        loadedImagesRef.current = {}
        positionedPiecesRef.current = {}
        
        // 强制重新渲染
        canvas.renderAll()
      }
      
      // 触发图片重新加载
      setForceReloadImages(prev => prev + 1)
    }
  }, [aspectRatio, isCropMode])

  // 计算合适的缩放比例，确保画布内容完整显示并保持正确比例
  const calculateScale = useCallback(() => {
    // 获取父容器而不是puzzle-canvas-container本身，避免循环依赖
    const parentContainer = document.querySelector(".puzzle-canvas-container")?.parentElement
    if (!parentContainer) return 1

    const canvasSize = getCanvasSize()
    // 考虑内边距和边框
    const availableWidth = parentContainer.clientWidth - 48 // 减去padding和border
    const availableHeight = parentContainer.clientHeight - 48 // 减去padding和border

    // 计算缩放比例，确保画布不会超出可用空间
    const scaleX = availableWidth / canvasSize.width
    const scaleY = availableHeight / canvasSize.height

    // 返回最小的缩放比例，确保整个画布都能显示并保持正确比例
    return Math.min(scaleX, scaleY, 1) // 不允许放大超过1倍
  }, [aspectRatio])

  // 自动调整缩放比例
  useEffect(() => {
    const autoScale = calculateScale()
    setScale(autoScale)
  }, [calculateScale])

  /**
   * 根据传入的 images 数组生成拼图块数据
   * @returns {Array} 拼图块数据数组
   */
  const generatePiecesFromImages = useCallback(() => {
    // 如果没有传入有效的图片数组，返回空数组
    if (!images || !Array.isArray(images) || images.length === 0) {
      return []
    }

    // 确保最多只有maxImages个拼图块
    const validImages = images.slice(0, maxImages)
    const puzzlePieces = []
    const pieceSize = 80 // 减小拼图块尺寸以适应更多图片

    // 获取当前画布尺寸
    const canvasSize = getCanvasSize()

    // 生成拼图位置配置（动态网格布局）
    // originalX/originalY: 拼图块的正确位置坐标
    // currentX/currentY: 拼图块的初始位置坐标
    const positions = []
    const gap = 10

    // 计算画布中心坐标
    const centerX = Math.round(canvasSize.width / 2 - pieceSize / 2)
    const centerY = Math.round(canvasSize.height / 2 - pieceSize / 2)

    // 为所有图片创建默认位置 - 都放在画布中心
    for (let index = 0; index < maxImages; index++) {
      // 网格位置计算保留用于布局参考，但默认显示位置都在中心
      const gridSize = Math.ceil(Math.sqrt(maxImages))
      const totalGridWidth = gridSize * (pieceSize + gap) - gap
      const totalGridHeight = gridSize * (pieceSize + gap) - gap
      const gridStartX = Math.round((canvasSize.width - totalGridWidth) / 2)
      const gridStartY = Math.round((canvasSize.height - totalGridHeight) / 2)
      const row = Math.floor(index / gridSize)
      const col = index % gridSize
      const originalX = gridStartX + col * (pieceSize + gap)
      const originalY = gridStartY + row * (pieceSize + gap)

      // 所有图片的当前位置都设置为画布中心
      const currentX = centerX
      const currentY = centerY

      positions.push({ originalX, originalY, currentX, currentY })
    }

    // 为每个图片创建拼图块数据对象并添加到数组中
    validImages.forEach((imageData, index) => {
      // 确定图片 URL - 处理传入的可能是 URL 字符串或包含 url 属性的对象
      let imageUrl = ""
      if (typeof imageData === "string") {
        imageUrl = imageData
      } else if (imageData && typeof imageData === "object") {
        imageUrl = imageData.url || imageData.src || ""
      }

      if (!imageUrl) {
        console.warn(`Invalid image data at index ${index}: no valid URL found`)
        return
      }

      // 验证 URL 格式
      try {
        new URL(imageUrl, window.location.origin)
      } catch (error) {
        console.warn(`Invalid URL format at index ${index}: ${imageUrl}`, error)
      }

      // 为每个图片创建一个稳定的标识符 - 只基于URL
      // 这样在图片顺序变化时，仍然能匹配到之前保存的位置信息
      const imageId = imageUrl

      // 检查图片是否已有保存的位置信息（不管是否在正确位置）
      const savedPosition = positionedPiecesRef.current[imageId]
      const hasSavedPosition = savedPosition && (savedPosition.left !== undefined && savedPosition.top !== undefined)

      // 计算画布中心坐标
      const canvasCenterX = Math.round(canvasSize.width / 2 - pieceSize / 2)
      const canvasCenterY = Math.round(canvasSize.height / 2 - pieceSize / 2)

      // 创建拼图块数据对象并添加到数组中
      puzzlePieces.push({
        id: `piece-${index + 1}`,
        imageId: imageId, // 使用URL作为唯一标识
        originalX: positions[index].originalX,
        originalY: positions[index].originalY,
        // 对于有保存位置的图片，使用保存的位置；否则使用默认位置
        currentX: hasSavedPosition ? savedPosition.left : positions[index].currentX,
        currentY: hasSavedPosition ? savedPosition.top : positions[index].currentY,
        imageUrl: imageUrl,
        width: pieceSize,
        height: pieceSize,
        color: colors[index % colors.length], // 循环使用颜色数组
      })
    })
    return puzzlePieces
  }, [images, maxImages, colors])

  // 拼图块之间的最小距离（用于碰撞检测）
  const MIN_DISTANCE = 20
  // 拼图块吸附到正确位置的距离阈值
  const SNAP_DISTANCE = 30
  // 拖动速度阈值，超过此速度不进行吸附（降低到200px/s，更容易触发吸附）
  const VELOCITY_THRESHOLD = 200
  // 吸附节流时间（毫秒）- 降低到20ms，提供流畅体验的同时避免过度计算
  const SNAP_THROTTLE_MS = 20

  // 用于跟踪拖动状态
  const dragStateRef = useRef({
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
    isSnapped: false,
    lastSnapCheckTime: 0, // 添加上次检查吸附的时间
  })

  // 用 ref 存储吸附参数，确保实时读取最新值
  const magneticSnapParamsRef = useRef({
    enabled: magneticSnapEnabled,
    distance: magneticSnapDistance,
  })

  // 监听吸附参数变化，更新 ref（不会触发画布重新初始化）
  useEffect(() => {
    magneticSnapParamsRef.current = {
      enabled: magneticSnapEnabled,
      distance: magneticSnapDistance,
    }
  }, [magneticSnapEnabled, magneticSnapDistance])

  /**
   * 计算与其他对象的磁性吸附位置 - 修复版，确保真正吸附到边界
   * @param {Object} movingObj - 正在移动的对象
   * @returns {Object|null} 吸附位置 {left, top, snappedX, snappedY} 或 null
   */
  const calculateMagneticSnap = (movingObj) => {
    if (!fabricCanvasRef.current) return null

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

    // 使用 ref 中的最新距离值
    const snapDistance = magneticSnapParamsRef.current.distance

    const movingBounds = movingObj.getBoundingRect()
    
    // 计算当前对象在画布上的实际边界
    const movingLeft = movingBounds.left
    const movingRight = movingBounds.left + movingBounds.width
    const movingTop = movingBounds.top
    const movingBottom = movingBounds.top + movingBounds.height
    
    let snapLeft = movingObj.left
    let snapTop = movingObj.top
    let snappedX = false
    let snappedY = false
    let minDistanceX = snapDistance
    let minDistanceY = snapDistance

    // 性能优化：只检查附近的对象
    const maxCheckDistance = snapDistance * 3

    for (const otherObj of objects) {
      if (otherObj === movingObj) continue

      const otherBounds = otherObj.getBoundingRect()
      
      // 计算目标对象的实际边界
      const otherLeft = otherBounds.left
      const otherRight = otherBounds.left + otherBounds.width
      const otherTop = otherBounds.top
      const otherBottom = otherBounds.top + otherBounds.height

      // 快速距离检测
      const centerDistanceX = Math.abs((movingLeft + movingRight) / 2 - (otherLeft + otherRight) / 2)
      const centerDistanceY = Math.abs((movingTop + movingBottom) / 2 - (otherTop + otherBottom) / 2)
      
      if (centerDistanceX > maxCheckDistance + movingBounds.width && 
          centerDistanceY > maxCheckDistance + movingBounds.height) {
        continue
      }

      // 水平方向吸附检测
      // 1. 左边对齐左边
      const leftToLeft = Math.abs(movingLeft - otherLeft)
      if (leftToLeft < minDistanceX) {
        // 计算需要移动到的left值（考虑边界rect和对象left的偏移）
        const offsetX = movingLeft - movingObj.left
        snapLeft = otherLeft - offsetX
        minDistanceX = leftToLeft
        snappedX = true
      }
      
      // 2. 右边对齐右边
      const rightToRight = Math.abs(movingRight - otherRight)
      if (rightToRight < minDistanceX) {
        const offsetX = movingLeft - movingObj.left
        snapLeft = otherRight - movingBounds.width - offsetX
        minDistanceX = rightToRight
        snappedX = true
      }
      
      // 3. 右边吸附到左边（紧贴）
      const rightToLeft = Math.abs(movingRight - otherLeft)
      if (rightToLeft < minDistanceX) {
        const offsetX = movingLeft - movingObj.left
        snapLeft = otherLeft - movingBounds.width - offsetX
        minDistanceX = rightToLeft
        snappedX = true
      }
      
      // 4. 左边吸附到右边（紧贴）
      const leftToRight = Math.abs(movingLeft - otherRight)
      if (leftToRight < minDistanceX) {
        const offsetX = movingLeft - movingObj.left
        snapLeft = otherRight - offsetX
        minDistanceX = leftToRight
        snappedX = true
      }

      // 垂直方向吸附检测
      // 1. 上边对齐上边
      const topToTop = Math.abs(movingTop - otherTop)
      if (topToTop < minDistanceY) {
        const offsetY = movingTop - movingObj.top
        snapTop = otherTop - offsetY
        minDistanceY = topToTop
        snappedY = true
      }
      
      // 2. 下边对齐下边
      const bottomToBottom = Math.abs(movingBottom - otherBottom)
      if (bottomToBottom < minDistanceY) {
        const offsetY = movingTop - movingObj.top
        snapTop = otherBottom - movingBounds.height - offsetY
        minDistanceY = bottomToBottom
        snappedY = true
      }
      
      // 3. 下边吸附到上边（紧贴）
      const bottomToTop = Math.abs(movingBottom - otherTop)
      if (bottomToTop < minDistanceY) {
        const offsetY = movingTop - movingObj.top
        snapTop = otherTop - movingBounds.height - offsetY
        minDistanceY = bottomToTop
        snappedY = true
      }
      
      // 4. 上边吸附到下边（紧贴）
      const topToBottom = Math.abs(movingTop - otherBottom)
      if (topToBottom < minDistanceY) {
        const offsetY = movingTop - movingObj.top
        snapTop = otherBottom - offsetY
        minDistanceY = topToBottom
        snappedY = true
      }
    }

    // 如果至少有一个方向吸附成功，返回吸附位置
    if (snappedX || snappedY) {
      return {
        left: snappedX ? snapLeft : movingObj.left,
        top: snappedY ? snapTop : movingObj.top,
        snappedX,
        snappedY
      }
    }

    return null
  }

  /**
   * 初始化画布的副作用钩子
   */
  useEffect(() => {
    // 确保只有在 canvasRef 有效时才初始化
    if (!canvasRef.current) return

    // 获取当前画布尺寸并创建画布
    const canvasSize = getCanvasSize()

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: canvasSize.width,
      height: canvasSize.height,
      backgroundColor: previewMode ? "transparent" : "#f8fafc", // Changed from #f0f4 to #f8fafc
      selection: !previewMode,
      // 优化渲染设置
      renderOnAddRemove: true,
      preserveObjectStacking: true,
      // 提高图像渲染质量
      enableRetinaScaling: true,
      // 禁用自动裁剪以保持图像完整性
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
    loadedImagesRef.current = {}
    positionedPiecesRef.current = {}

    // 初始化拖动状态
    canvas.on("mouse:down", (e) => {
      if (e.target) {
        dragStateRef.current.lastX = e.target.left
        dragStateRef.current.lastY = e.target.top
        dragStateRef.current.lastTime = Date.now()
        dragStateRef.current.velocity = 0
        dragStateRef.current.isSnapped = false
      }
    })

    // 监听拼图块移动中的事件 - 智能磁性吸附（节流优化版）
    canvas.on("object:moving", (e) => {
      const obj = e.target
      if (!obj) return

      setDraggedPiece(obj)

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

        // 性能优化：节流吸附检测，使用SNAP_THROTTLE_MS控制频率
        const timeSinceLastSnapCheck = currentTime - dragStateRef.current.lastSnapCheckTime
        const shouldCheckSnap = timeSinceLastSnapCheck > SNAP_THROTTLE_MS

        // 只在慢速拖动且启用吸附时进行磁性吸附检测
        if (snapEnabled && velocity < VELOCITY_THRESHOLD && shouldCheckSnap) {
          dragStateRef.current.lastSnapCheckTime = currentTime
          const snapResult = calculateMagneticSnap(obj)

          if (snapResult) {
            // 直接应用吸附位置，确保图片真正贴合到边界
            obj.set({
              left: snapResult.left,
              top: snapResult.top,
            })
            obj.setCoords()
            dragStateRef.current.isSnapped = true
          } else {
            dragStateRef.current.isSnapped = false
          }
        } else if (!snapEnabled || velocity >= VELOCITY_THRESHOLD) {
          // 快速拖动或未启用吸附时，允许自由移动和重叠
          dragStateRef.current.isSnapped = false
        }
      }

      canvas.renderAll()
    })

    // 监听拼图块移动结束的事件
    canvas.on("object:moved", (e) => {
      const obj = e.target
      if (!obj) return

      const pieceData = obj.get("pieceData")
      if (!pieceData) return

      // 计算当前位置与正确位置的距离
      const distanceToOriginal = Math.sqrt(
        Math.pow(obj.left - pieceData.originalX, 2) + Math.pow(obj.top - pieceData.originalY, 2),
      )

      // 如果距离小于吸附阈值，则吸附到正确位置并标记为已定位
      if (distanceToOriginal < SNAP_DISTANCE) {
        obj.animate("left", pieceData.originalX, {
          duration: 200,
          easing: fabric.util.ease.easeOutQuad,
        })
        obj.animate("top", pieceData.originalY, {
          duration: 200,
          easing: fabric.util.ease.easeOutQuad,
          onChange: canvas.renderAll.bind(canvas),
          onComplete: () => {
            // 保存已定位的位置信息到ref中
            positionedPiecesRef.current = {
              ...positionedPiecesRef.current,
              [pieceData.imageId]: {
                left: pieceData.originalX,
                top: pieceData.originalY,
                hasPositioned: true,
              },
            }
            checkPuzzleComplete()
          },
        })

        obj.set("stroke", "#15803d") // 正确位置时显示绿色边框
        obj.set("strokeWidth", 2)
      } else {
        // 即使不在正确位置，也保存当前位置
        positionedPiecesRef.current = {
          ...positionedPiecesRef.current,
          [pieceData.imageId]: {
            left: obj.left,
            top: obj.top,
            hasPositioned: false, // 标记为未完成定位，但保存了位置
          },
        }

        // 清除边框
        obj.set("stroke", "")
        obj.set("strokeWidth", 0)
      }

      // 更新loadedImagesRef中的位置信息
      if (loadedImagesRef.current[pieceData.imageId]) {
        loadedImagesRef.current[pieceData.imageId].left = obj.left
        loadedImagesRef.current[pieceData.imageId].top = obj.top
      }

      // 重置拖动状态
      dragStateRef.current.velocity = 0
      dragStateRef.current.isSnapped = false

      setDraggedPiece(null)
      canvas.renderAll()
    })

    // 监听窗口大小变化，自动调整缩放
    const handleResize = () => {
      requestAnimationFrame(() => {
        const autoScale = calculateScale()
        setScale(autoScale)
      })
    }

    window.addEventListener("resize", handleResize)

    // 组件卸载时清理画布实例和事件监听
    return () => {
      canvas.dispose()
      window.removeEventListener("resize", handleResize)
    }
  }, [aspectRatio, previewMode])

  /**
   * 处理图片更新的副作用钩子
   * 使用增量更新策略：只添加新图片，删除不存在的图片，保留已有图片的位置
   */
  useEffect(() => {
    // 确保画布已初始化
    if (!fabricCanvasRef.current || !canvasRef.current) {
      return
    }

    if (images.length === 0) {
      fabricCanvasRef.current.clear()
      loadedImagesRef.current = {}
      positionedPiecesRef.current = {}
      return
    }

    const canvas = fabricCanvasRef.current

    // 使用标志来防止异步操作在组件卸载或依赖变化后继续执行
    let isCancelled = false

    // 获取当前已加载的图片ID集合
    const currentImageIds = Object.keys(loadedImagesRef.current)
    const newImageIds = images.map(url => url) // URL 就是 imageId

    // 找出需要删除的图片（在画布上但不在新列表中）
    const toRemove = currentImageIds.filter(id => !newImageIds.includes(id))

    // 删除不再需要的图片
    toRemove.forEach(imageId => {
      const loadedImg = loadedImagesRef.current[imageId]
      if (loadedImg && loadedImg.fabricObject) {
        canvas.remove(loadedImg.fabricObject)
      }
      delete loadedImagesRef.current[imageId]
      // 注意：不删除 positionedPiecesRef，以便将来重新添加时恢复位置
    })

    // 找出需要添加的图片（在新列表中但不在画布上）
    const toAdd = newImageIds.filter(id => !currentImageIds.includes(id))

    // 如果没有新图片需要添加，直接返回
    if (toAdd.length === 0) {
      return
    }

    // 生成需要添加的拼图块数据
    const allPieces = generatePiecesFromImages()
    const piecesToAdd = allPieces.filter(piece => toAdd.includes(piece.imageId))

    // 重置完成状态（如果添加了新图片）
    if (piecesToAdd.length > 0) {
      setIsComplete(false)
    }

    // 遍历需要添加的拼图块，创建视觉元素
    piecesToAdd.forEach((piece) => {
      // 先创建占位色块，避免图片加载慢的问题
      const fallbackPiece = createFallbackPiece(piece, canvas)

      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        // 检查是否已取消，防止添加过期的图片
        if (isCancelled) return

        // Store original image data
        originalImagesRef.current[piece.imageId] = {
          image: img,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        }

        // Create fabric image from the loaded image
        fabric.FabricImage.fromURL(piece.imageUrl, { crossOrigin: "anonymous" })
          .then((fabricImg) => {
            // 再次检查是否已取消
            if (isCancelled) return

            if (fabricImg && fabricImg.getElement()) {
              // Remove fallback
              if (fallbackPiece) {
                canvas.remove(fallbackPiece)
              }
              setupPuzzlePiece(fabricImg, piece, canvas)
            }
          })
          .catch((err) => {
            console.error("Failed to load image:", err)
          })
      }
      img.onerror = (err) => {
        console.error("Failed to load original image:", err)
      }
      img.src = piece.imageUrl
    })

    /**
     * 创建拼图块的占位色块
     * @param {Object} piece - 拼图块数据
     * @param {Object} canvas - Fabric.js Canvas 实例
     * @returns {Object} 创建的占位矩形对象
     */
    function createFallbackPiece(piece, canvas) {
      const rect = new fabric.Rect({
        width: piece.width,
        height: piece.height,
        fill: piece.color,
        stroke: "#ffffff",
        strokeWidth: 2,
        rx: 8, // 圆角半径
        ry: 8,
      })
      setupPuzzlePiece(rect, piece, canvas)
      // 返回创建的占位色块，以便后续可以移除
      return rect
    }

    // Cleanup function: 当依赖变化或组件卸载时，取消所有未完成的异步操作
    return () => {
      isCancelled = true
    }
  }, [images, onComplete, forceReloadImages])

  /**
   * 检查拼图是否完成
   * 当所有拼图块都位于正确位置时，标记拼图完成
   */
  const checkPuzzleComplete = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()
    let correctPieces = 0

    // 检查每个拼图块是否位于正确位置
    objects.forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (!pieceData) return

      const distance = Math.sqrt(
        Math.pow(obj.left - pieceData.originalX, 2) + Math.pow(obj.top - pieceData.originalY, 2),
      )

      // 如果距离小于阈值，视为正确位置
      if (distance < 10) {
        correctPieces++
      }
    })

    // 当所有拼图块都位于正确位置时，标记拼图完成
    if (correctPieces === objects.length && objects.length > 0) {
      setIsComplete(true)
      // 如果提供了 onComplete 回调，调用它
      if (typeof onComplete === "function") {
        onComplete()
      }
    }
  }

  // 新增：图片裁剪弹窗逻辑
  const openCropModal = (fabricObj) => {
    setCropTarget(fabricObj)
    setShowCropModal(true)
  }
  const handleCropConfirm = async () => {
    if (!cropTarget || !cropCanvasRef.current) {
      setShowCropModal(false)
      return
    }
    try {
      const cropper = cropCanvasRef.current?.cropper
      if (!cropper) {
        setShowCropModal(false)
        return
      }

      // 使用Cropper.js 2.0.1 API获取准确的裁剪数据
      // 1. 获取图片源URL
      const imgSrc = cropTarget.getSrc()
      if (!imgSrc) {
        setShowCropModal(false)
        return
      }

      // 2. 创建新的Image对象用于绘制
      const tempImg = new Image()
      tempImg.crossOrigin = "anonymous"

      // 3. 使用Promise处理图片加载
      await new Promise((resolve, reject) => {
        tempImg.onload = resolve
        tempImg.onerror = reject
        tempImg.src = imgSrc
      })

      // 4. 获取裁剪数据 - 添加兼容性处理
      let cropX = 0,
        cropY = 0,
        croppedWidth = 0,
        croppedHeight = 0

      try {
        // 优先尝试使用getCropBoxData等API（适用于cropperjs 2.0.1）
        if (
          typeof cropper.getCropBoxData === "function" &&
          typeof cropper.getCanvasData === "function" &&
          typeof cropper.getImageData === "function"
        ) {
          const cropBoxData = cropper.getCropBoxData()
          const canvasData = cropper.getCanvasData()
          const imageData = cropper.getImageData()

          // 计算裁剪区域在原始图片中的精确位置和大小
          const scaleX = imageData.naturalWidth / imageData.width
          const scaleY = imageData.naturalHeight / imageData.height

          // 计算实际裁剪位置（相对于原始图片）
          cropX = Math.max(0, Math.floor((cropBoxData.left - canvasData.left - imageData.left) * scaleX))
          cropY = Math.max(0, Math.floor((cropBoxData.top - canvasData.top - imageData.top) * scaleY))
          croppedWidth = Math.floor(cropBoxData.width * scaleX)
          croppedHeight = Math.floor(cropBoxData.height * scaleY)
        } else {
          // 回退到之前的方法（getCropperSelection）
          const selection = cropper.getCropperSelection()
          if (!selection) {
            setShowCropModal(false)
            return
          }

          const rect = selection.getBoundingClientRect()
          const sourceWidth = tempImg.naturalWidth
          const sourceHeight = tempImg.naturalHeight

          const container = document.querySelector(".cropper-container")
          if (!container) {
            setShowCropModal(false)
            return
          }

          const containerRect = container.getBoundingClientRect()
          const scaleX = sourceWidth / containerRect.width
          const scaleY = sourceHeight / containerRect.height

          cropX = Math.max(0, Math.floor((rect.left - containerRect.left) * scaleX))
          cropY = Math.max(0, Math.floor((rect.top - containerRect.top) * scaleY))
          croppedWidth = Math.floor(rect.width * scaleX)
          croppedHeight = Math.floor(rect.height * scaleY)
        }

        // 确保裁剪尺寸有效
        if (croppedWidth <= 0 || croppedHeight <= 0) {
          console.error("无效的裁剪尺寸", croppedWidth, croppedHeight)
          setShowCropModal(false)
          return
        }
      } catch (error) {
        console.error("获取裁剪数据时出错", error)
        setShowCropModal(false)
        return
      }

      // 5. 创建新的canvas并绘制裁剪区域
      const tempCanvas = document.createElement("canvas")
      const ctx = tempCanvas.getContext("2d")
      if (!ctx) {
        setShowCropModal(false)
        return
      }

      // 设置canvas尺寸为裁剪区域大小
      tempCanvas.width = croppedWidth
      tempCanvas.height = croppedHeight

      // 绘制裁剪区域 - 使用精确计算的裁剪位置和大小
      ctx.drawImage(
        tempImg,
        Math.max(0, Math.floor(cropX)),
        Math.max(0, Math.floor(cropY)),
        croppedWidth,
        croppedHeight,
        0,
        0,
        croppedWidth,
        croppedHeight,
      )

      // 获取裁剪后的数据URL
      const croppedDataUrl = tempCanvas.toDataURL("image/png")

      const canvas = fabricCanvasRef.current
      if (!canvas) {
        setShowCropModal(false)
        return
      }

      const originalPieceData = cropTarget.get("pieceData")
      const left = cropTarget.left
      const top = cropTarget.top

      // 移除原图片
      canvas.remove(cropTarget)

      // 创建新的裁剪后图片对象
      fabric.FabricImage.fromURL(croppedDataUrl, {
        crossOrigin: "anonymous",
        left,
        top,
        originX: "left",
        originY: "top",
      })
        .then((img) => {
          if (img && img.getElement()) {
            // 关键修改：保持裁剪前后视觉尺寸一致
            // 获取裁剪前图片在画布上的实际显示尺寸
            const originalDisplayWidth = cropTarget.scaleX * cropTarget.width
            const originalDisplayHeight = cropTarget.scaleY * cropTarget.height

            // 获取裁剪后图片的原始宽高
            const cropImgNaturalWidth = img.width
            const cropImgNaturalHeight = img.height

            // 计算裁剪后图片需要的缩放比例，使其视觉尺寸与裁剪前保持一致
            // 保持宽高比，确保不发生拉伸
            const scaleFactor = Math.min(
              originalDisplayWidth / cropImgNaturalWidth,
              originalDisplayHeight / cropImgNaturalHeight,
            )

            // 更新拼图块数据，保持原始显示尺寸
            const piece = {
              ...originalPieceData,
              currentX: left,
              currentY: top,
              width: originalDisplayWidth,
              height: originalDisplayHeight,
            }

            // 按实际裁剪比例缩放，保持原图比例
            const scaleX = piece.width / croppedWidth
            const scaleY = piece.height / croppedHeight

            img.set({
              scaleX: scaleX,
              scaleY: scaleY,
            })

            // 设置拼图块并添加到画布
            setupPuzzlePiece(img, piece, canvas)
            setSelectedObj(img)
          }
          setShowCropModal(false)
        })
        .catch((err) => {
          console.error("创建裁剪后图片时出错:", err)
          setShowCropModal(false)
        })
    } catch (error) {
      console.error("裁剪图片时出错:", error)
      setShowCropModal(false)
    }
  }

  // 简化选中事件监听，仅处理选择清除
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return
    const handleCleared = () => {
      setSelectedObj(null)
    }
    canvas.on("selection:cleared", handleCleared)
    return () => {
      canvas.off("selection:cleared", handleCleared)
    }
  }, [])

  // 切换裁剪模式
  const toggleCropMode = (fabricObj) => {
    if (!fabricObj || !(fabricObj instanceof fabric.FabricImage)) return

    if (isCropMode && cropTarget === fabricObj) {
      exitCropMode()
      return
    }

    if (isCropMode) {
      exitCropMode()
    }

    const canvas = fabricCanvasRef.current
    if (canvas) {
      canvas.selection = false
      canvas.forEachObject((obj) => {
        obj.selectable = false
        obj.evented = false
        obj.hasControls = false
        obj.hasBorders = false
      })
      canvas.discardActiveObject()
      canvas.renderAll()
    }

    setCropTarget(fabricObj)
    setIsCropMode(true)

    // Get bounding rect and set crop area
    const boundingRect = fabricObj.getBoundingRect(true, true)

    setCropArea({
      x: boundingRect.left,
      y: boundingRect.top,
      width: boundingRect.width,
      height: boundingRect.height,
    })
  }

  // 退出裁剪模式
  const exitCropMode = () => {
    setIsCropMode(false)
    setCropTarget(null)

    const canvas = fabricCanvasRef.current
    if (canvas) {
      canvas.selection = true
      canvas.forEachObject((obj) => {
        obj.selectable = true
        obj.evented = true
        obj.hasControls = true
        obj.hasBorders = true
      })
      canvas.renderAll()
    }
  }

  // 取消裁剪 - 不应用更改
  const cancelCrop = () => {
    exitCropMode()
  }

  // 应用裁剪 - 优化版，提高裁剪后图片清晰度
  const applyCrop = async () => {
    if (!isCropMode || !cropTarget) return

    try {
      const imgSrc = cropTarget.getSrc()
      if (!imgSrc) return

      const tempImg = new Image()
      tempImg.crossOrigin = "anonymous"

      await new Promise((resolve, reject) => {
        tempImg.onload = resolve
        tempImg.onerror = reject
        tempImg.src = imgSrc
      })

      const imgBoundingRect = cropTarget.getBoundingRect(true, true)

      const relativeX = cropArea.x - imgBoundingRect.left
      const relativeY = cropArea.y - imgBoundingRect.top

      // 计算原始缩放比例
      const scaleToOriginal = tempImg.naturalWidth / imgBoundingRect.width

      // 计算裁剪区域在原始图像中的坐标和尺寸
      const cropX = relativeX * scaleToOriginal
      const cropY = relativeY * scaleToOriginal
      const cropW = cropArea.width * scaleToOriginal
      const cropH = cropArea.height * scaleToOriginal

      // 边界检查，确保不超出原始图像范围
      const safeCropX = Math.max(0, Math.floor(cropX))
      const safeCropY = Math.max(0, Math.floor(cropY))
      const safeCropW = Math.min(tempImg.naturalWidth - safeCropX, Math.max(1, Math.ceil(cropW)))
      const safeCropH = Math.min(tempImg.naturalHeight - safeCropY, Math.max(1, Math.ceil(cropH)))

      // 创建裁剪画布 - 使用OffscreenCanvas以获得更好性能和质量
      const cropCanvas = document.createElement("canvas")
      cropCanvas.width = safeCropW
      cropCanvas.height = safeCropH

      // 获取2D上下文，设置最佳质量参数
      const cropCtx = cropCanvas.getContext("2d", {
        alpha: true,
        willReadFrequently: false,
        desynchronized: false,
      })
      if (!cropCtx) return

      // Set high-quality rendering
      cropCtx.imageSmoothingEnabled = true
      cropCtx.imageSmoothingQuality = "high"

      // 执行高质量裁剪 - 使用原始图像尺寸，避免缩放时的质量损失
      cropCtx.drawImage(tempImg, safeCropX, safeCropY, safeCropW, safeCropH, 0, 0, safeCropW, safeCropH)

      // 创建Blob对象以获取更高质量的图像数据
      // 首先尝试使用toBlob方法，如果失败再回退到toDataURL
      let croppedDataUrl = null
      try {
        croppedDataUrl = await new Promise((resolve, reject) => {
          cropCanvas.toBlob(
            (blob) => {
              if (blob) {
                // 使用FileReader读取Blob为DataURL
                const reader = new FileReader()
                reader.onloadend = () => resolve(reader.result)
                reader.onerror = reject
                reader.readAsDataURL(blob)
              } else {
                resolve(cropCanvas.toDataURL("image/png", 1.0))
              }
            },
            "image/png",
            1.0, // 最高质量设置
          )
        })
      } catch (error) {
        // 回退到toDataURL方法
        console.warn("toBlob方法失败，使用toDataURL回退:", error)
        croppedDataUrl = cropCanvas.toDataURL("image/png", 1.0)
      }

      const fabricCanvas = fabricCanvasRef.current
      if (!fabricCanvas) return

      const originalPieceData = cropTarget.get("pieceData")

      const left = cropArea.x
      const top = cropArea.y

      // 移除原图片
      fabricCanvas.remove(cropTarget)

      // 创建新的裁剪后的图片，优化渲染质量
      fabric.FabricImage.fromURL(croppedDataUrl, {
        crossOrigin: "anonymous",
        left,
        top,
        originX: "left",
        originY: "top",
        // 禁用对象缓存，确保实时高质量渲染
        objectCaching: false,
        // 设置高质量渲染选项
        filtering: "bilinear",
        preserveObjectStacking: true,
      })
        .then((img) => {
          if (img && img.getElement()) {
            const targetDisplayWidth = cropArea.width
            const targetDisplayHeight = cropArea.height

            const croppedNaturalWidth = img.width
            const croppedNaturalHeight = img.height

            const scaleX = targetDisplayWidth / croppedNaturalWidth
            const scaleY = targetDisplayHeight / croppedNaturalHeight

            // 优化图片对象的渲染设置
            img.set({
              scaleX: scaleX,
              scaleY: scaleY,
              // 暂时禁用缓存以获得更高质量
              objectCaching: false,
              // 设置高质量渲染选项
              filtering: "bilinear",
              preserveObjectStacking: true,
            })

            const piece = {
              ...originalPieceData,
              currentX: left,
              currentY: top,
              width: targetDisplayWidth,
              height: targetDisplayHeight,
            }

            setupPuzzlePiece(img, piece, fabricCanvas)
            setSelectedObj(img)
          }

          setIsCropMode(false)
          setCropTarget(null)

          if (fabricCanvas) {
            fabricCanvas.selection = true
            fabricCanvas.forEachObject((obj) => {
              obj.selectable = true
              obj.evented = true
              obj.hasControls = !previewMode
              obj.hasBorders = !previewMode
              // 确保所有对象都使用高质量渲染
              obj.set("objectCaching", false)
              obj.set("filtering", "bilinear")
            })
            fabricCanvas.renderAll()
          }
        })
        .catch((err) => {
          console.error("创建裁剪后图片时出错:", err)
          exitCropMode()
        })
    } catch (error) {
      console.error("裁剪图片时出错:", error)
      exitCropMode()
    }
  }

  // 顶层定义 setupPuzzlePiece，所有逻辑都可访问 - 优化版，保留原始分辨率
  function setupPuzzlePiece(fabricObj, piece, canvas) {
    if (!fabricObj || !piece || !canvas) return

    if (fabricObj instanceof fabric.FabricImage) {
      // 关键点：保留原始分辨率，但设置合适的显示缩放
      // 保存原始图像尺寸信息，用于导出时恢复
      fabricObj.set({
        originalWidth: fabricObj.width,
        originalHeight: fabricObj.height,
      })

      // 计算合适的显示缩放比例，保持图片清晰度
      // 不再强制缩放到固定的小尺寸，而是基于原始图片大小设置合理的显示比例
      const targetDisplaySize = 150 // 增大显示尺寸以提高清晰度
      const scaleX = targetDisplaySize / fabricObj.width
      const scaleY = targetDisplaySize / fabricObj.height
      const displayScale = Math.min(1, Math.min(scaleX, scaleY)) // 不放大原图，但可以缩小

      // 应用显示缩放，但保留原始尺寸信息
      fabricObj.set({
        scaleX: displayScale,
        scaleY: displayScale,
      })

      // 如果图片没有保存的位置（新添加的图片），则居中显示
      // 计算实际显示尺寸（缩放后的尺寸）
      const actualDisplayWidth = fabricObj.width * displayScale
      const actualDisplayHeight = fabricObj.height * displayScale

      // 获取当前画布尺寸
      const canvasSize = getCanvasSize()

      // 如果使用的是默认位置（画布中心附近），重新计算精确的居中位置
      // 检查是否是默认位置：距离画布中心很近（误差在100px以内）
      const roughCenterX = canvasSize.width / 2
      const roughCenterY = canvasSize.height / 2
      const distanceFromCenter = Math.sqrt(
        Math.pow(piece.currentX - roughCenterX, 2) +
        Math.pow(piece.currentY - roughCenterY, 2)
      )

      // 如果是新图片（使用默认位置），则精确居中
      if (distanceFromCenter < 100) {
        // 计算真正的居中位置（考虑实际显示尺寸）
        piece.currentX = Math.round((canvasSize.width - actualDisplayWidth) / 2)
        piece.currentY = Math.round((canvasSize.height - actualDisplayHeight) / 2)
      }

      // 优化图像渲染质量设置 - 关键提升质量的参数
      fabricObj.set({
        selectable: !previewMode,
        hasControls: !previewMode,
        hasBorders: !previewMode,
        lockUniScaling: false,
        lockScalingFlip: true,
        lockRotation: false,
        // 关键质量优化参数
        objectCaching: false, // 禁用缓存以获得实时高质量渲染
        filtering: "bilinear", // 使用高质量滤波
        noScaleCache: true, // 确保每次缩放都重新渲染，避免模糊
        imageSmoothingEnabled: true,
        imageSmoothingQuality: "high",
        lockMovementX: previewMode,
        lockMovementY: previewMode,
        borderColor: "#6366f1",
        cornerColor: "#6366f1",
        cornerSize: 8,
        transparentCorners: false,
        // 额外优化设置
        preserveObjectStacking: true,
        imageSmoothing: true,
        // 额外优化：确保图像比例正确
        clipPath: null, // 确保无裁剪
        excludeFromExport: false,
      })

      if (!previewMode) {
        // 添加双击事件，进入裁剪模式
        fabricObj.on("mousedblclick", () => {
          toggleCropMode(fabricObj)
        })

        // 选中图片时设置为当前选中对象
        fabricObj.on("selected", () => {
          setSelectedObj(fabricObj)
        })
      }

      // 确保图像按照原比例正确显示并提高渲染质量
      const imgElement = fabricObj.getElement()
      if (imgElement) {
        // 清理可能的样式冲突
        imgElement.style.removeProperty("imageRendering")
        imgElement.style.removeProperty("-webkit-imageRendering")
        imgElement.style.removeProperty("-moz-imageRendering")
        imgElement.style.removeProperty("-o-imageRendering")

        // 为不同浏览器设置一致的高质量渲染样式
        imgElement.style.imageRendering = "optimizeQuality"
        // 为webkit浏览器添加增强样式
        imgElement.style.imageRendering = "-webkit-optimize-contrast"

        // 额外优化：设置图像渲染质量
        imgElement.setAttribute("crossOrigin", "anonymous")

        // 为Firefox设置高质量渲染
        if (navigator.userAgent.includes("Firefox")) {
          imgElement.style.imageRendering = "optimizeQuality"
        }
      }
    }

    // 应用通用设置
    fabricObj.set({
      left: piece.currentX,
      top: piece.currentY,
      selectable: !previewMode,
      cornerStyle: "circle",
      cornerColor: "#6366f1", // 统一使用裁剪模式相同的颜色
      cornerSize: 8,
      transparentCorners: false,
      shadow: new fabric.Shadow({
        color: "rgba(0,0,0,0.2)",
        blur: 8,
        offsetX: 2,
        offsetY: 2,
      }),
      // 提高渲染质量的通用设置
      objectCaching: false,
      filtering: "bilinear",
      preserveObjectStacking: true,
      // 提高图像质量的额外设置
      globalCompositeOperation: "source-over",
      clipPath: null,
      excludeFromExport: false,
      // 提高渲染性能同时保持质量
      statefullCache: false,
    })

    // 存储拼图块的有效位置和数据
    fabricObj.set("lastValidLeft", piece.currentX)
    fabricObj.set("lastValidTop", piece.currentY)
    fabricObj.set("pieceData", piece)

    // 保存fabric对象引用到loadedImagesRef中
    loadedImagesRef.current[piece.imageId] = {
      fabricObject: fabricObj,
      left: piece.currentX,
      top: piece.currentY,
      hasPositioned: positionedPiecesRef.current[piece.imageId]?.hasPositioned || false,
    }

    // 添加到画布并渲染
    canvas.add(fabricObj)
    // 强制高质量渲染
    // 禁用抗锯齿以避免模糊效果
    canvas.getContext().imageSmoothingEnabled = true
    canvas.getContext().imageSmoothingQuality = "high"
    canvas.renderAll({ quality: 1.0 })
  }

  const exportHighResImage = useCallback(() => {
    try {
      // 获取fabric.js canvas实例
      const canvas = fabricCanvasRef.current
      if (!canvas) {
        console.error("Fabric.js canvas not found")
        return null
      }

      // 导出前关闭所有对象的缓存，防止模糊
      canvas.getObjects().forEach((obj) => {
        if (obj && typeof obj.set === 'function') {
          obj.set('objectCaching', false)
        }
      })

      // 强制重新渲染以应用缓存设置
      canvas.renderAll()

      // 使用fabric.js的toDataURL方法进行高分辨率导出
      const dataUrl = canvas.toDataURL({
        format: 'png',
        multiplier: 4, // 4倍分辨率
        quality: 1,    // 最高质量
        enableRetinaScaling: true
      })

      return dataUrl
    } catch (error) {
      console.error("Error during export:", error)
      return null
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      exportHighResImage,
    }),
    [exportHighResImage],
  )

  // 渲染拼图画布组件
  return (
    <React.Fragment>
      <GlobalStyles />
      {/* 移除最大宽度限制，使用全屏布局，让容器占满可用空间 */}
      <div className="w-full h-full flex flex-col overflow-hidden">
        {/* 画布比例选择器 - 移回到组件内部 */}
        {!previewMode && !isCropMode && (
          <div className="p-4 bg-white border-b border-gray-200">
            <div className="flex items-center gap-4">
              <label htmlFor="aspectRatioSelect" className="text-sm font-medium text-gray-700">
                画布比例:
              </label>
              <select
                id="aspectRatioSelect"
                value={aspectRatio}
                onChange={(e) => handleAspectRatioChange(e.target.value)}
                className="rounded-md border border-gray-300 bg-white py-1.5 px-3 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
              >
                {aspectRatioOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
        {/* 支持缩放的画布容器 - 全屏显示，确保严格按比例缩放 */}
        <div className="flex-1 flex items-center justify-center bg-gray-100 p-2 overflow-auto">
          <div
            className="puzzle-canvas-container border-2 border-border rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center"
            style={{
              width: getCanvasSize().width * scale,
              height: getCanvasSize().height * scale,
              maxWidth: '100%',
              maxHeight: '100%',
              position: "relative",
              transformOrigin: "center",
              transition: "width 0.3s ease, height 0.3s ease",
            }}
          >
            <canvas
              ref={canvasRef}
              className="block"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
            {/* 操作提示：双击图片进入裁剪模式 */}
            {selectedObj && !isCropMode && !previewMode && (
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 10,
                  background: "rgba(255,255,255,0.95)",
                  borderRadius: 4,
                  padding: "4px 8px",
                  fontSize: "12px",
                  color: "#666",
                }}
              >
                双击图片进入裁剪模式
              </div>
            )}

            {/* 裁剪模式下显示裁剪覆盖层 */}
            {isCropMode && cropTarget && (
              <CropOverlay
                cropArea={cropArea}
                setCropArea={setCropArea}
                canvasSize={getCanvasSize()}
                scale={scale}
                onApply={applyCrop}
                onCancel={cancelCrop}
              />
            )}
          </div>
        </div>
      </div>
    </React.Fragment>
  )
}

export default React.forwardRef(PuzzleCanvas)

