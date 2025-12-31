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
  const [aspectRatio, setAspectRatio] = useState(null) // null = free, value = width/height
  const [dragging, setDragging] = useState(null)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [baseDisplaySize, setBaseDisplaySize] = useState({ width: 0, height: 0 }) // 保存初始显示尺寸
  const [scale, setScale] = useState(1)
  const [imagePos, setImagePos] = useState({ x: 0, y: 0 })
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  // 使用 ref 存储最新的处理函数，避免依赖项问题
  const handlersRef = useRef(null)
  // 保存上一次的画布尺寸，用于缩放时计算比例
  const prevCanvasSizeRef = useRef({ width: 0, height: 0 })
  // 标记是否正在重置，避免 useEffect 错误调整裁剪框
  const isResettingRef = useRef(false)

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
      // Header (~60px) + Footer (~100px) requires around 160px buffer
      const maxWidth = window.innerWidth * 0.95
      const maxHeight = window.innerHeight * 0.65 // Reduced to prevent overlap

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

      setBaseDisplaySize({ width: displayWidth, height: displayHeight })
      setCanvasSize({ width: displayWidth, height: displayHeight })
      prevCanvasSizeRef.current = { width: displayWidth, height: displayHeight }
      setImagePos({ x: 0, y: 0 })
      setScale(1) // 初始缩放为1，基于displayScale计算的实际显示尺寸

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

  // 当比例改变时，调整裁剪框
  useEffect(() => {
    if (!image || !aspectRatio || baseDisplaySize.width === 0) return

    const currentAspect = crop.width / crop.height
    // 如果当前比例已经接近目标比例，不做调整
    if (Math.abs(currentAspect - aspectRatio) < 0.01) return

    let newWidth = crop.width
    let newHeight = newWidth / aspectRatio

    // 如果高度超出画布，调整宽度
    if (newHeight > canvasSize.height) {
      newHeight = canvasSize.height
      newWidth = newHeight * aspectRatio
    }

    // 如果宽度超出画布，调整高度
    if (newWidth > canvasSize.width) {
      newWidth = canvasSize.width
      newHeight = newWidth / aspectRatio
    }

    // 居中
    const newX = crop.x + (crop.width - newWidth) / 2
    const newY = crop.y + (crop.height - newHeight) / 2

    // 确保不超出边界
    const finalX = Math.max(0, Math.min(canvasSize.width - newWidth, newX))
    const finalY = Math.max(0, Math.min(canvasSize.height - newHeight, newY))

    setCrop({
      x: finalX,
      y: finalY,
      width: newWidth,
      height: newHeight
    })
  }, [aspectRatio, canvasSize])

  // 根据scale更新，但画布尺寸保持不变（控制框不随缩放变化）
  useEffect(() => {
    if (!image || baseDisplaySize.width === 0 || baseDisplaySize.height === 0) return

    // 关键修改：画布尺寸始终保持为 baseDisplaySize，不随 scale 变化
    // scale 只影响图片的绘制尺寸，不影响画布尺寸
    // 这样裁剪框在画布上的位置和大小就真正固定了

    if (isResettingRef.current) {
      isResettingRef.current = false
      // 重置时画布尺寸也保持为 baseDisplaySize
      setCanvasSize({ width: baseDisplaySize.width, height: baseDisplaySize.height })
      prevCanvasSizeRef.current = { width: baseDisplaySize.width, height: baseDisplaySize.height }
      return
    }

    // 画布尺寸始终等于 baseDisplaySize，不随 scale 变化
    // 只有在初始化时设置一次
    if (prevCanvasSizeRef.current.width === 0 || prevCanvasSizeRef.current.height === 0) {
      setCanvasSize({ width: baseDisplaySize.width, height: baseDisplaySize.height })
      prevCanvasSizeRef.current = { width: baseDisplaySize.width, height: baseDisplaySize.height }
    }

    // 注意：scale 只用于计算图片绘制尺寸，不影响画布和裁剪框
  }, [scale, baseDisplaySize, image])

  // 绘制画布
  useEffect(() => {
    if (!canvasRef.current || !image || canvasSize.width === 0 || canvasSize.height === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    // 获取设备像素比，用于高 DPI 显示
    const dpr = window.devicePixelRatio || 1

    // 设置 canvas 的实际像素尺寸（考虑设备像素比）
    const displayWidth = canvasSize.width
    const displayHeight = canvasSize.height
    const actualWidth = displayWidth * dpr
    const actualHeight = displayHeight * dpr

    // 只有当尺寸变化时才更新 canvas 尺寸，避免频繁重设
    if (canvas.width !== actualWidth || canvas.height !== actualHeight) {
      canvas.width = actualWidth
      canvas.height = actualHeight
      // 设置 CSS 尺寸为显示尺寸
      canvas.style.width = `${displayWidth}px`
      canvas.style.height = `${displayHeight}px`
    }

    // 重置 transform，避免累积
    ctx.setTransform(1, 0, 0, 1, 0, 0)

    // 设置高质量渲染
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"

    // 清空画布（使用实际像素尺寸）
    ctx.clearRect(0, 0, actualWidth, actualHeight)

    // 绘制图片（带缩放和位移）
    // 关键修改：使用 scale 来计算图片绘制尺寸，而不是使用 canvasSize
    // 画布尺寸固定为 baseDisplaySize，图片尺寸根据 scale 变化
    // 所有坐标和尺寸都需要乘以 dpr 以匹配高分辨率 canvas
    const scaledWidth = Math.floor(baseDisplaySize.width * scale * dpr)
    const scaledHeight = Math.floor(baseDisplaySize.height * scale * dpr)
    const x = imagePos.x * dpr
    const y = imagePos.y * dpr

    // 先绘制完整图片（图片尺寸根据 scale 缩放，坐标乘以 dpr）
    // 使用高质量图像平滑
    ctx.drawImage(image, x, y, scaledWidth, scaledHeight)

    // 绘制遮罩（分四个区域，避免覆盖裁剪区域）
    // 所有坐标和尺寸都需要乘以 dpr
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)"

    // 上方遮罩
    if (crop.y > 0) {
      ctx.fillRect(0, 0, actualWidth, crop.y * dpr)
    }

    // 下方遮罩
    if (crop.y + crop.height < displayHeight) {
      ctx.fillRect(0, (crop.y + crop.height) * dpr, actualWidth, (displayHeight - crop.y - crop.height) * dpr)
    }

    // 左侧遮罩
    if (crop.x > 0) {
      ctx.fillRect(0, crop.y * dpr, crop.x * dpr, crop.height * dpr)
    }

    // 右侧遮罩
    if (crop.x + crop.width < displayWidth) {
      ctx.fillRect((crop.x + crop.width) * dpr, crop.y * dpr, (displayWidth - crop.x - crop.width) * dpr, crop.height * dpr)
    }

    // 绘制裁剪框边框 - 优化样式
    ctx.strokeStyle = "#3b82f6"
    ctx.lineWidth = 2.5 * dpr
    ctx.shadowColor = "rgba(59, 130, 246, 0.5)"
    ctx.shadowBlur = 4 * dpr
    ctx.strokeRect(crop.x * dpr, crop.y * dpr, crop.width * dpr, crop.height * dpr)
    ctx.shadowBlur = 0

    // 绘制网格线 - 优化样式
    ctx.strokeStyle = "rgba(59, 130, 246, 0.4)"
    ctx.lineWidth = 1 * dpr
    ctx.setLineDash([4 * dpr, 4 * dpr])
    ctx.beginPath()
    ctx.moveTo((crop.x + crop.width / 3) * dpr, crop.y * dpr)
    ctx.lineTo((crop.x + crop.width / 3) * dpr, (crop.y + crop.height) * dpr)
    ctx.moveTo((crop.x + (crop.width * 2) / 3) * dpr, crop.y * dpr)
    ctx.lineTo((crop.x + (crop.width * 2) / 3) * dpr, (crop.y + crop.height) * dpr)
    ctx.moveTo(crop.x * dpr, (crop.y + crop.height / 3) * dpr)
    ctx.lineTo((crop.x + crop.width) * dpr, (crop.y + crop.height / 3) * dpr)
    ctx.moveTo(crop.x * dpr, (crop.y + (crop.height * 2) / 3) * dpr)
    ctx.lineTo((crop.x + crop.width) * dpr, (crop.y + (crop.height * 2) / 3) * dpr)
    ctx.stroke()
    ctx.setLineDash([])

    // 绘制8个控制点 - 优化样式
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

    // 如果锁定了比例，隐藏边上的控制点，只保留角上的
    const visibleHandles = aspectRatio
      ? handles.filter((_, i) => [0, 2, 4, 6].includes(i))
      : handles

    // 检测是否为移动设备，增大控制点尺寸
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    const handleRadius = (isMobile ? 10 : 7) * dpr

    visibleHandles.forEach((handle) => {
      // 外圈 - 蓝色边框
      ctx.fillStyle = "#fff"
      ctx.strokeStyle = "#3b82f6"
      ctx.lineWidth = 2.5 * dpr
      ctx.shadowColor = "rgba(59, 130, 246, 0.4)"
      ctx.shadowBlur = 3 * dpr
      ctx.beginPath()
      ctx.arc(handle.x * dpr, handle.y * dpr, handleRadius, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.shadowBlur = 0

      // 内圈 - 蓝色填充
      ctx.fillStyle = "#3b82f6"
      ctx.beginPath()
      ctx.arc(handle.x * dpr, handle.y * dpr, handleRadius * 0.5, 0, Math.PI * 2)
      ctx.fill()
    })
  }, [image, crop, canvasSize, scale, imagePos, baseDisplaySize, aspectRatio])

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

    // 如果锁定比例，只处理角上的控制点
    const activeHandles = aspectRatio
      ? allHandles.filter(h => ["nw", "ne", "se", "sw"].includes(h.name))
      : allHandles

    for (const handle of activeHandles) {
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
      let newCrop = { ...dragging.startCrop }

      // 如果有固定比例，需要保持宽高比
      if (aspectRatio) {
        // 计算新的宽度和高度（基于鼠标移动）
        // 只有角点在 aspectRatio 模式下是激活的

        let newWidth = newCrop.width
        let newHeight = newCrop.height
        let newX = newCrop.x
        let newY = newCrop.y

        // 根据拖动的角点计算新的尺寸
        switch (dragging.name) {
          case "nw":
            // 左上角
            if (Math.abs(dx) > Math.abs(dy)) {
              newWidth = newCrop.width - dx
              newHeight = newWidth / aspectRatio
              newX = newCrop.x + dx
              newY = newCrop.y + (newCrop.height - newHeight) // 底部固定，调整顶部
            } else {
              newHeight = newCrop.height - dy
              newWidth = newHeight * aspectRatio
              newY = newCrop.y + dy
              newX = newCrop.x + (newCrop.width - newWidth) // 右侧固定，调整左侧
            }
            break
          case "ne":
            // 右上角
            if (Math.abs(dx) > Math.abs(dy)) {
              newWidth = newCrop.width + dx
              newHeight = newWidth / aspectRatio
              newY = newCrop.y + (newCrop.height - newHeight) // 底部固定
            } else {
              newHeight = newCrop.height - dy
              newWidth = newHeight * aspectRatio
              newY = newCrop.y + dy
            }
            break
          case "se":
            // 右下角
            if (Math.abs(dx) > Math.abs(dy)) {
              newWidth = newCrop.width + dx
              newHeight = newWidth / aspectRatio
            } else {
              newHeight = newCrop.height + dy
              newWidth = newHeight * aspectRatio
            }
            break
          case "sw":
            // 左下角
            if (Math.abs(dx) > Math.abs(dy)) {
              newWidth = newCrop.width - dx
              newHeight = newWidth / aspectRatio
              newX = newCrop.x + dx
            } else {
              newHeight = newCrop.height + dy
              newWidth = newHeight * aspectRatio
              newX = newCrop.x + (newCrop.width - newWidth)
            }
            break
        }

        // 检查边界和最小尺寸
        if (newWidth >= 50 && newHeight >= 50 &&
          newX >= 0 && newY >= 0 &&
          newX + newWidth <= canvasSize.width &&
          newY + newHeight <= canvasSize.height) {
          setCrop({
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight
          })
        }
      } else {
        // 自由裁剪逻辑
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
      canvasSize,
      aspectRatio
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
    // 关键修改：使用实际图片绘制尺寸来计算缩放比例
    // 实际图片尺寸 = baseDisplaySize * scale
    const actualImageWidth = baseDisplaySize.width * scale
    const actualImageHeight = baseDisplaySize.height * scale
    const displayToOriginalScale = image.width / actualImageWidth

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
    if (baseDisplaySize.width && baseDisplaySize.height) {
      // 标记正在重置，避免 useEffect 错误调整裁剪框
      isResettingRef.current = true

      // 更新 prevCanvasSizeRef，这样 useEffect 触发时不会调整裁剪框
      prevCanvasSizeRef.current = { width: baseDisplaySize.width, height: baseDisplaySize.height }

      // 更新所有状态（scale 改变会触发 useEffect 更新画布尺寸）
      setScale(1)
      setImagePos({ x: 0, y: 0 })
      setAspectRatio(null) // Reset aspect ratio as well

      const cropSize = Math.min(baseDisplaySize.width, baseDisplaySize.height) * 0.6
      setCrop({
        x: (baseDisplaySize.width - cropSize) / 2,
        y: (baseDisplaySize.height - cropSize) / 2,
        width: cropSize,
        height: cropSize,
      })
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      style={{
        touchAction: "none",
        backgroundColor: "rgba(0, 0, 0, 0.75)"
      }}
    >
      <div
        className="relative w-[95vw] h-[95vh] max-w-7xl max-h-[90vh] bg-gradient-to-br from-white to-gray-50 dark:from-[#1a1a1a] dark:to-[#252525] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200/50 dark:border-gray-700/50"
        style={{
          // iOS Safari 优化：确保弹窗底部不被遮挡
          maxHeight: 'calc(90vh - env(safe-area-inset-bottom))',
          height: 'calc(95vh - env(safe-area-inset-bottom))',
        }}
      >
        {/* 头部工具栏 - 优化配色 */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200/80 dark:border-gray-700/80 bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
              裁剪图片
            </h2>
          </div>

          <button
            onClick={handleClose}
            className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100/80 dark:hover:bg-[#2a2a2a]/80 active:bg-gray-200 dark:active:bg-[#333333] rounded-lg transition-all duration-200"
            title="关闭"
            aria-label="关闭裁剪器"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 裁剪区域 - 优化背景 */}
        <div className="flex-1 overflow-hidden p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100/50 dark:from-[#1a1a1a] dark:to-[#202020] flex items-center justify-center relative">
          <canvas
            ref={canvasRef}
            className="cursor-move border-2 border-gray-300/80 dark:border-gray-600/80 touch-none shadow-2xl rounded-lg"
            style={{
              imageRendering: "high-quality",
              WebkitFontSmoothing: "antialiased",
              touchAction: "none",
              backgroundColor: "#f9fafb",
              width: `${canvasSize.width}px`,
              height: `${canvasSize.height}px`
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            aria-label="图片裁剪画布"
          />

          {/* 浮动操作按钮组 - 优化样式 - 移动端隐藏 */}
          {typeof window !== 'undefined' && !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) && (
            <div className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 flex flex-col gap-2.5 z-10">
              <button
                onClick={() => handleZoom(0.1)}
                className="px-4 py-3.5 text-base font-medium text-gray-700 dark:text-gray-200 bg-white/95 dark:bg-[#2a2a2a]/95 hover:bg-blue-50 dark:hover:bg-blue-900/30 active:bg-blue-100 dark:active:bg-blue-900/50 rounded-xl shadow-lg border border-gray-200/80 dark:border-gray-600/80 transition-all hover:shadow-xl hover:scale-105 hover:border-blue-300 dark:hover:border-blue-600 min-w-[52px] min-h-[52px] flex items-center justify-center backdrop-blur-sm"
                title="放大"
                aria-label="放大图片"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                </svg>
              </button>

              <button
                onClick={() => handleZoom(-0.1)}
                className="px-4 py-3.5 text-base font-medium text-gray-700 dark:text-gray-200 bg-white/95 dark:bg-[#2a2a2a]/95 hover:bg-blue-50 dark:hover:bg-blue-900/30 active:bg-blue-100 dark:active:bg-blue-900/50 rounded-xl shadow-lg border border-gray-200/80 dark:border-gray-600/80 transition-all hover:shadow-xl hover:scale-105 hover:border-blue-300 dark:hover:border-blue-600 min-w-[52px] min-h-[52px] flex items-center justify-center backdrop-blur-sm"
                title="缩小"
                aria-label="缩小图片"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                </svg>
              </button>

              <button
                onClick={handleReset}
                className="px-4 py-3.5 text-base font-medium text-gray-700 dark:text-gray-200 bg-white/95 dark:bg-[#2a2a2a]/95 hover:bg-purple-50 dark:hover:bg-purple-900/30 active:bg-purple-100 dark:active:bg-purple-900/50 rounded-xl shadow-lg border border-gray-200/80 dark:border-gray-600/80 transition-all hover:shadow-xl hover:scale-105 hover:border-purple-300 dark:hover:border-purple-600 min-w-[52px] min-h-[52px] flex items-center justify-center backdrop-blur-sm"
                title="重置"
                aria-label="重置裁剪区域"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* 底部操作栏 - 优化配色 */}
        <div
          className="flex flex-col gap-2 px-3 py-3 border-t border-gray-200/80 dark:border-gray-700/80 bg-white/80 dark:bg-[#1a1a1a]/80 backdrop-blur-sm"
          style={{
            paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          }}
        >
          {/* 比例选择器 - 增加在这里 */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none w-full">
            {[
              { label: '自由', ratio: null },
              { label: '1:1', ratio: 1 },
              { label: '4:3', ratio: 4 / 3 },
              { label: '3:4', ratio: 3 / 4 },
              { label: '16:9', ratio: 16 / 9 },
              { label: '9:16', ratio: 9 / 16 },
            ].map(item => (
              <button
                key={item.label}
                onClick={() => setAspectRatio(item.ratio)}
                className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all ${aspectRatio === item.ratio
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full overflow-x-auto">
            {/* 移动端：所有按钮在一行显示 */}
            {typeof window !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ? (
              <>
                <button
                  onClick={() => handleZoom(0.1)}
                  className="px-3 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50 active:bg-blue-200 dark:active:bg-blue-900/70 rounded-lg transition-all duration-200 whitespace-nowrap flex-shrink-0 shadow-sm"
                  aria-label="放大图片"
                >
                  放大
                </button>
                <button
                  onClick={() => handleZoom(-0.1)}
                  className="px-3 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50 active:bg-blue-200 dark:active:bg-blue-900/70 rounded-lg transition-all duration-200 whitespace-nowrap flex-shrink-0 shadow-sm"
                  aria-label="缩小图片"
                >
                  缩小
                </button>
                <button
                  onClick={handleReset}
                  className="px-3 py-2 text-xs font-medium text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 hover:bg-purple-100 dark:hover:bg-purple-900/50 active:bg-purple-200 dark:active:bg-purple-900/70 rounded-lg transition-all duration-200 whitespace-nowrap flex-shrink-0 shadow-sm"
                  aria-label="重置裁剪区域"
                >
                  重置
                </button>
                <div className="flex-1"></div>
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-100/80 dark:bg-[#2a2a2a]/80 hover:bg-gray-200 dark:hover:bg-[#333333] active:bg-gray-300 dark:active:bg-[#3a3a3a] rounded-lg transition-all duration-200 whitespace-nowrap flex-shrink-0 shadow-sm"
                  aria-label="取消裁剪"
                >
                  取消
                </button>
                <button
                  onClick={handleCrop}
                  className="px-4 py-2 text-xs font-medium text-white bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-500 dark:to-blue-600 rounded-lg hover:from-blue-700 hover:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700 active:from-blue-800 active:to-blue-700 transition-all duration-200 whitespace-nowrap flex-shrink-0 shadow-sm"
                  aria-label="确认裁剪"
                >
                  确认裁剪
                </button>
              </>
            ) : (
              <div className="flex items-center justify-end gap-3 w-full">
                <button
                  onClick={handleClose}
                  className="px-6 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100/80 dark:bg-[#2a2a2a]/80 hover:bg-gray-200 dark:hover:bg-[#333333] active:bg-gray-300 dark:active:bg-[#3a3a3a] rounded-lg transition-all duration-200 min-h-[42px] shadow-sm hover:shadow-md"
                  aria-label="取消裁剪"
                >
                  取消
                </button>
                <button
                  onClick={handleCrop}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-500 dark:to-blue-600 rounded-lg hover:from-blue-700 hover:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700 active:from-blue-800 active:to-blue-700 transition-all duration-200 min-h-[42px] shadow-lg hover:shadow-xl hover:scale-105"
                  aria-label="确认裁剪"
                >
                  确认裁剪
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 使用提示 - 优化样式 - 移动端隐藏 */}
      {typeof window !== 'undefined' && !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) && (
        <div className="absolute bottom-4 md:bottom-8 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600/95 via-purple-600/95 to-blue-600/95 dark:from-blue-500/95 dark:via-purple-500/95 dark:to-blue-500/95 text-white px-5 md:px-7 py-3 md:py-3.5 rounded-2xl text-xs md:text-sm backdrop-blur-md max-w-[90vw] text-center shadow-2xl border border-white/30">
          <span className="inline-block mr-2 text-base">💡</span>
          <span className="font-medium">拖动8个控制点调整裁剪区域 | 拖动裁剪框移动位置 | 拖动空白处移动图片</span>
        </div>
      )}
    </div>
  )
}
