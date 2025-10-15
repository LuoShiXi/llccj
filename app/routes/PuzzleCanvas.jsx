// 导入必要的 React 钩子、Fabric.js 库、UI 组件和图标
import React, {useState, useRef, useEffect, useCallback} from "react"
import * as fabric from "fabric"
import {Button} from "../components/ui/Button"
import {RotateCcw, Shuffle, CheckCircle, Crop} from "lucide-react"
import Cropper from 'cropperjs'

// 全局样式组件，使用标准的React样式方法
const GlobalStyles = () => {
  // 使用useEffect动态创建全局样式
  useEffect(() => {
    // 检查是否已存在样式元素以避免重复创建
    if (!document.getElementById('puzzle-canvas-styles')) {
      const styleElement = document.createElement('style');
      styleElement.id = 'puzzle-canvas-styles';
      styleElement.textContent = `
        /* 添加响应式样式，确保预览按钮不会换行 */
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
      `;
      document.head.appendChild(styleElement);

      // 组件卸载时移除样式
      return () => {
        const element = document.getElementById('puzzle-canvas-styles');
        if (element) {
          document.head.removeChild(element);
        }
      };
    }
  }, []);

  return null;
};

/**
 * 拼图画布组件
 * @param {Object} props - 组件属性
 * @param {Array} props.images - 传入的图片数组，用于创建拼图块
 * @param {Function} props.onComplete - 拼图完成时的回调函数
 * @param {number} props.maxImages - 最大支持的图片数量，默认为20
 */
