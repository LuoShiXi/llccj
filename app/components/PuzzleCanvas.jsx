"use client"

// 导入必要的 React 钩子、UI 组件和图标
import React, { useState, useRef, useEffect, useCallback, useImperativeHandle, useMemo } from "react"

// 导入自定义 Hooks
import { useCanvasSize } from "../hooks/useCanvasSize"
import { useAutoScale } from "../hooks/useAutoScale"
import { useMagneticSnap } from "../hooks/useMagneticSnap"
import { useImageSpacing } from "../hooks/useImageSpacing"
import { useBackgroundImage } from "../hooks/useBackgroundImage"
import { usePuzzlePieces } from "../hooks/usePuzzlePieces"
import { useImageManagement } from "../hooks/useImageManagement"
import { useCanvas } from "../hooks/useCanvas"
import { useCanvasSizeManager } from "../hooks/useCanvasSizeManager"
import { useAspectRatioHandler } from "../hooks/useAspectRatioHandler"
import { useBorder } from "../hooks/useBorder"
import { loadFabric, getFabric } from "../utils/fabricLoader"

// 导入工具函数
import { exportHighResImage } from "../utils/canvasUtils"

// 导入子组件
import CanvasTip from "../components/CanvasTip"
import GridBackground from "../components/GridBackground"
import PuzzleCanvasToolbar from "../components/PuzzleCanvasToolbar"

/**
 * 画布尺寸显示组件 - 显示实际的画布尺寸
 */
