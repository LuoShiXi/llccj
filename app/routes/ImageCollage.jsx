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
  const [items, setItems] = useState([]) // 所有图片列表
  const [visibleItems, setVisibleItems] = useState([]) // 在画布上可见的图片ID数组
  const itemsRef = useRef(items)
  const visibleItemsRef = useRef(visibleItems)
  
  useEffect(() => {
    itemsRef.current = items
  }, [items])
  
  useEffect(() => {
    visibleItemsRef.current = visibleItems
  }, [visibleItems])

  // 选中的图片ID数组，支持多选
  const [selectedThumbnailIds, setSelectedThumbnailIds] = useState([])
  // 当前活动图片ID（画布上点击的图片）
  const [activeImageId, setActiveImageId] = useState(null)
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
  // 统一的间距值（像素）- 用于图片之间的间距
  const ITEM_SPACING = 20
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

  // 计算下一个图片的位置 - 严格按照上右下左的顺序，并确保与现有图片保持固定间距
  const calculateNextPosition = useCallback((itemsList, newItemId) => {
    const visibleItemsList = itemsList.filter(item => visibleItemsRef.current.includes(item.id));
    
    // 如果没有可见图片，放在中心位置
    if (visibleItemsList.length === 0) {
      return { x: 0, y: 0 };
    }
    
    // 确定布局方向顺序 - 第一个图片在中心，从第二个开始按照上右下左循环
    const directions = ['top', 'right', 'bottom', 'left'];
    const directionIndex = (visibleItemsList.length - 1) % directions.length; // 从1开始计数，确保严格按顺序
    const direction = directions[directionIndex];
    
    // 找到参考图片（通常是最后添加的）
    const referenceItem = visibleItemsList[visibleItemsList.length - 1];
    const { width: refWidth, height: refHeight } = getImageDisplaySize(referenceItem.id);
    const refScaledWidth = refWidth * referenceItem.scale;
    const refScaledHeight = refHeight * referenceItem.scale;
    
    // 计算新位置，确保与参考图片保持固定间距
    let x = referenceItem.x;
    let y = referenceItem.y;
    
    // 确保足够的间距 - 每个方向都确保间距一致
    const spacingMultiplier = 1.2; // 增加一点额外空间确保视觉上的间距
    switch (direction) {
      case 'top':
        // 正上方 - 确保间距足够
        y = referenceItem.y - (refScaledHeight / 2 + ITEM_SPACING * spacingMultiplier);
        break;
      case 'right':
        // 正右方 - 确保间距足够
        x = referenceItem.x + (refScaledWidth / 2 + ITEM_SPACING * spacingMultiplier);
        break;
      case 'bottom':
        // 正下方 - 确保间距足够
        y = referenceItem.y + (refScaledHeight / 2 + ITEM_SPACING * spacingMultiplier);
        break;
      case 'left':
        // 正左方 - 确保间距足够
        x = referenceItem.x - (refScaledWidth / 2 + ITEM_SPACING * spacingMultiplier);
        break;
    }
    
    // 确保新位置不会与其他可见图片重叠
    let finalX = x;
    let finalY = y;
    let hasCollision = false;
    const MAX_ATTEMPTS = 10;
    let attempt = 0;
    
    do {
      hasCollision = false;
      
      // 检查与所有可见图片的碰撞
      for (const item of visibleItemsList) {
        if (item.id === newItemId) continue;
        
        const { width: itemWidth, height: itemHeight } = getImageDisplaySize(item.id);
        const itemScaledWidth = itemWidth * item.scale;
        const itemScaledHeight = itemHeight * item.scale;
        
        // 计算两个图片之间的距离
        const dx = Math.abs(finalX - item.x);
        const dy = Math.abs(finalY - item.y);
        const requiredDx = (refScaledWidth / 2 + itemScaledWidth / 2 + ITEM_SPACING);
        const requiredDy = (refScaledHeight / 2 + itemScaledHeight / 2 + ITEM_SPACING);
        
        // 如果距离小于所需间距，进行调整
        if (dx < requiredDx && dy < requiredDy) {
          hasCollision = true;
          
          // 根据方向进行调整
          switch (direction) {
            case 'top':
              finalY -= (requiredDy - dy);
              break;
            case 'right':
              finalX += (requiredDx - dx);
              break;
            case 'bottom':
              finalY += (requiredDy - dy);
              break;
            case 'left':
              finalX -= (requiredDx - dx);
              break;
          }
          
          break; // 一次只处理一个碰撞
        }
      }
      
      attempt++;
    } while (hasCollision && attempt < MAX_ATTEMPTS);
    
    return { x: finalX, y: finalY };
  }, [ITEM_SPACING]);

  // 检测两个矩形是否重叠 - 精准计算确保上下左右间距一致
  const checkCollision = useCallback((rect1, rect2) => {
    // rect格式: {x, y, width, height} (中心坐标)
    const halfWidth1 = rect1.width / 2
    const halfHeight1 = rect1.height / 2
    const halfWidth2 = rect2.width / 2
    const halfHeight2 = rect2.height / 2
    
    // 计算两个矩形边缘之间的距离（考虑所需间距）
    const distanceX = Math.abs(rect1.x - rect2.x)
    const distanceY = Math.abs(rect1.y - rect2.y)
    
    // 计算所需的最小间距（包括两个矩形的一半宽度/高度和间距）
    const requiredXDistance = halfWidth1 + halfWidth2 + ITEM_SPACING
    const requiredYDistance = halfHeight1 + halfHeight2 + ITEM_SPACING
    
    // 检查是否小于所需间距（发生碰撞）
    const collisionX = distanceX < requiredXDistance
    const collisionY = distanceY < requiredYDistance
    
    if (!collisionX || !collisionY) {
      return { isColliding: false }
    }
    
    // 计算在X和Y方向上需要调整的距离
    const overlapX = requiredXDistance - distanceX
    const overlapY = requiredYDistance - distanceY
    
    // 确定哪个方向需要调整的距离更小
    if (overlapX <= overlapY) {
      // 水平方向调整
      const direction = rect1.x > rect2.x ? 1 : -1
      return {
        isColliding: true,
        direction: direction > 0 ? 'right' : 'left',
        delta: overlapX * direction // 精确的调整距离
      }
    } else {
      // 垂直方向调整
      const direction = rect1.y > rect2.y ? 1 : -1
      return {
        isColliding: true,
        direction: direction > 0 ? 'bottom' : 'top',
        delta: overlapY * direction // 精确的调整距离
      }
    }
  }, [ITEM_SPACING])
  
  // 找到拖动方向上最近的图片 - 改进间距检测
  const findNearestImageInDirection = useCallback((currentItem, direction) => {
    const visibleItemsList = itemsRef.current.filter(item => 
      visibleItemsRef.current.includes(item.id) && item.id !== currentItem.id
    );
    
    if (visibleItemsList.length === 0) return null;
    
    let nearestItem = null;
    let minDistance = Infinity;
    
    const { width: currentWidth, height: currentHeight } = getImageDisplaySize(currentItem.id);
    const currentScaledWidth = currentWidth * currentItem.scale;
    const currentScaledHeight = currentHeight * currentItem.scale;
    
    for (const item of visibleItemsList) {
      const { width: itemWidth, height: itemHeight } = getImageDisplaySize(item.id);
      const itemScaledWidth = itemWidth * item.scale;
      const itemScaledHeight = itemHeight * item.scale;
      
      let distance = 0;
      let valid = false;
      
      // 根据方向计算距离 - 精确测量间距
      switch (direction) {
        case 'up':
          if (item.y < currentItem.y) {
            // 计算中心到中心的距离，减去两个图片半高
            distance = currentItem.y - item.y - (currentScaledHeight / 2 + itemScaledHeight / 2);
            valid = true;
          }
          break;
        case 'down':
          if (item.y > currentItem.y) {
            distance = item.y - currentItem.y - (currentScaledHeight / 2 + itemScaledHeight / 2);
            valid = true;
          }
          break;
        case 'left':
          if (item.x < currentItem.x) {
            distance = currentItem.x - item.x - (currentScaledWidth / 2 + itemScaledWidth / 2);
            valid = true;
          }
          break;
        case 'right':
          if (item.x > currentItem.x) {
            distance = item.x - currentItem.x - (currentScaledWidth / 2 + itemScaledWidth / 2);
            valid = true;
          }
          break;
      }
      
      if (valid && distance < minDistance) {
        minDistance = distance;
        nearestItem = item;
      }
    }
    
    return { item: nearestItem, distance: minDistance };
  }, [])

  // 使用useCallback优化onMove函数，避免频繁创建新函数 - 改进间距保持逻辑
  const onMove = useCallback((clientX, clientY) => {
    if (!dragRef.current.dragging || !dragRef.current.id) return
    const rect = stageRef.current.getBoundingClientRect()
    const cx = clientX - rect.left
    const cy = clientY - rect.top
    const { id, dx, dy } = dragRef.current
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    // 计算新的位置
    let newX = cx - dx - centerX
    let newY = cy - dy - centerY

    // 找到当前拖动的图片项
    const currentItem = itemsRef.current.find(item => item.id === id)
    if (currentItem) {
      // 获取图片显示尺寸
      const { width: imageWidth, height: imageHeight } = getImageDisplaySize(id)
      const scaledWidth = imageWidth * currentItem.scale
      const scaledHeight = imageHeight * currentItem.scale

      // 计算图片的半宽和半高（用于边界检查）
      const halfWidth = scaledWidth / 2
      const halfHeight = scaledHeight / 2
      
      // 边界检查 - 确保图片完全在画布内
      newX = Math.max(newX, -centerX + halfWidth)
      newX = Math.min(newX, centerX - halfWidth)
      newY = Math.max(newY, -centerY + halfHeight)
      newY = Math.min(newY, centerY - halfHeight)

      // 创建当前拖拽图片的矩形边界（中心坐标）
      let currentRect = {
        x: newX,
        y: newY,
        width: scaledWidth,
        height: scaledHeight
      }

      // 确定拖动方向 - 更精确的方向检测
      let dragDirection = 'none';
      const originalItem = itemsRef.current.find(item => item.id === id);
      if (originalItem) {
        const dx = newX - originalItem.x;
        const dy = newY - originalItem.y;
        // 只有当移动距离超过一定阈值时才确定方向，避免微小移动导致方向频繁变化
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
          if (Math.abs(dx) > Math.abs(dy)) {
            dragDirection = dx > 0 ? 'right' : 'left';
          } else {
            dragDirection = dy > 0 ? 'down' : 'up';
          }
        }
      }

      // 检查与其他可见图片的碰撞，优先根据拖动方向找到最近的图片
      let adjustedX = newX
      let adjustedY = newY
      let collisionResolved = false
      
      // 最多尝试几次调整以避免无限循环
      const MAX_ADJUSTMENTS = 8  // 增加调整次数以确保间距正确
      let adjustmentCount = 0
      
      while (!collisionResolved && adjustmentCount < MAX_ADJUSTMENTS) {
        collisionResolved = true
        adjustmentCount++
        
        // 优先查找拖动方向上的最近图片
        const nearestInDirection = dragDirection !== 'none' ? 
          findNearestImageInDirection(currentItem, dragDirection) : null;
        
        // 如果找到了方向上的最近图片且距离小于阈值，优先处理
        if (nearestInDirection && nearestInDirection.item) {
          const nearestItem = nearestInDirection.item;
          const { width: nearestWidth, height: nearestHeight } = getImageDisplaySize(nearestItem.id);
          const nearestScaledWidth = nearestWidth * nearestItem.scale;
          const nearestScaledHeight = nearestHeight * nearestItem.scale;
          
          // 计算需要的间距 - 确保足够的间距
          const spacingMultiplier = 1.1; // 增加一点额外空间
          const requiredDistance = (scaledWidth / 2 + nearestScaledWidth / 2 + ITEM_SPACING * spacingMultiplier);
          
          // 计算当前距离
          let currentDistance = 0;
          switch (dragDirection) {
            case 'up':
            case 'down':
              currentDistance = Math.abs(currentRect.y - nearestItem.y) - (scaledHeight / 2 + nearestScaledHeight / 2);
              break;
            case 'left':
            case 'right':
              currentDistance = Math.abs(currentRect.x - nearestItem.x) - (scaledWidth / 2 + nearestScaledWidth / 2);
              break;
          }
          
          // 如果距离小于所需间距，进行调整
          if (currentDistance < ITEM_SPACING * 0.8) { // 使用80%的间距作为触发阈值，更加灵敏
            // 根据方向调整位置
            switch (dragDirection) {
              case 'up':
                adjustedY = nearestItem.y + requiredDistance;
                break;
              case 'down':
                adjustedY = nearestItem.y - requiredDistance;
                break;
              case 'left':
                adjustedX = nearestItem.x + requiredDistance;
                break;
              case 'right':
                adjustedX = nearestItem.x - requiredDistance;
                break;
            }
            
            collisionResolved = false;
          }
        }
        
        // 更新当前矩形以反映调整
        currentRect.x = adjustedX;
        currentRect.y = adjustedY;
        
        // 检查与所有其他可见图片的碰撞
        for (const item of itemsRef.current) {
          if (item.id === id || !visibleItemsRef.current.includes(item.id)) continue // 跳过自己和不可见的图片
          
          const { width: otherWidth, height: otherHeight } = getImageDisplaySize(item.id)
          const otherScaledWidth = otherWidth * item.scale
          const otherScaledHeight = otherHeight * item.scale
          
          const otherRect = {
            x: item.x,
            y: item.y,
            width: otherScaledWidth,
            height: otherScaledHeight
          }
          
          const collision = checkCollision(currentRect, otherRect)
          if (collision.isColliding) {
            collisionResolved = false
            
            // 根据碰撞方向调整位置 - 增加调整距离以确保足够的间距
            const adjustmentFactor = 1.2; // 增加调整距离确保间距
            if (collision.direction === 'left' || collision.direction === 'right') {
              adjustedX += collision.delta * adjustmentFactor
            } else if (collision.direction === 'top' || collision.direction === 'bottom') {
              adjustedY += collision.delta * adjustmentFactor
            }
            
            // 更新当前矩形以反映调整
            currentRect = {
              ...currentRect,
              x: adjustedX,
              y: adjustedY
            }
            
            // 确保调整后仍在画布内
            adjustedX = Math.max(adjustedX, -centerX + halfWidth)
            adjustedX = Math.min(adjustedX, centerX - halfWidth)
            adjustedY = Math.max(adjustedY, -centerY + halfHeight)
            adjustedY = Math.min(adjustedY, centerY - halfHeight)
            
            // 重新检查所有碰撞
            break
          }
        }
        
        // 更新当前矩形位置
        currentRect.x = adjustedX
        currentRect.y = adjustedY
      }

      // 应用最终调整后的位置
      newX = adjustedX
      newY = adjustedY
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
  }, [stageDimensions.width, stageDimensions.height, checkCollision, findNearestImageInDirection])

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
          if (activeImageId && activeImageId !== id) {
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
  }, [activeImageId, onMove])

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

      // 新添加的图片默认只在缩略图中显示，不在画布上显示
      // 所以位置可以设置为任意值，实际显示时会重新计算
      const x = 0
      const y = 0

      const src = await new Promise((res) => {
        const r = new FileReader()
        r.onload = () => res(r.result)
        r.readAsDataURL(file)
      })

      newItems.push({
        id,
        src,
        x,
        y,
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
    // 设置当前活动图片
    setActiveImageId(id);
  }

  const onMouseDown = (e, id) => {
    e.stopPropagation()
    setIsDraggingImage(true)
    startDrag(e.clientX, e.clientY, id)
  }

  const onMouseMove = (e) => onMove(e.clientX, e.clientY)
  const endDrag = () => {
    // 确保完全重置拖动状态
    dragRef.current = { id: null, dx: 0, dy: 0, dragging: false }
    setIsDraggingImage(false)
  }

  // 从缩略图中选择图片进行操作（支持多选）
  const handleThumbnailSelect = (id) => {
    const isSelected = selectedThumbnailIds.includes(id)
    const isVisible = visibleItems.includes(id)
    
    if (isSelected) {
      // 如果已经选中，则取消选中
      setSelectedThumbnailIds(prev => prev.filter(itemId => itemId !== id))
      
      // 如果是当前活动图片，清除活动状态
      if (activeImageId === id) {
        setActiveImageId(null);
      }
      
      // 如果在画布上且是最后一个选中的，则从画布上移除
      if (isVisible && selectedThumbnailIds.length === 1) {
        setVisibleItems(prev => prev.filter(itemId => itemId !== id))
      }
    } else {
      // 如果未选中，则添加到选中列表
      setSelectedThumbnailIds(prev => [...prev, id])
      // 设置为当前活动图片
      setActiveImageId(id);
      
      if (!isVisible) {
        setVisibleItems(prev => [...prev, id])
        
        // 计算新图片的位置
        const newPosition = calculateNextPosition(itemsRef.current, id)
        setItems(prev => prev.map(item => 
          item.id === id 
            ? { ...item, x: newPosition.x, y: newPosition.y }
            : item
        ))
      }
    }
    
    // 取消裁剪模式当选择不同图片时
    setIsCropping(false)
    setCropData({})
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
      setVisibleItems(prev => prev.filter(itemId => itemId !== id))
    
    // 从选中列表中移除
    setSelectedThumbnailIds(prev => prev.filter(itemId => itemId !== id))
    
    // 如果是当前活动图片，清除活动状态
    if (activeImageId === id) {
      setActiveImageId(null);
      setIsCropping(false)
      setCropData({})
    }
  }

  // 获取当前活动图片项
  const activeItem = activeImageId ? items.find((it) => it.id === activeImageId) : null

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
    if (!activeImageId) return
    
    // 设置初始裁剪区域
    const { width, height } = getImageDisplaySize(activeImageId)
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
    if (!activeImageId || !cropData.width || !cropData.height) {
      cancelCropping()
      return
    }

    try {
      const item = items.find(it => it.id === activeImageId)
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
      const displayWidth = getImageDisplaySize(activeImageId).width
      const displayHeight = getImageDisplaySize(activeImageId).height
      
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
        if (it.id === activeImageId) {
          return { ...it, src: croppedDataUrl }
        }
        return it
      }))

      // 更新宽高比
      setImageAspectRatios(prev => ({
        ...prev,
        [activeImageId]: cropWidth / cropHeight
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
              setActiveImageId(null)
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
            setActiveImageId(null)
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
            setActiveImageId(null)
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
                className={`relative cursor-pointer rounded-md overflow-hidden ${selectedThumbnailIds.includes(item.id) ? 'ring-2 ring-blue-500 ring-offset-1 shadow-lg' : 'ring-0'}`}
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
                      {selectedThumbnailIds.includes(item.id) && (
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

              {/* 缩略图下方的控制 - 只对当前活动图片显示 */}
                {activeImageId && (
                  <div className="mb-4 p-3 border rounded-lg bg-white shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-medium text-gray-600">
                        状态: {visibleItems.includes(activeImageId) ? '已显示在画布上' : '未显示在画布上'}
                      </span>
                    <button
                      onClick={() => {
                        if (visibleItems.includes(activeImageId)) {
                          setVisibleItems(prev => prev.filter(itemId => itemId !== activeImageId))
                        } else {
                          setVisibleItems(prev => [...prev, activeImageId])
                          const newPosition = calculateNextPosition(itemsRef.current, activeImageId)
                          setItems(prev => prev.map(item => 
                            item.id === activeImageId 
                              ? { ...item, x: newPosition.x, y: newPosition.y }
                              : item
                          ))
                        }
                      }}
                      className="px-3 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600"
                    >
                      {visibleItems.includes(activeImageId) ? '从画布移除' : '显示到画布'}
                    </button>
                  </div>
                  <div className="flex justify-between items-center space-x-2 mb-3">
                    <span className="text-xs text-gray-500">缩放：{Math.round((activeItem?.scale || 1) * 100)}%</span>
                    <input
                      type="range"
                      min="0.33"
                      max="3"
                      step="0.1"
                      value={activeItem?.scale || 1}
                      onChange={(e) => handleScaleChange(e, activeImageId)}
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
              scrollbarWidth: canvasWithinContainer ? "none" : "thin",
              scrollbarColor: "#cbd5e1 #f1f5f9",
              WebkitOverflowScrolling: "touch",
              overscrollBehavior: isDraggingImage || activeImageId ? "contain" : "auto",
              position: "relative",
              contain: "layout style paint",
              touchAction: isDraggingImage || activeImageId ? "none" : "pan-x pan-y",
              overflow: canvasWithinContainer ? "hidden" : (isDraggingImage || activeImageId ? "hidden" : "auto"),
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
              {items
                .filter(item => visibleItems.includes(item.id))
                .map((it) => {
                const { width, height } = getImageDisplaySize(it.id)
                const isSelected = selectedThumbnailIds.includes(it.id)
                const isActive = activeImageId === it.id
                return (
                  <div
                    key={it.id}
                    data-image-id={it.id}
                    onMouseDown={(e) => {
                      if (isActive && !isCropping) {
                        onMouseDown(e, it.id)
                      }
                      // 点击图片时设置为当前活动图片
                      if (!isDraggingImage) {
                        setActiveImageId(it.id);
                      }
                    }}
                    className="absolute cursor-grab"
                    style={{
                      transform: `translate(calc(${it.x + stageDimensions.width / 2}px - 50%), calc(${it.y + stageDimensions.height / 2}px - 50%)) scale(${it.scale})`,
                      zIndex: isActive ? 10 : (isSelected ? 5 : 1),
                      touchAction: dragRef.current.dragging && dragRef.current.id === it.id ? "none" : "auto",
                      transformOrigin: "center",
                      pointerEvents: dragRef.current.dragging && dragRef.current.id !== it.id ? "none" : (isActive ? "auto" : "auto"),
                    }}
                  >
                    <img
                      src={it.src || "/placeholder.svg"}
                      draggable={false}
                      className={`block rounded-md ${isActive ? "ring-2 ring-blue-500 ring-offset-1" : isSelected ? "ring-1 ring-blue-300 ring-offset-1" : "ring-0"}`}
                      style={{ width: width, height: height, objectFit: "contain" }}
                    />

                    {/* 裁剪框 */}
                    {isActive && isCropping && cropData.width && cropData.height && (
                      <div
                        ref={cropRef}
                        className="absolute border-1 border-dashed border-green-500"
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
                        {/* 裁剪控制把手 */}
                        <div 
                          className="absolute top-0 left-0 w-3 h-3 bg-green-500 cursor-nwse-resize rounded-full"
                          style={{ marginTop: '-4px', marginLeft: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'topLeft')}
                        />
                        <div 
                          className="absolute top-0 right-0 w-3 h-3 bg-green-500 cursor-nesw-resize rounded-full"
                          style={{ marginTop: '-4px', marginRight: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'topRight')}
                        />
                        <div 
                          className="absolute bottom-0 left-0 w-3 h-3 bg-green-500 cursor-nesw-resize rounded-full"
                          style={{ marginBottom: '-4px', marginLeft: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'bottomLeft')}
                        />
                        <div 
                          className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 cursor-nwse-resize rounded-full"
                          style={{ marginBottom: '-4px', marginRight: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'bottomRight')}
                        />
                        <div 
                          className="absolute top-0 left-1/2 w-3 h-3 bg-green-500 cursor-ns-resize rounded-full"
                          style={{ marginTop: '-4px', marginLeft: '-8px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'top')}
                        />
                        <div 
                          className="absolute bottom-0 left-1/2 w-3 h-3 bg-green-500 cursor-ns-resize rounded-full"
                          style={{ marginBottom: '-4px', marginLeft: '-8px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'bottom')}
                        />
                        <div 
                          className="absolute left-0 top-1/2 w-3 h-3 bg-green-500 cursor-ew-resize rounded-full"
                          style={{ marginTop: '-8px', marginLeft: '-4px' }}
                          onMouseDown={(e) => handleCropMouseDown(e, 'left')}
                        />
                        <div 
                          className="absolute right-0 top-1/2 w-3 h-3 bg-green-500 cursor-ew-resize rounded-full"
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