function PuzzleCanvas({images = [], onComplete, maxImages = 20, previewMode = false}) {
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
  // 当前���择的画布尺寸比例
  const [aspectRatio, setAspectRatio] = useState('1:1')
  // 画布缩放比例
  const [scale, setScale] = useState(1)
  // 裁剪弹窗相关状态
  const [showCropModal, setShowCropModal] = useState(false)
  const [cropTarget, setCropTarget] = useState(null)
  const cropCanvasRef = useRef(null)
  // 新增：选中图片对象和操作按钮位置
  const [selectedObj, setSelectedObj] = useState(null)

  // 颜色数组，用于生成拼图块的占位颜色
  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1']

  // 可用的画布比例选项
  const aspectRatioOptions = [
    {key: '1:1', label: '1:1 (正方形)'},
    {key: '16:9', label: '16:9 (宽屏)'},
    {key: '4:3', label: '4:3 (标准)'},
    {key: '9:16', label: '9:16 (竖屏)'}
  ]

  // 计算画��的实际尺寸，确保所有拼图都能完整显示并保持正确比例
  const getCanvasSize = () => {
    const maxImages = 20
    const pieceSize = 80
    const gap = 10
    const baseSize = 800 // 基础尺寸

    // 计算网格大小
    const gridSize = Math.ceil(Math.sqrt(maxImages))

    // 计算所需的最小画布尺寸（基于拼图块数量）
    const minWidth = gridSize * (pieceSize + gap) + 100 // +100 为边距
    const minHeight = gridSize * (pieceSize + gap) + 100

    // 基于视口和比例计算最大允许尺寸
    const viewportWidth = window.innerWidth * 0.8 // 使用视���宽度的80%
    const viewportHeight = window.innerHeight * 0.7 // 使用视口高度的70%

    // 根据选择的比例计算实际尺寸，确保严格按照所选比例
    switch (aspectRatio) {
      case '1:1':
        // 正方形 - 严格1:1比例
        const squareSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 900)
        return {width: squareSize, height: squareSize}
      case '16:9':
        // 宽屏 - 严格16:9比例
        const targetWidth16x9 = Math.min(viewportWidth, 1200)
        const targetHeight16x9 = Math.round(targetWidth16x9 * 9 / 16)
        // 确保高度足够显示所有拼图
        if (targetHeight16x9 < minHeight) {
          return {width: Math.round(minHeight * 16 / 9), height: minHeight}
        }
        return {width: targetWidth16x9, height: targetHeight16x9}
      case '4:3':
        // 标准屏 - 严格4:3比例
        const targetWidth4x3 = Math.min(viewportWidth, 1000)
        const targetHeight4x3 = Math.round(targetWidth4x3 * 3 / 4)
        // 确保高度足够显示所有拼��
        if (targetHeight4x3 < minHeight) {
          return {width: Math.round(minHeight * 4 / 3), height: minHeight}
        }
        return {width: targetWidth4x3, height: targetHeight4x3}
      case '9:16':
        // 竖屏 - 严格9:16比例
        const targetHeight9x16 = Math.min(viewportHeight, 1200)
        const targetWidth9x16 = Math.round(targetHeight9x16 * 9 / 16)
        // 确保宽度足够显示所有拼图
        if (targetWidth9x16 < minWidth) {
          return {width: minWidth, height: Math.round(minWidth * 16 / 9)}
        }
        return {width: targetWidth9x16, height: targetHeight9x16}
      default:
        // 默认使用正方形
        const defaultSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 900)
        return {width: defaultSize, height: defaultSize}
    }
  }

  // 处理比例选择变化
  const handleAspectRatioChange = (ratio) => {
    setAspectRatio(ratio)
    // 重置缩放比例
    setScale(1)
  }

  // 计算合适的缩放比例，确保画布内容完整显示并保持正确比例
  const calculateScale = useCallback(() => {
    // 获取父容器而不是puzzle-canvas-container本身，避免循环依赖
    const parentContainer = document.querySelector('.puzzle-canvas-container')?.parentElement
    if (!parentContainer) return 1

    const canvasSize = getCanvasSize()
    // 考虑内边距和��框
    const availableWidth = parentContainer.clientWidth - 48 // 减去padding和border
    const availableHeight = parentContainer.clientHeight - 48 // 减去padding和border

    // 计算缩放比例，确保画布不会超出可���空间
    const scaleX = availableWidth / canvasSize.width
    const scaleY = availableHeight / canvasSize.height

    // 返回最小的缩放比例，确保整个画布都能显示并保持正确比例
    return Math.min(scaleX, scaleY, 1) // 不允许放大超过1倍
  }, [aspectRatio])

  // 自动调整缩���比例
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
    const positions = [];
    const gap = 10;

    // 计算画布中心坐标
    const centerX = Math.round(canvasSize.width / 2 - pieceSize / 2);
    const centerY = Math.round(canvasSize.height / 2 - pieceSize / 2);

    // 为所有图片创建默认位置 - 都放在画布中心
    for (let index = 0; index < maxImages; index++) {
      // 网格位置计算保留用于布局参考，但默认显示位置都在��心
      const gridSize = Math.ceil(Math.sqrt(maxImages));
      const totalGridWidth = gridSize * (pieceSize + gap) - gap;
      const totalGridHeight = gridSize * (pieceSize + gap) - gap;
      const gridStartX = Math.round((canvasSize.width - totalGridWidth) / 2);
      const gridStartY = Math.round((canvasSize.height - totalGridHeight) / 2);
      const row = Math.floor(index / gridSize);
      const col = index % gridSize;
      const originalX = gridStartX + col * (pieceSize + gap);
      const originalY = gridStartY + row * (pieceSize + gap);

      // 所有图片的当前位置都设置为画布中心
      const currentX = centerX;
      const currentY = centerY;

      positions.push({originalX, originalY, currentX, currentY});
    }

    // 为每个��片创建拼图块数据对象并添加到数组中
    validImages.forEach((imageData, index) => {
      // 确定��片 URL - 处理传入的可能是 URL 字符串或包含 url 属性的对象
      let imageUrl = ''
      if (typeof imageData === 'string') {
        imageUrl = imageData
      } else if (imageData && typeof imageData === 'object') {
        imageUrl = imageData.url || imageData.src || ''
      }

      if (!imageUrl) {
        console.warn(`Invalid image data at index ${index}: no valid URL found`)
        return
      }

      // ����� URL 格式
      try {
        new URL(imageUrl, window.location.origin)
      } catch (error) {
        console.warn(`Invalid URL format at index ${index}: ${imageUrl}`, error)
      }

      // 为每个图片创建一个稳定的标识符���基于URL和索引
      // 这样既能区分相同URL的图片，又能在取消选中��重新选中时保持一致
      const imageId = `${imageUrl}-${index}`;

      // 检查图片是否已有定位信息
      const hasSavedPosition = positionedPiecesRef.current[imageId] && positionedPiecesRef.current[imageId].hasPositioned;

      // 计算画布中心坐标
      const canvasCenterX = Math.round(canvasSize.width / 2 - pieceSize / 2);
      const canvasCenterY = Math.round(canvasSize.height / 2 - pieceSize / 2);

      // 创建拼图块数据对象并添加到数组中
      puzzlePieces.push({
        id: `piece-${index + 1}`,
        imageId: imageId, // 使用带索引的URL作为唯一标识
        originalX: positions[index].originalX,
        originalY: positions[index].originalY,
        // 对于已定���的图片，使用保存的位置
        currentX: hasSavedPosition ? positionedPiecesRef.current[imageId].left : positions[index].currentX,
        currentY: hasSavedPosition ? positionedPiecesRef.current[imageId].top : positions[index].currentY,
        imageUrl: imageUrl,
        width: pieceSize,
        height: pieceSize,
        color: colors[index % colors.length], // 循环使用颜色数组
      })
    })
    return puzzlePieces
  }, [images, maxImages, getCanvasSize, colors])

  // 拼图块之间的最小距离（用于碰撞检测）
  const MIN_DISTANCE = 20
  // 拼图块吸附到正确位置的距离阈值
  const SNAP_DISTANCE = 30

  /**
   * 检查移动的对象是否与其他对象发生碰撞
   * @param {Object} movingObj - 正在移动的 Fabric.js 对象
   * @returns {boolean} 是否发生碰撞
   */
  const checkCollisionWithFabric = (movingObj) => {
    if (!fabricCanvasRef.current) return false

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

    // 更新对象坐标以确保准确的碰撞检测
    movingObj.setCoords()

    for (const otherObj of objects) {
      if (otherObj !== movingObj) {
        otherObj.setCoords()
        // 使用 Fabric.js 内置的碰撞检测方法
        if (movingObj.intersectsWithObject(otherObj)) {
          return true
        }
      }
    }
    return false
  }

  /**
   * 初始化画布的副作用钩子
   */
  useEffect(() => {
    // 确保只有在 canvasRef 有效时才��始化
    if (!canvasRef.current) return

    // 获取当前画布尺寸并创建画布
    const canvasSize = getCanvasSize()

    // 创建新的 Fabric.js Canvas 实例
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: canvasSize.width,
      height: canvasSize.height,
      backgroundColor: "#f0fdf4", // 画布背景色
    })

    fabricCanvasRef.current = canvas
    loadedImagesRef.current = {}
    positionedPiecesRef.current = {}

    // 监听拼图块移动中的事件
    canvas.on("object:moving", (e) => {
      const obj = e.target
      if (!obj) return

      setDraggedPiece(obj)

      // 检查是否与其他对象碰撞
      if (checkCollisionWithFabric(obj)) {
        // 恢复到最后有效位置
        const lastValidLeft = obj.get("lastValidLeft") || obj.left
        const lastValidTop = obj.get("lastValidTop") || obj.top

        obj.set({
          left: lastValidLeft,
          top: lastValidTop,
          // 移除碰撞时的边框显示
        })
      } else {
        // 更新最后有效位置
        obj.set("lastValidLeft", obj.left)
        obj.set("lastValidTop", obj.top)
        obj.set({
          stroke: "",           // 正常状态无边框
          strokeWidth: 0,
        })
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

      // 如果距离小于吸附阈值，则吸附到正确位置并标记为��定位
      if (distanceToOriginal < SNAP_DISTANCE) {
        obj.animate("left", pieceData.originalX, {
          duration: 200,
          easing: fabric.util.ease.easeOutQuad,
        })
        obj.animate("top", pieceData.originalY, {
          duration: 200,
          easing: fabric.util.easeOutQuad,
          onChange: canvas.renderAll.bind(canvas),
          onComplete: () => {
            // 保存已定位的位���信息到ref中
            positionedPiecesRef.current = {
              ...positionedPiecesRef.current,
              [pieceData.imageId]: {
                left: pieceData.originalX,
                top: pieceData.originalY,
                hasPositioned: true
              }
            };
            checkPuzzleComplete()
          },
        })

        obj.set("stroke", "#15803d")  // 正确位置时显示绿色边框
        obj.set("strokeWidth", 2)
      } else {
        obj.set("stroke", "")        // 不在正确位置时无边框
        obj.set("strokeWidth", 0)
      }

      // 更新loadedImagesRef中的位置信息
      if (loadedImagesRef.current[pieceData.imageId]) {
        loadedImagesRef.current[pieceData.imageId].left = obj.left
        loadedImagesRef.current[pieceData.imageId].top = obj.top
      }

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

    window.addEventListener('resize', handleResize)

    // 组件卸载时清理画布实例和事件监听
    return () => {
      canvas.dispose()
      window.removeEventListener('resize', handleResize)
    }
  }, [aspectRatio])

  /**
   * 处理图片更新的副作用钩子
   * 当 images 变���时增量更新画布内容
   */
  useEffect(() => {
    // 确保画布已初��化
    if (!fabricCanvasRef.current || !canvasRef.current) return

    const canvas = fabricCanvasRef.current

    // 只生成一次拼图块数据
    const puzzlePieces = generatePiecesFromImages()

    // 获取���前加载的所有图片ID
    const loadedImageIds = new Set(Object.keys(loadedImagesRef.current))

    // 找出需要移除的图片（已加载但不在当前有效图片列表中）
    // 对于每个已加载的图片ID，检查是否还在当前的拼图块中
    const imagesToRemove = [...loadedImageIds].filter(imgId =>
      !puzzlePieces.some(piece => piece.imageId === imgId)
    )

    // 移除不再存在的图片
    imagesToRemove.forEach(imgId => {
      const fabricObj = loadedImagesRef.current[imgId]?.fabricObject
      if (fabricObj) {
        canvas.remove(fabricObj)
      }
      delete loadedImagesRef.current[imgId]
    })

    // 筛选出需要添加的拼图块（已在拼图块列表中但尚未��载到��布上）
    const piecesToAdd = puzzlePieces.filter(piece =>
      !loadedImagesRef.current[piece.imageId]
    )

    // 如果没有图片需要添加，直接返回
    if (piecesToAdd.length === 0) {
      setIsComplete(false)
      canvas.renderAll()
      return
    }

    // 遍历需要添加的拼图块数据，创建视觉元素
    piecesToAdd.forEach((piece) => {
      // 检查图片是否已有定位信息
      const hasSavedPosition = positionedPiecesRef.current[piece.imageId] && positionedPiecesRef.current[piece.imageId].hasPositioned;

      // 如果图��已有定位信息，则使用保存的位置
      if (hasSavedPosition) {
        piece.currentX = positionedPiecesRef.current[piece.imageId].left;
        piece.currentY = positionedPiecesRef.current[piece.imageId].top;
      }

      // 先创建占位色块，避免图片加载慢的问题
      const fallbackPiece = createFallbackPiece(piece, canvas)

      console.log(piece.imageUrl)
      // 使用传入的图片 URL 加载图片
      fabric.FabricImage.fromURL(
        piece.imageUrl,
        {
          crossOrigin: "anonymous",
          // 图片加载成功前不设置宽高，让 fabric 自动处理
        }
      ).then(img => {
        console.log(img, 'llllllllllllllllll');
        if (img && img.getElement()) {
          // 移除占位色块
          if (fallbackPiece) {
            canvas.remove(fallbackPiece)
          }
          setupPuzzlePiece(img, piece, canvas)
        }
      }).catch(err => {
        console.log(err, 'errrrrrrrrrrrrrrrrr');
      })
    })

    // 重置完成状态
    setIsComplete(false)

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
        rx: 8,  // 圆角半径
        ry: 8,
      })
      setupPuzzlePiece(rect, piece, canvas)
      // 返回创建的占位色块，以便后续��以移除
      return rect
    }

    // 删除 useEffect 内部的 setupPuzzlePiece 定义，只保留顶层定义
  }, [images, onComplete, generatePiecesFromImages])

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

      // 如果距离小于���值，视为正���位置
      if (distance < 10) {
        correctPieces++
      }
    })

    // 当所有拼图块都位于正确位置时，标记拼图完成
    if (correctPieces === objects.length && objects.length > 0) {
      setIsComplete(true)
      // 如果提供了 onComplete 回调，调用它
      if (typeof onComplete === 'function') {
        onComplete()
      }
    }
  }

  // 新增：图片裁剪弹窗逻��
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
      tempImg.crossOrigin = 'anonymous'
      
      // 3. 使用Promise处理图片加载
      await new Promise((resolve, reject) => {
        tempImg.onload = resolve
        tempImg.onerror = reject
        tempImg.src = imgSrc
      })
      
      // 4. 获取裁剪数据 - 添加兼容性处理
      let cropX = 0, cropY = 0, croppedWidth = 0, croppedHeight = 0
      
      try {
        // 优先尝试使用getCropBoxData等API（适用于cropperjs 2.0.1）
        if (typeof cropper.getCropBoxData === 'function' && 
            typeof cropper.getCanvasData === 'function' && 
            typeof cropper.getImageData === 'function') {
          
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
          
          const container = document.querySelector('.cropper-container')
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
      const tempCanvas = document.createElement('canvas')
      const ctx = tempCanvas.getContext('2d')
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
        croppedHeight
      )
      
      // 获取裁剪后的数据URL
      const croppedDataUrl = tempCanvas.toDataURL('image/png')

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
      fabric.FabricImage.fromURL(
        croppedDataUrl,
        {
          crossOrigin: "anonymous",
          left,
          top,
          originX: "left",
          originY: "top",
        }
      ).then(img => {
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
            originalDisplayHeight / cropImgNaturalHeight
          )
          
          // 更新拼图块数据，保持原始显示尺寸
          const piece = {
            ...originalPieceData,
            currentX: left,
            currentY: top,
            width: originalDisplayWidth,
            height: originalDisplayHeight,
          }
          
          // 按实际裁剪比���缩放，保持原图比例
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
      }).catch(err => {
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
    canvas.on('selection:cleared', handleCleared)
    return () => {
      canvas.off('selection:cleared', handleCleared)
    }
  }, [])

  // 顶层定义 setupPuzzlePiece，所有逻辑都可访问
  function setupPuzzlePiece(fabricObj, piece, canvas) {
    if (fabricObj instanceof fabric.FabricImage) {
      console.log('111111111aǎ111111111', fabricObj)
      // 缩放，使用 fabric6 API
      const scaleX = piece.width / fabricObj.width
      const scaleY = piece.height / fabricObj.height
      const scale = Math.min(scaleX, scaleY)
      fabricObj.set({
        scaleX: scale,
        scaleY: scale,
        selectable: true,
        hasControls: true,
        hasBorders: true,
        lockUniScaling: false,
        lockScalingFlip: true,
        lockRotation: false,
        lockMovementX: false,
        lockMovementY: false,
        borderColor: "#6366f1",
        cornerColor: "#6366f1",
        cornerSize: 10,
        transparentCorners: false,
      })

      // 添加双击事件，打开 cropperjs 裁剪对话框
      fabricObj.on('mousedblclick', () => {
        openCropModal(fabricObj)
      })

      // 选中图片时设置为���前选中对象
      fabricObj.on('selected', () => {
        setSelectedObj(fabricObj)
      })
    }

    // 设置拼图块的基本属性
    fabricObj.set({
      left: piece.currentX,
      top: piece.currentY,
      selectable: true,
      cornerStyle: "circle",
      cornerColor: "#15803d",
      cornerSize: 8,
      transparentCorners: false,
      shadow: new fabric.Shadow({
        color: "rgba(0,0,0,0.2)",
        blur: 8,
        offsetX: 2,
        offsetY: 2,
      }),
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
      hasPositioned: positionedPiecesRef.current[piece.imageId]?.hasPositioned || false
    }

    // 添加到画布并渲染
    canvas.add(fabricObj)
    canvas.renderAll()
  }

  // 渲染拼图画布组件
  return (
    <React.Fragment>
      <GlobalStyles/>
      <div className="w-full max-w-6xl mx-auto p-6" style={{position: 'relative'}}>
        {!previewMode && (
          <div className="mb-6 preview-hidden">
            {/* 画布尺寸比例选择 - 不包含在预览容器内 */}
            <div className="mb-6">
              <label htmlFor="aspectRatioSelect" className="block text-sm font-medium text-gray-700 mb-2">
                画布比例:
              </label>
              <select
                id="aspectRatioSelect"
                value={aspectRatio}
                onChange={(e) => handleAspectRatioChange(e.target.value)}
                className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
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
        {/* 支持缩放的画布��器 - 确保严格按比例缩放 */}
        <div
          className="puzzle-canvas-container border-2 border-border rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center p-4 mx-auto"
          style={{
            width: getCanvasSize().width * scale,
            height: getCanvasSize().height * scale,
            position: 'relative',
            transformOrigin: 'center',
            transition: 'width 0.3s ease, height 0.3s ease'
          }}
        >
          <canvas
            ref={canvasRef}
            className="block"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain'
            }}
          />
          {/* 操作提示：双击图片切换编辑模式，选中图片后可裁剪 */}
          {selectedObj && (
            <div
              style={{
                position: 'absolute',
                bottom: 10,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 10,
                background: 'rgba(255,255,255,0.95)',
                borderRadius: 4,
                padding: '4px 8px',
                fontSize: '12px',
                color: '#666'
              }}
            >
              双击切换编辑模式 | 已选中图片可裁剪
            </div>
          )}
        </div>
        {/* 裁剪弹窗 */}
        {showCropModal && cropTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
               onClick={() => setShowCropModal(false)}>
            <div className="bg-white rounded-lg p-4" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-semibold mb-2">裁剪图片</h3>
              <Crop size={24} className="mb-2 text-amber-500"/>
              <CropCanvas
                fabricObj={cropTarget}
                ref={cropCanvasRef}
              />
              <div className="flex justify-end gap-2 mt-2">
                <Button variant="secondary" onClick={() => setShowCropModal(false)}>取消</Button>
                <Button className="bg-green-500 hover:bg-green-600 text-white"
                        onClick={handleCropConfirm}>确定裁剪</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </React.Fragment>
  )
}

// 使用 cropperjs 2.0.1 实现的裁剪组件
const CropCanvas = React.forwardRef(({fabricObj}, ref) => {
  const imgRef = useRef(null)
  const cropperRef = useRef(null)
  
  // 获取主画布上图片的实际显示信息
  const displayWidth = fabricObj?.width * fabricObj?.scaleX || 500
  const displayHeight = fabricObj?.height * fabricObj?.scaleY || 500
  const displayAspectRatio = displayWidth / displayHeight

  const containerRef = useRef(null)

  // 限制最大宽高，保持比例
  const maxContainerSize = 800 // 增加最大容器尺寸，确保有足够空间进行裁剪
  
  // 关键修改：优化容器尺寸计算逻辑，确保适应不同比例图片
  let containerWidth = displayWidth || 600
  let containerHeight = displayHeight || 600
  
  // 确保容器尺寸保持正确比例
  const aspectRatio = displayAspectRatio || (500 / 500) // 默认为1:1
  
  // 限制容器最大尺寸，但保持图片的原始比例
  if (containerWidth > maxContainerSize || containerHeight > maxContainerSize) {
    if (aspectRatio >= 1) {
      containerWidth = maxContainerSize
      containerHeight = containerWidth / aspectRatio
    } else {
      containerHeight = maxContainerSize
      containerWidth = containerHeight * aspectRatio
    }
  }

  useEffect(() => {
    if (!imgRef.current || !fabricObj || !containerRef.current) return

    const imgSrc = fabricObj.getSrc()
    if (!imgSrc) return
    
    const img = imgRef.current
    img.onload = () => {
        if (cropperRef.current && typeof cropperRef.current.destroy === 'function') {
          cropperRef.current.destroy()
        }
        
        // 确保容器样式正确应用
        containerRef.current.style.width = `${containerWidth}px`
        containerRef.current.style.height = `${containerHeight}px`
        
        // 关键修改：进一步调整Cropper配置，增强边界控制
        const cropper = new Cropper(img, {
        container: containerRef.current, // 使用直接引用而不是选择器
        aspectRatio: aspectRatio, // 使用统一的aspectRatio
        viewMode: 1, // 确保裁剪区域保持在容器内
        dragMode: 'move',
        minCropBoxWidth: 10, // 设置最小宽度为10px，避免过小
        minCropBoxHeight: 10, // 设置最小高度为10px，避免过小
        background: true,
        autoCrop: true, // 启用自动裁剪
        autoCropArea: 1, // 自动裁剪区域填满整个图片
        cropBoxMovable: true,
        cropBoxResizable: true,
        toggleDragModeOnDblclick: true,
        guides: true,
        center: true,
        rotatable: true,
        scalable: true,
        zoomable: true,
        responsive: false, // 禁用响应式，确保精确控制尺寸
        restore: false, // 禁用restore以避免默认行为干扰
        checkCrossOrigin: false,
        // 新增参数：严格限制裁剪框移动范围
        strict: true,
        // 新增参数：禁用鼠标滚轮缩放
        wheelZoomRatio: 0,
        ready: () => {
          // 获取容器大小
          const containerData = cropper.getContainerData()
          
          // 获取图片的原始宽高
          const imgNaturalWidth = img.naturalWidth
          const imgNaturalHeight = img.naturalHeight
          
          // 优化缩放因子计算，确保图片完全显示
          const scaleX = containerData.width / imgNaturalWidth
          const scaleY = containerData.height / imgNaturalHeight
          const scale = Math.min(scaleX, scaleY)
          
          // 设置图片位置和缩放，确保图片完全居中显示
          cropper.setData({
            left: (containerData.width - imgNaturalWidth * scale) / 2,
            top: (containerData.height - imgNaturalHeight * scale) / 2,
            scaleX: scale,
            scaleY: scale
          })
          
          // 确保canvas的大小和位置与容器完全一致
          cropper.setCanvasData({
            width: containerData.width,
            height: containerData.height,
            left: 0,
            top: 0
          })
          
          // 设置裁剪框精确尺寸，确保与容器完全一致
          cropper.setCropBoxData({
            width: containerData.width,
            height: containerData.height,
            left: 0,
            top: 0
          })
        }
      })
      cropperRef.current = cropper
      if (ref && typeof ref.current === 'object') {
        ref.current = {cropper}
      }
    }
    img.src = imgSrc
    return () => {
      if (cropperRef.current && typeof cropperRef.current.destroy === 'function') {
        cropperRef.current.destroy()
      }
    }
  }, [fabricObj, ref, containerWidth, containerHeight, aspectRatio])

  return (
    <div className="relative w-full h-full">
      <div 
        ref={containerRef}
        className="cropper-container border-2 border-gray-200 rounded-lg overflow-hidden"
        style={{
          width: containerWidth,
          height: containerHeight,
          backgroundColor: '#f8fafc',
          position: 'relative',
          margin: '0 auto', // 居中显示
          padding: 0, // 移除内边距，确保完整显示
          overflow: 'hidden', // 确保裁剪手柄不会超出容器边界
          // 关键修改：添加z-index和调整定位，增强边界控制
          zIndex: 10,
          boxSizing: 'border-box' // 确保边框不会增加元素总宽度
        }}
      >
        <img
          ref={imgRef}
          alt="裁剪预览"
          style={{ display: 'none' }}
        />
      </div>
    </div>
  )
})

export default PuzzleCanvas