function CanvasSizeDisplay({ fabricCanvasRef, getCanvasSize }) {
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 })
  const rafIdRef = useRef(null)
  const lastSizeRef = useRef({ width: 0, height: 0 })

  useEffect(() => {
    const updateSize = () => {
      // 从 fabric canvas 获取实际尺寸
      const canvas = fabricCanvasRef.current
      let newSize = { width: 0, height: 0 }

      if (canvas && (canvas.width || canvas.getWidth) && (canvas.height || canvas.getHeight)) {
        // 显示实际画布尺寸（显示尺寸，不是导出尺寸）
        const actualWidth = canvas.width || canvas.getWidth() || 0
        const actualHeight = canvas.height || canvas.getHeight() || 0
        if (actualWidth > 0 && actualHeight > 0) {
          newSize = { width: actualWidth, height: actualHeight }
        } else {
          // 如果 canvas 还没初始化，使用计算值
          newSize = getCanvasSize()
        }
      } else {
        // 如果 canvas 还没初始化，使用计算值
        newSize = getCanvasSize()
      }

      // 只有当尺寸真正变化时才更新状态
      if (newSize.width !== lastSizeRef.current.width || newSize.height !== lastSizeRef.current.height) {
        lastSizeRef.current = newSize
        setDisplaySize(newSize)
      }
    }

    const scheduleUpdate = () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
      }
      rafIdRef.current = requestAnimationFrame(updateSize)
    }

    // 初始更新
    updateSize()

    // 使用 ResizeObserver 监听画布尺寸变化，而不是定时器
    const canvas = fabricCanvasRef.current
    let resizeObserver = null

    if (canvas && canvas.lowerCanvasEl) {
      resizeObserver = new ResizeObserver(() => {
        scheduleUpdate()
      })
      resizeObserver.observe(canvas.lowerCanvasEl)
    }

    // 监听画布对象变化事件
    if (canvas) {
      canvas.on('after:render', scheduleUpdate)
    }

    // 作为后备，使用较长的间隔定期检查（仅在 ResizeObserver 不可用时）
    const fallbackInterval = setInterval(updateSize, 1000)

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
      }
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
      if (canvas) {
        canvas.off('after:render', scheduleUpdate)
      }
      clearInterval(fallbackInterval)
    }
  }, [fabricCanvasRef, getCanvasSize])

  return `${displaySize.width} × ${displaySize.height} px`
}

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
 * @param {number} props.rows - 自动排列时的行数，默认为 null（自动计算）
 * @param {string} props.backgroundColor - 背景颜色值（RGB格式或"transparent"）
 * @param {string} props.backgroundImage - 背景图片URL（固定比例填充画布）
 * @param {number} props.backgroundImageScale - 背景图片缩放比例（0.1-3.0，默认1.0）
 * @param {number} props.backgroundImageOpacity - 背景图片透明度（0-1，默认1.0）
 * @param {Function} props.onDownload - 下载图片的回调函数
 * @param {Array} props.selectedImageUrls - 选中的图片URL数组
 * @param {Function} props.onDeleteImage - 删除图片的回调函数 (imageUrl)
 * @param {Function} props.onImageUpload - 上传图片的回调函数
 * @param {React.RefObject} props.fileInputRef - 文件输入框的引用
 * @param {Function} props.onImagesExceedLimit - 当图片超出行列限制时的回调函数 (imageUrls: string[])
 * @param {number} props.exportResolution - 导出清晰度倍数（1, 2, 4, 6等）
 * @param {Function} props.onExportResolutionChange - 清晰度改变回调函数
 * @param {string} props.downloadMode - 下载方式：'canvas' | 'content'
 * @param {number} props.totalImageCount - 所有上传的图片总数（用于限制上传）
 * @param {number} props.borderWidth - 边框大小（0-50px）
 * @param {string} props.borderColor - 边框颜色
 * @param {string} props.borderPosition - 边框位置：'canvas' | 'content' - 画布边界 | 图片区域边界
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
  rows = null,
  backgroundColor = "transparent",
  backgroundImage = null,
  backgroundImageScale = 1.0,
  backgroundImageOpacity = 1.0,
  onDownload,
  onDeleteImage: _onDeleteImage,
  onImageUpload: _onImageUpload,
  fileInputRef: _fileInputRef,
  onImagesExceedLimit: _onImagesExceedLimit,
  exportResolution = 2, // 默认2x原图
  onExportResolutionChange,
  downloadMode = 'canvas',
  borderWidth = 0,
  borderColor = '#d1d5db', // 默认浅灰色
  borderPosition = 'content', // 边框位置：'canvas' | 'content'
  aspectRatio = "1:1",
  onAspectRatioChange: _onAspectRatioChange,
  aspectRatioOptions: _aspectRatioOptions = [],
  unrestrictedRatio = false,
  disableImageSelection = false, // 是否禁用图片选择（当图库展开时）
  onSelectionChange, // (selection: { type: string, style?: object } | null) => void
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
  // 容器引用
  const containerRef = useRef(null)
  // 网格背景层引用
  const gridBackgroundRef = useRef(null)
  // 移动端检测
  const [isMobile, setIsMobile] = useState(false)
  // 当前选中的图片ID（用于显示操作面板）
  const [selectedImageId, setSelectedImageId] = useState(null)
  // 提示信息显示状态
  const [showTip, setShowTip] = useState(true)

  // 跟踪 canvas 是否已完全初始化
  const [isCanvasReady, setIsCanvasReady] = useState(false)

  // 跟踪组件是否已在客户端挂载（用于避免 hydration mismatch）
  const [isMounted, setIsMounted] = useState(false)

  // 客户端状态：用于存储容器的实际尺寸（SSR 时使用默认值）
  // 重要：SSR 和客户端初始渲染必须使用相同的默认值，避免 hydration mismatch
  const [containerSize, setContainerSize] = useState({
    width: 1000,
    height: 800
  })

  // 标记组件已在客户端挂载（用于避免 hydration mismatch）
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // 检测移动端设备
  useEffect(() => {
    if (typeof window === 'undefined') return

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // 客户端 hydration 后更新容器尺寸
  useEffect(() => {
    if (typeof window === 'undefined') return

    const updateContainerSize = () => {
      // 优先使用容器的实际尺寸
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        if (rect.width > 0 && rect.height > 0) {
          setContainerSize({
            width: rect.width,
            height: rect.height,
          })
          return
        }
      }
      // 如果容器还没有准备好，使用窗口尺寸作为后备
      setContainerSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    // 立即更新一次（使用窗口尺寸作为初始值）
    updateContainerSize()

    // 立即设置 ResizeObserver，无需延迟
    let resizeObserver = null
    // 使用 ResizeObserver 监听容器尺寸变化
    if (containerRef.current && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        updateContainerSize()
      })
      resizeObserver.observe(containerRef.current)
    }

    // 同时监听窗口大小变化（作为后备）
    window.addEventListener('resize', updateContainerSize)

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
      window.removeEventListener('resize', updateContainerSize)
    }
  }, [])

  // 在组件挂载时预加载 fabric.js（按需加载）
  useEffect(() => {
    loadFabric()
      .catch((error) => {
        console.error('Failed to load fabric.js:', error)
      })
  }, [])

  // 使用更高效的方式检查 canvas 是否已初始化
  useEffect(() => {
    if (fabricCanvasRef.current) {
      setIsCanvasReady(true)
      return
    }

    // 使用 requestAnimationFrame 替代 setInterval，更高效
    let rafId = null
    const checkReady = () => {
      if (fabricCanvasRef.current) {
        setIsCanvasReady(true)
      } else {
        rafId = requestAnimationFrame(checkReady)
      }
    }
    rafId = requestAnimationFrame(checkReady)

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
      }
    }
  }, [])

  // 使用自定义 Hooks
  // aspectRatio 现在从 props 传入

  // 使用 props 中的 aspectRatio，如果没有则使用默认值
  const currentAspectRatio = aspectRatio || "1:1"

  // 包装 getCanvasSize，完全基于实际剩余空间计算
  // 核心思路：直接使用 containerRef 的实际尺寸，这个容器就是除去其他界面元素后的剩余空间
  // 预留一小部分边距（20px）避免画布紧贴边缘
  const getCanvasSize = useMemo(() => {
    return (ratio) => {
      // 获取容器实际尺寸
      if (!containerRef.current) {
        // 如果容器还未挂载，返回默认尺寸
        return {
          width: unrestrictedRatio ? 800 : 800,
          height: unrestrictedRatio ? 600 : 600,
        }
      }

      // 强制触发布局重排，确保获取到最新的容器尺寸
      void containerRef.current.offsetWidth
      void containerRef.current.offsetHeight

      // 直接获取容器的实际尺寸 - 这就是剩余空间
      const rect = containerRef.current.getBoundingClientRect()
      let containerWidth = rect.width
      let containerHeight = rect.height

      // 如果获取失败，使用 containerSize 状态作为后备
      if (containerWidth <= 0 || containerHeight <= 0) {
        containerWidth = containerSize.width
        containerHeight = containerSize.height
      }

      if (unrestrictedRatio) {
        // 不限制比例模式：返回实际容器尺寸（不预留边距）
        return {
          width: Math.max(200, Math.floor(containerWidth)),
          height: Math.max(200, Math.floor(containerHeight)),
        }
      }

      // 固定比例模式：基于实际剩余空间计算，预留边距
      // 预留边距，避免画布紧贴边缘（每边 20px）
      const margin = 20
      const availableWidth = Math.max(200, Math.floor(containerWidth - margin * 2))
      const availableHeight = Math.max(200, Math.floor(containerHeight - margin * 2))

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
        case "16:10":
          ratioW = 16
          ratioH = 10
          break
        case "3:2":
          ratioW = 3
          ratioH = 2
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
        // 如果比例偏差过大，重新调整高度以保持比例
        canvasHeight = Math.floor((canvasWidth * ratioH) / ratioW)
      }

      return {
        width: canvasWidth,
        height: canvasHeight,
      }
    }
  }, [aspectRatio, unrestrictedRatio, containerSize, isMounted])

  const { scale: _scale, setScale, calculateScale } = useAutoScale(getCanvasSize)
  const { calculateMagneticSnap, magneticSnapParamsRef } = useMagneticSnap(magneticSnapEnabled, magneticSnapDistance)

  const { imageSpacingRef, applySpacingConstraint, arrangeImagesInGrid } = useImageSpacing(imageSpacing, autoArrange, columns, rows, _onImagesExceedLimit)
  const { generatePiecesFromImages } = usePuzzlePieces({
    images,
    maxImages,
    getCanvasSize,
    positionedPiecesRef,
  })

  // 使用画布尺寸管理 Hook（需要在 useAspectRatioHandler 之前调用，以获取 updateCanvasSizeRef）
  const { updateCanvasSizeRef } = useCanvasSizeManager({
    fabricCanvasRef,
    canvasRef,
    gridBackgroundRef,
    getCanvasSize,
    aspectRatio,
    unrestrictedRatio,
    forceReloadImages,
    isCanvasReady,
    borderWidth, // 传递边框大小，当 > 0 时禁止画布扩展
    positionedPiecesRef, // 传递位置信息引用，用于同步状态
    loadedImagesRef, // 传递已加载图片引用，用于同步状态
  })

  // 使用画布比例变化处理 Hook
  useAspectRatioHandler({
    fabricCanvasRef,
    aspectRatio,
    getCanvasSize,
    setScale,
    calculateScale,
    positionedPiecesRef,
    loadedImagesRef,
    setForceReloadImages,
    canvasRef,
    gridBackgroundRef,
    updateCanvasSizeRef, // 传递 updateCanvasSizeRef，用于更新容器和网格背景
  })

  // 使用画布初始化和管理 Hook
  useCanvas({
    canvasRef,
    fabricCanvasRef,
    getCanvasSize,
    backgroundColor,
    previewMode: previewMode || disableImageSelection, // 当禁用图片选择时，使用预览模式
    calculateScale,
    setScale,
    setSelectedImageId,
    positionedPiecesRef,
    loadedImagesRef,
    magneticSnapParamsRef,
    calculateMagneticSnap,
    imageSpacingRef,
    applySpacingConstraint,
    borderWidth, // 传递边框大小，当 > 0 时限制图片不能超出画布边界减去边框宽度
    unrestrictedRatio, // 传递是否不限制比例
    disableImageSelection, // 传递是否禁用图片选择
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

  // 使用边框管理 Hook
  useBorder({
    fabricCanvasRef,
    borderWidth,
    borderColor,
    borderPosition, // 使用borderPosition而不是downloadMode
    images,
    isCanvasReady,
    unrestrictedRatio, // 传递是否不限制比例
  })


  // 当自动排列参数变化时，如果启用了自动排列，重新排列图片
  useEffect(() => {
    if (!autoArrange) return

    const canvas = fabricCanvasRef.current
    if (!canvas) return

    // 延迟一下，确保画布已完全渲染
    const timer = setTimeout(() => {
      if (canvas && arrangeImagesInGrid) {
        // 直接传递 updateCanvasSize 回调函数
        // arrangeImagesInGrid 内部使用 ref，所以不需要在依赖项中
        arrangeImagesInGrid(canvas, getCanvasSize, positionedPiecesRef, loadedImagesRef, updateCanvasSizeRef.current)
      }
    }, 100)

    return () => clearTimeout(timer)
    // 注意：arrangeImagesInGrid 不在依赖项中，因为它内部使用 ref 来获取最新的 columns/rows 值
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoArrange, columns, rows, imageSpacing, getCanvasSize])

  // 当图片列表变化时，如果启用了自动排列，重新排列图片（按照图片索引从小到大）
  useEffect(() => {
    if (!autoArrange) return

    const canvas = fabricCanvasRef.current
    if (!canvas) return

    // 延迟一下，确保图片已加载完成
    const timer = setTimeout(() => {
      if (canvas && arrangeImagesInGrid) {
        // 重新排列图片，确保按照图片索引从小到大排列
        arrangeImagesInGrid(canvas, getCanvasSize, positionedPiecesRef, loadedImagesRef, updateCanvasSizeRef.current)
      }
    }, 200)

    return () => clearTimeout(timer)
    // 注意：arrangeImagesInGrid 不在依赖项中，因为它内部使用 ref 来获取最新的 columns/rows 值
    // images 数组变化时触发重新排列
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images, autoArrange])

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
    unrestrictedRatio,
  })


  // 添加文字
  const addText = useCallback(async (text = "双击编辑文字") => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    // 尝试获取 fabric 对象，如果还没加载则尝试加载
    let fabric = getFabric()
    if (!fabric) {
      try {
        fabric = await loadFabric()
      } catch (error) {
        console.error('Failed to load Fabric.js:', error)
        return
      }
    }

    if (!fabric) {
      console.warn('Fabric.js not loaded yet, trying window.fabric')
      fabric = window.fabric
    }

    if (!fabric) {
      console.error('Fabric.js failed to load entirely')
      return
    }

    console.log('Fabric object:', fabric)

    // Fabric v6 中 IText 是一个类
    // 尝试不同的可能名称
    const TextClass = fabric.IText || fabric.iText || (fabric.default && (fabric.default.IText || fabric.default.iText))
    if (!TextClass) {
      console.error('IText not found in fabric module', fabric)
      return
    }

    const textObj = new TextClass(text, {
      left: canvas.width / 2,
      top: canvas.height / 2,
      fontFamily: 'arial',
      fill: '#000000',
      fontSize: 40,
      originX: 'center',
      originY: 'center',
      selectable: true,
      hasControls: true,
      // @ts-ignore
      objectType: 'text' // 自定义标记
    })

    canvas.add(textObj)
    canvas.setActiveObject(textObj)
    canvas.renderAll()

    // 触发选择更新
    if (selectedImageId) setSelectedImageId(null)
  }, [selectedImageId])

  // 删除当前选中的对象
  const deleteActiveObject = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    const activeObject = canvas.getActiveObject()
    if (!activeObject) return

    canvas.remove(activeObject)
    canvas.discardActiveObject()
    canvas.renderAll()

    // 触发空状态更新
    if (onSelectionChange) onSelectionChange(null)
  }, [onSelectionChange])

  // 监听选择变化
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    const handleSelection = () => {
      const activeObject = canvas.getActiveObject()

      if (!activeObject) {
        if (onSelectionChange) onSelectionChange(null)
        return
      }

      const objectType = activeObject.type
      const customType = activeObject.objectType || (activeObject.get ? activeObject.get('objectType') : null)
      const isText = objectType === 'i-text' || objectType === 'text' ||
        customType === 'text' ||
        (activeObject.isType && (activeObject.isType('i-text') || activeObject.isType('text'))) ||
        objectType?.toLowerCase().includes('text')

      console.log('Selected object:', { type: objectType, customType: customType, isText, activeObject: activeObject })

      if (isText) {
        console.log('Detected as text object')
        if (onSelectionChange) {
          onSelectionChange({
            type: 'text',
            style: {
              fill: activeObject.get ? activeObject.get('fill') : (activeObject.fill || '#000000'),
              fontSize: activeObject.get ? activeObject.get('fontSize') : (activeObject.fontSize || 40),
              fontFamily: activeObject.get ? activeObject.get('fontFamily') : (activeObject.fontFamily || 'arial'),
              fontWeight: activeObject.get ? activeObject.get('fontWeight') : (activeObject.fontWeight || 'normal'),
              fontStyle: activeObject.get ? activeObject.get('fontStyle') : (activeObject.fontStyle || 'normal')
            }
          })
        }
      } else {
        console.log('Detected as other object')
        // Image or other
        if (onSelectionChange) onSelectionChange({ type: 'other' })
      }
    }

    // 初始检查
    handleSelection()

    canvas.on('selection:created', handleSelection)
    canvas.on('selection:updated', handleSelection)
    canvas.on('selection:cleared', handleSelection)

    // 添加对象移动限制监听
    const handleObjectMoving = (e) => {
      const obj = e.target

      // 判断是否是文字对象
      const objectType = obj.type
      const customType = obj.objectType || (obj.get ? obj.get('objectType') : null)
      const isText = objectType === 'i-text' || objectType === 'text' ||
        customType === 'text' ||
        objectType?.toLowerCase().includes('text')

      // 只限制文字对象的移动范围
      if (isText) {
        // 获取画布尺寸
        const canvasWidth = canvas.width
        const canvasHeight = canvas.height

        // 计算对象边界
        const objWidth = obj.getScaledWidth()
        const objHeight = obj.getScaledHeight()
        const left = obj.left
        const top = obj.top

        // 获取对象当前的边界框（相对于画布坐标系）
        const rect = obj.getBoundingRect()

        // 限制左侧边界
        if (rect.left < 0) {
          obj.set('left', obj.left - rect.left)
        }

        // 限制上侧边界
        if (rect.top < 0) {
          obj.set('top', obj.top - rect.top)
        }

        // 限制右侧边界
        if (rect.left + rect.width > canvasWidth) {
          obj.set('left', obj.left - (rect.left + rect.width - canvasWidth))
        }

        // 限制下侧边界
        if (rect.top + rect.height > canvasHeight) {
          obj.set('top', obj.top - (rect.top + rect.height - canvasHeight))
        }
      }
    }

    canvas.on('object:moving', handleObjectMoving)

    return () => {
      canvas.off('selection:created', handleSelection)
      canvas.off('selection:updated', handleSelection)
      canvas.off('selection:cleared', handleSelection)
      canvas.off('object:moving', handleObjectMoving)
    }
  }, [onSelectionChange, isCanvasReady])

  // 更新当前选中对象的样式
  const updateActiveObjectStyle = useCallback((style) => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return

    const activeObject = canvas.getActiveObject()
    if (!activeObject) return

    const objectType = activeObject.type
    const customType = activeObject.get ? activeObject.get('objectType') : activeObject.objectType

    // 如果是文本对象
    if (objectType === 'i-text' || objectType === 'text' || customType === 'text') {
      if (style.fill) activeObject.set('fill', style.fill)
      if (style.fontSize) activeObject.set('fontSize', parseInt(style.fontSize))
      if (style.fontFamily) activeObject.set('fontFamily', style.fontFamily)
      if (style.fontWeight) activeObject.set('fontWeight', style.fontWeight)
      if (style.fontStyle) activeObject.set('fontStyle', style.fontStyle)

      canvas.renderAll()
    }
  }, [])

  // 导出高分辨率图片的方法（异步）
  const exportHighResImageCallback = useCallback(async (exportScale = exportResolution, mode = downloadMode) => {
    return await exportHighResImage({
      canvas: fabricCanvasRef.current,
      getCanvasSize,
      backgroundImageRef: backgroundImageRef,
      backgroundImageScale,
      backgroundImageOpacity,
      exportScale,
      downloadMode: mode,
      borderWidth,
      borderColor,
      borderPosition, // 传递边框位置
      unrestrictedRatio, // 传递是否不限制比例
    })
  }, [exportResolution, downloadMode, getCanvasSize, backgroundImageScale, backgroundImageOpacity, borderWidth, borderColor, borderPosition, unrestrictedRatio])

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
    if (onSelectionChange) onSelectionChange(null)
  }, [onSelectionChange])

  // 获取图片区域的最小尺寸
  const getContentBounds = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return { width: 0, height: 0 }

    const objects = canvas.getObjects()
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    let hasImages = false

    objects.forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        hasImages = true
        obj.setCoords()
        const bounds = obj.getBoundingRect()
        minX = Math.min(minX, bounds.left)
        minY = Math.min(minY, bounds.top)
        maxX = Math.max(maxX, bounds.left + bounds.width)
        maxY = Math.max(maxY, bounds.top + bounds.height)
      }
    })

    if (!hasImages) {
      return { width: 0, height: 0 }
    }

    return {
      width: Math.max(0, maxX - minX),
      height: Math.max(0, maxY - minY),
    }
  }, [])

  // 获取画布实际尺寸（从 fabric canvas 获取）
  const getActualCanvasSize = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (canvas && (canvas.width || canvas.getWidth) && (canvas.height || canvas.getHeight)) {
      const actualWidth = canvas.width || canvas.getWidth() || 0
      const actualHeight = canvas.height || canvas.getHeight() || 0
      if (actualWidth > 0 && actualHeight > 0) {
        return { width: actualWidth, height: actualHeight }
      }
    }
    // 如果 canvas 还没初始化，返回计算值作为后备
    return getCanvasSize()
  }, [fabricCanvasRef, getCanvasSize])

  // 获取所有图片的最大像素值
  const getMaxImagePixels = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return { width: 0, height: 0 }

    let maxWidth = 0
    let maxHeight = 0

    const objects = canvas.getObjects()
    for (const obj of objects) {
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        // 获取图片的原始像素尺寸
        // 尝试从 fabric 对象获取
        const originalWidth = obj.get('originalWidth')
        const originalHeight = obj.get('originalHeight')

        if (originalWidth && originalHeight) {
          maxWidth = Math.max(maxWidth, originalWidth)
          maxHeight = Math.max(maxHeight, originalHeight)
        } else {
          // 如果没有保存原始尺寸，尝试从图片元素获取
          const imgElement = obj.getElement()
          if (imgElement && imgElement.naturalWidth && imgElement.naturalHeight) {
            maxWidth = Math.max(maxWidth, imgElement.naturalWidth)
            maxHeight = Math.max(maxHeight, imgElement.naturalHeight)
          } else {
            // 最后尝试从缩放后的尺寸反推
            const currentWidth = obj.width || 0
            const currentHeight = obj.height || 0
            const scaleX = obj.scaleX || 1
            const scaleY = obj.scaleY || 1
            if (currentWidth && currentHeight) {
              const estimatedWidth = currentWidth / scaleX
              const estimatedHeight = currentHeight / scaleY
              maxWidth = Math.max(maxWidth, estimatedWidth)
              maxHeight = Math.max(maxHeight, estimatedHeight)
            }
          }
        }
      }
    }

    return { width: Math.ceil(maxWidth), height: Math.ceil(maxHeight) }
  }, [])

  // 获取画布上所有图片的位置信息（用于保存状态）
  const getCanvasState = useCallback(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return null

    const canvasSize = getCanvasSize()
    const centerX = canvasSize.width / 2
    const centerY = canvasSize.height / 2

    const objects = canvas.getObjects()
    const imageStates = []

    objects.forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData && pieceData.imageId) {
        obj.setCoords()
        // 计算相对于画布中心的偏移量（与 positionedPiecesRef 格式一致）
        const offsetX = obj.left - centerX
        const offsetY = obj.top - centerY

        // 保存所有图片状态参数
        imageStates.push({
          imageId: pieceData.imageId,
          imageUrl: pieceData.imageId, // imageId 实际上就是 URL
          offsetX: offsetX,
          offsetY: offsetY,
          scaleX: obj.scaleX || 1,
          scaleY: obj.scaleY || 1,
          angle: obj.angle || 0,
          opacity: obj.opacity !== undefined ? obj.opacity : 1,
          flipX: obj.flipX || false,
          flipY: obj.flipY || false,
          visible: obj.visible !== undefined ? obj.visible : true,
          // 保存原始尺寸（如果存在）
          originalWidth: obj.get('originalWidth'),
          originalHeight: obj.get('originalHeight'),
        })
      }
    })

    return imageStates
  }, [getCanvasSize])

  // 恢复画布状态（设置 positionedPiecesRef）
  const restoreCanvasState = useCallback((canvasState) => {
    if (!canvasState || !Array.isArray(canvasState)) return

    const canvas = fabricCanvasRef.current
    if (!canvas) return

    const canvasSize = getCanvasSize()
    const centerX = canvasSize.width / 2
    const centerY = canvasSize.height / 2

    // 将保存的状态转换为 positionedPiecesRef 格式
    const restoredPositions = {}
    canvasState.forEach((imageState) => {
      if (imageState.imageId) {
        restoredPositions[imageState.imageId] = {
          offsetX: imageState.offsetX,
          offsetY: imageState.offsetY,
          scaleX: imageState.scaleX !== undefined ? imageState.scaleX : 1,
          scaleY: imageState.scaleY !== undefined ? imageState.scaleY : 1,
          angle: imageState.angle || 0,
          opacity: imageState.opacity !== undefined ? imageState.opacity : 1,
          flipX: imageState.flipX || false,
          flipY: imageState.flipY || false,
          visible: imageState.visible !== undefined ? imageState.visible : true,
          originalWidth: imageState.originalWidth,
          originalHeight: imageState.originalHeight,
        }
      }
    })

    // 更新 positionedPiecesRef（完全替换，确保恢复的位置信息正确）
    positionedPiecesRef.current = {
      ...restoredPositions,
    }

    // 直接更新画布上现有图片的位置和状态（如果图片已经加载）
    const objects = canvas.getObjects()
    let hasUpdatedObjects = false

    objects.forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData && pieceData.imageId) {
        const restoredState = restoredPositions[pieceData.imageId]
        if (restoredState) {
          // 计算绝对位置（从偏移量）
          const newLeft = centerX + restoredState.offsetX
          const newTop = centerY + restoredState.offsetY

          // 更新对象的位置和状态
          obj.set({
            left: newLeft,
            top: newTop,
            scaleX: restoredState.scaleX,
            scaleY: restoredState.scaleY,
            angle: restoredState.angle,
            opacity: restoredState.opacity,
            flipX: restoredState.flipX,
            flipY: restoredState.flipY,
            visible: restoredState.visible,
          })

          // 如果有原始尺寸，也保存
          if (restoredState.originalWidth) {
            obj.set('originalWidth', restoredState.originalWidth)
          }
          if (restoredState.originalHeight) {
            obj.set('originalHeight', restoredState.originalHeight)
          }

          obj.setCoords()
          hasUpdatedObjects = true

          // 更新 loadedImagesRef
          if (loadedImagesRef.current[pieceData.imageId]) {
            loadedImagesRef.current[pieceData.imageId].left = newLeft
            loadedImagesRef.current[pieceData.imageId].top = newTop
            loadedImagesRef.current[pieceData.imageId].scaleX = restoredState.scaleX
            loadedImagesRef.current[pieceData.imageId].scaleY = restoredState.scaleY
            loadedImagesRef.current[pieceData.imageId].angle = restoredState.angle
          }
        }
      }
    })

    // 如果有更新对象，渲染画布
    if (hasUpdatedObjects) {
      canvas.renderAll()

      // 触发边框更新事件，确保边框位置正确
      // 延迟触发，确保对象位置已完全更新
      setTimeout(() => {
        if (canvas) {
          // 触发 object:modified 事件，让边框 hook 更新边框位置
          canvas.fire('object:modified', { target: null })
          canvas.renderAll()
        }
      }, 50)
    }

    // 触发图片重新加载以应用位置和状态（对于还未加载的图片）
    setForceReloadImages(prev => prev + 1)
  }, [getCanvasSize])

  // 设置 positionedPiecesRef 的方法（用于恢复快照时提前设置位置信息）
  const setPositionedPieces = useCallback((positions) => {
    if (positions && typeof positions === 'object') {
      // 完全替换，确保恢复的位置信息正确
      positionedPiecesRef.current = {
        ...positions,
      }
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      exportHighResImage: exportHighResImageCallback,
      updateImage,
      selectedImageId,
      clearSelection: handleClearSelection,
      getCanvasSize,
      getActualCanvasSize,
      getContentBounds,
      getMaxImagePixels,
      getCanvasState,
      restoreCanvasState,
      setPositionedPieces, // 暴露设置位置信息的方法
      fabricCanvasRef, // 暴露 fabricCanvasRef 以便外部检查画布状态
      addText,
      updateActiveObjectStyle,
      deleteActiveObject,
    }),
    [exportHighResImageCallback, updateImage, selectedImageId, handleClearSelection, getCanvasSize, getActualCanvasSize, getContentBounds, getMaxImagePixels, getCanvasState, restoreCanvasState, setPositionedPieces, deleteActiveObject],
  )

  // 渲染拼图画布组件
  return (
    <div className="w-full h-full flex flex-col overflow-hidden relative">
      {/* 支持缩放的画布容器 - 全屏显示，确保严格按比例缩放 */}
      {/* 去除所有 padding，边距已在 useCanvasSize 中精确计算 */}
      <div
        ref={containerRef}
        className={`flex-1 bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-[#0a0a0a] dark:via-[#111111] dark:to-[#0a0a0a] relative transition-colors ${unrestrictedRatio ? '' : 'overflow-hidden flex items-center justify-center'
          }`}
        style={{
          zIndex: 10,
          position: 'relative',
          minHeight: unrestrictedRatio ? '0' : 'auto',
          width: '100%',
          maxWidth: '100%',
          height: '100%',
          // 移除 padding，让容器直接使用全部剩余空间
          // 边距通过 getCanvasSize 中的 margin 计算来控制
          padding: '0',
          margin: '0',
          boxSizing: 'border-box',
          // 移动端：允许垂直滚动，但保持画布本身的交互
          // 这样可以在画布外的区域进行页面滚动
          touchAction: isMobile ? 'pan-y pinch-zoom' : 'auto',
          // 不限制比例时的样式
          ...(unrestrictedRatio ? {
            overflow: 'hidden',
            minWidth: 0,
            minHeight: 0,
            flexBasis: 'auto',
          } : {}),
        }}
      >
        <div
          className={`puzzle-canvas-container shadow-2xl transition-all ${unrestrictedRatio ? 'overflow-visible' : 'overflow-visible'
            }`}
          style={{
            // 不限制比例时，使用 100% 占满父容器；固定比例时，使用计算的尺寸
            // 在 hydration 完成前（isMounted 为 false），使用固定的默认尺寸，避免 hydration mismatch
            ...(() => {
              // 在 hydration 完成前，使用固定默认值，确保服务器端和客户端首次渲染一致
              if (!isMounted) {
                return {
                  width: unrestrictedRatio ? '100%' : '800px',
                  height: unrestrictedRatio ? '100%' : '600px',
                  minWidth: unrestrictedRatio ? '0' : '800px',
                  minHeight: unrestrictedRatio ? '0' : '600px',
                  maxWidth: unrestrictedRatio ? 'none' : 'none',
                  maxHeight: unrestrictedRatio ? 'none' : 'none',
                  position: "relative",
                  transformOrigin: "center",
                  transition: "none",
                  boxSizing: "border-box",
                  margin: unrestrictedRatio ? "0" : "auto",
                  ...(unrestrictedRatio ? {
                    marginTop: '0',
                    marginBottom: '0',
                    marginLeft: '0',
                    marginRight: '0',
                  } : {}),
                  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                  zIndex: 20,
                  pointerEvents: "auto",
                  touchAction: "auto",
                  flexShrink: 0,
                  flexGrow: 0,
                  ...(unrestrictedRatio ? {
                    display: 'block',
                    width: '100%',
                    height: '100%',
                  } : {}),
                  '--canvas-width': unrestrictedRatio ? '100%' : '800px',
                  '--canvas-height': unrestrictedRatio ? '100%' : '600px',
                }
              }

              // hydration 完成后，使用实际计算的尺寸
              const canvasSize = getCanvasSize()
              return {
                width: unrestrictedRatio ? '100%' : `${canvasSize.width}px`,
                height: unrestrictedRatio ? '100%' : `${canvasSize.height}px`,
                minWidth: unrestrictedRatio ? '0' : `${canvasSize.width}px`,
                minHeight: unrestrictedRatio ? '0' : `${canvasSize.height}px`,
                maxWidth: unrestrictedRatio ? 'none' : 'none',
                maxHeight: unrestrictedRatio ? 'none' : 'none',
                position: "relative",
                transformOrigin: "center",
                transition: unrestrictedRatio ? "none" : "width 0.3s ease, height 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease",
                boxSizing: "border-box",
                margin: unrestrictedRatio ? "0" : "auto",
                ...(unrestrictedRatio ? {
                  marginTop: '0',
                  marginBottom: '0',
                  marginLeft: '0',
                  marginRight: '0',
                } : {}),
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                zIndex: 20,
                pointerEvents: "auto",
                touchAction: "auto",
                flexShrink: 0,
                flexGrow: 0,
                ...(unrestrictedRatio ? {
                  display: 'block',
                  width: '100%',
                  height: '100%',
                } : {}),
                '--canvas-width': unrestrictedRatio ? '100%' : `${canvasSize.width}px`,
                '--canvas-height': unrestrictedRatio ? '100%' : `${canvasSize.height}px`,
              }
            })(),
          }}
        >
          {/* 网格背景层 */}
          <GridBackground gridBackgroundRef={gridBackgroundRef} />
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
            aria-label="图片编辑画布"
          />
          {/* 画布尺寸显示 - 只在限制比例时显示 */}
          {!unrestrictedRatio && (
            <div
              className="absolute top-2 left-2 text-xs text-gray-500 dark:text-gray-400 bg-white/80 dark:bg-gray-800/80 px-2 py-1 rounded shadow-sm pointer-events-none z-40"
              style={{
                fontFamily: 'monospace',
                backdropFilter: 'blur(4px)',
              }}
            >
              <CanvasSizeDisplay
                fabricCanvasRef={fabricCanvasRef}
                getCanvasSize={getCanvasSize}
              />
            </div>
          )}
          {/* 浮动提示信息 - 放在画布容器顶部 */}
          <CanvasTip show={showTip} onClose={() => setShowTip(false)} previewMode={previewMode} />
        </div>
      </div>
    </div>
  )
}

export default React.forwardRef(PuzzleCanvas)
