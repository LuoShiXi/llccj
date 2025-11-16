"use client"

// 导入必要的 React 钩子、Fabric.js 库、UI 组件和图标
import React, { useState, useRef, useEffect, useCallback, useImperativeHandle } from "react"
import * as fabric from "fabric"
import AspectRatioSelector from "../components/AspectRatioSelector"
import { Button } from "../components/ui/Button"
import { Download, Trash2, Plus, X } from "lucide-react"

/**
 * 拼图画布组件
 * @param {Object} props - 组件属性
 * @param {Array} props.images - 传入的图片数组，用于创建拼图块
 * @param {Function} props.onImageDoubleClick - 图片双击回调函数
 * @param {number} props.maxImages - 最大支持的图片数量，默认为20
 * @param {boolean} props.magneticSnapEnabled - 是否启用磁性吸附，默认为true
 * @param {number} props.magneticSnapDistance - 磁性吸附距离，默认为10
 * @param {string} props.backgroundColor - 背景颜色值（RGB格式或"transparent"）
 * @param {string} props.backgroundImage - 背景图片URL（固定比例填充画布）
 * @param {number} props.backgroundImageScale - 背景图片缩放比例（0.1-3.0，默认1.0）
 * @param {number} props.backgroundImageOpacity - 背景图片透明度（0-1，默认1.0）
 * @param {Function} props.onDownload - 下载图片的回调函数
 * @param {Array} props.selectedImageUrls - 选中的图片URL数组
 * @param {Function} props.onDeleteImage - 删除图片的回调函数 (imageUrl)
 * @param {Function} props.onImageUpload - 上传图片的回调函数
 * @param {React.RefObject} props.fileInputRef - 文件输入框的引用
 * @param {number} props.exportResolution - 导出分辨率倍数（1, 2, 4, 6等）
 * @param {Function} props.onExportResolutionChange - 分辨率改变回调函数
 */
