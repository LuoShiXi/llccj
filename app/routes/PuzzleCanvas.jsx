// 导入必要的 React 钩子、Fabric.js 库、UI 组件和图标
import { useState, useRef, useEffect } from "react"
import * as fabric from "fabric" // 图形绘制库，用于创建交互式画布
import { Button } from "../components/ui/Button" // UI 按钮组件
import { RotateCcw, Shuffle, CheckCircle } from "lucide-react" // 图标组件

/**
 * 拼图画布组件
 * @param {Object} props - 组件属性
 * @param {Array} props.images - 传入的图片数组，用于创建拼图块
 * @param {Function} props.onComplete - 拼图完成时的回调函数
 */
export default function PuzzleCanvas({ images = [], onComplete }) {
  // canvas DOM 元素的引用
  const canvasRef = useRef(null)
  // Fabric.js Canvas 实例的引用
  const fabricCanvasRef = useRef(null)
  // 拼图是否完成的状态
  const [isComplete, setIsComplete] = useState(false)
  // 当前正在拖动的拼图块
  const [draggedPiece, setDraggedPiece] = useState(null)

  // 颜色数组，用于生成拼图块的占位颜色
  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1']

  /**
   * 根据传入的 images 数组生成拼图块数据
   * @returns {Array} 拼图块数据数组
   */
  const generatePiecesFromImages = () => {
    // 调试日志：检查 images 参数
    console.log('generatePiecesFromImages called with:', {
      images,
      imagesType: typeof images,
      isArray: Array.isArray(images),
      hasImages: images && images.length > 0
    })
    
    // 如果没有传入有效的图片数组，返回空数组
    if (!images || !Array.isArray(images) || images.length === 0) {
      console.log('No valid images provided to generatePiecesFromImages')
      return []
    }

    console.log('Images received in PuzzleCanvas:', images)

    // 确保最多只有4个拼图块（适应2x2的拼图布局）
    const validImages = images.slice(0, 4)
    const puzzlePieces = []
    const pieceSize = 120 // 每个拼图块的尺寸

    // 拼图位置配置（2x2布局）
    // originalX/originalY: 拼图块的正确位置坐标
    // currentX/currentY: 拼图块的初始位置坐标
    const positions = [
      { originalX: 100, originalY: 100, currentX: 300, currentY: 200 },
      { originalX: 220, originalY: 100, currentX: 450, currentY: 150 },
      { originalX: 100, originalY: 220, currentX: 200, currentY: 350 },
      { originalX: 220, originalY: 220, currentX: 400, currentY: 300 },
    ]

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
      
      // 创建拼图块数据对象并添加到数组中
      puzzlePieces.push({
        id: `piece-${index + 1}`,
        originalX: positions[index].originalX,
        originalY: positions[index].originalY,
        currentX: positions[index].currentX,
        currentY: positions[index].currentY,
        imageUrl: imageUrl,
        width: pieceSize,
        height: pieceSize,
        color: colors[index % colors.length], // 循环使用颜色数组
      })
    })

    console.log('Generated puzzle pieces:', puzzlePieces)
    return puzzlePieces
  }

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
   * 主要的副作用钩子，处理画布初始化、图片加载和事件监听
   * 当 images 或 onComplete 属性变化时重新执行
   */
  useEffect(() => {
    console.log('PuzzleCanvas useEffect triggered with images:', images)
    
    // 确保只有在 canvasRef 有效时才初始化
    if (!canvasRef.current) return

    // 先清理已存在的画布实例，防止内存泄漏
    if (fabricCanvasRef.current) {
      console.log('Disposing existing canvas')
      fabricCanvasRef.current.dispose()
      fabricCanvasRef.current = null
    }

    // 创建新的 Fabric.js Canvas 实例
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,  // 画布宽度
      height: 600, // 画布高度
      backgroundColor: "#f0fdf4", // 画布背景色
    })

    fabricCanvasRef.current = canvas
    
    // 根据传入的图片生成拼图块
    const puzzlePieces = generatePiecesFromImages()
    console.log('Generated puzzle pieces:', puzzlePieces)

    // 清除画布上的所有对象
    canvas.clear()

    // 如果没有图片，不创建拼图块
    if (puzzlePieces.length === 0) {
      canvas.renderAll()
      setIsComplete(false)
      return
    }

    // 遍历拼图块数据，创建视觉元素
    puzzlePieces.forEach((piece, index) => {
      console.log(`Loading image for piece ${index + 1}: ${piece.imageUrl.substring(0, 50)}...`)
      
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

        obj.set({
          left: lastValidLeft,
          top: lastValidTop,
          stroke: "#ea580c",    // 碰撞时显示橙色边框
          strokeWidth: 3,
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

      // 如果距离小于吸附阈值，则吸附到正确位置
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

    // 组件卸载时清理画布实例
    return () => {
      canvas.dispose()
    }
  }, [images, onComplete])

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
    <div className="w-full max-w-6xl mx-auto p-6">
      <div className="border-2 border-border rounded-lg overflow-hidden">
        <canvas ref={canvasRef} className="block" />
      </div>
    </div>
  )
}
