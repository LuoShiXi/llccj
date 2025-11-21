"use client"

import React, { useRef, useEffect, useLayoutEffect, useState } from "react"

/**
 * 简单的图片裁剪组件
 * 支持8个控制点：上下左右 + 四个角
 */
export default function ImageCropper({ imageSrc, isOpen, onClose, onCropComplete }) {
  const canvasRef = useRef(null)
  const [image, setImage] = useState(null)
  const [crop, setCrop] = useState({ x: 50, y: 50, width: 200, height: 200 })
  const [dragging, setDragging] = useState(null)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [scale, setScale] = useState(1)
  const [imagePos, setImagePos] = useState({ x: 0, y: 0 })
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  
  // 使用 ref 存储最新的处理函数，避免依赖项问题
  const handlersRef = useRef(null)

  // 加载图片
  useEffect(() => {
    if (!isOpen || !imageSrc) return

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setImage(img)
      
      // 保存原始图片尺寸（用于裁剪时计算）
      const originalWidth = img.width
      const originalHeight = img.height
      
      // 计算适合的尺寸 - 使用更大的空间以保持清晰度
      const maxWidth = window.innerWidth * 0.85
      const maxHeight = window.innerHeight * 0.75
      
      // 计算显示缩放比例（用于在裁剪器中显示）
      let displayWidth = originalWidth
      let displayHeight = originalHeight
      let displayScale = 1
      
      // 如果图片太大，按比例缩小，但保持尽可能大以维持清晰度
      if (displayWidth > maxWidth || displayHeight > maxHeight) {
        const scaleX = maxWidth / displayWidth
        const scaleY = maxHeight / displayHeight
        displayScale = Math.min(scaleX, scaleY)
        displayWidth = Math.floor(displayWidth * displayScale)
        displayHeight = Math.floor(displayHeight * displayScale)
      }
      
      setCanvasSize({ width: displayWidth, height: displayHeight })
      setImagePos({ x: 0, y: 0 })
      setScale(displayScale) // 保存显示缩放比例
      
      // 设置初始裁剪区域（居中，60%大小）
      const cropSize = Math.min(displayWidth, displayHeight) * 0.6
      setCrop({
        x: (displayWidth - cropSize) / 2,
        y: (displayHeight - cropSize) / 2,
        width: cropSize,
        height: cropSize,
      })
    }
    img.src = imageSrc
  }, [isOpen, imageSrc])

  // 绘制画布
  useEffect(() => {
    if (!canvasRef.current || !image) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    
    // 设置高质量渲染
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // 绘制图片（带缩放和位移）
    // scale 现在是显示缩放比例，canvasSize 已经是缩放后的尺寸
    const scaledWidth = canvasSize.width
    const scaledHeight = canvasSize.height
    const x = imagePos.x
    const y = imagePos.y
    
    // 先绘制完整图片
    ctx.drawImage(image, x, y, scaledWidth, scaledHeight)
    
    // 绘制遮罩（分四个区域，避免覆盖裁剪区域）
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)"
    
    // 上方遮罩
    if (crop.y > 0) {
      ctx.fillRect(0, 0, canvas.width, crop.y)
    }
    
    // 下方遮罩
    if (crop.y + crop.height < canvas.height) {
      ctx.fillRect(0, crop.y + crop.height, canvas.width, canvas.height - crop.y - crop.height)
    }
    
    // 左侧遮罩
    if (crop.x > 0) {
      ctx.fillRect(0, crop.y, crop.x, crop.height)
    }
    
    // 右侧遮罩
    if (crop.x + crop.width < canvas.width) {
      ctx.fillRect(crop.x + crop.width, crop.y, canvas.width - crop.x - crop.width, crop.height)
    }
    
    // 绘制裁剪框边框
    ctx.strokeStyle = "#3b82f6"
    ctx.lineWidth = 2
    ctx.strokeRect(crop.x, crop.y, crop.width, crop.height)
    
    // 绘制网格线
    ctx.strokeStyle = "#3b82f6"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(crop.x + crop.width / 3, crop.y)
    ctx.lineTo(crop.x + crop.width / 3, crop.y + crop.height)
    ctx.moveTo(crop.x + (crop.width * 2) / 3, crop.y)
    ctx.lineTo(crop.x + (crop.width * 2) / 3, crop.y + crop.height)
    ctx.moveTo(crop.x, crop.y + crop.height / 3)
    ctx.lineTo(crop.x + crop.width, crop.y + crop.height / 3)
    ctx.moveTo(crop.x, crop.y + (crop.height * 2) / 3)
    ctx.lineTo(crop.x + crop.width, crop.y + (crop.height * 2) / 3)
    ctx.stroke()
    
    // 绘制8个控制点
    const handles = [
      { x: crop.x, y: crop.y, cursor: "nw-resize" }, // 左上
      { x: crop.x + crop.width / 2, y: crop.y, cursor: "n-resize" }, // 上
      { x: crop.x + crop.width, y: crop.y, cursor: "ne-resize" }, // 右上
      { x: crop.x + crop.width, y: crop.y + crop.height / 2, cursor: "e-resize" }, // 右
      { x: crop.x + crop.width, y: crop.y + crop.height, cursor: "se-resize" }, // 右下
      { x: crop.x + crop.width / 2, y: crop.y + crop.height, cursor: "s-resize" }, // 下
      { x: crop.x, y: crop.y + crop.height, cursor: "sw-resize" }, // 左下
      { x: crop.x, y: crop.y + crop.height / 2, cursor: "w-resize" }, // 左
    ]
    
    // 检测是否为移动设备，增大控制点尺寸
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    const handleRadius = isMobile ? 10 : 6
    
    ctx.fillStyle = "#fff"
    ctx.strokeStyle = "#3b82f6"
    ctx.lineWidth = 2
    handles.forEach((handle) => {
      ctx.beginPath()
      ctx.arc(handle.x, handle.y, handleRadius, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    })
  }, [image, crop, canvasSize, scale, imagePos])

  // 获取坐标（统一处理鼠标和触摸事件）
  const getCoordinates = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    if (e.touches && e.touches.length > 0) {
      // 触摸事件
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
        clientX: e.touches[0].clientX,
        clientY: e.touches[0].clientY,
      }
    } else {
      // 鼠标事件
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        clientX: e.clientX,
        clientY: e.clientY,
      }
    }
  }

  // 开始拖动（统一处理鼠标和触摸）
  const handleStart = (e) => {
    e.preventDefault() // 防止移动端默认行为（滚动、缩放等）
    const coords = getCoordinates(e)
    const x = coords.x
    const y = coords.y
    
    // 检测是否为移动设备，调整触摸检测距离
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    const touchThreshold = isMobile ? 20 : 10
    
    // 检查是否点击了控制点
    const handles = [
      { name: "nw", x: crop.x, y: crop.y },
      { name: "n", x: crop.x + crop.width / 2, y: crop.y },
      { name: "ne", x: crop.x + crop.width, y: crop.y },
      { name: "e", x: crop.x + crop.width, y: crop.y + crop.height / 2 },
      { name: "se", x: crop.x + crop.width, y: crop.y + crop.height },
      { name: "s", x: crop.x + crop.width / 2, y: crop.y + crop.height },
      { name: "sw", x: crop.x, y: crop.y + crop.height },
      { name: "w", x: crop.x, y: crop.y + crop.height / 2 },
    ]
    
    for (const handle of handles) {
      const dist = Math.sqrt((x - handle.x) ** 2 + (y - handle.y) ** 2)
      if (dist < touchThreshold) {
        setDragging({ type: "handle", name: handle.name, startX: x, startY: y, startCrop: { ...crop } })
        return
      }
    }
    
    // 检查是否在裁剪框内（移动裁剪框）
    if (x >= crop.x && x <= crop.x + crop.width && y >= crop.y && y <= crop.y + crop.height) {
      setDragging({ type: "move", startX: x, startY: y, startCrop: { ...crop } })
      return
    }
    
    // 否则拖动图片
    setIsDraggingImage(true)
    setDragStart({ x: coords.clientX - imagePos.x, y: coords.clientY - imagePos.y })
  }

  // 拖动中（统一处理鼠标和触摸）
  const handleMove = (e) => {
    e.preventDefault() // 防止移动端默认行为
    const coords = getCoordinates(e)
    
    // 拖动图片
    if (isDraggingImage) {
      setImagePos({
        x: coords.clientX - dragStart.x,
        y: coords.clientY - dragStart.y,
      })
      return
    }
    
    if (!dragging) return
    
    const x = coords.x
    const y = coords.y
    const dx = x - dragging.startX
    const dy = y - dragging.startY
    
    if (dragging.type === "move") {
      setCrop({
        ...dragging.startCrop,
        x: Math.max(0, Math.min(canvasSize.width - dragging.startCrop.width, dragging.startCrop.x + dx)),
        y: Math.max(0, Math.min(canvasSize.height - dragging.startCrop.height, dragging.startCrop.y + dy)),
      })
    } else if (dragging.type === "handle") {
      const newCrop = { ...dragging.startCrop }
      
      switch (dragging.name) {
        case "nw":
          newCrop.x += dx
          newCrop.y += dy
          newCrop.width -= dx
          newCrop.height -= dy
          break
        case "n":
          newCrop.y += dy
          newCrop.height -= dy
          break
        case "ne":
          newCrop.y += dy
          newCrop.width += dx
          newCrop.height -= dy
          break
        case "e":
          newCrop.width += dx
          break
        case "se":
          newCrop.width += dx
          newCrop.height += dy
          break
        case "s":
          newCrop.height += dy
          break
        case "sw":
          newCrop.x += dx
          newCrop.width -= dx
          newCrop.height += dy
          break
        case "w":
          newCrop.x += dx
          newCrop.width -= dx
          break
      }
      
      // 限制最小尺寸
      if (newCrop.width >= 50 && newCrop.height >= 50) {
        // 限制在画布内
        if (newCrop.x >= 0 && newCrop.y >= 0 && 
            newCrop.x + newCrop.width <= canvasSize.width && 
            newCrop.y + newCrop.height <= canvasSize.height) {
          setCrop(newCrop)
        }
      }
    }
  }

  // 结束拖动（统一处理鼠标和触摸）
  const handleEnd = (e) => {
    e.preventDefault()
    setDragging(null)
    setIsDraggingImage(false)
  }

  // 鼠标事件（保持兼容性）
  const handleMouseDown = (e) => handleStart(e)
  const handleMouseMove = (e) => handleMove(e)
  const handleMouseUp = (e) => handleEnd(e)

  // 使用 useLayoutEffect 确保在 DOM 更新后立即更新 ref
  useLayoutEffect(() => {
    handlersRef.current = { 
      handleStart, 
      handleMove, 
      handleEnd,
      dragging,
      isDraggingImage,
      dragStart,
      imagePos,
      crop,
      canvasSize
    }
  })

  // 使用 useEffect 手动注册非被动的触摸事件监听器
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !handlersRef.current) return

    // 触摸事件处理器（直接从 ref 获取最新的处理函数）
    const touchStartHandler = (e) => {
      e.preventDefault()
      e.stopPropagation()
      const handlers = handlersRef.current
      if (handlers?.handleStart) {
        handlers.handleStart(e)
      }
    }
    
    const touchMoveHandler = (e) => {
      e.preventDefault()
      e.stopPropagation()
      const handlers = handlersRef.current
      if (handlers?.handleMove) {
        handlers.handleMove(e)
      }
    }
    
    const touchEndHandler = (e) => {
      e.preventDefault()
      e.stopPropagation()
      const handlers = handlersRef.current
      if (handlers?.handleEnd) {
        handlers.handleEnd(e)
      }
    }

    // 添加非被动事件监听器
    canvas.addEventListener('touchstart', touchStartHandler, { passive: false })
    canvas.addEventListener('touchmove', touchMoveHandler, { passive: false })
    canvas.addEventListener('touchend', touchEndHandler, { passive: false })
    canvas.addEventListener('touchcancel', touchEndHandler, { passive: false })

    return () => {
      canvas.removeEventListener('touchstart', touchStartHandler)
      canvas.removeEventListener('touchmove', touchMoveHandler)
      canvas.removeEventListener('touchend', touchEndHandler)
      canvas.removeEventListener('touchcancel', touchEndHandler)
    }
  }, [image, canvasSize]) // 当图片和画布尺寸变化时重新注册

  // 确认裁剪
  const handleCrop = () => {
    if (!image) return
    
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    
    // 计算原始图片上的裁剪区域
    // scale 是显示缩放比例，canvasSize 是显示尺寸
    // 需要转换回原始图片的像素坐标
    const displayToOriginalScale = image.width / canvasSize.width
    
    // 裁剪区域相对于显示图片的位置
    const relativeX = crop.x - imagePos.x
    const relativeY = crop.y - imagePos.y
    
    // 转换到原始图片的坐标（原始像素）- 使用更精确的计算
    const sourceX = Math.max(0, Math.floor(relativeX * displayToOriginalScale))
    const sourceY = Math.max(0, Math.floor(relativeY * displayToOriginalScale))
    const sourceWidth = Math.min(image.width - sourceX, Math.floor(crop.width * displayToOriginalScale))
    const sourceHeight = Math.min(image.height - sourceY, Math.floor(crop.height * displayToOriginalScale))
    
    // 设置输出画布尺寸为原始像素尺寸（保持高清）
    canvas.width = sourceWidth
    canvas.height = sourceHeight
    
    // 启用高质量图像平滑
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    
    // 从原始图片裁剪，输出高清图片
    ctx.drawImage(
      image,
      sourceX, sourceY, sourceWidth, sourceHeight,
      0, 0, sourceWidth, sourceHeight
    )
    
    // 使用高质量 PNG 输出
    const croppedImage = canvas.toDataURL("image/png", 1.0)
    
    // 传递裁剪信息（包括原始显示尺寸）
    onCropComplete(croppedImage, {
      displayWidth: crop.width,
      displayHeight: crop.height,
      originalWidth: sourceWidth,
      originalHeight: sourceHeight,
    })
    
    handleClose()
  }

  // 关闭
  const handleClose = () => {
    setImage(null)
    onClose()
  }

  // 缩放
  const handleZoom = (delta) => {
    setScale((prev) => Math.max(0.1, Math.min(3, prev + delta)))
  }

  // 重置
  const handleReset = () => {
    setScale(1)
    setImagePos({ x: 0, y: 0 })
    if (canvasSize.width && canvasSize.height) {
      const cropSize = Math.min(canvasSize.width, canvasSize.height) * 0.6
      setCrop({
        x: (canvasSize.width - cropSize) / 2,
        y: (canvasSize.height - cropSize) / 2,
        width: cropSize,
        height: cropSize,
      })
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      style={{ touchAction: "none" }} // 防止移动端背景滚动
    >
      <div className="relative w-[95vw] h-[95vh] max-w-7xl max-h-[90vh] bg-white dark:bg-[#111111] rounded-lg shadow-2xl flex flex-col overflow-hidden md:rounded-lg">
        {/* 头部工具栏 */}
        <div className="flex items-center justify-between px-3 md:px-6 py-3 md:py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0a0a0a]">
          <h2 className="text-lg md:text-xl font-semibold text-gray-800 dark:text-gray-200">裁剪图片</h2>
          
          <div className="flex items-center gap-1 md:gap-2">
            <button
              onClick={() => handleZoom(0.1)}
              className="px-2 md:px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1f1f1f] border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-[#2a2a2a] active:bg-gray-100 dark:active:bg-[#333333]"
              title="放大"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
              </svg>
            </button>
            
            <button
              onClick={() => handleZoom(-0.1)}
              className="px-2 md:px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1f1f1f] border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-[#2a2a2a] active:bg-gray-100 dark:active:bg-[#333333]"
              title="缩小"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
              </svg>
            </button>
            
            <div className="w-px h-6 bg-gray-300 dark:bg-[#2a2a2a] mx-1"></div>
            
            <button
              onClick={handleReset}
              className="px-2 md:px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1f1f1f] border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-[#2a2a2a] active:bg-gray-100 dark:active:bg-[#333333]"
              title="重置"
            >
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>

          <button
            onClick={handleClose}
            className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#2a2a2a] active:bg-gray-300 dark:active:bg-[#2a2a2a] rounded-full"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 裁剪区域 */}
        <div className="flex-1 overflow-hidden p-4 bg-gray-100 dark:bg-[#0a0a0a] flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            className="cursor-move border border-gray-300 dark:border-gray-600 touch-none"
            style={{
              imageRendering: "high-quality",
              WebkitFontSmoothing: "antialiased",
              touchAction: "none", // 防止移动端默认触摸行为
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
        </div>

        {/* 底部操作栏 */}
        <div className="flex items-center justify-end gap-3 px-3 md:px-6 py-3 md:py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0a0a0a]">
          <button
            onClick={handleClose}
            className="px-4 md:px-6 py-2.5 md:py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-[#1f1f1f] border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-[#2a2a2a] active:bg-gray-100 dark:active:bg-[#333333] min-h-[44px] md:min-h-0"
          >
            取消
          </button>
          <button
            onClick={handleCrop}
            className="px-4 md:px-6 py-2.5 md:py-2.5 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 active:bg-blue-800 dark:active:bg-blue-700 min-h-[44px] md:min-h-0"
          >
            确认裁剪
          </button>
        </div>
      </div>

      {/* 使用提示 */}
      <div className="absolute bottom-4 md:bottom-8 left-1/2 transform -translate-x-1/2 bg-black/75 text-white px-3 md:px-6 py-2 md:py-3 rounded-lg text-xs md:text-sm backdrop-blur-sm max-w-[90vw] text-center">
        💡 提示：拖动8个控制点调整裁剪区域 | 拖动裁剪框移动位置 | 拖动空白处移动图片
      </div>
    </div>
  )
}
