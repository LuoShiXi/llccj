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
import { useGridMode } from "../hooks/useGridMode"
import { loadFabric } from "../utils/fabricLoader"

// 导入工具函数
import { exportHighResImage } from "../utils/canvasUtils"

// 导入子组件
import CanvasTip from "../components/CanvasTip"
import GridBackground from "../components/GridBackground"
import PuzzleCanvasToolbar from "../components/PuzzleCanvasToolbar"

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
 * @param {string} props.collageMode - 拼图模式：'free' | 'grid'
 * @param {Object} props.gridTemplate - 格子模板：{ rows: number, cols: number } | null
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
  exportResolution = 4,
  onExportResolutionChange,
  downloadMode = 'canvas',
  aspectRatio = "1:1",
  onAspectRatioChange: _onAspectRatioChange,
  aspectRatioOptions: _aspectRatioOptions = [],
  unrestrictedRatio = false,
  collageMode = 'free',
  gridTemplate = null,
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
  // 当前选中的图片ID（用于显示操作面板）
  const [selectedImageId, setSelectedImageId] = useState(null)
  // 提示信息显示状态
  const [showTip, setShowTip] = useState(true)

  // 跟踪 canvas 是否已完全初始化
  const [isCanvasReady, setIsCanvasReady] = useState(false)

  // 在组件挂载时预加载 fabric.js（按需加载）
  useEffect(() => {
    loadFabric()
      .catch((error) => {
        console.error('Failed to load fabric.js:', error)
      })
  }, [])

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
        
        // 父容器的实际 padding（6px 每边，见第1133行）
        const containerPadding = 6 * 2 // 左右各 6px
        const containerPaddingVertical = 6 * 2 // 上下各 6px
        
        // 顶部需要预留工具栏空间（桌面端）
        const topReserved = isMobile ? 0 : 61
        
        // 计算可用空间（减去父容器 padding 和顶部工具栏）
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
  
  const { scale: _scale, setScale, calculateScale } = useAutoScale(getCanvasSize)
  const { calculateMagneticSnap, magneticSnapParamsRef } = useMagneticSnap(magneticSnapEnabled, magneticSnapDistance)
  
  const { imageSpacingRef, applySpacingConstraint, arrangeImagesInGrid } = useImageSpacing(imageSpacing, autoArrange, columns, rows, _onImagesExceedLimit)
  const { generatePiecesFromImages } = usePuzzlePieces({
    images,
    maxImages,
    getCanvasSize,
    positionedPiecesRef,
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
  })

  // 使用画布尺寸管理 Hook
  const { updateCanvasSizeRef } = useCanvasSizeManager({
    fabricCanvasRef,
    canvasRef,
    gridBackgroundRef,
    getCanvasSize,
    aspectRatio,
    unrestrictedRatio,
    forceReloadImages,
    isCanvasReady,
  })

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

  // 使用格子模式 Hook
  const { arrangeImagesInGrid: arrangeImagesInGridMode } = useGridMode({
    fabricCanvasRef,
    collageMode,
    gridTemplate,
    images,
    getCanvasSize,
    loadedImagesRef,
    positionedPiecesRef,
  })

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
    arrangeImagesInGrid: collageMode === 'grid' ? arrangeImagesInGridMode : arrangeImagesInGrid,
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
      <PuzzleCanvasToolbar
        previewMode={previewMode}
        imagesCount={images.length}
        exportResolution={exportResolution}
        onExportResolutionChange={onExportResolutionChange}
        onDownload={handleDownload}
      />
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
            // 当 unrestrictedRatio 为 true 时，画布容器使用 100% 宽度和 100% 高度铺满父容器
            // 固定比例时，画布也会根据图片内容动态调整，并支持滚动
            // 注意：尺寸会通过 JavaScript 动态更新，这里设置初始值
            width: unrestrictedRatio ? '100%' : `${getCanvasSize().width}px`,
            height: unrestrictedRatio ? '100%' : `${getCanvasSize().height}px`,
            minWidth: `${getCanvasSize().width}px`,
            minHeight: `${getCanvasSize().height}px`,
            maxWidth: unrestrictedRatio ? 'none' : 'none',
            maxHeight: unrestrictedRatio ? 'none' : 'none',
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
            '--canvas-width': unrestrictedRatio ? '100%' : `${getCanvasSize().width}px`,
            '--canvas-height': unrestrictedRatio ? '100%' : `${getCanvasSize().height}px`,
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
          />
          {/* 浮动提示信息 - 放在画布容器顶部 */}
          <CanvasTip show={showTip} onClose={() => setShowTip(false)} previewMode={previewMode} />
        </div>
      </div>
    </div>
  )
}

export default React.forwardRef(PuzzleCanvas)
