// 导入必要的 React 钩子、Fabric.js 库、UI 组件和图标
import React, { useState, useRef, useEffect, useCallback } from "react"
import * as fabric from "fabric" // 图形绘制库，用于创建交互式画布
import { Button } from "../components/ui/Button" // UI 按钮组件
import { RotateCcw, Shuffle, CheckCircle } from "lucide-react" // 图标组件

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
function PuzzleCanvas({ images = [], onComplete, maxImages = 20 }) {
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
  const [aspectRatio, setAspectRatio] = useState('1:1')
  // 画布缩放比例
  const [scale, setScale] = useState(1)

  // 颜色数组，用于生成拼图块的占位颜色
  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1']

  // 可用的画布比例选项
  const aspectRatioOptions = [
    { key: '1:1', label: '1:1 (正方形)' },
    { key: '16:9', label: '16:9 (宽屏)' },
    { key: '4:3', label: '4:3 (标准)' },
    { key: '9:16', label: '9:16 (竖屏)' }
  ]

  // 计算画布的实际尺寸，确保所有拼图都能完整显示并保持正确比例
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
    const viewportWidth = window.innerWidth * 0.8 // 使用视口宽度的80%
    const viewportHeight = window.innerHeight * 0.7 // 使用视口高度的70%
    
    // 根据选择的比例计算实际尺寸，确保严格按照所选比例
    switch (aspectRatio) {
      case '1:1':
        // 正方形 - 严格1:1比例
        const squareSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 900)
        return { width: squareSize, height: squareSize }
      case '16:9':
        // 宽屏 - 严格16:9比例
        const targetWidth16x9 = Math.min(viewportWidth, 1200)
        const targetHeight16x9 = Math.round(targetWidth16x9 * 9 / 16)
        // 确保高度足够显示所有拼图
        if (targetHeight16x9 < minHeight) {
          return { width: Math.round(minHeight * 16 / 9), height: minHeight }
        }
        return { width: targetWidth16x9, height: targetHeight16x9 }
      case '4:3':
        // 标准屏 - 严格4:3比例
        const targetWidth4x3 = Math.min(viewportWidth, 1000)
        const targetHeight4x3 = Math.round(targetWidth4x3 * 3 / 4)
        // 确保高度足够显示所有拼图
        if (targetHeight4x3 < minHeight) {
          return { width: Math.round(minHeight * 4 / 3), height: minHeight }
        }
        return { width: targetWidth4x3, height: targetHeight4x3 }
      case '9:16':
        // 竖屏 - 严格9:16比例
        const targetHeight9x16 = Math.min(viewportHeight, 1200)
        const targetWidth9x16 = Math.round(targetHeight9x16 * 9 / 16)
        // 确保宽度足够显示所有拼图
        if (targetWidth9x16 < minWidth) {
          return { width: minWidth, height: Math.round(minWidth * 16 / 9) }
        }
        return { width: targetWidth9x16, height: targetHeight9x16 }
      default:
        // 默认使用正方形
        const defaultSize = Math.min(Math.max(minWidth, minHeight), Math.min(viewportWidth, viewportHeight), 900)
        return { width: defaultSize, height: defaultSize }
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
    // 调试日志：检查 images 参数
    console.log('generatePiecesFromImages called with:', {
      images,
      imagesType: typeof images,
      isArray: Array.isArray(images),
      hasImages: images && images.length > 0,
      hasPositionedPieces: Object.keys(positionedPiecesRef.current).length > 0
    })
    
    // 如果没有传入有效的图片数组，返回空数组
    if (!images || !Array.isArray(images) || images.length === 0) {
      console.log('No valid images provided to generatePiecesFromImages')
      return []
    }

    console.log('Images received in PuzzleCanvas:', images)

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
      // 网格位置计算保留用于布局参考，但默认显示位置都在中心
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
      
      positions.push({ originalX, originalY, currentX, currentY });
    }

    // 为每个图片创建拼图块数据
    validImages.forEach((imageData, index) => {
      console.log(`Processing imageData at index ${index}:`)
      
      // 确定图片 URL - 处理传入的可能是 URL 字符串或包含 url 属性的对象
      let imageUrl = ''
      if (typeof imageData === 'string') {
        imageUrl = imageData
      } else if (imageData && typeof imageData === 'object') {
        imageUrl = imageData.url || imageData.src || ''
      }
      
      console.log(`Extracted imageUrl: ${imageUrl.substring(0, 50)}...`)
      
      if (!imageUrl) {
        console.warn(`Invalid image data at index ${index}: no valid URL found`)
        return
      }
      
      // 验证 URL 格式
      try {
        new URL(imageUrl, window.location.origin)
        console.log(`Valid URL: ${imageUrl.substring(0, 50)}...`)
      } catch (error) {
        console.warn(`Invalid URL format at index ${index}: ${imageUrl}`, error)
      }
      
      // 为每个图片创建一个稳定的标识符，基于URL和索引
      // 这样既能区分相同URL的图片，又能在取消选中再重新选中时保持一致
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
        // 对于已定位的图片，使用保存的位置
        currentX: hasSavedPosition ? positionedPiecesRef.current[imageId].left : positions[index].currentX,
        currentY: hasSavedPosition ? positionedPiecesRef.current[imageId].top : positions[index].currentY,
        imageUrl: imageUrl,
        width: pieceSize,
        height: pieceSize,
        color: colors[index % colors.length], // 循环使用颜色数组
      })
    })

    console.log('Generated puzzle pieces:', puzzlePieces)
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
    console.log('Initializing PuzzleCanvas')
    
    // 确保只有在 canvasRef 有效时才初始化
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
   * 当 images 变化时增量更新画布内容
   */
  useEffect(() => {
    console.log('Updating PuzzleCanvas images:', images)
    
    // 确保画布已初始化
    if (!fabricCanvasRef.current || !canvasRef.current) return

    const canvas = fabricCanvasRef.current
    
    // 确保最多只有maxImages个拼图块
    const validImages = images.slice(0, maxImages)
    
    // 只生成一次拼图块数据
    const puzzlePieces = generatePiecesFromImages()
    
    // 获取当前加载的所有图片ID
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
    
    // 筛选出需要添加的拼图块（已在拼图块列表中但尚未加载到画布上）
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
      console.log(`Loading image: ${piece.imageUrl.substring(0, 50)}...`)
      
          // 检查图片是否已有定位信息
      const hasSavedPosition = positionedPiecesRef.current[piece.imageId] && positionedPiecesRef.current[piece.imageId].hasPositioned;
      
      // 如果图片已有定位信息，则使用保存的位置
      if (hasSavedPosition) {
        piece.currentX = positionedPiecesRef.current[piece.imageId].left;
        piece.currentY = positionedPiecesRef.current[piece.imageId].top;
        console.log(`Applying saved position for image ${piece.imageId}:`, piece.currentX, piece.currentY)
      } else {
        console.log(`Using default position for image ${piece.imageId}:`, piece.currentX, piece.currentY)
      }
      
      // 先创建占位色块，避免图片加载慢的问题
      const fallbackPiece = createFallbackPiece(piece, canvas)
      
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
          console.log(`Image loaded successfully: ${piece.imageUrl}`)
          // 移除占位色块
          if (fallbackPiece) {
            canvas.remove(fallbackPiece)
          }
          // 设置并添加图片
          setupPuzzlePiece(img, piece, canvas)
        } else {
          // 如果图片加载失败，保留占位色块
          console.log(`Image failed to load: ${piece.imageUrl}, keeping fallback`)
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
      // 返回创建的占位色块，以便后续可以移除
      return rect
    }

    /**
     * 设置拼图块的属性和行为
     * @param {Object} fabricObj - Fabric.js 对象
     * @param {Object} piece - 拼图块数据
     * @param {Object} canvas - Fabric.js Canvas 实例
     */
    function setupPuzzlePiece(fabricObj, piece, canvas) {
      if (fabricObj instanceof fabric.FabricImage) {
        // 确保图片尺寸正确计算并保持原始比例
        const scaleX = piece.width / fabricObj.width
        const scaleY = piece.height / fabricObj.height
        
        // 使用较小的缩放比例来保持原始宽高比
        const scale = Math.min(scaleX, scaleY)
        
        fabricObj.set({
          scaleX: scale,
          scaleY: scale,
        })
        
        console.log(`Image loaded and scaled, scale: ${scale}`)
      }

      // 设置拼图块的基本属性
      fabricObj.set({
        left: piece.currentX,        // 初始 X 坐标
        top: piece.currentY,         // 初始 Y 坐标
        selectable: true,            // 可选中
        hasControls: false,          // 没有控制手柄
        hasBorders: false,           // 没有边框
        cornerStyle: "circle",       // 边角样式
        cornerColor: "#15803d",      // 边角颜色
        cornerSize: 8,               // 边角大小
        transparentCorners: false,   // 边角不透明
        shadow: new fabric.Shadow({  // 阴影效果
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

        // obj.set({
        //   left: lastValidLeft,
        //   top: lastValidTop,
        //   stroke: "#ea580c",    // 碰撞时显示橙色边框
        //   strokeWidth: 3,
        // })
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

      setDraggedPiece(null)
      canvas.renderAll()
    })

    // 重置完成状态
    setIsComplete(false)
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

      // 如果距离小于阈值，视为正确位置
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

  /**
   * 打乱拼图块位置
   */
  const shufflePieces = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

    // 为每个拼图块随机分配新位置
    objects.forEach((obj) => {
      const randomX = Math.random() * (canvas.width - obj.width)
      const randomY = Math.random() * (canvas.height - obj.height)

      obj.animate("left", randomX, { duration: 300 })
      obj.animate("top", randomY, {
        duration: 300,
        onChange: canvas.renderAll.bind(canvas),
      })
    })

    setIsComplete(false)
  }

  /**
   * 重置拼图到初始状态
   */
  const resetPuzzle = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

    // 将每个拼图块移回初始位置
    objects.forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (!pieceData) return

      obj.animate("left", pieceData.currentX, { duration: 400 })
      obj.animate("top", pieceData.currentY, {
        duration: 400,
        onChange: canvas.renderAll.bind(canvas),
      })

      obj.set("stroke", "")
      obj.set("strokeWidth", 0)
    })

    setIsComplete(false)
  }

  // 渲染拼图画布组件
    return (
      <React.Fragment>
        <GlobalStyles />
        <div className="w-full max-w-6xl mx-auto p-6">
              {/* 画布尺寸比例选择 - 不包含在预览容器内 */}
              <div className="mb-6 preview-hidden">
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
      
      {/* 支持缩放的画布容器 - 确保严格按比例缩放 */}
      <div 
        className="puzzle-canvas-container border-2 border-border rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center p-4 mx-auto"
        style={{
          // 根据当前选择的比例计算容器尺寸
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
          // 确保画布严格按照容器尺寸显示
          style={{ 
            width: '100%', 
            height: '100%',
            objectFit: 'contain'
          }}
        />
      </div>
    </div>
    </React.Fragment>
  )
}

export default PuzzleCanvas;
