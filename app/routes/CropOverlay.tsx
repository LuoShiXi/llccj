"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "../components/ui/Button"

interface CropOverlayProps {
  cropArea: { x: number; y: number; width: number; height: number }
  setCropArea: React.Dispatch<React.SetStateAction<{ x: number; y: number; width: number; height: number }>>
  canvasSize: { width: number; height: number }
  scale: number
  onApply: () => void
  onCancel: () => void
}

function CropOverlay({ cropArea, setCropArea, canvasSize, scale, onApply, onCancel }: CropOverlayProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [resizeHandle, setResizeHandle] = useState<string | null>(null)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const overlayRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = (e: React.MouseEvent, handle: string | null) => {
    e.preventDefault()
    e.stopPropagation()

    if (handle) {
      setIsResizing(true)
      setResizeHandle(handle)
    } else {
      setIsDragging(true)
    }

    setDragStart({ x: e.clientX, y: e.clientY })
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging && !isResizing) return

    const deltaX = (e.clientX - dragStart.x) / scale
    const deltaY = (e.clientY - dragStart.y) / scale

    if (isDragging) {
      setCropArea((prev) => ({
        ...prev,
        x: Math.max(0, Math.min(prev.x + deltaX, canvasSize.width - prev.width)),
        y: Math.max(0, Math.min(prev.y + deltaY, canvasSize.height - prev.height)),
      }))
    } else if (isResizing && resizeHandle) {
      setCropArea((prev) => {
        const newArea = { ...prev }
        const minSize = 20

        if (resizeHandle.includes("e")) {
          newArea.width = Math.max(minSize, Math.min(prev.width + deltaX, canvasSize.width - prev.x))
        }
        if (resizeHandle.includes("w")) {
          const newWidth = Math.max(minSize, prev.width - deltaX)
          const widthDiff = prev.width - newWidth
          newArea.x = Math.max(0, prev.x + widthDiff)
          newArea.width = newWidth
        }
        if (resizeHandle.includes("s")) {
          newArea.height = Math.max(minSize, Math.min(prev.height + deltaY, canvasSize.height - prev.y))
        }
        if (resizeHandle.includes("n")) {
          const newHeight = Math.max(minSize, prev.height - deltaY)
          const heightDiff = prev.height - newHeight
          newArea.y = Math.max(0, prev.y + heightDiff)
          newArea.height = newHeight
        }

        return newArea
      })
    }

    setDragStart({ x: e.clientX, y: e.clientY })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setIsResizing(false)
    setResizeHandle(null)
  }

  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isDragging, isResizing, dragStart])

  const handles = [
    { name: "nw", cursor: "nwse-resize", style: { top: -6, left: -6 } },
    { name: "n", cursor: "ns-resize", style: { top: -6, left: "50%", transform: "translateX(-50%)" } },
    { name: "ne", cursor: "nesw-resize", style: { top: -6, right: -6 } },
    { name: "e", cursor: "ew-resize", style: { top: "50%", right: -6, transform: "translateY(-50%)" } },
    { name: "se", cursor: "nwse-resize", style: { bottom: -6, right: -6 } },
    { name: "s", cursor: "ns-resize", style: { bottom: -6, left: "50%", transform: "translateX(-50%)" } },
    { name: "sw", cursor: "nesw-resize", style: { bottom: -6, left: -6 } },
    { name: "w", cursor: "ew-resize", style: { top: "50%", left: -6, transform: "translateY(-50%)" } },
  ]

  return (
    <div
      ref={overlayRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "auto",
        zIndex: 50,
      }}
    >
      {/* 遮罩层 */}
      <svg
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        <defs>
          <mask id="crop-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect x={cropArea.x} y={cropArea.y} width={cropArea.width} height={cropArea.height} fill="black" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(0, 0, 0, 0.5)" mask="url(#crop-mask)" />
      </svg>

      <div
        style={{
          position: "absolute",
          left: cropArea.x,
          top: cropArea.y,
          width: cropArea.width,
          height: cropArea.height,
          border: "2px solid #6366f1",
          cursor: isDragging ? "grabbing" : "grab",
          boxSizing: "border-box",
          pointerEvents: "auto",
        }}
        onMouseDown={(e) => handleMouseDown(e, null)}
      >
        {handles.map((handle) => (
          <div
            key={handle.name}
            style={{
              position: "absolute",
              width: 14,
              height: 14,
              backgroundColor: "#6366f1",
              border: "2px solid white",
              borderRadius: "50%",
              cursor: handle.cursor,
              pointerEvents: "auto",
              ...handle.style,
            }}
            onMouseDown={(e) => handleMouseDown(e, handle.name)}
          />
        ))}
      </div>

      {/* 操作按钮 */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 100,
          display: "flex",
          gap: 10,
        }}
      >
        <Button onClick={onCancel}>
        取消
      </Button>
      <Button onClick={onApply}>
        应用裁剪
      </Button>
      </div>
    </div>
  )
}

export default CropOverlay
