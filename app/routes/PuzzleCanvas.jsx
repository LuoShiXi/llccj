import { useState, useRef, useEffect } from "react"
import * as fabric from "fabric"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { RotateCcw, Shuffle, CheckCircle } from "lucide-react"

export default function PuzzleCanvas({ images = [], onComplete }) {
  const canvasRef = useRef(null)
  const fabricCanvasRef = useRef(null)
  const [isComplete, setIsComplete] = useState(false)
  const [draggedPiece, setDraggedPiece] = useState(null)

  // 颜色数组，用于生成拼图块的占位颜色
  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1']

  // 根据传入的images生成拼图块数据
  const generatePiecesFromImages = () => {
    // 调试日志：检查images参数
    console.log('generatePiecesFromImages called with:', {
      images,
      imagesType: typeof images,
      isArray: Array.isArray(images),
      hasImages: images && images.length > 0
    })
    
    // 如果没有传入图片，返回空数组
    if (!images || !Array.isArray(images) || images.length === 0) {
      console.log('No valid images provided to generatePiecesFromImages')
      return []
    }

    console.log('Images received in PuzzleCanvas:', images)

    // 确保最多只有4个拼图块（适应2x2的拼图布局）
    const validImages = images.slice(0, 4)
    const puzzlePieces = []
    const pieceSize = 120

    // 拼图位置配置（2x2布局）
    const positions = [
      { originalX: 100, originalY: 100, currentX: 300, currentY: 200 },
      { originalX: 220, originalY: 100, currentX: 450, currentY: 150 },
      { originalX: 100, originalY: 220, currentX: 200, currentY: 350 },
      { originalX: 220, originalY: 220, currentX: 400, currentY: 300 },
    ]

    // 为每个图片创建拼图块数据
    validImages.forEach((imageData, index) => {
      console.log(`Processing imageData at index ${index}:`, imageData)
      
      // 确定图片URL - 处理传入的可能是URL字符串或包含url属性的对象
      let imageUrl = ''
      if (typeof imageData === 'string') {
        imageUrl = imageData
      } else if (imageData && typeof imageData === 'object') {
        imageUrl = imageData.url || imageData.src || ''
      }
      
      console.log(`Extracted imageUrl: ${imageUrl}`)
      
      if (!imageUrl) {
        console.warn(`Invalid image data at index ${index}: no valid URL found`)
        return
      }
      
      // 验证URL格式
      try {
        new URL(imageUrl, window.location.origin)
        console.log(`Valid URL: ${imageUrl}`)
      } catch (error) {
        console.warn(`Invalid URL format at index ${index}: ${imageUrl}`, error)
      }
      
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

  const MIN_DISTANCE = 20 // Minimum distance between pieces
  const SNAP_DISTANCE = 30 // Distance for snapping to correct position

  const checkCollisionWithFabric = (movingObj) => {
    if (!fabricCanvasRef.current) return false

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

    // 更新对象坐标以确保准确的碰撞检测
    movingObj.setCoords()

    for (const otherObj of objects) {
      if (otherObj !== movingObj) {
        otherObj.setCoords()
        // 使用Fabric.js内置的碰撞检测方法
        if (movingObj.intersectsWithObject(otherObj)) {
          return true
        }
      }
    }
    return false
  }

  useEffect(() => {
    console.log('PuzzleCanvas useEffect triggered with images:', images)
    
    // 确保只有在canvasRef有效时才初始化
    if (!canvasRef.current) return

    // 先清理已存在的画布实例
    if (fabricCanvasRef.current) {
      console.log('Disposing existing canvas')
      fabricCanvasRef.current.dispose()
      fabricCanvasRef.current = null
    }

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: "#f0fdf4",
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

    puzzlePieces.forEach((piece, index) => {
      console.log(`Loading image for piece ${index + 1}:`)
      
      // 先创建占位色块，避免图片加载慢的问题
      const fallbackPiece = createFallbackPiece(piece, canvas)
      
      // 使用传入的图片URL加载图片
      fabric.Image.fromURL(
        piece.imageUrl,
        (img) => {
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
        },
        {
          crossOrigin: "anonymous",
          // 图片加载成功前不设置宽高，让fabric自动处理
        }
      )
    })

    // 重置完成状态
    setIsComplete(false)

    function createFallbackPiece(piece, canvas) {
      const rect = new fabric.Rect({
        width: piece.width,
        height: piece.height,
        fill: piece.color,
        stroke: "#ffffff",
        strokeWidth: 2,
        rx: 8,
        ry: 8,
      })
      setupPuzzlePiece(rect, piece, canvas)
      // 返回创建的占位色块，以便后续可以移除
      return rect
    }

    function setupPuzzlePiece(fabricObj, piece, canvas) {
      if (fabricObj instanceof fabric.Image) {
        // 确保图片尺寸正确计算
        const scaleX = piece.width / fabricObj.width
        const scaleY = piece.height / fabricObj.height
        
        fabricObj.set({
          scaleX: scaleX,
          scaleY: scaleY,
        })
        
        console.log(`Image loaded and scaled: ${piece.imageUrl}, scale: ${scaleX},${scaleY}`)
      }

      fabricObj.set({
        left: piece.currentX,
        top: piece.currentY,
        selectable: true,
        hasControls: false,
        hasBorders: false,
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

      fabricObj.set("lastValidLeft", piece.currentX)
      fabricObj.set("lastValidTop", piece.currentY)
      fabricObj.set("pieceData", piece)
      canvas.add(fabricObj)
      canvas.renderAll()
    }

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
          stroke: "#ea580c",
          strokeWidth: 3,
        })
      } else {
        // 更新最后有效位置
        obj.set("lastValidLeft", obj.left)
        obj.set("lastValidTop", obj.top)
        obj.set({
          stroke: "",
          strokeWidth: 0,
        })
      }

      canvas.renderAll()
    })

    canvas.on("object:moved", (e) => {
      const obj = e.target
      if (!obj) return

      const pieceData = obj.get("pieceData")
      if (!pieceData) return

      const distanceToOriginal = Math.sqrt(
        Math.pow(obj.left - pieceData.originalX, 2) + Math.pow(obj.top - pieceData.originalY, 2),
      )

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

        obj.set("stroke", "#15803d")
        obj.set("strokeWidth", 2)
      } else {
        obj.set("stroke", "")
        obj.set("strokeWidth", 0)
      }

      setDraggedPiece(null)
      canvas.renderAll()
    })

    return () => {
      canvas.dispose()
    }
  }, [images, onComplete])

  const checkPuzzleComplete = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()
    let correctPieces = 0

    objects.forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (!pieceData) return

      const distance = Math.sqrt(
        Math.pow(obj.left - pieceData.originalX, 2) + Math.pow(obj.top - pieceData.originalY, 2),
      )

      if (distance < 10) {
        correctPieces++
      }
    })

    if (correctPieces === objects.length && objects.length > 0) {
      setIsComplete(true)
      // 如果提供了onComplete回调，调用它
      if (typeof onComplete === 'function') {
        onComplete()
      }
    }
  }

  const shufflePieces = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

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

  const resetPuzzle = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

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

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <Card className="p-6 bg-card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Interactive Puzzle Canvas</h1>
            <p className="text-muted-foreground">
              Drag the puzzle pieces to their correct positions. Pieces will snap when close enough!
            </p>
          </div>

          {images.length === 0 && (
        <div className="text-muted-foreground text-sm">
          请从左侧选择图片添加到拼图
        </div>
      )}
      
      {isComplete && images.length > 0 && (
        <div className="flex items-center gap-2 text-primary">
          <CheckCircle className="w-6 h-6" />
          <span className="font-semibold">拼图完成！</span>
        </div>
      )}
        </div>

        <div className="flex gap-4 mb-6">
          <Button onClick={shufflePieces} variant="outline" className="flex items-center gap-2 bg-transparent">
            <Shuffle className="w-4 h-4" />
            Shuffle
          </Button>

          <Button onClick={resetPuzzle} variant="outline" className="flex items-center gap-2 bg-transparent">
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>
        </div>

        <div className="border-2 border-border rounded-lg overflow-hidden">
          <canvas ref={canvasRef} className="block" />
        </div>

        <div className="mt-4 text-sm text-muted-foreground">
          <p>• Drag pieces around the canvas</p>
          <p>• Pieces maintain minimum distance to prevent overlap</p>
          <p>• Pieces snap to correct positions when close enough</p>
          <p>• Visual feedback shows collisions and correct placements</p>
        </div>
      </Card>
    </div>
  )
}
