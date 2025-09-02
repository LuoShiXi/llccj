import { useRef, useState, useEffect, useCallback } from "react"
import { toPng } from "html-to-image"

export function meta({}) {
  return [
    { title: "L's Design" },
  ]
}

const ratioSizes = {
  "16:9": { width: 1600, height: 900 },
  "4:3": { width: 1600, height: 1200 },
  "9:16": { width: 900, height: 1600 },
}

const ratioValues = {
  "16:9": 16 / 9,
  "4:3": 4 / 3,
  "9:16": 9 / 16,
}

const changeRatio = (key) => {
  return ratioValues[key] || ratioValues["16:9"]
}

const adjustItemsForNewRatio = (items, oldRatio, newRatio, canvasWidth) => {
  const oldHeight = canvasWidth / oldRatio
  const newHeight = canvasWidth / newRatio
  const heightRatio = newHeight / oldHeight

  return items.map((item) => ({
    ...item,
    y: item.y * heightRatio,
  }))
}

export default function ImageCollage({ maxWidth = 1000 }) {
  const [ratioKey, setRatioKey] = useState("16:9")
  const [aspectRatio, setAspectRatio] = useState(ratioValues["16:9"])
  const stageRef = useRef(null)
  const scrollContainerRef = useRef(null)

  // 恢复stageDimensions状态，用于响应式布局
  const [stageDimensions, setStageDimensions] = useState(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth <= 768
    const initialWidth = isMobile ? 600 : 1000
    return {
      width: initialWidth,
      height: initialWidth / ratioValues["16:9"],
    }
  })

  const [imageAspectRatios, setImageAspectRatios] = useState({})
  const [items, setItems] = useState([])
  const itemsRef = useRef(items)
  useEffect(() => {
    itemsRef.current = items
  }, [items])

  // 选中的图片ID
  const [selectedThumbnailId, setSelectedThumbnailId] = useState(null)
  const [isDraggingImage, setIsDraggingImage] = useState(false)
  const dragRef = useRef({ id: null, dx: 0, dy: 0, dragging: false })

  // 预览相关状态
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [previewImageUrl, setPreviewImageUrl] = useState('')

  // 裁剪相关状态
  const [isCropping, setIsCropping] = useState(false)
  const [cropData, setCropData] = useState({})
  const cropRef = useRef(null)
  const cropHandleRefs = useRef({
    topLeft: null,
    topRight: null,
    bottomLeft: null,
    bottomRight: null,
    top: null,
    bottom: null,
    left: null,
    right: null,
    center: null
  })

  // 画布宽度 - PC端根据剩余空间动态调整，移动端使用较小的固定宽高
  const [CANVAS_WIDTH, setCANVAS_WIDTH] = useState(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth <= 768
    return isMobile ? 600 : 1000 // 移动端缩小到600px
  })
  const IMAGE_MAX_PERCENT = 25
  // 判断画布是否在容器范围内，用于控制滚动条显示
  const [canvasWithinContainer, setCanvasWithinContainer] = useState(false)

  // 监听画布尺寸变化，判断是否需要显示滚动条并确保画布居中
  useEffect(() => {
    // 确保画布居中
    const centerCanvas = () => {
      const containerElement = scrollContainerRef.current
      const stageElement = stageRef.current
      if (!containerElement || !stageElement) return

      // 计算水平居中所需的滚动位置
      const scrollLeft = (stageElement.offsetWidth - containerElement.clientWidth) / 2
      
      // 应用滚动位置，确保画布居中
      containerElement.scrollTo({
        left: Math.max(0, scrollLeft),
        behavior: 'smooth'
      })
    }

    const checkCanvasSize = () => {
      const containerElement = scrollContainerRef.current
      if (!containerElement || !stageRef.current) return

      const containerWidth = containerElement.clientWidth
      const containerHeight = containerElement.clientHeight
      const canvasWidth = stageDimensions.width
      const canvasHeight = stageDimensions.height

      setCanvasWithinContainer(canvasWidth <= containerWidth && canvasHeight <= containerHeight)
    }

    checkCanvasSize()
    // 添加一个小延迟确保DOM已更新
    setTimeout(centerCanvas, 100)

    window.addEventListener('resize', checkCanvasSize)
    window.addEventListener('resize', centerCanvas)

    return () => {
      window.removeEventListener('resize', checkCanvasSize)
      window.removeEventListener('resize', centerCanvas)
    }
  }, [stageDimensions.width, stageDimensions.height])

  // 使用useCallback优化onMove函数，避免频繁创建新函数
  const onMove = useCallback((clientX, clientY) => {
    if (!dragRef.current.dragging || !dragRef.current.id) return
    const rect = stageRef.current.getBoundingClientRect()
    const cx = clientX - rect.left
    const cy = clientY - rect.top
    const { id, dx, dy } = dragRef.current
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    // 计算新的位置
    const newX = cx - dx - centerX
    const newY = cy - dy - centerY

    // 找到当前拖动的图片项
    const currentItem = itemsRef.current.find(item => item.id === id)
    if (currentItem) {
      // 获取图片显示尺寸
      const { width: imageWidth, height: imageHeight } = getImageDisplaySize(id)
      const scaledWidth = imageWidth * currentItem.scale
      const scaledHeight = imageHeight * currentItem.scale

      // 计算图片距离四边的间距
      const margins = {
        top: Math.abs(newY + scaledHeight / 2),
        left: Math.abs(newX + scaledWidth / 2),
        right: stageDimensions.width - Math.abs(newX - scaledWidth / 2),
        bottom: stageDimensions.height - Math.abs(newY - scaledHeight / 2)
      }

      // 更新边距信息
      // 注意：虽然我们移除了预览窗口，但保留边距计算以确保其他功能正常
    }

    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it
        return {
          ...it,
          x: newX,
          y: newY,
        }
      })
    )
  }, [stageDimensions.width, stageDimensions.height])

  useEffect(() => {
    const handleDeviceDetection = () => {
      const isMobile = window.innerWidth <= 768

      // 移动端使用较小的固定尺寸
      if (isMobile) {
        const newCanvasWidth = 600
        setCANVAS_WIDTH(newCanvasWidth)
        setStageDimensions({
          width: newCanvasWidth,
          height: newCanvasWidth / aspectRatio,
        })
      } else {
        // PC端根据容器可用空间动态调整尺寸
        // 为了简化实现，我们使用视口宽度的一定比例
        const containerWidth = Math.min(window.innerWidth - 40, maxWidth)
        const newCanvasWidth = Math.min(containerWidth, 1200) // 最大不超过1200px
        setCANVAS_WIDTH(newCanvasWidth)
        setStageDimensions({
          width: newCanvasWidth,
          height: newCanvasWidth / aspectRatio,
        })
      }
    }

    handleDeviceDetection()
    window.addEventListener("resize", handleDeviceDetection)
    return () => window.removeEventListener("resize", handleDeviceDetection)
  }, [aspectRatio, maxWidth])

  // 恢复高效的触摸事件处理逻辑，解决卡顿问题
  useEffect(() => {
    const stage = stageRef.current
    if (stage) {
      let touchStartPos = { x: 0, y: 0 }
      let hasMoved = false
      let isDraggingImage = false
      let touchStartTime = 0
      const DRAG_THRESHOLD = 20
      const TAP_TIME_THRESHOLD = 300
      const PRESS_TIME_THRESHOLD = 150

      const handleTouchMove = (e) => {
        if (dragRef.current.id && e.touches.length === 1) {
          const touch = e.touches[0]
          const deltaX = Math.abs(touch.clientX - touchStartPos.x)
          const deltaY = Math.abs(touch.clientY - touchStartPos.y)
          const touchDuration = Date.now() - touchStartTime

          const hasMovedEnough = deltaX > DRAG_THRESHOLD || deltaY > DRAG_THRESHOLD
          const hasPressedLongEnough = touchDuration > PRESS_TIME_THRESHOLD

          if (hasMovedEnough) {
            hasMoved = true

            if (hasPressedLongEnough && !isDraggingImage) {
              isDraggingImage = true
              dragRef.current.dragging = true
              setIsDraggingImage(true)
              if (e.cancelable) {
                e.preventDefault()
              }
            } else if (isDraggingImage) {
              if (e.cancelable) {
                e.preventDefault()
              }
              onMove(touch.clientX, touch.clientY)
            }
          }
        }
      }

      const handleTouchStart = (e) => {
        const touchTarget = e.target.closest && e.target.closest("[data-image-id]")
        if (touchTarget && e.touches.length === 1) {
          const id = touchTarget.getAttribute("data-image-id")

          // 只有当图片被选中时才允许拖动
          if (selectedThumbnailId && selectedThumbnailId !== id) {
            return
          }

          const touch = e.touches[0]

          touchStartPos = { x: touch.clientX, y: touch.clientY }
          touchStartTime = Date.now()
          hasMoved = false
          isDraggingImage = false

          const rect = stageRef.current.getBoundingClientRect()
          const cx = touch.clientX - rect.left
          const cy = touch.clientY - rect.top
          const it = itemsRef.current.find((x) => x.id === id)
          if (it) {
            const centerX = rect.width / 2
            const centerY = rect.height / 2

            dragRef.current = {
              id,
              dx: cx - (centerX + it.x),
              dy: cy - (centerY + it.y),
              dragging: false,
            }
          }
        } else {
          // 不是点击在图片上，确保重置拖动状态
          endDrag()
        }
      }

      const handleTouchEnd = (e) => {
        const touchEndTime = Date.now()
        const touchDuration = touchEndTime - touchStartTime
        const isQuickTap = touchDuration < TAP_TIME_THRESHOLD && !hasMoved

        // 确保完全重置拖动状态
        endDrag()
        hasMoved = false
        isDraggingImage = false
        touchStartTime = 0
      }

      // 添加touchcancel事件处理，确保在触摸中断时也能重置状态
      const handleTouchCancel = () => {
        endDrag()
        hasMoved = false
        isDraggingImage = false
        touchStartTime = 0
      }

      stage.addEventListener("touchmove", handleTouchMove, { passive: false })
      stage.addEventListener("touchstart", handleTouchStart, { passive: true })
      stage.addEventListener("touchend", handleTouchEnd, { passive: true })
      stage.addEventListener("touchcancel", handleTouchCancel, { passive: true })

      return () => {
        stage.removeEventListener("touchmove", handleTouchMove)
        stage.removeEventListener("touchstart", handleTouchStart)
        stage.removeEventListener("touchend", handleTouchEnd)
        stage.removeEventListener("touchcancel", handleTouchCancel)
      }
    }
  }, [selectedThumbnailId, onMove])

  // 确保画布居中显示的函数
  const ensureCanvasCentered = () => {
    const containerElement = scrollContainerRef.current
    const stageElement = stageRef.current
    if (!containerElement || !stageElement) return

    // 计算水平居中所需的滚动位置
    const scrollLeft = (stageElement.offsetWidth - containerElement.clientWidth) / 2
    
    // 应用滚动位置，确保画布居中
    containerElement.scrollTo({
      left: Math.max(0, scrollLeft),
      behavior: 'smooth'
    })
  }

  // 当画布尺寸或项目变化时，确保画布居中
  useEffect(() => {
    // 添加一个小延迟确保DOM已更新
    setTimeout(ensureCanvasCentered, 100)
  }, [stageDimensions.width, stageDimensions.height, items])

  // 图片生成逻辑，优化清晰度和透明背景透明度处理
  const generateImageDataUrl = async () => {
    if (!stageRef.current) return null
    // 增加生成图片的尺寸，提高清晰度
    const highResolutionScale = 2 // 提高2倍清晰度
    const baseSize = ratioSizes[ratioKey]
    const scale = baseSize.width / CANVAS_WIDTH
    const finalScale = scale * highResolutionScale // 应用高分辨率缩放

    // Create a clone of the stage element to work with
    const stageClone = stageRef.current.cloneNode(true);

    // 确保克隆的舞台元素没有背景色，以保证透明背景
    stageClone.style.backgroundColor = 'transparent';

    // Remove or disable any font-related styles that might cause issues
    const styleElement = document.createElement('style');
    styleElement.textContent = `
      @import url('about:blank');
      * {
        font-family: system-ui, sans-serif !important;
        background-color: transparent !important;
      }
    `;
    stageClone.appendChild(styleElement);

    // Temporarily append to body to ensure styles are applied
    document.body.appendChild(stageClone);

    try {
      const dataUrl = await toPng(stageClone, {
        width: Math.round(CANVAS_WIDTH * finalScale),
        height: Math.round((CANVAS_WIDTH * finalScale) / aspectRatio),
        style: {
          transform: `scale(${finalScale})`,
          transformOrigin: "top left",
          width: `${CANVAS_WIDTH}px`,
          aspectRatio: aspectRatio,
          backgroundColor: 'transparent',
        },
        cacheBust: true,
        backgroundColor: null, // null 表示透明背景
        pixelRatio: window.devicePixelRatio * highResolutionScale, // 使用设备像素比并增强
        useWebFontLoader: false,
        proxy: undefined,
        allowTaint: true,
        useCORS: true,
        includeQueryParams: true,
      })
      return dataUrl;
    } catch(error) {
      console.error('Error generating image data URL:', error);
      return null;
    } finally {
      // Clean up the temporary element
      document.body.removeChild(stageClone);
    }
  }

  const downloadImage = async () => {
    const dataUrl = await generateImageDataUrl()
    if (!dataUrl) return
    const link = document.createElement("a")
    link.download = "collage.png"
    link.href = dataUrl
    link.click()
  }

  const openPreviewModal = async () => {
    const dataUrl = await generateImageDataUrl()
    if (!dataUrl) return
    setPreviewImageUrl(dataUrl)
    setShowPreviewModal(true)
  }

  const closePreviewModal = () => {
    setShowPreviewModal(false)
    setPreviewImageUrl('')
  }

  const onAddFiles = async (files) => {
    const newItems = []
    const newAspectRatios = { ...imageAspectRatios }

    for(let i = 0; i < files.length; i++) {
      const file = files[i]
      const aspectRatio = await new Promise((resolve) => {
        const img = new Image()
        img.onload = () => resolve(img.width / img.height)
        img.src = URL.createObjectURL(file)
      })

      const id = `${Date.now()}_${i}`
      newAspectRatios[id] = aspectRatio

      const randomOffsetX = files.length > 1 ? (Math.random() - 0.5) * 100 : 0
      const randomOffsetY = files.length > 1 ? (Math.random() - 0.5) * 100 : 0

      const src = await new Promise((res) => {
        const r = new FileReader()
        r.onload = () => res(r.result)
        r.readAsDataURL(file)
      })

      newItems.push({
        id,
        src,
        x: randomOffsetX,
        y: randomOffsetY,
        scale: 1,
      })
    }

    setImageAspectRatios(newAspectRatios)
    setItems((prev) => [...prev, ...newItems])
  }

  const startDrag = (clientX, clientY, id) => {
    const rect = stageRef.current.getBoundingClientRect()
    const cx = clientX - rect.left
    const cy = clientY - rect.top
    const it = itemsRef.current.find((x) => x.id === id)
    if (!it) return
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    dragRef.current = {
      id,
      dx: cx - (centerX + it.x),
      dy: cy - (centerY + it.y),
      dragging: true,
    }
  }

  const onMouseDown = (e, id) => {
    e.stopPropagation()
    setIsDraggingImage(true)
    startDrag(e.clientX, e.clientY, id)
  }

  // onMove函数已通过useCallback在上方声明

  const onMouseMove = (e) => onMove(e.clientX, e.clientY)
  const endDrag = () => {
    // 确保完全重置拖动状态
    dragRef.current = { id: null, dx: 0, dy: 0, dragging: false }
    setIsDraggingImage(false)
  }

  // 从缩略图中选择图片进行操作
  const handleThumbnailSelect = (id) => {
    setSelectedThumbnailId(id === selectedThumbnailId ? null : id)
    // 取消裁剪模式当选择不同图片时
    if (id !== selectedThumbnailId) {
      setIsCropping(false)
      setCropData({})
    }
  }

  // 删除选中的图片
  const removeSelectedImage = (e, id) => {
    e.stopPropagation()
    setItems((prev) => prev.filter((item) => item.id !== id))
    setImageAspectRatios((prev) => {
      const newRatios = { ...prev }
      delete newRatios[id]
      return newRatios
    })
    if (selectedThumbnailId === id) {
      setSelectedThumbnailId(null)
      setIsCropping(false)
      setCropData({})
    }
  }

  // 获取选中的图片项（从缩略图选中的）
  const selectedItem = selectedThumbnailId ? items.find((it) => it.id === selectedThumbnailId) : null

  // 图片显示尺寸计算
  const getImageDisplaySize = (id) => {
    if (!stageDimensions.width || !imageAspectRatios[id]) return { width: 150, height: 100 }

    const aspectRatio = imageAspectRatios[id]
    const maxWidth = stageDimensions.width * (IMAGE_MAX_PERCENT / 100)
    const maxHeight = stageDimensions.height * (IMAGE_MAX_PERCENT / 100)

    let displayWidth, displayHeight
    if (aspectRatio >= 1) {
      displayWidth = maxWidth
      displayHeight = maxWidth / aspectRatio
      if (displayHeight > maxHeight) {
        displayHeight = maxHeight
        displayWidth = maxHeight * aspectRatio
      }
    } else {
      displayHeight = maxHeight
      displayWidth = maxHeight * aspectRatio
      if (displayWidth > maxWidth) {
        displayWidth = maxWidth
        displayHeight = maxWidth / aspectRatio
      }
    }

    return {
      width: displayWidth,
      height: displayHeight,
    }
  }

  // 处理缩放控制
  const handleScaleChange = (e, id) => {
    const value = Number.parseFloat(e.target.value)
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, scale: value } : it)))
  }

  // 进入裁剪模式
  const startCropping = () => {
    if (!selectedThumbnailId) return
    
    // 设置初始裁剪区域
    const { width, height } = getImageDisplaySize(selectedThumbnailId)
    setCropData({
      x: 0,
      y: 0,
      width: width,
      height: height
    })
    setIsCropping(true)
  }

  // 退出裁剪模式
  const cancelCropping = () => {
    setIsCropping(false)
    setCropData({})
  }

  // 应用裁剪
  const applyCropping = async () => {
    if (!selectedThumbnailId || !cropData.width || !cropData.height) {
      cancelCropping()
      return
    }

    try {
      const item = items.find(it => it.id === selectedThumbnailId)
      if (!item) return

      // 创建canvas进行裁剪
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const image = new Image()
      
      await new Promise((resolve, reject) => {
        image.onload = resolve
        image.onerror = reject
        image.src = item.src
      })

      // 计算实际裁剪坐标
      const originalWidth = image.width
      const originalHeight = image.height
      const displayWidth = getImageDisplaySize(selectedThumbnailId).width
      const displayHeight = getImageDisplaySize(selectedThumbnailId).height
      
      const scaleX = originalWidth / displayWidth
      const scaleY = originalHeight / displayHeight
      
      // 由于修改了裁剪框的位置计算方式，现在直接使用cropData中的坐标
      const cropX = cropData.x * scaleX
      const cropY = cropData.y * scaleY
      const cropWidth = cropData.width * scaleX
      const cropHeight = cropData.height * scaleY

      // 设置canvas尺寸
      canvas.width = cropWidth
      canvas.height = cropHeight

      // 在canvas上绘制裁剪后的图像
      ctx.drawImage(image, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight)

      // 获取裁剪后的图像数据URL
      const croppedDataUrl = canvas.toDataURL('image/png')

      // 更新图片数据
      setItems(prev => prev.map(it => {
        if (it.id === selectedThumbnailId) {
          return { ...it, src: croppedDataUrl }
        }
        return it
      }))

      // 更新宽高比
      setImageAspectRatios(prev => ({
        ...prev,
        [selectedThumbnailId]: cropWidth / cropHeight
      }))

      // 退出裁剪模式
      cancelCropping()
    } catch (error) {
      console.error('Error applying crop:', error)
      alert('裁剪失败，请重试')
    }
  }

  // 处理裁剪框拖动
  const handleCropMouseDown = (e, handleType) => {
    e.stopPropagation()
    e.preventDefault()
    
    const startX = e.clientX
    const startY = e.clientY
    const { x, y, width, height } = cropData

    const handleMouseMove = (e) => {
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      let newX = x
      let newY = y
      let newWidth = width
      let newHeight = height

      // 最小尺寸限制
      const minSize = 20

      // 基于拖拽类型更新裁剪框尺寸和位置
      switch (handleType) {
        case 'topLeft':
          // 只调整左上角，保持右下角不变
          newX = x + dx
          newY = y + dy
          newWidth = Math.max(minSize, width - dx)
          newHeight = Math.max(minSize, height - dy)
          break
        case 'topRight':
          // 只调整右上角，保持左下角不变
          newWidth = Math.max(minSize, width + dx)
          newY = y + dy
          newHeight = Math.max(minSize, height - dy)
          break
        case 'bottomLeft':
          // 只调整左下角，保持右上角不变
          newX = x + dx
          newWidth = Math.max(minSize, width - dx)
          newHeight = Math.max(minSize, height + dy)
          break
        case 'bottomRight':
          // 只调整右下角，保持左上角不变
          newWidth = Math.max(minSize, width + dx)
          newHeight = Math.max(minSize, height + dy)
          break
        case 'top':
          // 只调整上边，保持左右边和下边不变
          newY = y + dy
          newHeight = Math.max(minSize, height - dy)
          break
        case 'bottom':
          // 只调整下边，保持左右边和上边不变
          newHeight = Math.max(minSize, height + dy)
          break
        case 'left':
          // 只调整左边，保持上下边和右边不变
          newX = x + dx
          newWidth = Math.max(minSize, width - dx)
          break
        case 'right':
          // 只调整右边，保持上下边和左边不变
          newWidth = Math.max(minSize, width + dx)
          break
        case 'center':
          // 移动整个裁剪框，保持大小不变
          newX = x + dx
          newY = y + dy
          break
      }

      // 确保裁剪框不小于最小尺寸
      newWidth = Math.max(minSize, newWidth)
      newHeight = Math.max(minSize, newHeight)

      // 更新裁剪数据
      setCropData({
        x: newX,
        y: newY,
        width: newWidth,
        height: newHeight
      })
    }

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  return (
    <div className="min-h-screen w-full max-w-7xl mx-auto p-4 md:p-6">
      <div className="flex flex-wrap gap-4 items-center mb-6">
        <label className="px-4 py-2 border rounded-md cursor-pointer bg-gray-100 hover:bg-gray-200">
          添加图片
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              onAddFiles(e.target.files)
              setSelectedThumbnailId(null)
            }}
            className="hidden"
          />
        </label>
        <select
          value={ratioKey}
          onChange={(e) => {
            const newRatioKey = e.target.value
            const newAspectRatio = changeRatio(newRatioKey)
            const oldAspectRatio = aspectRatio

            const adjustedItems = adjustItemsForNewRatio(items, oldAspectRatio, newAspectRatio, CANVAS_WIDTH)
            setItems(adjustedItems)
            setRatioKey(newRatioKey)
            setAspectRatio(newAspectRatio)
            setStageDimensions({
              width: CANVAS_WIDTH,
              height: CANVAS_WIDTH / newAspectRatio,
            })
            setSelectedThumbnailId(null)
            setIsCropping(false)
            setCropData({})
          }}
          className="border px-3 py-2 rounded-md"
        >
          {Object.keys(ratioValues).map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            openPreviewModal()
            setSelectedThumbnailId(null)
            setIsCropping(false)
            setCropData({})
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          预览 & 下载 PNG
        </button>
        <span className="text-gray-500 text-sm">提示：在下方缩略图中选择图片进行编辑</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:flex-1 w-full">
          {/* 添加横向滚动的图片缩略图预览 */}
          {items.length > 0 && (
            <>
              <div
                className="w-full overflow-x-auto mb-4 pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                <div className="flex space-x-2 min-w-max p-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`relative cursor-pointer rounded-md overflow-hidden ${selectedThumbnailId === item.id ? 'ring-2 ring-blue-500 ring-offset-1 shadow-lg' : 'ring-0'}`}
                      onClick={() => handleThumbnailSelect(item.id)}
                      style={{
                        width: '80px',
                        height: '80px',
                        flexShrink: 0
                      }}
                    >
                      <img
                        src={item.src}
                        alt="缩略图"
                        className="w-full h-full object-cover"
                      />
                      {selectedThumbnailId === item.id && (
                        <div
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation()
                            removeSelectedImage(e, item.id)
                          }}
                        >
                          ×
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 缩略图下方的控制 */}
              {selectedThumbnailId && (
                <div className="mb-4 p-3 border rounded-lg bg-white shadow-sm">
                  <div className="flex justify-between items-center space-x-2 mb-3">
                    <span className="text-xs text-gray-500">缩放：{Math.round((selectedItem?.scale || 1) * 100)}%</span>
                    <input
                      type="range"
                      min="0.33"
                      max="3"
                      step="0.1"
                      value={selectedItem?.scale || 1}
                      onChange={(e) => handleScaleChange(e, selectedThumbnailId)}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  
                  {/* 裁剪按钮 */}
                  <div className="flex justify-end gap-2">
                    {!isCropping ? (
                      <button
                        onClick={startCropping}
                        className="px-3 py-1 bg-green-500 text-white text-sm rounded-md hover:bg-green-600"
                      >
                        裁剪图片
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={cancelCropping}
                          className="px-3 py-1 bg-gray-400 text-white text-sm rounded-md hover:bg-gray-500"
                        >
                          取消
                        </button>
                        <button
                          onClick={applyCropping}
                          className="px-3 py-1 bg-green-500 text-white text-sm rounded-md hover:bg-green-600"
                        >
                          应用裁剪
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </>
          )}



          <div
            ref={scrollContainerRef}
            className="w-full border border-gray-200 rounded-lg shadow-sm bg-gray-50 scroll-container"
            style={{
              // height: window.innerWidth <= 768 ? "auto" : "600px",
              scrollbarWidth: canvasWithinContainer ? "none" : "thin",
              scrollbarColor: "#cbd5e1 #f1f5f9",
              WebkitOverflowScrolling: "touch",
              overscrollBehavior: isDraggingImage || selectedThumbnailId ? "contain" : "auto",
              position: "relative",
              contain: "layout style paint",
              touchAction: isDraggingImage || selectedThumbnailId ? "none" : "pan-x pan-y",
              overflow: canvasWithinContainer ? "hidden" : (isDraggingImage || selectedThumbnailId ? "hidden" : "auto"),
            }}
          >
            <div
              ref={stageRef}
              onMouseMove={onMouseMove}
              onMouseUp={endDrag}
              onMouseLeave={endDrag}
              onTouchEnd={endDrag}
              className="relative user-select-none bg-white"
              style={{
                width: `${stageDimensions.width}px`,
                height: `${stageDimensions.height}px`,
                minWidth: `${stageDimensions.width}px`,
                minHeight: `${stageDimensions.height}px`,
                position: "relative",
                flexShrink: 0,
                touchAction: "pan-x pan-y",
                margin: "0 auto",
                transition: "height 0.3s ease",
              }}
            >
              {items.map((it) => {
                const { width, height } = getImageDisplaySize(it.id)
                const isSelected = selectedThumbnailId === it.id
                return (
                  <div
                    key={it.id}
                    data-image-id={it.id}
                    onMouseDown={(e) => {
                      if (selectedThumbnailId === it.id && !isCropping) {
                        onMouseDown(e, it.id)
                      }
                    }}
                    className="absolute cursor-grab"
                    style={{
                      transform: `translate(calc(${it.x + stageDimensions.width / 2}px - 50%), calc(${it.y + stageDimensions.height / 2}px - 50%)) scale(${it.scale})`,
                      zIndex: isSelected ? 10 : 1,
                      touchAction: dragRef.current.dragging && dragRef.current.id === it.id ? "none" : "auto",
                      transformOrigin: "center",
                      pointerEvents: dragRef.current.dragging && dragRef.current.id !== it.id ? "none" : (selectedThumbnailId && selectedThumbnailId !== it.id ? "none" : "auto"),
                    }}
                  >
                    <img
                      src={it.src || "/placeholder.svg"}
                      draggable={false}
                      className={`block rounded-md ${isSelected ? "ring-2 ring-blue-500 ring-offset-1" : "ring-0"}`}
                      style={{ width: width, height: height, objectFit: "contain" }}
                    />

                    {/* 裁剪框 */}
                    {isSelected && isCropping && cropData.width && cropData.height && (
                      <div
                        ref={cropRef}
                        className="absolute border-1 border-dashed border-green-500" // 将边框从2px改为1px
                        style={{
                          left: `${cropData.x}px`,
                          top: `${cropData.y}px`,
                          width: `${cropData.width}px`,
                          height: `${cropData.height}px`,
                          pointerEvents: "auto",
                          background: "rgba(0, 255, 0, 0.1)",
                          zIndex: 20,
                        }}
                      >
                        {/* 裁剪控制把手 - 缩小尺寸并优化样式 */}
                        <div 
                          className="absolute top-0 left-0 w-3 h-3 bg-green-500 cursor-nwse-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginTop: '-4px', marginLeft: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'topLeft')}
                        />
                        <div 
                          className="absolute top-0 right-0 w-3 h-3 bg-green-500 cursor-nesw-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginTop: '-4px', marginRight: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'topRight')}
                        />
                        <div 
                          className="absolute bottom-0 left-0 w-3 h-3 bg-green-500 cursor-nesw-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginBottom: '-4px', marginLeft: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'bottomLeft')}
                        />
                        <div 
                          className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 cursor-nwse-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginBottom: '-4px', marginRight: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'bottomRight')}
                        />
                        <div 
                          className="absolute top-0 left-1/2 w-3 h-3 bg-green-500 cursor-ns-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginTop: '-4px', marginLeft: '-8px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'top')}
                        />
                        <div 
                          className="absolute bottom-0 left-1/2 w-3 h-3 bg-green-500 cursor-ns-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginBottom: '-4px', marginLeft: '-8px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'bottom')}
                        />
                        <div 
                          className="absolute left-0 top-1/2 w-3 h-3 bg-green-500 cursor-ew-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginTop: '-8px', marginLeft: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'left')}
                        />
                        <div 
                          className="absolute right-0 top-1/2 w-3 h-3 bg-green-500 cursor-ew-resize rounded-full" // 改为w-3 h-3(12px)并添加圆角
                          style={{ marginTop: '-8px', marginRight: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'right')}
                        />
                        <div 
                          className="absolute inset-0 cursor-move"
                          onMouseDown={(e) => handleCropMouseDown(e, 'center')}
                        />
                      </div>
                    )}

                  </div>
                )
              })}
              {/* 只在没有图片时显示提示信息 */}
              {items.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400 user-select-none">
                  点击"添加图片"开始制作
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            画布尺寸: {CANVAS_WIDTH} × {Math.round(CANVAS_WIDTH / aspectRatio)}px | 可滑动查看完整画布
          </p>
        </div>

        <div className="w-full lg:w-80 lg:flex-shrink-0">
          {/* 图片操作区域已移除，功能已整合到缩略图下方 */}
        </div>
      </div>
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={closePreviewModal}>
          <div className="bg-white rounded-lg max-w-[90vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 border-b flex justify-between items-center">
              <h3>画布预览</h3>
              <button onClick={closePreviewModal}>×</button>
            </div>
            <div className="p-4">
              <img src={previewImageUrl} alt="Preview" className="max-w-full max-h-[60vh] object-contain"
                   style={{ aspectRatio: aspectRatio }}/>
            </div>
            <div className="p-3 border-t flex justify-end gap-2">
              <button onClick={closePreviewModal}>关闭</button>
              <button onClick={downloadImage}>下载</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
