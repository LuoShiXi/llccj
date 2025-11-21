"use client"

// 导入必要的 React 钩子、UI 组件和图标
import React, { useState, useRef, useEffect, useCallback, useImperativeHandle, useMemo } from "react"
import { useTheme } from "../contexts/ThemeContext"

// 导入自定义 Hooks
import { useCanvasSize } from "../hooks/useCanvasSize"
import { useAutoScale } from "../hooks/useAutoScale"
import { useMagneticSnap } from "../hooks/useMagneticSnap"
import { useImageSpacing } from "../hooks/useImageSpacing"
import { useBackgroundImage } from "../hooks/useBackgroundImage"
import { usePuzzlePieces } from "../hooks/usePuzzlePieces"
import { useImageManagement } from "../hooks/useImageManagement"
import { useCanvas } from "../hooks/useCanvas"

// 导入工具函数
import { exportHighResImage } from "../utils/canvasUtils"

// 导入图标
import { Download } from "lucide-react"

// 导入子组件
import CanvasTip from "../components/CanvasTip"

/**
 * 拼图画布组件
 * @param {Object} props - 组件属性
 * @param {Array} props.images - 传入的图片数组，用于创建拼图块
 * @param {Function} props.onImageDoubleClick - 图片双击回调函数
 * @param {number} props.maxImages - 最大支持的图片数量，默认为20
 * @param {boolean} props.magneticSnapEnabled - 是否启用磁性吸附，默认为true
 * @param {number} props.magneticSnapDistance - 磁性吸附距离，默认为10
 * @param {number} props.imageSpacing - 图片间距（0-20），非0时与吸附功能互斥，默认为0
 * @param {boolean} props.autoArrange - 是否启用自动排列，默认为 false
 * @param {number} props.columns - 自动排列时的列数，默认为 3
 * @param {string} props.backgroundColor - 背景颜色值（RGB格式或"transparent"）
 * @param {string} props.backgroundImage - 背景图片URL（固定比例填充画布）
 * @param {number} props.backgroundImageScale - 背景图片缩放比例（0.1-3.0，默认1.0）
 * @param {number} props.backgroundImageOpacity - 背景图片透明度（0-1，默认1.0）
 * @param {Function} props.onDownload - 下载图片的回调函数
 * @param {Array} props.selectedImageUrls - 选中的图片URL数组
 * @param {Function} props.onDeleteImage - 删除图片的回调函数 (imageUrl)
 * @param {Function} props.onImageUpload - 上传图片的回调函数
 * @param {React.RefObject} props.fileInputRef - 文件输入框的引用
 * @param {number} props.exportResolution - 导出清晰度倍数（1, 2, 4, 6等）
 * @param {Function} props.onExportResolutionChange - 清晰度改变回调函数
 * @param {string} props.downloadMode - 下载方式：'canvas' | 'content'
 * @param {number} props.totalImageCount - 所有上传的图片总数（用于限制上传）
 */
