"use client"

import { useEffect, useRef, useState } from "react"
import { fabric } from "fabric"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { RotateCcw, Shuffle, CheckCircle } from "lucide-react"

interface PuzzlePiece {
  id: string
  originalX: number
  originalY: number
  currentX: number
  currentY: number
  imageUrl: string
  width: number
  height: number
  color: string
}

export default function PuzzleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null)
  const [pieces, setPieces] = useState<PuzzlePiece[]>([])
  const [isComplete, setIsComplete] = useState(false)
  const [draggedPiece, setDraggedPiece] = useState<fabric.Object | null>(null)
  const lastCollisionCheck = useRef<number>(0)
  const COLLISION_CHECK_THROTTLE = 50 // Check collision every 50ms max

  const samplePieces: PuzzlePiece[] = [
    {
      id: "piece1",
      originalX: 100,
      originalY: 100,
      currentX: 300,
      currentY: 200,
      imageUrl: "/puzzle-piece-1.png",
      width: 120,
      height: 120,
      color: "#3b82f6",
    },
    {
      id: "piece2",
      originalX: 220,
      originalY: 100,
      currentX: 450,
      currentY: 150,
      imageUrl: "/puzzle-piece-2.png",
      width: 120,
      height: 120,
      color: "#ef4444",
    },
    {
      id: "piece3",
      originalX: 100,
      originalY: 220,
      currentX: 200,
      currentY: 350,
      imageUrl: "/puzzle-piece-3.png",
      width: 120,
      height: 120,
      color: "#10b981",
    },
    {
      id: "piece4",
      originalX: 220,
      originalY: 220,
      currentX: 400,
      currentY: 300,
      imageUrl: "/puzzle-piece-4.png",
      width: 120,
      height: 120,
      color: "#f59e0b",
    },
  ]

  const MIN_DISTANCE = 20 // Minimum distance between pieces
  const SNAP_DISTANCE = 30 // Distance for snapping to correct position

  const checkCollisionWithFabric = (movingObj: fabric.Object): boolean => {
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
    if (!canvasRef.current) return

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: "#f0fdf4",
    })

    fabricCanvasRef.current = canvas
    setPieces(samplePieces)

    samplePieces.forEach((piece) => {
      console.log("[v0] Loading piece:", piece.id, piece.imageUrl)

      fabric.Image.fromURL(
        piece.imageUrl,
        (img) => {
          if (img.getElement()) {
            console.log("[v0] Image loaded successfully:", piece.id)
            setupPuzzlePiece(img, piece, canvas)
          } else {
            console.log("[v0] Image failed to load, creating fallback:", piece.id)
            createFallbackPiece(piece, canvas)
          }
        },
        {
          crossOrigin: "anonymous",
        },
      )
    })

    function createFallbackPiece(piece: PuzzlePiece, canvas: fabric.Canvas) {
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
    }

    function setupPuzzlePiece(fabricObj: fabric.Object, piece: PuzzlePiece, canvas: fabric.Canvas) {
      if (fabricObj instanceof fabric.Image) {
        const scaleX = piece.width / fabricObj.width!
        const scaleY = piece.height / fabricObj.height!
        fabricObj.set({
          scaleX: scaleX,
          scaleY: scaleY,
        })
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

      const pieceData = obj.get("pieceData") as PuzzlePiece
      if (!pieceData) return

      const distanceToOriginal = Math.sqrt(
        Math.pow(obj.left! - pieceData.originalX, 2) + Math.pow(obj.top! - pieceData.originalY, 2),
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
  }, [])

  const checkPuzzleComplete = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()
    let correctPieces = 0

    objects.forEach((obj) => {
      const pieceData = obj.get("pieceData") as PuzzlePiece
      if (!pieceData) return

      const distance = Math.sqrt(
        Math.pow(obj.left! - pieceData.originalX, 2) + Math.pow(obj.top! - pieceData.originalY, 2),
      )

      if (distance < 10) {
        correctPieces++
      }
    })

    if (correctPieces === objects.length) {
      setIsComplete(true)
    }
  }

  const shufflePieces = () => {
    if (!fabricCanvasRef.current) return

    const canvas = fabricCanvasRef.current
    const objects = canvas.getObjects()

    objects.forEach((obj) => {
      const randomX = Math.random() * (canvas.width! - obj.width!)
      const randomY = Math.random() * (canvas.height! - obj.height!)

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
      const pieceData = obj.get("pieceData") as PuzzlePiece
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

          {isComplete && (
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle className="w-6 h-6" />
              <span className="font-semibold">Puzzle Complete!</span>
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