function PuzzleCanvas({ images = [], onImageDoubleClick, maxImages = 20, previewMode = false, magneticSnapEnabled = true, magneticSnapDistance = 10, backgroundColor = "rgb(248, 250, 252)", backgroundImage = null, backgroundImageScale = 1.0, backgroundImageOpacity = 1.0, onDownload, selectedImageUrls = [], onDeleteImage, onImageUpload, fileInputRef, exportResolution = 4, onExportResolutionChange }, ref) {
  // canvas DOM 元素的引用
  const canvasRef = useRef(null)
  // Fabric.js Canvas 实例的引用
  const fabricCanvasRef = useRef(null)
  // 保存已定位图片的位置信息（使用ref避免触发重新渲染）
  const positionedPiecesRef = useRef({})
  // 保存当前所有已加载图片的引用及其位置信息
  const loadedImagesRef = useRef({})
  // 当前选择的画布尺寸比例
  const [aspectRatio, setAspectRatio] = useState("1:1")
  // 画布缩放比例
  const [scale, setScale] = useState(1)
  // 强制重新加载图片的触发器
  const [forceReloadImages, setForceReloadImages] = useState(0)
  // 背景图片对象引用
  const backgroundImageRef = useRef(null)
  // 当前选中的图片ID（用于显示操作面板）
  const [selectedImageId, setSelectedImageId] = useState(null)
  // 提示信息显示状态
  const [showTip, setShowTip] = useState(true)

  // 可用的画布比例选项
  const aspectRatioOptions = [
    { key: "1:1", label: "1:1 (正方形)" },
    { key: "16:9", label: "16:9 (宽屏)" },
    { key: "4:3", label: "4:3 (标准)" },
    { key: "9:16", label: "9:16 (竖屏)" },
  ]

  // 计算画布的实际尺寸，确保所有拼图都能完整显示并保持正确比例
  const getCanvasSize = (ratio) => {
    // 如果传入了比例参数，使用传入的；否则使用当前状态
    const currentRatio = ratio || aspectRatio
    const pieceSize = 150 // 增大拼图块尺寸以提高图片质量
    const gap = 10

    // 计算网格大小
    const gridSize = Math.ceil(Math.sqrt(maxImages))

    // 计算所需的最小画布尺寸（基于拼图块数量）
    const minWidth = gridSize * (pieceSize + gap) + 100 // +100 为边距
    const minHeight = gridSize * (pieceSize + gap) + 100

    // 扩大可用空间 - 使用更大比例的视口空间，并增加最大尺寸限制
    const viewportWidth = window.innerWidth * 0.95 // 从80%提升到95%
    const viewportHeight = window.innerHeight * 0.85 // 从70%提升到85%

    // 根据选择的比例计算实际尺寸，大幅提高最大尺寸限制
    switch (currentRatio) {
      case "1:1":
        // 正方形 - 严格1:1比例，最大尺寸从900提升到2400
        const squareSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 2400)
        return { width: squareSize, height: squareSize }
      case "16:9":
        // 宽屏 - 严格16:9比例，最大宽度从1200提升到3200
        const targetWidth16x9 = Math.min(viewportWidth, 3200)
        const targetHeight16x9 = Math.round((targetWidth16x9 * 9) / 16)
        // 确保高度足够显示所有拼图
        if (targetHeight16x9 < minHeight) {
          return { width: Math.round((minHeight * 16) / 9), height: minHeight }
        }
        return { width: targetWidth16x9, height: targetHeight16x9 }
      case "4:3":
        // 标准屏 - 严格4:3比例，最大宽度从1000提升到2800
        const targetWidth4x3 = Math.min(viewportWidth, 2800)
        const targetHeight4x3 = Math.round((targetWidth4x3 * 3) / 4)
        // 确保高度足够显示所有拼图
        if (targetHeight4x3 < minHeight) {
          return { width: Math.round((minHeight * 4) / 3), height: minHeight }
        }
        return { width: targetWidth4x3, height: targetHeight4x3 }
      case "9:16":
        // 竖屏 - 严格9:16比例，最大高度从1200提升到3200
        const targetHeight9x16 = Math.min(viewportHeight, 3200)
        const targetWidth9x16 = Math.round((targetHeight9x16 * 9) / 16)
        // 确保宽度足够显示所有拼图
        if (targetWidth9x16 < minWidth) {
          return { width: minWidth, height: Math.round((minWidth * 16) / 9) }
        }
        return { width: targetWidth9x16, height: targetHeight9x16 }
      default:
        // 默认使用正方形，最大尺寸2400
        const defaultSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 2400)
        return { width: defaultSize, height: defaultSize }
    }
  }

  const handleAspectRatioChange = useCallback((newRatio) => {
    if (newRatio !== aspectRatio) {
      const canvas = fabricCanvasRef.current
      if (canvas) {
        // 计算所有图片的边界框（找出最小和最大坐标）
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

        canvas.getObjects().forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            const bounds = obj.getBoundingRect()
            minX = Math.min(minX, bounds.left)
            minY = Math.min(minY, bounds.top)
            maxX = Math.max(maxX, bounds.left + bounds.width)
            maxY = Math.max(maxY, bounds.top + bounds.height)
          }
        })

        // 计算图片组的中心点
        const groupCenterX = (minX + maxX) / 2
        const groupCenterY = (minY + maxY) / 2

        // 保存所有图片相对于组中心的偏移量
        canvas.getObjects().forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            const offsetX = obj.left - groupCenterX
            const offsetY = obj.top - groupCenterY

            positionedPiecesRef.current[pieceData.imageId] = {
              offsetX: offsetX,
              offsetY: offsetY,
              scaleX: obj.scaleX,
              scaleY: obj.scaleY,
              angle: obj.angle || 0,
            }
          }
        })

        // 清除画布（但保留了位置引用）
        canvas.clear()
        loadedImagesRef.current = {}

        // 更新画布尺寸（使用新比例计算）
        const newSize = getCanvasSize(newRatio)
        canvas.setWidth(newSize.width)
        canvas.setHeight(newSize.height)

        // 更新比例状态
        setAspectRatio(newRatio)
        setScale(1)
        canvas.renderAll()

        // 延迟触发图片重新加载，确保画布尺寸已更新
        setTimeout(() => {
          setForceReloadImages(prev => prev + 1)
        }, 10)
      } else {
        setAspectRatio(newRatio)
        setScale(1)
      }
    }
  }, [aspectRatio])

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

  // 当 scale 或画布尺寸变化时，更新 canvas 的显示尺寸
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !canvasRef.current) return

    const canvasSize = getCanvasSize()
    const containerWidth = canvasSize.width * scale
    const containerHeight = canvasSize.height * scale

    // 获取 canvas 的容器元素（Fabric.js 创建的 wrapper）
    const canvasWrapper = canvasRef.current.parentElement
    if (canvasWrapper) {
      // 确保 wrapper 的尺寸与外层容器一致，并设置 overflow: hidden 防止内容溢出
      canvasWrapper.style.width = `${containerWidth}px`
      canvasWrapper.style.height = `${containerHeight}px`
      canvasWrapper.style.overflow = 'hidden'
      canvasWrapper.style.position = 'relative'
    }

    // 直接设置 canvas 元素的 CSS 尺寸，让浏览器自动缩放
    // 保持 canvas 的实际绘制尺寸不变（通过 setWidth/setHeight 设置的）
    if (canvas.lowerCanvasEl) {
      canvas.lowerCanvasEl.style.width = `${containerWidth}px`
      canvas.lowerCanvasEl.style.height = `${containerHeight}px`
    }
    if (canvas.upperCanvasEl) {
      canvas.upperCanvasEl.style.width = `${containerWidth}px`
      canvas.upperCanvasEl.style.height = `${containerHeight}px`
    }

    canvas.renderAll()
  }, [scale, aspectRatio])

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

    // 计算画布中心坐标（所有新图片默认放在中心）
    const centerX = Math.round(canvasSize.width / 2 - pieceSize / 2)
    const centerY = Math.round(canvasSize.height / 2 - pieceSize / 2)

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

      // 检查图片是否已有保存的位置信息（使用偏移量）
      const savedPosition = positionedPiecesRef.current[imageId]
      const hasSavedOffset = savedPosition && (savedPosition.offsetX !== undefined && savedPosition.offsetY !== undefined)

      // 计算最终位置
      let finalX, finalY

      if (hasSavedOffset) {
        // 使用偏移量计算新的绝对位置（相对于新画布中心）
        const newCenterX = canvasSize.width / 2
        const newCenterY = canvasSize.height / 2
        finalX = newCenterX + savedPosition.offsetX
        finalY = newCenterY + savedPosition.offsetY
      } else {
        // 使用默认位置（画布中心）
        finalX = centerX
        finalY = centerY
      }

      // 创建拼图块数据对象并添加到数组中
      puzzlePieces.push({
        id: `piece-${index + 1}`,
        imageId: imageId, // 使用URL作为唯一标识
        imageIndex: index, // 保存在 images 数组中的索引
        currentX: finalX,
        currentY: finalY,
        imageUrl: imageUrl,
        width: pieceSize,
        height: pieceSize,
      })
    })
    return puzzlePieces
  }, [images, maxImages, aspectRatio])

  // 拖动速度阈值，超过此速度不进行吸附（提高到150px/s，让吸附更频繁触发）
  const VELOCITY_THRESHOLD = 150

  // 用于跟踪拖动状态
  const dragStateRef = useRef({
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
    isSnapped: false,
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
   * 计算与其他对象的磁性吸附位置 - 优化版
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
    let snapLeft = movingObj.left
    let snapTop = movingObj.top
    let snappedX = false
    let snappedY = false
    let minDistanceX = snapDistance
    let minDistanceY = snapDistance

    for (const otherObj of objects) {
      if (otherObj === movingObj) continue

      const otherBounds = otherObj.getBoundingRect()

      // 水平方向吸附检测
      const snapOptions = [
        // 左边对齐左边
        {
          distance: Math.abs(movingBounds.left - otherBounds.left),
          offset: otherBounds.left,
          type: 'left-to-left'
        },
        // 右边对齐右边
        {
          distance: Math.abs((movingBounds.left + movingBounds.width) - (otherBounds.left + otherBounds.width)),
          offset: otherBounds.left + otherBounds.width - movingBounds.width,
          type: 'right-to-right'
        },
        // 右边吸附到左边（相邻）
        {
          distance: Math.abs((movingBounds.left + movingBounds.width) - otherBounds.left),
          offset: otherBounds.left - movingBounds.width,
          type: 'right-to-left'
        },
        // 左边吸附到右边（相邻）
        {
          distance: Math.abs(movingBounds.left - (otherBounds.left + otherBounds.width)),
          offset: otherBounds.left + otherBounds.width,
          type: 'left-to-right'
        },
      ]

      // 垂直方向吸附检测
      const snapOptionsY = [
        // 上边对齐上边
        {
          distance: Math.abs(movingBounds.top - otherBounds.top),
          offset: otherBounds.top,
          type: 'top-to-top'
        },
        // 下边对齐下边
        {
          distance: Math.abs((movingBounds.top + movingBounds.height) - (otherBounds.top + otherBounds.height)),
          offset: otherBounds.top + otherBounds.height - movingBounds.height,
          type: 'bottom-to-bottom'
        },
        // 下边吸附到上边（相邻）
        {
          distance: Math.abs((movingBounds.top + movingBounds.height) - otherBounds.top),
          offset: otherBounds.top - movingBounds.height,
          type: 'bottom-to-top'
        },
        // 上边吸附到下边（相邻）
        {
          distance: Math.abs(movingBounds.top - (otherBounds.top + otherBounds.height)),
          offset: otherBounds.top + otherBounds.height,
          type: 'top-to-bottom'
        },
      ]

      // 找最近的水平吸附
      for (const snap of snapOptions) {
        if (snap.distance < minDistanceX) {
          snapLeft = snap.offset
          minDistanceX = snap.distance
          snappedX = true
        }
      }

      // 找最近的垂直吸附
      for (const snap of snapOptionsY) {
        if (snap.distance < minDistanceY) {
          snapTop = snap.offset
          minDistanceY = snap.distance
          snappedY = true
        }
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

    // 确定背景颜色
    let bgColor = backgroundColor
    if (bgColor === "transparent") {
      bgColor = null // fabric.js 中 null 表示透明
    } else if (!bgColor) {
      bgColor = "#f8fafc"
    }
    // 如果是 RGB 格式或其他颜色格式，保持不变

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
    loadedImagesRef.current = {}
    backgroundImageRef.current = null
    // 注意：不在这里清空 positionedPiecesRef，以保留图片位置信息
    // positionedPiecesRef.current = {}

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

    // 监听拼图块移动中的事件 - 智能磁性吸附
    canvas.on("object:moving", (e) => {
      const obj = e.target
      if (!obj) return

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

        // 只在慢速拖动且启用吸附时进行磁性吸附检测
        if (snapEnabled && velocity < VELOCITY_THRESHOLD) {
          const snapResult = calculateMagneticSnap(obj)

          if (snapResult) {
            // 应用吸附位置
            obj.set({
              left: snapResult.left,
              top: snapResult.top,
            })
            obj.setCoords()
            dragStateRef.current.isSnapped = true
          } else {
            dragStateRef.current.isSnapped = false
          }
        } else {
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
    })

    // 监听窗口大小变化，自动调整缩放
    const handleResize = () => {
      requestAnimationFrame(() => {
        const autoScale = calculateScale()
        setScale(autoScale)
      })
    }

    window.addEventListener("resize", handleResize)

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
    canvas.on("mouse:down", (e) => {
      // 如果点击的是空白区域，清除选中
      if (!e.target) {
        canvas.discardActiveObject()
        canvas.renderAll()
      }
    })

    // 初始化完成后，设置 canvas 的显示尺寸
    requestAnimationFrame(() => {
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

      canvas.renderAll()
    })

    // 组件卸载时清理画布实例和事件监听
    return () => {
      canvas.dispose()
      window.removeEventListener("resize", handleResize)
    }
  }, [aspectRatio, previewMode])

  // 处理背景图片变化的副作用 - 固定比例填充画布
  useEffect(() => {
    const canvas = fabricCanvasRef.current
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
          if (!img || !canvas) return;

          const canvasSize = getCanvasSize();

          // 计算基础缩放比例以实现 cover 效果（覆盖整个画布）
          const baseScale = Math.max(canvasSize.width / img.width, canvasSize.height / img.height);
          
          // 应用用户设置的缩放比例
          const finalScale = baseScale * backgroundImageScale;
          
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
          });

          // 直接设置 backgroundImage 属性（fabric.js v6 的正确方法）
          canvas.backgroundImage = img;
          canvas.renderAll();

          backgroundImageRef.current = img;
        })
        .catch((err) => {
          console.error("Failed to load background image:", err);
        });
    } else {
      // 如果没有背景图片，更新背景颜色
      let bgColor = backgroundColor
      if (bgColor === "transparent") {
        bgColor = null
      } else if (!bgColor) {
        bgColor = "#f8fafc"
      }
      canvas.backgroundColor = bgColor
      canvas.renderAll()
    }
  }, [backgroundImage, backgroundColor, aspectRatio, backgroundImageScale, backgroundImageOpacity])

  // 当背景图缩放或透明度变化时，更新已存在的背景图
  useEffect(() => {
    const canvas = fabricCanvasRef.current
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
  }, [backgroundImageScale, backgroundImageOpacity, aspectRatio])

  // 处理背景颜色变化的副作用（当没有背景图片时）
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || backgroundImage) return // 如果有背景图片，不更新背景颜色

    let bgColor = backgroundColor
    if (bgColor === "transparent") {
      bgColor = null
    } else if (!bgColor) {
      bgColor = "#f8fafc"
    }
    // 如果是 RGB 格式或其他颜色格式，保持不变
    canvas.backgroundColor = bgColor
    canvas.renderAll()
  }, [backgroundColor, backgroundImage])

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

    // 生成所有拼图块数据（提前生成，避免重复声明）
    const allPieces = generatePiecesFromImages()

    // 更新所有现有图片的 sortIndex，以便重新排序
    currentImageIds.forEach(imageId => {
      const piece = allPieces.find(p => p.imageId === imageId)
      if (piece) {
        const loadedImg = loadedImagesRef.current[imageId]
        if (loadedImg && loadedImg.fabricObject) {
          loadedImg.fabricObject.set('sortIndex', piece.imageIndex)
        }
      }
    })

    // 调整现有图片的层级：索引越大的图片，显示层级越高（显示在最前面）
    const allObjects = canvas.getObjects()
    // 按 sortIndex 排序，索引小的在前
    allObjects.sort((a, b) => {
      const indexA = a.get('sortIndex') ?? Infinity
      const indexB = b.get('sortIndex') ?? Infinity
      return indexA - indexB
    })
    // 按顺序调整层级：先调整索引小的（显示在后面），最后调整索引大的（显示在最前面）
    // 这样索引大的图片会显示在最前面
    for (let i = 0; i < allObjects.length; i++) {
      canvas.bringObjectToFront(allObjects[i])
    }
    canvas.renderAll()

    // 找出需要添加的图片（在新列表中但不在画布上）
    const toAdd = newImageIds.filter(id => !currentImageIds.includes(id))

    // 如果没有新图片需要添加，直接返回
    if (toAdd.length === 0) {
      return
    }

    // 生成需要添加的拼图块数据
    const piecesToAdd = allPieces.filter(piece => toAdd.includes(piece.imageId))

    // 遍历需要添加的拼图块，创建视觉元素
    const addPromises = piecesToAdd.map((piece) => {
      return fabric.FabricImage.fromURL(piece.imageUrl, { crossOrigin: "anonymous" })
        .then((fabricImg) => {
          // 检查是否已取消，防止添加过期的图片
          if (isCancelled) return null

          if (fabricImg && fabricImg.getElement()) {
            setupPuzzlePiece(fabricImg, piece, canvas)
            return fabricImg
          }
          return null
        })
        .catch((err) => {
          console.error("Failed to load image:", err)
          return null
        })
    })

    // 等待所有图片加载完成后，统一调整层级
    Promise.all(addPromises).then(() => {
      if (isCancelled) return
      
      // 调整所有图片的层级：索引越大的图片，显示层级越高（显示在最前面）
      const allObjects = canvas.getObjects()
      // 按 sortIndex 排序，索引小的在前
      allObjects.sort((a, b) => {
        const indexA = a.get('sortIndex') ?? Infinity
        const indexB = b.get('sortIndex') ?? Infinity
        return indexA - indexB
      })
      
      // 按顺序调整层级：先调整索引小的（显示在后面），最后调整索引大的（显示在最前面）
      // 这样索引大的图片会显示在最前面
      for (let i = 0; i < allObjects.length; i++) {
        canvas.bringObjectToFront(allObjects[i])
      }
      
      canvas.renderAll()
    })

    // Cleanup function: 当依赖变化或组件卸载时，取消所有未完成的异步操作
    return () => {
      isCancelled = true
    }
  }, [images, forceReloadImages])

  // 顶层定义 setupPuzzlePiece，所有逻辑都可访问 - 优化版，保留原始分辨率
  function setupPuzzlePiece(fabricObj, piece, canvas) {
    if (!fabricObj || !piece || !canvas) return

    // 处理 FabricImage 特定的设置
    if (fabricObj instanceof fabric.FabricImage) {
      // 保存原始图像尺寸信息，用于导出时恢复
      fabricObj.set({
        originalWidth: fabricObj.width,
        originalHeight: fabricObj.height,
      })

      // 检查是否有保存的缩放信息和位置信息
      const savedPosition = positionedPiecesRef.current[piece.imageId]
      let displayScaleX, displayScaleY, savedAngle = 0
      let hasSavedTransform = false

      if (savedPosition && savedPosition.scaleX !== undefined && savedPosition.scaleY !== undefined) {
        // 使用保存的缩放比例
        displayScaleX = savedPosition.scaleX
        displayScaleY = savedPosition.scaleY
        savedAngle = savedPosition.angle || 0
        hasSavedTransform = true
      } else {
        // 计算合适的显示缩放比例，保持图片清晰度
        const targetDisplaySize = 150
        const scaleX = targetDisplaySize / fabricObj.width
        const scaleY = targetDisplaySize / fabricObj.height
        const displayScale = Math.min(1, Math.min(scaleX, scaleY)) // 不放大原图，但可以缩小
        displayScaleX = displayScale
        displayScaleY = displayScale
      }

      // 应用显示缩放
      fabricObj.set({
        scaleX: displayScaleX,
        scaleY: displayScaleY,
        angle: savedAngle,
      })

      // 如果是新图片（没有保存的变换信息），且位置在画布中心附近，则精确居中
      if (!hasSavedTransform) {
        const canvasSize = getCanvasSize()
        const roughCenterX = canvasSize.width / 2
        const roughCenterY = canvasSize.height / 2
        const distanceFromCenter = Math.sqrt(
          Math.pow(piece.currentX - roughCenterX, 2) +
          Math.pow(piece.currentY - roughCenterY, 2)
        )

        if (distanceFromCenter < 100) {
          // 计算真正的居中位置（考虑实际显示尺寸）
          const actualDisplayWidth = fabricObj.width * displayScaleX
          const actualDisplayHeight = fabricObj.height * displayScaleY
          piece.currentX = Math.round((canvasSize.width - actualDisplayWidth) / 2)
          piece.currentY = Math.round((canvasSize.height - actualDisplayHeight) / 2)
        }
      }

      // 设置图片元素的高质量渲染样式
      const imgElement = fabricObj.getElement()
      if (imgElement) {
        imgElement.style.imageRendering = "optimizeQuality"
        imgElement.setAttribute("crossOrigin", "anonymous")
      }
    }

    // 应用通用设置（合并所有属性到一次 set 调用）
    fabricObj.set({
      // 位置
      left: piece.currentX,
      top: piece.currentY,
      // 交互控制
      selectable: !previewMode,
      hasControls: !previewMode,
      hasBorders: !previewMode,
      lockMovementX: previewMode,
      lockMovementY: previewMode,
      lockUniScaling: false,
      lockScalingFlip: true,
      lockRotation: false,
      // 样式
      cornerStyle: "circle",
      cornerColor: "#6366f1",
      cornerSize: 8,
      transparentCorners: false,
      borderColor: "#6366f1",
      shadow: new fabric.Shadow({
        color: "rgba(0,0,0,0.2)",
        blur: 8,
        offsetX: 2,
        offsetY: 2,
      }),
      // 渲染质量设置
      objectCaching: false,
      filtering: "bilinear",
      noScaleCache: true,
      imageSmoothingEnabled: true,
      imageSmoothingQuality: "high",
      preserveObjectStacking: true,
    })

    // 存储拼图块数据
    fabricObj.set("pieceData", piece)

    // 添加双击事件监听
    fabricObj.set("_lastClickTime", 0)
    fabricObj.on("mousedown", () => {
      const currentTime = new Date().getTime()
      const lastTime = fabricObj.get("_lastClickTime") || 0
      const timeDiff = currentTime - lastTime

      if (timeDiff < 300 && timeDiff > 0) {
        // 双击检测成功
        if (onImageDoubleClick) {
          const pieceData = fabricObj.get("pieceData")
          if (pieceData && pieceData.imageIndex !== undefined) {
            onImageDoubleClick(pieceData.imageId, pieceData.imageIndex)
          }
        }
        fabricObj.set("_lastClickTime", 0) // 重置
      } else {
        fabricObj.set("_lastClickTime", currentTime)
      }
    })

    // 保存fabric对象引用到loadedImagesRef中
    loadedImagesRef.current[piece.imageId] = {
      fabricObject: fabricObj,
      left: piece.currentX,
      top: piece.currentY,
    }

    // 添加到画布并渲染
    canvas.add(fabricObj)

    // 注意：背景图片作为 canvas.backgroundImage 会自动显示在所有对象的最底层，无需手动调整层级

    // 根据图片索引调整层级：索引越小的图片，显示层级越高（显示在前面）
    // 在 Fabric.js 中，后添加的对象会显示在前面，所以我们需要按相反顺序调整
    // 先调整索引大的（显示在后面），再调整索引小的（显示在前面）
    const imageIndex = piece.imageIndex
    if (imageIndex !== undefined) {
      // 设置一个临时属性用于排序
      fabricObj.set('sortIndex', imageIndex)
    }

    // 强制高质量渲染
    // 禁用抗锯齿以避免模糊效果
    canvas.getContext().imageSmoothingEnabled = true
    canvas.getContext().imageSmoothingQuality = "high"
    canvas.renderAll({ quality: 1.0 })
  }

  const exportHighResImage = useCallback((multiplier = 4) => {
    try {
      // 获取fabric.js canvas实例
      const canvas = fabricCanvasRef.current
      if (!canvas) {
        console.error("Fabric.js canvas not found")
        return null
      }

      // 确保背景图的状态是最新的（缩放和透明度）
      if (backgroundImageRef.current) {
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
  }, [backgroundImageScale, backgroundImageOpacity])

  // 更新图片的方法
  const updateImage = useCallback((imageIndex, oldImageUrl, newImageUrl, cropInfo) => {
    const canvas = fabricCanvasRef.current
    if (!canvas) {
      console.error("canvas 不存在")
      return
    }

    // 使用传入的 oldImageUrl（更可靠，因为可能已经被裁剪过）
    if (!oldImageUrl) {
      console.error("oldImageUrl 参数为空, imageIndex:", imageIndex)
      return
    }

    // ⭐ 关键修复：立即更新 loadedImagesRef 的 key，防止 useEffect 误判为新图片
    // 这样即使 images prop 变化触发 useEffect，也不会重复加载
    const oldLoadedInfo = loadedImagesRef.current[oldImageUrl]
    if (oldLoadedInfo) {
      // 先占位新 URL，防止被 useEffect 当作"新图片"加载
      loadedImagesRef.current[newImageUrl] = {
        ...oldLoadedInfo,
        fabricObject: null, // 临时设为 null，后面会更新
      }
      delete loadedImagesRef.current[oldImageUrl]
    }

    // 查找画布上对应的对象
    const objects = canvas.getObjects()
    const targetObj = objects.find(obj => {
      const pieceData = obj.get("pieceData")
      return pieceData && pieceData.imageId === oldImageUrl
    })

    if (!targetObj) {
      console.warn("未找到要更新的图片对象, oldImageUrl:", oldImageUrl)
      return
    }

    // 保存当前对象的变换信息和其他属性
    const savedState = {
      left: targetObj.left,
      top: targetObj.top,
      scaleX: targetObj.scaleX,
      scaleY: targetObj.scaleY,
      angle: targetObj.angle || 0,
      originalWidth: targetObj.get("originalWidth"),
      originalHeight: targetObj.get("originalHeight"),
    }

    const pieceData = targetObj.get("pieceData")

    // 加载新图片
    fabric.FabricImage.fromURL(newImageUrl, { crossOrigin: "anonymous" })
      .then((newImg) => {
        if (!newImg) {
          console.error("新图片加载失败")
          return
        }

        // 设置原始尺寸信息
        newImg.set({
          originalWidth: newImg.width,
          originalHeight: newImg.height,
        })

        // 计算新的缩放比例以保持与原对象相同的显示尺寸
        let newScaleX, newScaleY

        if (cropInfo && cropInfo.displayWidth && cropInfo.displayHeight) {
          // 如果有裁剪信息，使用裁剪前的显示尺寸
          newScaleX = cropInfo.displayWidth / newImg.width
          newScaleY = cropInfo.displayHeight / newImg.height
        } else {
          // 否则保持原缩放比例
          newScaleX = savedState.scaleX
          newScaleY = savedState.scaleY
        }

        // 设置与原对象相同的属性
        newImg.set({
          left: savedState.left,
          top: savedState.top,
          scaleX: newScaleX,
          scaleY: newScaleY,
          angle: savedState.angle,
          selectable: true,
          hasControls: true,
          hasBorders: true,
          lockUniScaling: false,
          lockScalingFlip: true,
          lockRotation: false,
          cornerSize: 10,
          transparentCorners: false,
          cornerColor: "#3b82f6",
          borderColor: "#3b82f6",
          borderScaleFactor: 2,
          objectCaching: false,
          filtering: "bilinear",
          noScaleCache: true,
          imageSmoothingEnabled: true,
          imageSmoothingQuality: "high",
          cornerStyle: "circle",
          shadow: new fabric.Shadow({
            color: "rgba(0,0,0,0.2)",
            blur: 8,
            offsetX: 2,
            offsetY: 2,
          }),
        })

        // 更新 pieceData，使用新的 imageId，但保持 imageIndex
        newImg.set("pieceData", {
          ...pieceData,
          imageId: newImageUrl,
          imageUrl: newImageUrl,
          imageIndex: imageIndex, // 保持原始索引，这样裁剪后还能再次双击
        })

        // 添加双击事件监听（与 setupPuzzlePiece 中一样）
        newImg.set("_lastClickTime", 0)
        newImg.on("mousedown", () => {
          const currentTime = new Date().getTime()
          const lastTime = newImg.get("_lastClickTime") || 0
          const timeDiff = currentTime - lastTime

          if (timeDiff < 300 && timeDiff > 0) {
            if (onImageDoubleClick) {
              const pieceData = newImg.get("pieceData")
              if (pieceData && pieceData.imageIndex !== undefined) {
                onImageDoubleClick(newImageUrl, pieceData.imageIndex)
              }
            }
            newImg.set("_lastClickTime", 0)
          } else {
            newImg.set("_lastClickTime", currentTime)
          }
        })

        // 移除旧对象
        canvas.remove(targetObj)

        // 添加新对象
        canvas.add(newImg)

        // 注意：背景图片作为 canvas.backgroundImage 会自动显示在所有对象的最底层，无需手动调整层级

        // 更新 loadedImagesRef（之前已经创建了占位，现在更新 fabricObject）
        loadedImagesRef.current[newImageUrl] = {
          fabricObject: newImg,
          left: savedState.left,
          top: savedState.top,
        }

        // 更新 positionedPiecesRef
        if (positionedPiecesRef.current[oldImageUrl]) {
          positionedPiecesRef.current[newImageUrl] = {
            ...positionedPiecesRef.current[oldImageUrl],
          }
          delete positionedPiecesRef.current[oldImageUrl]
        }

        canvas.renderAll()
      })
      .catch((err) => {
        console.error("加载新图片失败:", err)
      })
  }, [onImageDoubleClick])

  useImperativeHandle(
    ref,
    () => ({
      exportHighResImage,
      updateImage,
    }),
    [exportHighResImage, updateImage],
  )

  // 渲染拼图画布组件
  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {/* 画布比例选择器和下载按钮 - 同一行 */}
      <div className="flex items-center justify-between px-2 sm:px-3 py-2 border-b border-gray-200 gap-2">
        <AspectRatioSelector
          aspectRatio={aspectRatio}
          onAspectRatioChange={handleAspectRatioChange}
          aspectRatioOptions={aspectRatioOptions}
          previewMode={previewMode}
        />
        {!previewMode && selectedImageUrls.length > 0 && onDownload && (
          <div className="flex items-center gap-2 flex-wrap">
            {/* 分辨率选择器 */}
            <select
              value={exportResolution}
              onChange={(e) => onExportResolutionChange && onExportResolutionChange(Number(e.target.value))}
              className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all flex-shrink-0"
              title="选择导出分辨率"
            >
              <option value={1}>标准 (1x)</option>
              <option value={2}>高清 (2x)</option>
              <option value={4}>超高清 (4x)</option>
              <option value={6}>极高清 (6x)</option>
              <option value={8}>打印级 (8x)</option>
            </select>
            <Button
              onClick={onDownload}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold rounded-lg flex-shrink-0"
              disabled={!selectedImageUrls.length}
            >
              <Download size={16} className="flex-shrink-0" />
              <span className="hidden sm:inline">下载高清作品</span>
              <span className="sm:hidden">下载</span>
            </Button>
          </div>
        )}
      </div>
      {/* 支持缩放的画布容器 - 全屏显示，确保严格按比例缩放 */}
      <div
        className="flex-1 flex items-center justify-center overflow-auto bg-gray-50 relative lg:pb-0 pb-32"
      >
        <div
          className="puzzle-canvas-container overflow-hidden flex items-center justify-center bg-white shadow-lg"
          style={{
            width: getCanvasSize().width * scale,
            height: getCanvasSize().height * scale,
            maxWidth: '100%',
            maxHeight: '100%',
            position: "relative",
            transformOrigin: "center",
            transition: "width 0.3s ease, height 0.3s ease",
            border: "1px solid #e5e7eb",
            borderRadius: "2px",
            backgroundImage: `
              linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
              linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
              linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)
            `,
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
          }}
        >
          <canvas
            ref={canvasRef}
            className="block"
            style={{
              width: "100%",
              height: "100%",
              display: "block",
            }}
          />
        </div>
        {/* 浮动提示信息 - 显示在画布顶部，可点击关闭 */}
        {!previewMode && showTip && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10">
            <div className="bg-white/90 backdrop-blur-sm border border-blue-200 rounded-full px-4 py-2 shadow-lg">
              <div className="flex items-center gap-2 text-xs text-blue-600">
                <span>💡</span>
                <span className="hidden sm:inline text-nowrap">选中图片到画布 • 缩放旋转调整 • 双击图片裁剪</span>
                <span className="sm:hidden text-nowrap">拖动 • 缩放 • 双击裁剪</span>
                <button
                  onClick={() => setShowTip(false)}
                  className="ml-1 p-0.5 hover:bg-blue-100 rounded-full transition-colors flex-shrink-0"
                  aria-label="关闭提示"
                >
                  <X size={14} className="text-blue-600" />
                </button>
              </div>
            </div>
          </div>
        )}
        {/* 移动端：右侧浮动操作面板 */}
        {!previewMode && (
          <div className="lg:hidden fixed right-3 top-1/2 -translate-y-1/2 z-50 animate-slide-in-right">
            <div className="bg-white/98 backdrop-blur-md rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-gray-100/50 overflow-hidden flex flex-col">
              {/* 上传按钮 - 始终显示 */}
              {onImageUpload && fileInputRef && (
                <label className="w-16 h-16 flex flex-col items-center justify-center gap-1 text-blue-500 hover:text-blue-600 active:text-blue-700 hover:bg-blue-50/80 active:bg-blue-100/80 transition-all duration-200 active:scale-95 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={onImageUpload}
                    className="hidden"
                    ref={fileInputRef}
                  />
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center transition-all duration-200 hover:bg-blue-100 active:scale-90">
                    <Plus size={18} strokeWidth={2} />
                  </div>
                  <span className="text-[10px] font-medium">上传</span>
                </label>
              )}
              {/* 删除按钮 - 当选中图片时显示 */}
              {selectedImageId && onDeleteImage && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    if (window.confirm('确定要删除这张图片吗？')) {
                      // onDeleteImage 接受 imageUrl 作为参数
                      onDeleteImage(selectedImageId)
                      // 清除选中状态
                      const canvas = fabricCanvasRef.current
                      if (canvas) {
                        canvas.discardActiveObject()
                        canvas.renderAll()
                      }
                      setSelectedImageId(null)
                    }
                  }}
                  className="w-16 h-16 flex flex-col items-center justify-center gap-1 text-red-500 hover:text-red-600 active:text-red-700 hover:bg-red-50/80 active:bg-red-100/80 transition-all duration-200 active:scale-95"
                  title="删除"
                >
                  <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center transition-all duration-200 hover:bg-red-100 active:scale-90">
                    <Trash2 size={18} strokeWidth={2} />
                  </div>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default React.forwardRef(PuzzleCanvas)

