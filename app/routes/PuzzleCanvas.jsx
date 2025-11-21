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
  // 当前选中的图片ID（用于显示操作面板）
  const [selectedImageId, setSelectedImageId] = useState(null)
  // 提示信息显示状态
  const [showTip, setShowTip] = useState(true)
  // 获取主题模式
  const { themeMode } = useTheme()

  // 使用自定义 Hooks
  // aspectRatio 和 aspectRatioOptions 现在从 props 传入
  const { getCanvasSize: getCanvasSizeOriginal } = useCanvasSize(maxImages)
  
  // 使用 props 中的 aspectRatio，如果没有则使用默认值
  const currentAspectRatio = aspectRatio || "1:1"
  
  // 包装 getCanvasSize，确保使用当前的 aspectRatio prop
  const getCanvasSize = useMemo(() => {
    return (ratio) => {
      return getCanvasSizeOriginal(ratio || aspectRatio)
    }
  }, [getCanvasSizeOriginal, aspectRatio])
  
  const { scale, setScale, calculateScale } = useAutoScale(getCanvasSize)
  const { calculateMagneticSnap, magneticSnapParamsRef } = useMagneticSnap(magneticSnapEnabled, magneticSnapDistance)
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
    
    // 计算所有图片的边界框（找出最小和最大坐标）
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

    canvas.getObjects().forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        const bounds = obj.getBoundingRect()
        minX = Math.min(minX, bounds.left)
        minY = Math.min(minY, bounds.top)
        maxX = Math.max(maxX, bounds.left + bounds.width)
        maxY = Math.max(maxY, bounds.top + bounds.height)
      }
    })

    // 计算图片组的中心点
    const groupCenterX = (minX + maxX) / 2
    const groupCenterY = (minY + maxY) / 2

    // 保存所有图片相对于组中心的偏移量
    canvas.getObjects().forEach((obj) => {
      const pieceData = obj.get("pieceData")
      if (pieceData) {
        const offsetX = obj.left - groupCenterX
        const offsetY = obj.top - groupCenterY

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
      
      // 确保画布容器居中显示
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      if (canvasContainer) {
        canvasContainer.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' })
      }
    }, 10)
  }, [aspectRatio, getCanvasSize, setScale, calculateScale])

  // 当画布尺寸变化时，更新 canvas 的显示尺寸
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !canvasRef.current) return

    const canvasSize = getCanvasSize(aspectRatio)
    
    // 使用精确计算的画布尺寸，无需缩放
    // getCanvasSize 已经返回了适配视口的精确尺寸
    const canvasWidth = canvasSize.width
    const canvasHeight = canvasSize.height

    // 获取 canvas 的容器元素（Fabric.js 创建的 wrapper）
    const canvasWrapper = canvasRef.current.parentElement
    if (canvasWrapper) {
      // 设置 wrapper 的尺寸与画布尺寸一致
      canvasWrapper.style.width = `${canvasWidth}px`
      canvasWrapper.style.height = `${canvasHeight}px`
      canvasWrapper.style.overflow = 'hidden'
      canvasWrapper.style.position = 'relative'
    }

    // 设置 canvas 元素的 CSS 显示尺寸
    // 由于我们的画布尺寸已经精确计算，CSS 尺寸和实际绘制尺寸应该一致
    if (canvas.lowerCanvasEl) {
      canvas.lowerCanvasEl.style.width = `${canvasWidth}px`
      canvas.lowerCanvasEl.style.height = `${canvasHeight}px`
    }
    if (canvas.upperCanvasEl) {
      canvas.upperCanvasEl.style.width = `${canvasWidth}px`
      canvas.upperCanvasEl.style.height = `${canvasHeight}px`
    }

    canvas.renderAll()
  }, [aspectRatio, getCanvasSize])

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
        arrangeImagesInGrid(canvas, getCanvasSize, positionedPiecesRef, loadedImagesRef)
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
        className="flex-1 flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 dark:from-[#0a0a0a] dark:via-[#111111] dark:to-[#0a0a0a] relative transition-colors" 
        style={{ 
          zIndex: 10,
        }}
      >
        <div
          className="puzzle-canvas-container overflow-hidden flex items-center justify-center shadow-2xl transition-all"
          style={{
            // 使用精确计算的画布尺寸，直接设置宽度和高度
            // getCanvasSize() 已经根据 aspectRatio 和可用空间计算了精确尺寸
            width: `${getCanvasSize().width}px`,
            height: `${getCanvasSize().height}px`,
            position: "relative",
            transformOrigin: "center",
            transition: "width 0.3s ease, height 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease",
            boxSizing: "border-box",
            margin: "auto",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            zIndex: 20,
            pointerEvents: "auto",
            touchAction: "none",
          }}
        >
          {/* 网格背景层 - 响应主题变化 */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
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