function PuzzleCanvas({
  images = [],
  onImageDoubleClick,
  maxImages = 20,
  totalImageCount: _totalImageCount = 0,
  previewMode = false,
  magneticSnapEnabled = true,
  magneticSnapDistance = 10,
  imageSpacing = 0,
  autoArrange = false,
  columns = 3,
  backgroundColor = "transparent",
  backgroundImage = null,
  backgroundImageScale = 1.0,
  backgroundImageOpacity = 1.0,
  onDownload,
  onDeleteImage: _onDeleteImage,
  onImageUpload: _onImageUpload,
  fileInputRef: _fileInputRef,
  exportResolution = 4,
  onExportResolutionChange,
  downloadMode = 'canvas',
  aspectRatio = "1:1",
  onAspectRatioChange: _onAspectRatioChange,
  aspectRatioOptions: _aspectRatioOptions = [],
  unrestrictedRatio = false,
}, ref) {
  // canvas DOM 元素的引用
  const canvasRef = useRef(null)
  // Fabric.js Canvas 实例的引用
  const fabricCanvasRef = useRef(null)
  // 保存已定位图片的位置信息（使用ref避免触发重新渲染）
  const positionedPiecesRef = useRef({})
  // 保存当前所有已加载图片的引用及其位置信息
  const loadedImagesRef = useRef({})
  // 强制重新加载图片的触发器
  const [forceReloadImages, setForceReloadImages] = useState(0)
  // 背景图片对象引用
  const backgroundImageRef = useRef(null)
  // 滚动容器引用
  const scrollContainerRef = useRef(null)
  // 网格背景层引用
  const gridBackgroundRef = useRef(null)
  // 跟踪画布向左/上扩展的累计偏移量
  const canvasExpansionOffsetRef = useRef({ left: 0, top: 0 })
  // 当前选中的图片ID（用于显示操作面板）
  const [selectedImageId, setSelectedImageId] = useState(null)
  // 提示信息显示状态
  const [showTip, setShowTip] = useState(true)
  // 获取主题模式
  const { themeMode } = useTheme()

  // 跟踪 canvas 是否已完全初始化
  const [isCanvasReady, setIsCanvasReady] = useState(false)

  // 轮询检查 canvas 是否已初始化
  useEffect(() => {
    if (fabricCanvasRef.current) {
      setIsCanvasReady(true)
      return
    }

    const interval = setInterval(() => {
      if (fabricCanvasRef.current) {
        setIsCanvasReady(true)
        clearInterval(interval)
      }
    }, 100)

    return () => clearInterval(interval)
  }, [])

  // 使用自定义 Hooks
  // aspectRatio 和 aspectRatioOptions 现在从 props 传入
  const { getCanvasSize: getCanvasSizeOriginal } = useCanvasSize(maxImages)
  
  // 使用 props 中的 aspectRatio，如果没有则使用默认值
  const currentAspectRatio = aspectRatio || "1:1"
  
  // 包装 getCanvasSize，确保使用当前的 aspectRatio prop
  // 当 unrestrictedRatio 为 true 时，画布铺满可见区域
  const getCanvasSize = useMemo(() => {
    return (ratio) => {
      if (unrestrictedRatio) {
        // 不限制比例模式：画布铺满可见区域
        const isMobile = window.innerWidth < 1024
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        
        // 只考虑父容器的 padding（12px 每边）
        const containerPadding = 12 * 2 // 左右各 12px
        const containerPaddingVertical = 12 * 2 // 上下各 12px
        
        // 顶部需要预留工具栏空间（桌面端）
        const topReserved = isMobile ? 0 : 61
        
        // 计算可用空间（只减去父容器 padding 和顶部工具栏）
        const availableWidth = viewportWidth - containerPadding
        const availableHeight = viewportHeight - topReserved - containerPaddingVertical
        
        // 返回铺满可见区域的尺寸
        return {
          width: Math.max(availableWidth, 200),
          height: Math.max(availableHeight, 200),
        }
      }
      // 固定比例模式：尽可能占满剩余空间
      // 只考虑父容器的 padding（12px 每边）
      const isMobile = window.innerWidth < 1024
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      
      // 只考虑父容器的 padding（12px 每边）
      const containerPadding = 12 * 2 // 左右各 12px
      const containerPaddingVertical = 12 * 2 // 上下各 12px
      
      // 顶部需要预留工具栏空间（桌面端）
      const topReserved = isMobile ? 0 : 61
      
      // 计算可用空间（只减去父容器 padding 和顶部工具栏）
      const availableWidth = viewportWidth - containerPadding
      const availableHeight = viewportHeight - topReserved - containerPaddingVertical
      
      // 解析宽高比
      let ratioW, ratioH
      switch (ratio || aspectRatio) {
        case "1:1":
          ratioW = 1
          ratioH = 1
          break
        case "16:9":
          ratioW = 16
          ratioH = 9
          break
        case "9:16":
          ratioW = 9
          ratioH = 16
          break
        case "4:3":
          ratioW = 4
          ratioH = 3
          break
        default:
          ratioW = 1
          ratioH = 1
      }
      
      // 计算画布尺寸：在可用空间内最大化，同时保持精确比例
      let canvasWidth, canvasHeight
      
      // 按宽度约束计算
      const widthConstrainedWidth = availableWidth
      const widthConstrainedHeight = (availableWidth * ratioH) / ratioW
      
      // 按高度约束计算
      const heightConstrainedHeight = availableHeight
      const heightConstrainedWidth = (availableHeight * ratioW) / ratioH
      
      // 选择不超出任何约束的方案（尽可能大）
      if (widthConstrainedHeight <= availableHeight) {
        // 按宽度约束的结果没有超出高度限制
        canvasWidth = widthConstrainedWidth
        canvasHeight = widthConstrainedHeight
      } else {
        // 按宽度约束的结果超出了高度限制，使用按高度约束的结果
        canvasWidth = heightConstrainedWidth
        canvasHeight = heightConstrainedHeight
      }
      
      // 取整，确保是整数像素
      canvasWidth = Math.floor(canvasWidth)
      canvasHeight = Math.floor(canvasHeight)
      
      // 确保最小尺寸
      const minSize = 200
      canvasWidth = Math.max(canvasWidth, minSize)
      canvasHeight = Math.max(canvasHeight, minSize)
      
      // 最终验证：确保比例精确
      const actualRatio = canvasWidth / canvasHeight
      const expectedRatio = ratioW / ratioH
      const ratioDiff = Math.abs(actualRatio - expectedRatio)
      
      if (ratioDiff > 0.01) {
        // 如果比例偏差过大，重新调整
        canvasHeight = Math.floor((canvasWidth * ratioH) / ratioW)
      }
      
      return {
        width: canvasWidth,
        height: canvasHeight,
      }
    }
  }, [getCanvasSizeOriginal, aspectRatio, unrestrictedRatio])
  
  const { scale, setScale, calculateScale } = useAutoScale(getCanvasSize)
  const { calculateMagneticSnap, magneticSnapParamsRef } = useMagneticSnap(magneticSnapEnabled, magneticSnapDistance)
  // 创建一个 ref 来存储 updateCanvasSize 函数，以便在自动排列后调用
  const updateCanvasSizeRef = useRef(null)
  
  const { imageSpacingRef, applySpacingConstraint, arrangeImagesInGrid } = useImageSpacing(imageSpacing, autoArrange, columns)
  const { generatePiecesFromImages } = usePuzzlePieces({
    images,
    maxImages,
    getCanvasSize,
    positionedPiecesRef,
  })

  // 保存上一次的 aspectRatio，用于检测变化
  const prevAspectRatioRef = useRef(aspectRatio)
  
  // 处理画布比例变化 - 当 aspectRatio prop 变化时触发
  useEffect(() => {
    if (!aspectRatio) return
    
    // 如果比例没有变化，不执行
    if (prevAspectRatioRef.current === aspectRatio) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) {
      // 即使没有初始化，也要更新比例引用
      prevAspectRatioRef.current = aspectRatio
      return
    }
    
    // 如果没有图片，只更新画布尺寸
    if (canvas.getObjects().length === 0) {
      const newSize = getCanvasSize(aspectRatio)
      canvas.setWidth(newSize.width)
      canvas.setHeight(newSize.height)
      canvas.renderAll()
      prevAspectRatioRef.current = aspectRatio
      return
    }
    
    // 获取旧画布尺寸（用于计算旧画布中心）
    const oldSize = getCanvasSize(prevAspectRatioRef.current)
    const oldCenterX = oldSize.width / 2
    const oldCenterY = oldSize.height / 2

    // 保存所有图片相对于旧画布中心的偏移量
    // 这样在重新加载时，可以基于新画布中心重新定位
    canvas.getObjects().forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        // 计算相对于旧画布中心的偏移量
        const offsetX = obj.left - oldCenterX
        const offsetY = obj.top - oldCenterY

        positionedPiecesRef.current[pieceData.imageId] = {
          offsetX: offsetX,
          offsetY: offsetY,
          scaleX: obj.scaleX,
          scaleY: obj.scaleY,
          angle: obj.angle || 0,
        }
      }
    })

    // 清除画布（但保留了位置引用）
    canvas.clear()
    loadedImagesRef.current = {}

    // 更新画布尺寸（使用新比例计算）
    const newSize = getCanvasSize(aspectRatio)
    canvas.setWidth(newSize.width)
    canvas.setHeight(newSize.height)

    setScale(1)
    canvas.renderAll()

    // 更新比例引用
    prevAspectRatioRef.current = aspectRatio
    
    // 延迟触发图片重新加载，确保画布尺寸已更新
    setTimeout(() => {
      setForceReloadImages(prev => prev + 1)
      // 重新计算缩放比例
      const newScale = calculateScale()
      setScale(newScale)
      
      // 图片重新加载后，需要根据所有图片的边界重新计算画布尺寸
      // 延迟更长时间，确保所有图片都已加载完成
      setTimeout(() => {
        const canvas = fabricCanvasRef.current
        if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return
        
        const objects = canvas.getObjects().filter(obj => {
          const pieceData = obj.get("pieceData")
          return pieceData && pieceData.imageId
        })
        
        if (objects.length === 0) return
        
        // 手动触发画布尺寸更新，确保根据所有图片的边界重新计算
        // 使用 requestAnimationFrame 确保在下一帧执行，让图片有足够时间渲染
        requestAnimationFrame(() => {
          // 触发 object:added 事件，这会调用 updateCanvasSize
          if (canvas.fire) {
            canvas.fire('object:added')
          }
          // 也触发 object:modified 事件，确保画布尺寸更新
          canvas.renderAll()
        })
      }, 500) // 延迟500ms，确保所有图片都已加载完成
      
      // 确保画布容器居中显示
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      if (canvasContainer) {
        canvasContainer.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' })
      }
    }, 10)
  }, [aspectRatio, getCanvasSize, setScale, calculateScale])

  // 当画布尺寸变化时，更新 canvas 的显示尺寸
  // 固定比例模式下，也需要根据图片内容动态调整画布尺寸
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !canvasRef.current) {
      return
    }

    // 当不限制比例时，尺寸由动态调整逻辑处理，这里跳过
    if (unrestrictedRatio) {
      return
    }

    // 固定比例模式下，也需要根据图片内容动态调整
    const updateCanvasSize = (isDragging = false) => {
      // 检查 canvas 是否已经完全初始化
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) {
        return
      }

      const objects = canvas.getObjects().filter(obj => {
        const pieceData = obj.get("pieceData")
        return pieceData && pieceData.imageId
      })

      // 获取基础画布尺寸（可见区域，保持比例）
      const baseCanvasSize = getCanvasSize(aspectRatio)
      const baseWidth = baseCanvasSize.width
      const baseHeight = baseCanvasSize.height

      // 解析宽高比
      let ratioW, ratioH
      switch (aspectRatio) {
        case "1:1":
          ratioW = 1
          ratioH = 1
          break
        case "16:9":
          ratioW = 16
          ratioH = 9
          break
        case "9:16":
          ratioW = 9
          ratioH = 16
          break
        case "4:3":
          ratioW = 4
          ratioH = 3
          break
        default:
          ratioW = 1
          ratioH = 1
      }

      if (objects.length === 0) {
        // 没有图片时，使用基础尺寸
        canvas.setWidth(baseWidth)
        canvas.setHeight(baseHeight)
        
        const canvasWrapper = canvasRef.current.parentElement
        if (canvasWrapper) {
          canvasWrapper.style.width = `${baseWidth}px`
          canvasWrapper.style.height = `${baseHeight}px`
        }

        if (canvas.lowerCanvasEl) {
          canvas.lowerCanvasEl.style.width = `${baseWidth}px`
          canvas.lowerCanvasEl.style.height = `${baseHeight}px`
        }
        if (canvas.upperCanvasEl) {
          canvas.upperCanvasEl.style.width = `${baseWidth}px`
          canvas.upperCanvasEl.style.height = `${baseHeight}px`
        }

        canvas.renderAll()
        return
      }

      // 计算所有图片的边界框
      // 先强制更新所有对象的坐标，确保获取最新位置
      if (!isDragging) {
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            obj.setCoords()
          }
        })
        
        // 重新渲染以确保坐标更新
        canvas.renderAll()
      }
      
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      const activeObject = canvas.getActiveObject()

      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          // 拖动中只更新当前拖动对象的坐标，避免整体闪烁
          if (!isDragging || obj === activeObject) {
            obj.setCoords()
          }
          const bounds = obj.getBoundingRect()
          minX = Math.min(minX, bounds.left)
          minY = Math.min(minY, bounds.top)
          maxX = Math.max(maxX, bounds.left + bounds.width)
          maxY = Math.max(maxY, bounds.top + bounds.height)
        }
      })

      // 如果图片在负坐标，移动图片到0位置
      // 注意：允许在拖动过程中执行，并同步调整滚动条位置
      if (minX < 0 || minY < 0) {
        const offsetX = Math.min(0, minX)
        const offsetY = Math.min(0, minY)
        
        // 累计记录向左/上扩展的总偏移量
        canvasExpansionOffsetRef.current.left += Math.abs(offsetX)
        canvasExpansionOffsetRef.current.top += Math.abs(offsetY)
        
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            obj.set({
              left: obj.left - offsetX,
              top: obj.top - offsetY,
            })
            obj.setCoords()
          }
        })
        
        // 同步调整滚动容器位置
        if (isDragging && scrollContainerRef.current) {
          scrollContainerRef.current.scrollLeft -= offsetX
          scrollContainerRef.current.scrollTop -= offsetY
        }
        
        // 重新计算边界
        minX = Infinity
        minY = Infinity
        maxX = -Infinity
        maxY = -Infinity
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            const bounds = obj.getBoundingRect()
            minX = Math.min(minX, bounds.left)
            minY = Math.min(minY, bounds.top)
            maxX = Math.max(maxX, bounds.left + bounds.width)
            maxY = Math.max(maxY, bounds.top + bounds.height)
          }
        })
      }

      // 计算内容需要的尺寸（画布边界与图片边界重合，无padding）
      // 注意：图片已经移动到0位置，所以 minX 和 minY 应该是 0 或接近 0
      // maxX 和 maxY 就是图片的实际边界
      const contentWidth = maxX
      const contentHeight = maxY

      // 计算保持比例的画布尺寸
      // 策略：让画布边缘与图片边界对齐，同时保持比例
      // 如果计算出的尺寸小于基础尺寸，则使用基础尺寸（保持比例）
      let requiredWidth, requiredHeight

      // 方案1：按内容宽度计算（保持比例）
      const widthBasedWidth = contentWidth
      const widthBasedHeight = (contentWidth * ratioH) / ratioW
      const widthBasedCanContain = widthBasedHeight >= contentHeight

      // 方案2：按内容高度计算（保持比例）
      const heightBasedHeight = contentHeight
      const heightBasedWidth = (contentHeight * ratioW) / ratioH
      const heightBasedCanContain = heightBasedWidth >= contentWidth

      // 选择能够包含所有内容的最小尺寸（让画布边缘尽可能接近图片边界）
      if (widthBasedCanContain && heightBasedCanContain) {
        // 两种方案都能包含，选择面积较小的那个（更接近图片边界）
        const widthBasedArea = widthBasedWidth * widthBasedHeight
        const heightBasedArea = heightBasedWidth * heightBasedHeight
        if (widthBasedArea <= heightBasedArea) {
          requiredWidth = widthBasedWidth
          requiredHeight = widthBasedHeight
        } else {
          requiredWidth = heightBasedWidth
          requiredHeight = heightBasedHeight
        }
      } else if (widthBasedCanContain) {
        // 只有按宽度计算的方案能包含所有内容
        requiredWidth = widthBasedWidth
        requiredHeight = widthBasedHeight
      } else if (heightBasedCanContain) {
        // 只有按高度计算的方案能包含所有内容
        requiredWidth = heightBasedWidth
        requiredHeight = heightBasedHeight
      } else {
        // 两种方案都不能完全包含，选择能包含所有内容的方案
        // 这种情况理论上不应该发生，但为了安全起见还是处理一下
        if (widthBasedHeight >= heightBasedWidth) {
              requiredWidth = widthBasedWidth
              requiredHeight = widthBasedHeight
            } else {
              requiredWidth = heightBasedWidth
              requiredHeight = heightBasedHeight
            }
      }
      
      // 确保画布至少是基础尺寸（保持比例）
      if (requiredWidth < baseWidth || requiredHeight < baseHeight) {
        // 如果计算出的尺寸小于基础尺寸，使用基础尺寸
        requiredWidth = baseWidth
        requiredHeight = baseHeight
      }

      // 取整
      requiredWidth = Math.floor(requiredWidth)
      requiredHeight = Math.floor(requiredHeight)

      // 更新画布尺寸
      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      // 更新canvas wrapper的尺寸
    const canvasWrapper = canvasRef.current.parentElement
    if (canvasWrapper) {
        canvasWrapper.style.width = `${requiredWidth}px`
        canvasWrapper.style.height = `${requiredHeight}px`
      }

      // 立即更新网格背景层的尺寸，确保在移动端也能立即响应
      if (gridBackgroundRef.current) {
        gridBackgroundRef.current.style.width = `${requiredWidth}px`
        gridBackgroundRef.current.style.height = `${requiredHeight}px`
      }

      // 更新画布容器的尺寸
      requestAnimationFrame(() => {
        const canvasContainer = document.querySelector('.puzzle-canvas-container')
        
        if (canvasContainer) {
          // 固定比例时，画布容器应该能够包含整个画布，并支持滚动
          // 确保容器尺寸与画布尺寸一致，避免图片被裁剪
          canvasContainer.style.setProperty('width', `${requiredWidth}px`, 'important')
          canvasContainer.style.setProperty('height', `${requiredHeight}px`, 'important')
          canvasContainer.style.setProperty('min-width', `${requiredWidth}px`, 'important')
          canvasContainer.style.setProperty('min-height', `${requiredHeight}px`, 'important')
          canvasContainer.style.setProperty('max-width', `${requiredWidth}px`, 'important')
          canvasContainer.style.setProperty('max-height', `${requiredHeight}px`, 'important')
          // 改为 overflow: visible，确保图片不被裁剪
          canvasContainer.style.setProperty('overflow', 'visible', 'important')
          canvasContainer.style.setProperty('display', 'block', 'important')
          canvasContainer.style.setProperty('flex-shrink', '0', 'important')
          
          // 强制浏览器重新计算容器布局
          canvasContainer.offsetHeight
          
          // 通过 CSS 自定义属性同步网格背景层的尺寸
          canvasContainer.style.setProperty('--canvas-width', `${requiredWidth}px`)
          canvasContainer.style.setProperty('--canvas-height', `${requiredHeight}px`)
          
          // 直接更新网格背景层的尺寸，确保在移动端也能正确显示
          if (gridBackgroundRef.current) {
            gridBackgroundRef.current.style.width = `${requiredWidth}px`
            gridBackgroundRef.current.style.height = `${requiredHeight}px`
          }
        }
      })

      // 更新canvas元素的CSS尺寸
      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = `${requiredWidth}px`
        canvas.lowerCanvasEl.style.height = `${requiredHeight}px`
      }
      if (canvas.upperCanvasEl) {
        canvas.upperCanvasEl.style.width = `${requiredWidth}px`
        canvas.upperCanvasEl.style.height = `${requiredHeight}px`
      }

      canvas.renderAll()
    }

    // 将函数保存到 ref 中，以便在自动排列后调用（固定比例模式）
    updateCanvasSizeRef.current = updateCanvasSize

    // 初始更新 - 延迟一下确保 canvas 完全初始化
    const timer = setTimeout(() => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }, 100)

    // 监听对象变化事件
    const handleObjectModified = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }

    // 监听对象移动事件，实现拖拽时实时扩展画布
    const handleObjectMoving = (e) => {
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return
      
      // 使用 requestAnimationFrame 进行节流，避免计算过于频繁
      requestAnimationFrame(() => {
        // 获取当前拖动对象的边界
        const obj = e.target
        if (!obj) return
        
        // 简单检查当前对象是否超出当前画布边界
        obj.setCoords()
        const bounds = obj.getBoundingRect()
        
        // 获取当前画布尺寸 - 使用 getWidth/getHeight 确保获取最新值
        const currentWidth = canvas.width || canvas.getWidth()
        const currentHeight = canvas.height || canvas.getHeight()
        
        // 检查是否超出边界（缓冲设为 0，只要接近边缘就扩展）
        const padding = 0
        const isOutOfBound = 
          bounds.left < padding || 
          bounds.top < padding || 
          (bounds.left + bounds.width) > (currentWidth - padding) || 
          (bounds.top + bounds.height) > (currentHeight - padding)
        
        if (isOutOfBound) {
          updateCanvasSize(true)
        }
      })
    }

    // 监听对象移动结束事件，确保拖拽到边缘时立即更新画布尺寸
    const handleObjectMoved = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        // 使用 requestAnimationFrame 确保在下一帧更新，避免频繁更新
        requestAnimationFrame(() => {
          updateCanvasSize()
        })
      }
    }

    const handleObjectAdded = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        // 使用 requestAnimationFrame 和延迟确保图片已完全渲染和坐标已更新
        requestAnimationFrame(() => {
          setTimeout(() => {
        updateCanvasSize()
          }, 50)
        })
      }
    }

    const handleObjectRemoved = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }

    // 监听自动排列完成事件
    const handleImagesArranged = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        // 延迟一下，确保图片位置已经更新完成
        // 使用更长的延迟，确保所有图片位置和坐标都已更新
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTimeout(() => {
              updateCanvasSize()
            }, 150)
          })
        })
      }
    }

    canvas.on('object:moving', handleObjectMoving)
    canvas.on('object:modified', handleObjectModified)
    canvas.on('object:moved', handleObjectMoved)
    canvas.on('object:added', handleObjectAdded)
    canvas.on('object:removed', handleObjectRemoved)
    canvas.on('images:arranged', handleImagesArranged)

    return () => {
      clearTimeout(timer)
      canvas.off('object:moving', handleObjectMoving)
      canvas.off('object:modified', handleObjectModified)
      canvas.off('object:moved', handleObjectMoved)
      canvas.off('object:added', handleObjectAdded)
      canvas.off('object:removed', handleObjectRemoved)
      canvas.off('images:arranged', handleImagesArranged)
    }
  }, [aspectRatio, getCanvasSize, unrestrictedRatio, forceReloadImages, isCanvasReady])

  // 当不限制比例时，根据图片内容动态调整画布尺寸
  useEffect(() => {
    if (!unrestrictedRatio) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    const updateCanvasSize = (isDragging = false) => {
      // 检查 canvas 是否已经完全初始化
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) {
        return
      }

      const objects = canvas.getObjects()
      if (objects.length === 0) {
        // 没有图片时，使用可见区域尺寸
        const canvasSize = getCanvasSize(aspectRatio)
        canvas.setWidth(canvasSize.width)
        canvas.setHeight(canvasSize.height)
        
        // 更新画布容器的尺寸
        // 不限制比例时，初始应该铺满外层容器（减去 padding）
        const canvasContainer = document.querySelector('.puzzle-canvas-container')
        if (canvasContainer) {
          const parentPadding = 6 * 2 // 父容器左右各 6px padding
          const availableWidth = canvasContainer.parentElement?.clientWidth || canvasSize.width
          const containerWidth = availableWidth - parentPadding
          
          canvasContainer.style.setProperty('width', `${containerWidth}px`, 'important')
          canvasContainer.style.setProperty('height', '100%', 'important')
          canvasContainer.style.setProperty('min-width', `${canvasSize.width}px`, 'important')
          canvasContainer.style.setProperty('min-height', `${canvasSize.height}px`, 'important')
          canvasContainer.style.setProperty('max-width', 'none', 'important')
          canvasContainer.style.setProperty('max-height', 'none', 'important')
          canvasContainer.style.setProperty('overflow', 'hidden', 'important')
          canvasContainer.style.setProperty('display', 'block', 'important')
          canvasContainer.style.setProperty('margin', '0', 'important')
        }
        
        // 更新canvas wrapper的尺寸
        const canvasWrapper = canvasRef.current?.parentElement
        if (canvasWrapper) {
          canvasWrapper.style.width = `${canvasSize.width}px`
          canvasWrapper.style.height = `${canvasSize.height}px`
        }
        
        // 更新canvas元素的CSS尺寸
    if (canvas.lowerCanvasEl) {
          canvas.lowerCanvasEl.style.width = `${canvasSize.width}px`
          canvas.lowerCanvasEl.style.height = `${canvasSize.height}px`
    }
    if (canvas.upperCanvasEl) {
          canvas.upperCanvasEl.style.width = `${canvasSize.width}px`
          canvas.upperCanvasEl.style.height = `${canvasSize.height}px`
    }

    canvas.renderAll()
        return
      }

      // 计算所有图片的边界框（使用绝对坐标）
      // 先强制更新所有对象的坐标，确保获取最新位置
      if (!isDragging) {
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            obj.setCoords()
          }
        })
        
        // 重新渲染以确保坐标更新
        canvas.renderAll()
      }
      
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      const activeObject = canvas.getActiveObject()

      objects.forEach((obj) => {
        const pieceData = obj.get("pieceData")
        if (pieceData) {
          // 拖动中只更新当前拖动对象的坐标，避免整体闪烁
          if (!isDragging || obj === activeObject) {
            obj.setCoords() 
          }
          const bounds = obj.getBoundingRect()
          minX = Math.min(minX, bounds.left)
          minY = Math.min(minY, bounds.top)
          maxX = Math.max(maxX, bounds.left + bounds.width)
          maxY = Math.max(maxY, bounds.top + bounds.height)
        }
      })

      // 获取可见区域尺寸作为最小尺寸
      const visibleSize = getCanvasSize(aspectRatio)
      const minWidth = visibleSize.width
      const minHeight = visibleSize.height

      // 计算需要的画布尺寸（包含所有图片，但不小于可见区域）
      // 画布边界与图片边界重合，无padding
      
      // 计算画布需要的尺寸
      // 如果图片在负坐标，我们需要移动所有图片到0位置
      let requiredWidth, requiredHeight
      let offsetX = 0
      let offsetY = 0
      
      if (minX < 0 || minY < 0) {
        // 图片在负坐标，需要移动所有图片到0位置
        const offsetX = Math.min(0, minX)
        const offsetY = Math.min(0, minY)
        
        // 累计记录向左/上扩展的总偏移量
        canvasExpansionOffsetRef.current.left += Math.abs(offsetX)
        canvasExpansionOffsetRef.current.top += Math.abs(offsetY)
        
        // 移动所有图片
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            obj.set({
              left: obj.left - offsetX,
              top: obj.top - offsetY,
            })
            obj.setCoords()
          }
        })
        
        // 如果处于拖动状态，必须同步调整滚动容器的位置，以抵消对象移动带来的视觉跳动
        // 这样可以实现向左/向上扩展时的平滑体验
        if (isDragging && scrollContainerRef.current) {
          scrollContainerRef.current.scrollLeft -= offsetX // offsetX 是负数，减去负数等于加上正数
          scrollContainerRef.current.scrollTop -= offsetY
        }
        
        // 重新计算边界（移动后）
        minX = Infinity
        minY = Infinity
        maxX = -Infinity
        maxY = -Infinity
        objects.forEach((obj) => {
          const pieceData = obj.get("pieceData")
          if (pieceData) {
            const bounds = obj.getBoundingRect()
            minX = Math.min(minX, bounds.left)
            minY = Math.min(minY, bounds.top)
            maxX = Math.max(maxX, bounds.left + bounds.width)
            maxY = Math.max(maxY, bounds.top + bounds.height)
          }
        })
      }
      
      // 计算需要的画布尺寸：画布边界与图片边界重合
      // 画布从(0,0)开始，到最右边和最下边的图片边界
      // 注意：图片已经移动到0位置，所以 minX 和 minY 应该是 0 或接近 0
      // maxX 和 maxY 就是图片的实际边界
      
      // 画布宽度：从0到最右边的图片边界（确保包含所有图片）
      // 画布高度：从0到最下边的图片边界（确保包含所有图片）
      requiredWidth = Math.max(minWidth, maxX)
      requiredHeight = Math.max(minHeight, maxY)

      // 更新画布尺寸
      canvas.setWidth(requiredWidth)
      canvas.setHeight(requiredHeight)
      
      // 更新canvas wrapper的尺寸
      const canvasWrapper = canvasRef.current?.parentElement
      if (canvasWrapper) {
        canvasWrapper.style.width = `${requiredWidth}px`
        canvasWrapper.style.height = `${requiredHeight}px`
      }

      // 立即更新网格背景层的尺寸，确保在移动端也能立即响应
      // 计算容器宽度和网格高度
      const parentPadding = 6 * 2 // 父容器左右各 6px padding
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      const availableWidth = canvasContainer?.parentElement?.clientWidth || requiredWidth
      const containerWidth = Math.max(availableWidth - parentPadding, requiredWidth)
      const gridHeight = Math.max(minHeight, requiredHeight)
      
      if (gridBackgroundRef.current) {
        gridBackgroundRef.current.style.width = `${containerWidth}px`
        gridBackgroundRef.current.style.height = `${gridHeight}px`
      }

      // 更新画布容器的尺寸，使其能够包含整个画布
      // 不限制比例时，画布容器应该铺满可见区域，但内容可以超出
      // 使用 requestAnimationFrame 确保在正确的时机更新
      requestAnimationFrame(() => {
        const canvasContainer = document.querySelector('.puzzle-canvas-container')
        if (canvasContainer) {
          // 不限制比例时，画布容器应该铺满可见区域（减去 padding），但最小尺寸要能包含所有内容
          // 这样初始时铺满屏幕，当内容超出时可以扩展
          const parentPadding = 6 * 2 // 父容器左右各 6px padding
          const availableWidth = canvasContainer.parentElement?.clientWidth || requiredWidth
          const containerWidth = Math.max(availableWidth - parentPadding, requiredWidth)
          
          canvasContainer.style.setProperty('width', `${containerWidth}px`, 'important')
          canvasContainer.style.setProperty('height', '100%', 'important')
          canvasContainer.style.setProperty('min-width', `${Math.max(minWidth, requiredWidth)}px`, 'important')
          canvasContainer.style.setProperty('min-height', `${Math.max(minHeight, requiredHeight)}px`, 'important')
          canvasContainer.style.setProperty('max-width', 'none', 'important')
          canvasContainer.style.setProperty('max-height', 'none', 'important')
          // 改为 overflow: visible，确保图片不被裁剪，让外层容器处理滚动
          canvasContainer.style.setProperty('overflow', 'visible', 'important')
          // 确保容器能够正确显示
          canvasContainer.style.setProperty('display', 'block', 'important')
          // 确保容器不会被 flex 布局收缩
          canvasContainer.style.setProperty('flex-shrink', '0', 'important')
          // 强制浏览器重新计算布局
          canvasContainer.offsetHeight
          
          // 强制浏览器重新计算容器布局
          canvasContainer.offsetHeight
          
          // 确保外层滚动容器能够识别内容大小
          const scrollContainer = canvasContainer.parentElement
          if (scrollContainer) {
            // 触发滚动容器重新计算内容大小
            scrollContainer.scrollTop = scrollContainer.scrollTop
          }
          
          // 通过 CSS 自定义属性同步网格背景层的尺寸
          const gridHeight = Math.max(minHeight, requiredHeight)
          canvasContainer.style.setProperty('--canvas-width', `${containerWidth}px`)
          canvasContainer.style.setProperty('--canvas-height', `${gridHeight}px`)
          
          // 直接更新网格背景层的尺寸，确保在移动端也能正确显示
          if (gridBackgroundRef.current) {
            gridBackgroundRef.current.style.width = `${containerWidth}px`
            gridBackgroundRef.current.style.height = `${gridHeight}px`
          }
        }
      })

      // 更新canvas元素的CSS尺寸
      if (canvas.lowerCanvasEl) {
        canvas.lowerCanvasEl.style.width = `${requiredWidth}px`
        canvas.lowerCanvasEl.style.height = `${requiredHeight}px`
      }
      if (canvas.upperCanvasEl) {
        canvas.upperCanvasEl.style.width = `${requiredWidth}px`
        canvas.upperCanvasEl.style.height = `${requiredHeight}px`
      }

      canvas.renderAll()
    }

    // 将函数保存到 ref 中，以便在自动排列后调用（不限制比例模式）
    updateCanvasSizeRef.current = updateCanvasSize

    // 初始更新 - 延迟一下确保 canvas 完全初始化
    const timer = setTimeout(() => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }, 100)

    // 监听对象变化事件
    const handleObjectModified = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }

    // 监听对象移动事件，实现拖拽时实时扩展画布
    const handleObjectMoving = (e) => {
      if (!canvas || !canvas.lowerCanvasEl || !canvas.upperCanvasEl) return
      
      // 使用 requestAnimationFrame 进行节流，避免计算过于频繁
      requestAnimationFrame(() => {
        // 获取当前拖动对象的边界
        const obj = e.target
        if (!obj) return
        
        // 简单检查当前对象是否超出当前画布边界
        obj.setCoords()
        const bounds = obj.getBoundingRect()
        
        // 获取当前画布尺寸 - 使用 getWidth/getHeight 确保获取最新值
        const currentWidth = canvas.width || canvas.getWidth()
        const currentHeight = canvas.height || canvas.getHeight()
        
        // 检查是否超出边界（缓冲设为 0，只要接近边缘就扩展）
        const padding = 0
        const isOutOfBound = 
          bounds.left < padding || 
          bounds.top < padding || 
          (bounds.left + bounds.width) > (currentWidth - padding) || 
          (bounds.top + bounds.height) > (currentHeight - padding)
        
        if (isOutOfBound) {
          updateCanvasSize(true)
        }
      })
    }

    // 监听对象移动结束事件，确保拖拽到边缘时立即更新画布尺寸
    const handleObjectMoved = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        // 使用 requestAnimationFrame 确保在下一帧更新，避免频繁更新
        requestAnimationFrame(() => {
          updateCanvasSize()
        })
      }
    }

    const handleObjectAdded = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        // 使用 requestAnimationFrame 和延迟确保图片已完全渲染和坐标已更新
        requestAnimationFrame(() => {
          setTimeout(() => {
        updateCanvasSize()
          }, 50)
        })
      }
    }

    const handleObjectRemoved = () => {
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        updateCanvasSize()
      }
    }

    // 监听自动排列完成事件
    const handleImagesArranged = () => {
      // 自动排列完成后，更新画布尺寸
      if (canvas && canvas.lowerCanvasEl && canvas.upperCanvasEl) {
        // 延迟一下，确保图片位置已经更新完成
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setTimeout(() => {
              // 再次强制更新所有对象的坐标
              const objects = canvas.getObjects().filter(obj => {
                const pieceData = obj.get("pieceData")
                return pieceData && pieceData.imageId
              })
              objects.forEach((obj) => {
                obj.setCoords()
              })
              canvas.renderAll()
              
              // 然后更新画布尺寸
              updateCanvasSize()
            }, 200) // 增加延迟时间
          })
        })
      }
    }

    canvas.on('object:moving', handleObjectMoving)
    canvas.on('object:modified', handleObjectModified)
    canvas.on('object:moved', handleObjectMoved)
    canvas.on('object:added', handleObjectAdded)
    canvas.on('object:removed', handleObjectRemoved)
    canvas.on('images:arranged', handleImagesArranged)

    return () => {
      clearTimeout(timer)
      canvas.off('object:moving', handleObjectMoving)
      canvas.off('object:modified', handleObjectModified)
      canvas.off('object:moved', handleObjectMoved)
      canvas.off('object:added', handleObjectAdded)
      canvas.off('object:removed', handleObjectRemoved)
      canvas.off('images:arranged', handleImagesArranged)
    }
  }, [unrestrictedRatio, getCanvasSize, aspectRatio, forceReloadImages, isCanvasReady])

  // 使用画布初始化和管理 Hook
  useCanvas({
    canvasRef,
    fabricCanvasRef,
    getCanvasSize,
    backgroundColor,
    previewMode,
    calculateScale,
    setScale,
    setSelectedImageId,
    positionedPiecesRef,
    loadedImagesRef,
    magneticSnapParamsRef,
    calculateMagneticSnap,
    imageSpacingRef,
    applySpacingConstraint,
  })

  // 使用背景图片管理 Hook（在 canvas 初始化后执行）
  const { backgroundImageRef: bgImageRef } = useBackgroundImage({
    fabricCanvasRef,
    getCanvasSize,
    backgroundImage,
    backgroundColor,
    backgroundImageScale,
    backgroundImageOpacity,
    aspectRatio: currentAspectRatio,
  })
  // 同步 backgroundImageRef
  useEffect(() => {
    backgroundImageRef.current = bgImageRef.current
  }, [bgImageRef])

  // 当自动排列参数变化时，如果启用了自动排列，重新排列图片
  useEffect(() => {
    if (!autoArrange) return
    
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    // 延迟一下，确保画布已完全渲染
    const timer = setTimeout(() => {
      if (canvas && arrangeImagesInGrid) {
        // 直接传递 updateCanvasSize 回调函数
        arrangeImagesInGrid(canvas, getCanvasSize, positionedPiecesRef, loadedImagesRef, updateCanvasSizeRef.current)
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [autoArrange, columns, imageSpacing, arrangeImagesInGrid, getCanvasSize])

  // 使用图片管理 Hook（在 canvas 初始化后执行）
  const { updateImage } = useImageManagement({
    fabricCanvasRef,
    images,
    forceReloadImages,
    generatePiecesFromImages,
    previewMode,
    getCanvasSize,
    onImageDoubleClick,
    positionedPiecesRef,
    loadedImagesRef,
    arrangeImagesInGrid,
  })

  // 导出高分辨率图片的方法
  const exportHighResImageCallback = useCallback((multiplier = exportResolution, mode = downloadMode) => {
    return exportHighResImage({
      canvas: fabricCanvasRef.current,
      getCanvasSize,
      backgroundImageRef: backgroundImageRef,
      backgroundImageScale,
      backgroundImageOpacity,
      multiplier,
      downloadMode: mode,
    })
  }, [exportResolution, downloadMode, getCanvasSize, backgroundImageScale, backgroundImageOpacity])

  // 处理下载
  const handleDownload = useCallback(() => {
    if (onDownload) {
      const dataUrl = exportHighResImageCallback()
      if (dataUrl) {
        onDownload(dataUrl)
      }
    }
  }, [onDownload, exportHighResImageCallback])

  // 清除选中状态
  const handleClearSelection = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (canvas) {
      canvas.discardActiveObject()
      canvas.renderAll()
    }
    setSelectedImageId(null)
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      exportHighResImage: exportHighResImageCallback,
      updateImage,
      selectedImageId,
      clearSelection: handleClearSelection,
    }),
    [exportHighResImageCallback, updateImage, selectedImageId, handleClearSelection],
  )

  // 渲染拼图画布组件
  return (
    <div className="w-full h-full flex flex-col overflow-hidden relative">
      {/* 画布工具栏 */}
      {!previewMode && images.length > 0 && (
        <div className="absolute top-0 right-0 z-50" style={{ marginRight: '80px' }}>
          <div className="inline-flex items-center justify-end px-2 sm:px-3 py-2.5 border-b border-gray-200/50 dark:border-gray-700/50 bg-white/50 dark:bg-[#0a0a0a]/50 backdrop-blur-sm gap-2 transition-colors">
            <div className="flex items-center gap-2 flex-wrap flex-shrink-0 w-auto">
            {/* 清晰度选择器 */}
            {onExportResolutionChange && (
              <select
                value={exportResolution}
                onChange={(e) => onExportResolutionChange(Number(e.target.value))}
                className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#111111] text-gray-900 dark:text-gray-100 hover:border-green-400 dark:hover:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all flex-shrink-0 shadow-sm hover:shadow-md"
                title="选择导出清晰度"
              >
                <option value={1}>标准 (1x)</option>
                <option value={2}>高清 (2x)</option>
                <option value={4}>超高清 (4x)</option>
                <option value={6}>极高清 (6x)</option>
                <option value={8}>打印级 (8x)</option>
              </select>
            )}
            {/* 下载按钮 */}
            {onDownload && (
              <button
                onClick={handleDownload}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold rounded-lg flex-shrink-0 transform hover:scale-105 active:scale-95"
              >
                <Download size={16} className="flex-shrink-0" />
                <span className="hidden sm:inline">下载高清作品</span>
                <span className="sm:hidden">下载</span>
              </button>
            )}
            </div>
          </div>
        </div>
      )}
      {/* 支持缩放的画布容器 - 全屏显示，确保严格按比例缩放 */}
      {/* 去除所有 padding，边距已在 useCanvasSize 中精确计算 */}
      <div 
        ref={scrollContainerRef}
        className={`flex-1 bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-[#0a0a0a] dark:via-[#111111] dark:to-[#0a0a0a] relative transition-colors ${
          unrestrictedRatio ? 'overflow-auto scrollbar-hide' : 'overflow-auto flex items-center justify-center'
        }`}
        style={{ 
          zIndex: 10,
          // 确保滚动容器能够正确显示内容
          position: 'relative',
          // 当不限制比例时，确保容器能够正确滚动
          minHeight: unrestrictedRatio ? '0' : 'auto',
          // 确保滚动容器能够识别内容大小
          width: '100%',
          height: '100%',
          // 父容器的 padding，确保画布上的图片不被遮挡
          padding: '6px',
          margin: '0',
          // 不限制比例时，隐藏滚动条但保持滚动功能
          ...(unrestrictedRatio ? {
            scrollbarWidth: 'none', // Firefox
            msOverflowStyle: 'none', // IE and Edge
          } : {}),
        }}
      >
        <div
          className={`puzzle-canvas-container shadow-2xl transition-all ${
            unrestrictedRatio ? 'overflow-visible' : 'overflow-visible'
          }`}
          style={{
            // 使用精确计算的画布尺寸，直接设置宽度和高度
            // getCanvasSize() 已经根据 aspectRatio 和可用空间计算了精确尺寸（已考虑父容器 padding）
            // 当 unrestrictedRatio 为 true 时，画布使用计算出的尺寸，确保不超出父容器
            // 固定比例时，画布也会根据图片内容动态调整，并支持滚动
            // 注意：尺寸会通过 JavaScript 动态更新，这里设置初始值
            width: `${getCanvasSize().width}px`,
            height: unrestrictedRatio ? `${getCanvasSize().height}px` : `${getCanvasSize().height}px`,
            minWidth: `${getCanvasSize().width}px`,
            minHeight: `${getCanvasSize().height}px`,
            maxWidth: unrestrictedRatio ? `${getCanvasSize().width}px` : 'none',
            maxHeight: unrestrictedRatio ? `${getCanvasSize().height}px` : 'none',
            position: "relative",
            transformOrigin: "center",
            transition: unrestrictedRatio ? "none" : "width 0.3s ease, height 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease",
            boxSizing: "border-box",
            margin: unrestrictedRatio ? "0" : "auto",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            zIndex: 20,
            pointerEvents: "auto",
            touchAction: "auto",
            // 确保画布容器不会被 flex 布局收缩
            flexShrink: 0,
            // 设置 CSS 变量初始值，供网格背景层使用
            '--canvas-width': `${getCanvasSize().width}px`,
            '--canvas-height': `${getCanvasSize().height}px`,
          }}
        >
          {/* 网格背景层 - 响应主题变化 */}
          <div 
            ref={gridBackgroundRef}
            className="grid-background-layer absolute pointer-events-none"
            style={{
              top: 0,
              left: 0,
              width: 'var(--canvas-width, 100%)',
              height: 'var(--canvas-height, 100%)',
              zIndex: 10,
              backgroundImage: themeMode === 'dark'
                ? `linear-gradient(45deg, rgba(100, 116, 139, 0.08) 25%, transparent 25%),
                   linear-gradient(-45deg, rgba(100, 116, 139, 0.08) 25%, transparent 25%),
                   linear-gradient(45deg, transparent 75%, rgba(100, 116, 139, 0.08) 75%),
                   linear-gradient(-45deg, transparent 75%, rgba(100, 116, 139, 0.08) 75%)`
                : `linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
                   linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
                   linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
                   linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)`,
              backgroundColor: themeMode === 'dark' ? '#1a1a1a' : '#ffffff',
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              transition: 'background-color 0.3s ease, background-image 0.3s ease',
            }}
          />
          <canvas
            ref={canvasRef}
            className="block"
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              position: "relative",
              zIndex: 30,
              pointerEvents: "auto",
              touchAction: "none",
            }}
          />
          {/* 浮动提示信息 - 放在画布容器顶部 */}
          <CanvasTip show={showTip} onClose={() => setShowTip(false)} previewMode={previewMode} />
        </div>
      </div>
    </div>
  )
}

export default React.forwardRef(PuzzleCanvas)
