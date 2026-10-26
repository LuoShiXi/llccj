"use client"

import React, { useRef, useEffect, useLayoutEffect, useState } from "react"
import { useFileDrop } from "~/hooks/useFileDrop"
import { useToast } from "~/hooks/useToast"
import FileDropOverlay from "~/components/FileDropOverlay"
import ToastViewport from "~/components/ui/ToastViewport"
import {
  validateImageFile,
  getImageRejectMessage,
} from "~/lib/imageFileValidation"
import {
  Upload,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  Image as ImageIcon,
  Download,
  BoxSelect,
  Layout,
  PlusSquare,
  RefreshCcw,
  Hand,
  MousePointer2,
  ChevronRight,
  Shield,
  Zap,
  Sparkles,
  MousePointerClick,
  Square,
  Circle,
  Hexagon,
  Star,
  Triangle,
  Heart,
  Octagon,
  Cloud,
  Diamond
} from "lucide-react"

/**
 * 专业的图片裁剪编辑器
 * 侧边栏布局，沉浸式编辑体验
 */
export default function CropClient() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [fileType, setFileType] = useState<string>("image/png")

  // 裁剪 & 画布状态
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const [aspectRatio, setAspectRatio] = useState<number | null>(null)
  const [selectedLabel, setSelectedLabel] = useState<string | null>("自由")
  const [editMode, setEditMode] = useState<'regular' | 'creative'>('regular')
  const [currentShape, setCurrentShape] = useState<'rect' | 'circle' | 'hexagon' | 'star' | 'triangle' | 'heart' | 'diamond' | 'octagon' | 'pentagon' | 'cloud'>('rect')
  const [dragging, setDragging] = useState<any>(null)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [baseDisplaySize, setBaseDisplaySize] = useState({ width: 0, height: 0 })
  const [scale, setScale] = useState(1)
  const [imagePos, setImagePos] = useState({ x: 0, y: 0 })
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  const handlersRef = useRef<any>(null)
  const prevCanvasSizeRef = useRef({ width: 0, height: 0 })
  const isResettingRef = useRef(false)
  const [isMobile, setIsMobile] = useState(false)
  const [initialPinchDist, setInitialPinchDist] = useState<number | null>(null)
  const [initialScale, setInitialScale] = useState(1)

  // 全局消息提示
  const { toasts, show: showToast, dismiss: dismissToast } = useToast()
  const objectUrlRef = useRef<string | null>(null)

  const loadImageFile = async (file: File) => {
    const result = await validateImageFile(file)

    if (!result.ok) {
      showToast(getImageRejectMessage(result.reason), "error")
      return false
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    objectUrlRef.current = result.url
    setFileType(file.type)
    setImageSrc(result.url)
    showToast("图片已添加，开始裁剪", "success")
    return true
  }

  // 整页拖拽添加图片
  const { isDragging: isFileDragging, fileCount: draggedFileCount } = useFileDrop({
    enabled: true,
    onFiles: (files) => {
      if (files.length > 1) {
        showToast("一次只能裁剪 1 张图片，已使用第 1 张", "info")
      }
      if (files[0]) {
        void loadImageFile(files[0])
      }
    },
  })

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = null
      }
    }
  }, [])

  // 检测移动端
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // 文件上传处理：点击上传和拖拽上传共用同一套校验
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (file) {
      void loadImageFile(file)
    }
  }

  const clearImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setImage(null)
    setImageSrc(null)
  }

  // 加载图片并计算初始显示尺寸
  useEffect(() => {
    if (!imageSrc) return

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setImage(img)

      // 为“Pro Editor”视图计算合适的尺寸
      // 占据工作区的大部分，但留有边距
      const workspaceWidth = window.innerWidth > 768 ? window.innerWidth - 380 : window.innerWidth * 0.95
      const workspaceHeight = window.innerHeight * 0.75

      const maxWidth = Math.min(workspaceWidth * 0.9, 1400)
      const maxHeight = workspaceHeight * 0.9

      let displayWidth = img.width
      let displayHeight = img.height
      let displayScale = 1

      if (displayWidth > maxWidth || displayHeight > maxHeight) {
        const scaleX = maxWidth / displayWidth
        const scaleY = maxHeight / displayHeight
        displayScale = Math.min(scaleX, scaleY)
        displayWidth = Math.floor(displayWidth * displayScale)
        displayHeight = Math.floor(displayHeight * displayScale)
      }

      setBaseDisplaySize({ width: displayWidth, height: displayHeight })
      setCanvasSize({ width: displayWidth, height: displayHeight })
      prevCanvasSizeRef.current = { width: displayWidth, height: displayHeight }
      setImagePos({ x: 0, y: 0 })
      setScale(1)

      const cropWidth = displayWidth * 0.8
      const cropHeight = displayHeight * 0.8
      setCrop({
        x: (displayWidth - cropWidth) / 2,
        y: (displayHeight - cropHeight) / 2,
        width: cropWidth,
        height: cropHeight,
      })
    }
    img.src = imageSrc
  }, [imageSrc])

  // 处理比例切换
  useEffect(() => {
    if (!image || !aspectRatio || baseDisplaySize.width === 0) return

    const currentAspect = crop.width / crop.height
    if (Math.abs(currentAspect - aspectRatio) < 0.01) return

    let newWidth = crop.width
    let newHeight = newWidth / aspectRatio

    if (newHeight > canvasSize.height) {
      newHeight = canvasSize.height
      newWidth = newHeight * aspectRatio
    }

    if (newWidth > canvasSize.width) {
      newWidth = canvasSize.width
      newHeight = newWidth / aspectRatio
    }

    const newX = crop.x + (crop.width - newWidth) / 2
    const newY = crop.y + (crop.height - newHeight) / 2

    const finalX = Math.max(0, Math.min(canvasSize.width - newWidth, newX))
    const finalY = Math.max(0, Math.min(canvasSize.height - newHeight, newY))

    setCrop({
      x: finalX,
      y: finalY,
      width: newWidth,
      height: newHeight
    })
  }, [aspectRatio, canvasSize])

  // 绘制形状的通用函数
  // 绘制形状的通用函数（注意：调用者需自行管理 beginPath 和 closePath）
  const drawShapePath = (ctx: CanvasRenderingContext2D, shape: string, x: number, y: number, w: number, h: number) => {
    switch (shape) {
      case 'circle':
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
        break
      case 'hexagon':
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3 - Math.PI / 2
          const px = x + w / 2 + (w / 2) * Math.cos(angle)
          const py = y + h / 2 + (h / 2) * Math.sin(angle)
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        break
      case 'octagon':
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4 - Math.PI / 8
          const px = x + w / 2 + (w / 2) * Math.cos(angle)
          const py = y + h / 2 + (h / 2) * Math.sin(angle)
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        break
      case 'pentagon':
        for (let i = 0; i < 5; i++) {
          const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2
          const px = x + w / 2 + (w / 2) * Math.cos(angle)
          const py = y + h / 2 + (h / 2) * Math.sin(angle)
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        break
      case 'star':
        const innerRadius = Math.min(w, h) * 0.2
        for (let i = 0; i < 10; i++) {
          const angle = (i * Math.PI) / 5 - Math.PI / 2
          const r = i % 2 === 0 ? Math.min(w, h) / 2 : innerRadius
          const px = x + w / 2 + r * Math.cos(angle)
          const py = y + h / 2 + r * Math.sin(angle)
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        break
      case 'triangle':
        ctx.moveTo(x + w / 2, y)
        ctx.lineTo(x + w, y + h)
        ctx.lineTo(x, y + h)
        break
      case 'heart':
        const topCurveHeight = h * 0.3
        ctx.moveTo(x + w / 2, y + h * 0.3)
        // 使用三次贝塞尔曲线绘制心形
        ctx.bezierCurveTo(x + w / 2, y, x, y, x, y + h * 0.3)
        ctx.bezierCurveTo(x, y + h * 0.6, x + w / 2, y + h, x + w / 2, y + h)
        ctx.bezierCurveTo(x + w / 2, y + h, x + w, y + h * 0.6, x + w, y + h * 0.3)
        ctx.bezierCurveTo(x + w, y, x + w / 2, y, x + w / 2, y + h * 0.3)
        break
      case 'diamond':
        ctx.moveTo(x + w / 2, y)
        ctx.lineTo(x + w, y + h / 2)
        ctx.lineTo(x + w / 2, y + h)
        ctx.lineTo(x, y + h / 2)
        break
      case 'cloud':
        const cp = { x: x + w / 2, y: y + h / 2 }
        ctx.moveTo(x + w * 0.2, y + h * 0.7)
        ctx.bezierCurveTo(x, y + h * 0.7, x, y + h * 0.35, x + w * 0.25, y + h * 0.35)
        ctx.bezierCurveTo(x + w * 0.25, y + h * 0.1, x + w * 0.6, y + h * 0.1, x + w * 0.65, y + h * 0.35)
        ctx.bezierCurveTo(x + w * 0.9, y + h * 0.35, x + w * 0.9, y + h * 0.6, x + w * 0.75, y + h * 0.7)
        ctx.closePath()
        break
      default: // rect
        ctx.rect(x, y, w, h)
        break
    }
  }

  // 渲染逻辑
  useEffect(() => {
    if (!canvasRef.current || !image || canvasSize.width === 0 || canvasSize.height === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const displayWidth = canvasSize.width
    const displayHeight = canvasSize.height

    if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
      canvas.width = displayWidth * dpr
      canvas.height = displayHeight * dpr
      canvas.style.width = `${displayWidth}px`
      canvas.style.height = `${displayHeight}px`
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"

    // 关键：在进行任何裁剪或变换前先清除整个画布
    ctx.clearRect(0, 0, displayWidth, displayHeight)

    const scaledWidth = baseDisplaySize.width * scale
    const scaledHeight = baseDisplaySize.height * scale
    const x = imagePos.x
    const y = imagePos.y

    ctx.drawImage(image, x, y, scaledWidth, scaledHeight)

    // 半透明遮罩
    ctx.save()
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)"
    ctx.beginPath()
    ctx.rect(0, 0, displayWidth, displayHeight)
    drawShapePath(ctx, editMode === 'creative' ? currentShape : 'rect', crop.x, crop.y, crop.width, crop.height)
    ctx.closePath() // 关键：闭合蒙版路径
    ctx.clip("evenodd")
    ctx.fillRect(0, 0, displayWidth, displayHeight)
    ctx.restore()

    // 绘制形状边框与控制点
    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.strokeStyle = "#ffffff"
    ctx.lineWidth = 1.5
    ctx.beginPath()
    drawShapePath(ctx, editMode === 'creative' ? currentShape : 'rect', crop.x, crop.y, crop.width, crop.height)
    ctx.closePath()
    ctx.stroke()

    // 九宫格线 - 仅在常规模式显示
    if (editMode === 'regular') {
      ctx.lineWidth = 0.5
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)"
      ctx.beginPath()
      for (let i = 1; i <= 2; i++) {
        ctx.moveTo(crop.x + (crop.width * i) / 3, crop.y)
        ctx.lineTo(crop.x + (crop.width * i) / 3, crop.y + crop.height)
        ctx.moveTo(crop.x, crop.y + (crop.height * i) / 3)
        ctx.lineTo(crop.x + crop.width, crop.y + (crop.height * i) / 3)
      }
      ctx.stroke()
    }
    ctx.restore()

    // 绘制 8 个控制触点
    const handleRadius = 6
    const handles = [
      { x: crop.x, y: crop.y, name: "nw" },
      { x: crop.x + crop.width / 2, y: crop.y, name: "n" },
      { x: crop.x + crop.width, y: crop.y, name: "ne" },
      { x: crop.x + crop.width, y: crop.y + crop.height / 2, name: "e" },
      { x: crop.x + crop.width, y: crop.y + crop.height, name: "se" },
      { x: crop.x + crop.width / 2, y: crop.y + crop.height, name: "s" },
      { x: crop.x, y: crop.y + crop.height, name: "sw" },
      { x: crop.x, y: crop.y + crop.height / 2, name: "w" },
    ]

    const activeHandles = aspectRatio ? handles.filter((_, i) => [0, 2, 4, 6].includes(i)) : handles

    activeHandles.forEach(h => {
      ctx.save()
      ctx.fillStyle = "#ffffff"
      ctx.beginPath()
      ctx.arc(h.x, h.y, handleRadius, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = "#3b82f6"
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.restore()
    })

  }, [image, crop, canvasSize, scale, imagePos, baseDisplaySize, aspectRatio, editMode, currentShape])

  // 鼠标和触屏交互逻辑
  const getCoordinates = (e: any) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    if (e.touches && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
        clientX: e.touches[0].clientX,
        clientY: e.touches[0].clientY,
      }
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        clientX: e.clientX,
        clientY: e.clientY,
      }
    }
  }

  const handleStart = (e: any) => {
    if (!canvasRef.current) return
    if (e.touches && e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      setInitialPinchDist(dist)
      setInitialScale(scale)
      return
    }

    const coords = getCoordinates(e)
    const x = coords.x
    const y = coords.y

    const threshold = isMobile ? 30 : 15
    const allHandles = [
      { name: "nw", x: crop.x, y: crop.y },
      { name: "n", x: crop.x + crop.width / 2, y: crop.y },
      { name: "ne", x: crop.x + crop.width, y: crop.y },
      { name: "e", x: crop.x + crop.width, y: crop.y + crop.height / 2 },
      { name: "se", x: crop.x + crop.width, y: crop.y + crop.height },
      { name: "s", x: crop.x + crop.width / 2, y: crop.y + crop.height },
      { name: "sw", x: crop.x, y: crop.y + crop.height },
      { name: "w", x: crop.x, y: crop.y + crop.height / 2 },
    ]

    const activeHandles = aspectRatio ? allHandles.filter(h => ["nw", "ne", "se", "sw"].includes(h.name)) : allHandles

    for (const handle of activeHandles) {
      const dist = Math.sqrt((x - handle.x) ** 2 + (y - handle.y) ** 2)
      if (dist < threshold) {
        setDragging({ type: "handle", name: handle.name, startX: x, startY: y, startCrop: { ...crop } })
        return
      }
    }

    if (x >= crop.x && x <= crop.x + crop.width && y >= crop.y && y <= crop.y + crop.height) {
      setDragging({ type: "move", startX: x, startY: y, startCrop: { ...crop } })
      return
    }

    setIsDraggingImage(true)
    setDragStart({ x: coords.clientX - imagePos.x, y: coords.clientY - imagePos.y })
  }

  const getHandleCursor = (name: string) => {
    switch (name) {
      case 'nw': case 'se': return 'nwse-resize'
      case 'ne': case 'sw': return 'nesw-resize'
      case 'n': case 's': return 'ns-resize'
      case 'w': case 'e': return 'ew-resize'
      default: return 'default'
    }
  }

  const handleMouseMoveCursor = (e: React.MouseEvent) => {
    if (dragging) return
    const coords = getCoordinates(e)
    const x = coords.x
    const y = coords.y
    const threshold = isMobile ? 25 : 15

    const allHandles = [
      { name: "nw", x: crop.x, y: crop.y },
      { name: "n", x: crop.x + crop.width / 2, y: crop.y },
      { name: "ne", x: crop.x + crop.width, y: crop.y },
      { name: "e", x: crop.x + crop.width, y: crop.y + crop.height / 2 },
      { name: "se", x: crop.x + crop.width, y: crop.y + crop.height },
      { name: "s", x: crop.x + crop.width / 2, y: crop.y + crop.height },
      { name: "sw", x: crop.x, y: crop.y + crop.height },
      { name: "w", x: crop.x, y: crop.y + crop.height / 2 },
    ]

    const activeHandles = aspectRatio ? allHandles.filter(h => ["nw", "ne", "se", "sw"].includes(h.name)) : allHandles

    for (const handle of activeHandles) {
      const dist = Math.sqrt((x - handle.x) ** 2 + (y - handle.y) ** 2)
      if (dist < threshold) {
        if (canvasRef.current) canvasRef.current.style.cursor = getHandleCursor(handle.name)
        return
      }
    }

    if (x >= crop.x && x <= crop.x + crop.width && y >= crop.y && y <= crop.y + crop.height) {
      if (canvasRef.current) canvasRef.current.style.cursor = 'move'
      return
    }

    if (canvasRef.current) canvasRef.current.style.cursor = 'crosshair'
  }

  const handleMove = (e: any) => {
    if (e.touches && e.touches.length === 2 && initialPinchDist !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      const newScale = Math.max(0.1, Math.min(5, initialScale * (dist / initialPinchDist)))
      setScale(newScale)
      return
    }

    if (isDraggingImage) {
      const coords = getCoordinates(e)
      setImagePos({ x: coords.clientX - dragStart.x, y: coords.clientY - dragStart.y })
      return
    }

    if (!dragging) {
      handleMouseMoveCursor(e)
      return
    }
    const coords = getCoordinates(e)
    const dx = coords.x - dragging.startX
    const dy = coords.y - dragging.startY

    if (dragging.type === "move") {
      setCrop({
        ...dragging.startCrop,
        x: Math.max(0, Math.min(canvasSize.width - dragging.startCrop.width, dragging.startCrop.x + dx)),
        y: Math.max(0, Math.min(canvasSize.height - dragging.startCrop.height, dragging.startCrop.y + dy)),
      })
    } else if (dragging.type === "handle") {
      let newCrop = { ...dragging.startCrop }
      const { name } = dragging

      if (aspectRatio) {
        // 固定比例下的拖拽逻辑
        if (name === "nw") {
          const newWidth = Math.max(40, dragging.startCrop.width - dx)
          const newHeight = newWidth / aspectRatio
          const newX = dragging.startCrop.x + (dragging.startCrop.width - newWidth)
          const newY = dragging.startCrop.y + (dragging.startCrop.height - newHeight)
          if (newX >= 0 && newY >= 0) {
            setCrop({ x: newX, y: newY, width: newWidth, height: newHeight })
          }
        } else if (name === "ne") {
          const newWidth = Math.max(40, dragging.startCrop.width + dx)
          const newHeight = newWidth / aspectRatio
          const newY = dragging.startCrop.y + (dragging.startCrop.height - newHeight)
          if (newCrop.x + newWidth <= canvasSize.width && newY >= 0) {
            setCrop({ ...newCrop, width: newWidth, height: newHeight, y: newY })
          }
        } else if (name === "se") {
          const newWidth = Math.max(40, dragging.startCrop.width + dx)
          const newHeight = newWidth / aspectRatio
          if (newCrop.x + newWidth <= canvasSize.width && newCrop.y + newHeight <= canvasSize.height) {
            setCrop({ ...newCrop, width: newWidth, height: newHeight })
          }
        } else if (name === "sw") {
          const newWidth = Math.max(40, dragging.startCrop.width - dx)
          const newHeight = newWidth / aspectRatio
          const newX = dragging.startCrop.x + (dragging.startCrop.width - newWidth)
          if (newX >= 0 && newCrop.y + newHeight <= canvasSize.height) {
            setCrop({ ...newCrop, x: newX, width: newWidth, height: newHeight })
          }
        }
      } else {
        // 自由比例下的拖拽逻辑
        if (name.includes("n")) {
          const newY = Math.max(0, dragging.startCrop.y + dy)
          const newHeight = dragging.startCrop.height - (newY - dragging.startCrop.y)
          if (newHeight >= 40) {
            newCrop.y = newY
            newCrop.height = newHeight
          }
        }
        if (name.includes("s")) {
          newCrop.height = Math.max(40, Math.min(canvasSize.height - newCrop.y, dragging.startCrop.height + dy))
        }
        if (name.includes("w")) {
          const newX = Math.max(0, dragging.startCrop.x + dx)
          const newWidth = dragging.startCrop.width - (newX - dragging.startCrop.x)
          if (newWidth >= 40) {
            newCrop.x = newX
            newCrop.width = newWidth
          }
        }
        if (name.includes("e")) {
          newCrop.width = Math.max(40, Math.min(canvasSize.width - newCrop.x, dragging.startCrop.width + dx))
        }
        setCrop(newCrop)
      }
    }
  }

  const handleEnd = () => {
    setDragging(null)
    setIsDraggingImage(false)
    setInitialPinchDist(null)
  }

  // 绑定事件
  useLayoutEffect(() => {
    handlersRef.current = { handleStart, handleMove, handleEnd }
  })
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const touchStart = (e: TouchEvent) => { e.preventDefault(); handlersRef.current.handleStart(e) }
    const touchMove = (e: TouchEvent) => { e.preventDefault(); handlersRef.current.handleMove(e) }
    const touchEnd = () => handlersRef.current.handleEnd()

    canvas.addEventListener('touchstart', touchStart, { passive: false })
    canvas.addEventListener('touchmove', touchMove, { passive: false })
    canvas.addEventListener('touchend', touchEnd)
    return () => {
      canvas.removeEventListener('touchstart', touchStart)
      canvas.removeEventListener('touchmove', touchMove)
      canvas.removeEventListener('touchend', touchEnd)
    }
  }, [imageSrc, isMobile])

  // 辅助功能
  const handleZoom = (delta: number) => setScale(prev => Math.max(0.1, Math.min(5, prev + delta)))
  const handleReset = () => {
    setScale(1)
    setImagePos({ x: 0, y: 0 })
    setAspectRatio(null)
    setSelectedLabel("自由")
    const cropWidth = baseDisplaySize.width * 0.8
    const cropHeight = baseDisplaySize.height * 0.8
    setCrop({
      x: (baseDisplaySize.width - cropWidth) / 2,
      y: (baseDisplaySize.height - cropHeight) / 2,
      width: cropWidth,
      height: cropHeight,
    })
  }

  const handleDownload = () => {
    if (!image) return
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    // 直接从原始图片数据进行裁剪，确保高清
    const nativeScale = image.naturalWidth / (baseDisplaySize.width * scale)

    // 计算裁剪区域在原始图片中的坐标（四舍五入到最近的像素点）
    const sourceX = Math.round((crop.x - imagePos.x) * nativeScale)
    const sourceY = Math.round((crop.y - imagePos.y) * nativeScale)
    const sourceW = Math.round(crop.width * nativeScale)
    const sourceH = Math.round(crop.height * nativeScale)

    // 设置输出画布尺寸
    canvas.width = sourceW
    canvas.height = sourceH

    // 启用最高质量的图像平滑算法
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"

    // 将裁剪形状应用到导出画布
    const shapeToDraw = editMode === 'creative' ? currentShape : 'rect'
    ctx.beginPath()
    drawShapePath(ctx, shapeToDraw, 0, 0, sourceW, sourceH)
    ctx.closePath()
    ctx.clip()

    // 将原始图片的高清像素绘制到输出画布
    ctx.drawImage(
      image,
      sourceX, sourceY, sourceW, sourceH,
      0, 0, sourceW, sourceH
    )

    // 如果是创意裁剪，强制使用 PNG 以支持透明度
    const exportType = (editMode === 'creative' || fileType !== "image/jpeg") ? "image/png" : "image/jpeg"
    const quality = 1.0

    const link = document.createElement("a")
    const extension = exportType.split('/')[1]
    link.download = `Crop_${Date.now()}.${extension}`
    link.href = canvas.toDataURL(exportType, quality)
    link.click()
  }

  // 比例配置
  const commonRatios = [
    { label: '自由', ratio: null, icon: BoxSelect },
    { label: '1:1', ratio: 1 },
    { label: '4:3', ratio: 4 / 3 },
    { label: '3:4', ratio: 3 / 4 },
    { label: '16:9', ratio: 16 / 9 },
    { label: '9:16', ratio: 9 / 16 },
  ]

  const socialRatios = [
    { label: '公众号', ratio: 2.35, desc: '封面首图' },
    { label: '小红书', ratio: 3 / 4, desc: '常用横图' },
    { label: 'B站封面', ratio: 4 / 3, desc: '视频封面' },
    { label: '微博图', ratio: 16 / 9, desc: 'Feed配图' },
    { label: '知乎', ratio: 2, desc: '文章插图' },
    { label: '推特', ratio: 3, desc: 'Header' },
  ]

  const idRatios = [
    { label: '1寸', ratio: 25 / 35, desc: '25x35mm' },
    { label: '2寸', ratio: 35 / 53, desc: '35x53mm' },
    { label: '大1寸', ratio: 33 / 48, desc: '33x48mm' },
  ]

  const creativeShapes = [
    { id: 'rect', label: '矩形', icon: Square },
    { id: 'circle', label: '圆形', icon: Circle },
    { id: 'hexagon', label: '六边形', icon: Hexagon },
    { id: 'star', label: '五角星', icon: Star },
    { id: 'heart', label: '心形', icon: Heart },
    { id: 'diamond', label: '钻石', icon: Diamond },
    { id: 'octagon', label: '八边形', icon: Octagon },
    { id: 'triangle', label: '三角形', icon: Triangle },
    { id: 'cloud', label: '云朵', icon: Cloud },
  ] as const

  // 拖拽提示和消息提示在“未上传”和“编辑中”两个状态都要显示
  const overlays = (
    <>
      <FileDropOverlay
        visible={isFileDragging}
        count={draggedFileCount}
        maxImages={1}
      />
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </>
  )

  // 上传状态渲染
  if (!imageSrc) {
    return (
      <>
        {overlays}
        <div className="flex-1 flex flex-col items-center justify-start bg-[#f8f9fb] dark:bg-[#0a0a0a] overflow-y-auto overflow-x-hidden pt-12 lg:pt-24 pb-20 px-6">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] opacity-20 pointer-events-none blur-[120px] bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 rounded-full" />

        {/* Tool Header & SEO Hero */}
        <div className="relative text-center max-w-3xl mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-black tracking-widest uppercase mb-6 border border-blue-100 dark:border-blue-800">
            <Sparkles size={14} /> 极简 • 专业 • 安全
          </div>
          <h1 className="text-4xl lg:text-6xl font-black text-zinc-900 dark:text-white mb-6 tracking-tight leading-[1.1]">
            <span className="inline-block">在线图片裁剪</span>
            <span className="inline-block mx-2 text-zinc-300">/</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 inline-block">不规则形状裁剪</span>
          </h1>
          <p className="text-lg lg:text-xl text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed max-w-2xl mx-auto">
            免费、专业且功能强大的照片不规则裁剪工具。不仅支持 <span className="text-zinc-900 dark:text-zinc-200 font-bold">证件照 1:1 裁剪</span>、<span className="text-zinc-900 dark:text-zinc-200 font-bold">社媒封面制作</span>，更推出 <span className="text-zinc-900 dark:text-zinc-200 font-bold">不规则形状蒙版</span>（心形、圆形、云朵等），支持 <span className="text-zinc-900 dark:text-zinc-200 font-bold">一键制作 PNG 透明背景图片</span>。100% 浏览器本地高清无损处理。
          </p>
        </div>

        {/* Mega CTA Section */}
        <div className="relative group w-full max-w-4xl">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-[48px] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="relative bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-200 dark:border-white/10 rounded-[40px] p-12 lg:p-20 flex flex-col items-center justify-center gap-8 cursor-pointer hover:border-blue-500/50 hover:shadow-2xl transition-all duration-500 group"
            title="点击上传，或拖拽图片到页面任意位置"
          >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />

            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity animate-pulse"></div>
              <div className="relative w-28 h-28 bg-blue-500 text-white rounded-[32px] flex items-center justify-center shadow-2xl group-hover:-translate-y-2 transition-transform duration-500">
                <PlusSquare size={48} strokeWidth={1.5} />
              </div>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center gap-3 mb-3">
                <span className="h-px w-8 bg-zinc-200 dark:bg-zinc-700" />
                <span className="px-8 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full font-black text-xl lg:text-2xl shadow-2xl shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all">
                  开始上传图片
                </span>
                <span className="h-px w-8 bg-zinc-200 dark:bg-zinc-700" />
              </div>
              <p className="text-zinc-400 font-bold tracking-wide text-xs mt-4 flex items-center justify-center gap-2">
                <MousePointerClick size={14} /> {isMobile ? '点击上传图片开始裁剪' : '点击上传，或直接把图片拖拽到页面任意位置'}
              </p>
            </div>
          </div>
        </div>

        {/* Functional Feature Grid - SEO Optimized */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl mt-24">
          {[
            { icon: BoxSelect, title: "在线证件照裁剪", desc: "自由调整 1:1、1寸、2寸等证件规格", color: "text-blue-500", bg: "bg-blue-500/10" },
            { icon: Star, title: "不规则形状裁剪", desc: "内置心形/圆形/五角星等 9+ 种蒙版形状", color: "text-purple-500", bg: "bg-purple-500/10" },
            { icon: ImageIcon, title: "透明背景制作", desc: "自动透明处理，支持 4K 高清 PNG 导出", color: "text-green-500", bg: "bg-green-500/10" },
            { icon: Layout, title: "社媒封面图制作", desc: "适配微信/小红书/知乎/B站比例", color: "text-orange-500", bg: "bg-orange-500/10" },
          ].map((feature, i) => (
            <div key={i} className="p-8 rounded-[32px] bg-white dark:bg-zinc-900/50 border border-zinc-100 dark:border-white/5 hover:border-zinc-200 transition-all">
              <div className={`w-12 h-12 ${feature.bg} ${feature.color} rounded-2xl flex items-center justify-center mb-5`}>
                <feature.icon size={24} />
              </div>
              <h3 className="text-lg font-black text-zinc-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-zinc-500 font-medium leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* New: Creative Showcase Section */}
        <div className="mt-32 w-full max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-4">热门创意裁剪效果</h2>
            <p className="text-zinc-500 font-medium">满足各种社交平台、设计、甚至个人 DIY 场景的独特需求</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "圆形头像制作", desc: "一键生成社交号圆形头像", shape: Circle, color: "bg-blue-500", label: "Avatar" },
              { title: "心形告白贴图", desc: "制作独一无二的心形表白素材", shape: Heart, color: "bg-pink-500", label: "Love" },
              { title: "创意云朵文字", desc: "为您的配图增加俏皮云朵气泡", shape: Cloud, color: "bg-sky-400", label: "Dream" },
              { title: "几何创意拼贴", desc: "使用六边形/钻石等几何图形", shape: Hexagon, color: "bg-purple-500", label: "Trend" },
            ].map((item, idx) => (
              <div key={idx} className="group relative bg-white dark:bg-zinc-900 rounded-[32px] p-8 border border-zinc-100 dark:border-white/5 hover:shadow-2xl transition-all duration-500 overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  <item.shape size={80} strokeWidth={1} />
                </div>
                <div className={`w-14 h-14 ${item.color} text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                  <item.shape size={28} />
                </div>
                <h3 className="text-xl font-black text-zinc-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed mb-6">{item.desc}</p>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{item.label} STYLE</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Ratios Preview Showcase */}
        <div className="mt-40 w-full max-w-5xl border-t border-zinc-200/50 dark:border-white/5 pt-20">
          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mb-16">
            <div className="text-left">
              <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">
                <span className="inline-block">丰富的比例预设，</span>
                <span className="inline-block">一键适配全网</span>
              </h2>
              <p className="text-zinc-500 font-medium max-w-2xl">涵盖微信公众号、小红书、微博、知乎、B站等主流社交平台的图片规格要求</p>
            </div>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-xl">
              <Check size={16} /> 自动计算最佳参数
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-12 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-1000 group/samples">
            {[
              { label: "微信公众号封面", ratio: "2.35:1", size: "w-full aspect-[2.35/1]" },
              { label: "Bilibili 视频封面", ratio: "4:3", size: "w-full aspect-[4/3]" },
              { label: "抖音/TikTok", ratio: "9:16", size: "w-3/5 aspect-[9/16]" },
              { label: "小红书常用图", ratio: "3:4", size: "w-4/5 aspect-[3/4]" },
              { label: "通用头像比例", ratio: "1:1", size: "w-4/5 aspect-[1/1]" },
            ].map((sample, i) => (
              <div key={i} className="flex flex-col items-center group cursor-default">
                <div className="w-full h-40 flex items-center justify-center mb-6">
                  <div className={`${sample.size} border-2 border-zinc-900 dark:border-white rounded-xl shadow-sm flex items-center justify-center font-black text-xs transition-transform group-hover:scale-110 group-hover:shadow-xl group-hover:border-blue-500`}>
                    {sample.ratio}
                  </div>
                </div>
                <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 tracking-tighter text-center uppercase">{sample.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Minimal Footer / Keywords Section */}
        <footer className="mt-40 w-full max-w-5xl border-t border-zinc-200/50 dark:border-white/5 pt-12 pb-24">
          {/* Trust Badges - Moved from Main Grid */}
          <div className="flex flex-wrap items-center justify-center gap-8 mb-16 opacity-60">
            {[
              { icon: Shield, label: "隐私安全：100% 本地处理" },
              { icon: Zap, label: "性能卓越：即时处理无延迟" },
              { icon: Sparkles, label: "原质导出：4K 无损画质支持" },
              { icon: Check, label: "免费开源：永久免费在线使用" },
            ].map((badge, i) => (
              <div key={i} className="flex items-center gap-2 text-xs font-bold text-zinc-500">
                <badge.icon size={14} className="text-zinc-400" />
                <span>{badge.label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 text-[13px] text-zinc-400 font-bold tracking-tight">
            <div className="flex flex-wrap justify-center lg:justify-start gap-x-6 gap-y-4">
              <span className="whitespace-nowrap hover:text-zinc-900 dark:hover:text-white transition-colors cursor-default underline decoration-zinc-200 dark:decoration-zinc-800 underline-offset-4">在线不规则裁剪</span>
              <span className="whitespace-nowrap hover:text-zinc-900 dark:hover:text-white transition-colors cursor-default underline decoration-zinc-200 dark:decoration-zinc-800 underline-offset-4">心形图片在线处理</span>
              <span className="whitespace-nowrap hover:text-zinc-900 dark:hover:text-white transition-colors cursor-default underline decoration-zinc-200 dark:decoration-zinc-800 underline-offset-4">PNG 透明背景制作工具</span>
              <span className="whitespace-nowrap hover:text-zinc-900 dark:hover:text-white transition-colors cursor-default underline decoration-zinc-200 dark:decoration-zinc-800 underline-offset-4">不规则形状裁剪工具</span>
              <span className="whitespace-nowrap hover:text-zinc-900 dark:hover:text-white transition-colors cursor-default underline decoration-zinc-200 dark:decoration-zinc-800 underline-offset-4">免费高清照片修改尺寸</span>
            </div>
            <div className="flex items-center gap-1.5 opacity-60 shrink-0">
              <Shield size={14} className="text-green-500" />
              <span className="whitespace-nowrap">图片安全不传输</span>
            </div>
          </div>
        </footer>
      </div>
      </>
    )
  }

  // 1. 桌面端布局
  const renderDesktopView = () => (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden bg-[#f3f4f6] dark:bg-[#0a0a0a]">
      {/* Immersive Workspace */}
      <div className="flex-1 relative flex items-center justify-center p-8 lg:p-16 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.5] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(#d1d5db 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        <canvas
          ref={canvasRef}
          className="relative shadow-[0_30px_80px_rgba(0,0,0,0.12)] dark:shadow-[0_40px_100px_rgba(0,0,0,0.5)] rounded-sm cursor-crosshair ring-1 ring-black/5 dark:ring-white/10 touch-none"
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
        />

        {/* View Controls */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-4 py-2 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl">
          <button onClick={() => handleZoom(0.1)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl text-gray-600 dark:text-gray-300 transition-colors"><ZoomIn size={20} /></button>
          <div className="w-px h-5 bg-gray-200 dark:bg-white/10 mx-1" />
          <button onClick={() => handleZoom(-0.1)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl text-gray-600 dark:text-gray-300 transition-colors"><ZoomOut size={20} /></button>
          <div className="w-px h-5 bg-gray-200 dark:bg-white/10 mx-1" />
          <button onClick={handleReset} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl text-gray-600 dark:text-gray-300 transition-colors"><RefreshCcw size={18} /></button>
          <div className="w-px h-5 bg-gray-200 dark:bg-white/10 mx-1" />
          <button onClick={clearImage} className="p-2 hover:bg-red-50 dark:hover:bg-red-500/20 text-red-500 dark:text-red-400 rounded-xl transition-colors"><X size={20} /></button>
        </div>
      </div>

      {/* Pro Sidebar Controls */}
      <aside className="w-[380px] flex-none bg-white dark:bg-zinc-900 border-l border-gray-200 dark:border-white/10 flex flex-col p-8 overflow-y-auto scrollbar-none">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-6">裁剪编辑器</h2>

          {/* 模式切换 */}
          <div className="flex p-1 bg-gray-100 dark:bg-white/5 rounded-2xl mb-8">
            <button
              onClick={() => setEditMode('regular')}
              className={`flex-1 py-2.5 text-sm font-black rounded-xl transition-all ${editMode === 'regular' ? 'bg-white dark:bg-zinc-800 text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              常规裁剪
            </button>
            <button
              onClick={() => setEditMode('creative')}
              className={`flex-1 py-2.5 text-sm font-black rounded-xl transition-all ${editMode === 'creative' ? 'bg-white dark:bg-zinc-800 text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              创意裁剪
            </button>
          </div>
        </div>

        <div className="space-y-12">
          {editMode === 'regular' ? (
            <>
              <section>
                <div className="text-[11px] font-black text-blue-600 mb-4 tracking-widest uppercase">基础比例</div>
                <div className="grid grid-cols-3 gap-3">
                  {commonRatios.map(item => {
                    const isActive = selectedLabel === item.label
                    return (
                      <button
                        key={item.label}
                        onClick={() => {
                          setAspectRatio(item.ratio)
                          setSelectedLabel(item.label)
                        }}
                        className={`p-3.5 rounded-2xl border text-[14px] font-bold transition-all duration-200 ${isActive ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-gray-50 dark:bg-white/5 border-gray-50 dark:border-transparent text-gray-600 dark:text-gray-400 hover:border-blue-200 hover:bg-blue-50/50'}`}
                      >
                        {item.label}
                      </button>
                    )
                  })}
                </div>
              </section>

              <section>
                <div className="text-[11px] font-black text-purple-600 mb-4 tracking-widest uppercase">社交媒体</div>
                <div className="grid grid-cols-2 gap-4">
                  {socialRatios.map(item => {
                    const isActive = selectedLabel === item.label
                    return (
                      <button
                        key={item.label}
                        onClick={() => {
                          setAspectRatio(item.ratio)
                          setSelectedLabel(item.label)
                        }}
                        className={`p-5 rounded-[22px] border flex flex-col items-start transition-all duration-200 ${isActive ? 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-900/20 dark:border-purple-800 dark:text-purple-400 shadow-sm' : 'bg-gray-50 dark:bg-white/5 border-gray-50 dark:border-transparent text-gray-600 dark:text-gray-400 hover:border-purple-200 hover:bg-purple-50/50'}`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="font-black text-[15px]">{item.label}</span>
                          <span className="text-[11px] opacity-60 font-mono">{item.ratio ? item.ratio.toFixed(2).replace(/\.00$/, '') : 'Free'}:1</span>
                        </div>
                        <span className="text-[11px] opacity-70 font-medium">{item.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section>
                <div className="text-[11px] font-black text-emerald-600 mb-4 tracking-widest uppercase">证件照比例</div>
                <div className="grid grid-cols-3 gap-3">
                  {idRatios.map(item => {
                    const isActive = selectedLabel === item.label
                    return (
                      <button
                        key={item.label}
                        onClick={() => {
                          setAspectRatio(item.ratio)
                          setSelectedLabel(item.label)
                        }}
                        className={`p-3.5 rounded-2xl border flex flex-col items-center transition-all duration-200 ${isActive ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-gray-50 dark:bg-white/5 border-gray-50 dark:border-transparent text-gray-600 dark:text-gray-400 hover:border-emerald-200 hover:bg-emerald-50/50'}`}
                      >
                        <span className="font-black text-[14px]">{item.label}</span>
                        <span className="text-[10px] opacity-60 mt-0.5">{item.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
            </>
          ) : (
            <section>
              <div className="text-[11px] font-black text-purple-600 mb-6 tracking-widest uppercase">创意形状蒙版</div>
              <div className="grid grid-cols-2 gap-4">
                {creativeShapes.map(shape => {
                  const isActive = currentShape === shape.id
                  const Icon = shape.icon
                  return (
                    <button
                      key={shape.id}
                      onClick={() => setCurrentShape(shape.id)}
                      className={`group p-6 rounded-[32px] border flex flex-col items-center justify-center gap-3 transition-all duration-300 ${isActive ? 'bg-purple-600 border-purple-600 text-white shadow-xl scale-[1.05]' : 'bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-transparent text-gray-500 hover:border-purple-300 hover:bg-purple-50/30'}`}
                    >
                      <div className={`p-3 rounded-2xl transition-colors ${isActive ? 'bg-white/20' : 'bg-gray-100 dark:bg-white/10 group-hover:bg-purple-100'}`}>
                        <Icon size={28} strokeWidth={isActive ? 2.5 : 1.5} />
                      </div>
                      <span className="font-black text-sm tracking-tight">{shape.label}</span>
                    </button>
                  )
                })}
              </div>
              <div className="mt-10 p-5 rounded-2xl bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800/30">
                <p className="text-xs text-purple-600 dark:text-purple-400 font-bold leading-relaxed">
                  💡 创意蒙版模式下，导出的图片将自动应用该形状，并保留周围透明度（支持 PNG 格式）。
                </p>
              </div>
            </section>
          )}
        </div>

        <div className="mt-auto pt-12">
          <button onClick={handleDownload} className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-gray-900 hover:bg-black dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-[24px] shadow-2xl shadow-gray-900/10 dark:shadow-blue-500/20 font-black text-xl transition-all hover:scale-[1.02] active:scale-[0.98]">
            <Download size={22} />
            <span>下载图片</span>
          </button>
          <p className="mt-5 text-[11px] text-center text-gray-400 font-bold tracking-wide flex items-center justify-center gap-2">
            <Check size={14} className="text-green-500" />
            高清无损导出 • 100% 隐私安全
          </p>
        </div>
      </aside>
    </div>
  )

  // 2. 移动端布局
  const renderMobileView = () => (
    <div className="flex-1 flex flex-col h-full bg-[#f8f9fb] dark:bg-[#0a0a0a] overflow-hidden">
      {/* 顶部导航 */}
      <div className="flex-none h-14 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b dark:border-white/5 flex items-center justify-between px-4 z-20">
        <button onClick={clearImage} className="p-2 text-gray-400 active:bg-gray-100 rounded-full transition-colors"><X size={20} /></button>
        <span className="text-base font-black text-gray-900 dark:text-white">裁剪编辑器</span>
        <button onClick={handleDownload} className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-full text-sm font-black shadow-lg shadow-blue-500/20 active:scale-95 transition-all">
          <Download size={16} />保存
        </button>
      </div>

      {/* 画布区域 */}
      <div className="flex-1 relative flex items-center justify-center p-4 bg-gray-100 dark:bg-[#050505] overflow-hidden">
        <canvas
          ref={canvasRef}
          className="relative shadow-2xl rounded-sm touch-none"
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
        />

        {/* 悬浮缩放控制 */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <button onClick={() => handleZoom(0.1)} className="p-3 bg-white/90 dark:bg-zinc-800/90 rounded-2xl shadow-xl text-gray-600 dark:text-gray-300 active:scale-90 transition-transform"><ZoomIn size={22} /></button>
          <button onClick={() => handleZoom(-0.1)} className="p-3 bg-white/90 dark:bg-zinc-800/90 rounded-2xl shadow-xl text-gray-600 dark:text-gray-300 active:scale-90 transition-transform"><ZoomOut size={22} /></button>
          <button onClick={handleReset} className="p-3 bg-white/90 dark:bg-zinc-800/90 rounded-2xl shadow-xl text-gray-600 dark:text-gray-300 active:scale-90 transition-transform"><RefreshCcw size={20} /></button>
        </div>
      </div>

      {/* 底部功能区 */}
      <div className="flex-none bg-white dark:bg-zinc-900 border-t dark:border-white/5 pt-4 pb-10">
        {/* 移动端模式切换 */}
        <div className="flex justify-center mb-4">
          <div className="inline-flex p-1 bg-gray-100 dark:bg-white/5 rounded-xl">
            <button
              onClick={() => setEditMode('regular')}
              className={`px-6 py-1.5 text-xs font-black rounded-lg transition-all ${editMode === 'regular' ? 'bg-white dark:bg-zinc-800 text-blue-600 shadow-sm' : 'text-gray-500'}`}
            >
              常规比例
            </button>
            <button
              onClick={() => setEditMode('creative')}
              className={`px-6 py-1.5 text-xs font-black rounded-lg transition-all ${editMode === 'creative' ? 'bg-white dark:bg-zinc-800 text-purple-600 shadow-sm' : 'text-gray-500'}`}
            >
              创意蒙版
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-none py-2 px-4 focus:outline-none">
          <div className="flex items-center gap-2 shrink-0 pr-4 border-r dark:border-white/5 mr-2">
            <span className={`text-[10px] font-black uppercase tracking-tighter ${editMode === 'regular' ? 'text-blue-600' : 'text-purple-600'}`}>
              {editMode === 'regular' ? '比例' : '形状'}
            </span>
          </div>

          {editMode === 'regular' ? (
            [...commonRatios, ...idRatios, ...socialRatios].map((item, idx) => {
              const isActive = selectedLabel === item.label
              return (
                <button
                  key={`${item.label}-${idx}`}
                  onClick={() => {
                    setAspectRatio(item.ratio)
                    setSelectedLabel(item.label)
                  }}
                  className={`flex-none px-5 py-2.5 rounded-2xl border-[1.5px] text-[14px] font-bold transition-all ${isActive ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-gray-50 dark:bg-white/5 border-transparent text-gray-500 active:bg-gray-100'}`}
                >
                  {item.label}
                </button>
              )
            })
          ) : (
            creativeShapes.map((shape) => {
              const isActive = currentShape === shape.id
              return (
                <button
                  key={shape.id}
                  onClick={() => setCurrentShape(shape.id)}
                  className={`flex-none px-6 py-2.5 rounded-2xl border-[1.5px] text-[14px] font-bold transition-all flex items-center gap-2 ${isActive ? 'bg-purple-600 border-purple-600 text-white shadow-lg shadow-purple-500/20' : 'bg-gray-50 dark:bg-white/5 border-transparent text-gray-500 active:bg-gray-100'}`}
                >
                  <shape.icon size={16} />
                  {shape.label}
                </button>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-center gap-2 text-gray-400">
          <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${editMode === 'regular' ? 'bg-blue-500' : 'bg-purple-500'}`} />
          <span className="text-[11px] font-bold tracking-wide">
            {editMode === 'regular' ? '双指可缩放图片 • 拖动边缘即可裁剪' : '形状蒙版已开启 • 导出将保留形状透明度'}
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {overlays}
      {isMobile ? renderMobileView() : renderDesktopView()}
    </>
  )
}
