"use client"

import React, { useRef, useEffect, useState, useImperativeHandle, useCallback } from "react"
import { loadFabric, getFabric } from "../utils/fabricLoader"

const MAX_PREVIEW_DIMENSION = 4096 // 预览画布最大尺寸，防止浏览器崩溃

/**
 * 长图拼接核心画布组件
 * 
 * @param {Object} props
 * @param {Array} props.images - 图片列表 [{id, url, ...}]
 * @param {string} props.layoutMode - 布局模式 'linear' | 'grid'
 * @param {string} props.direction - 拼接方向 'vertical' | 'horizontal' (linear mode)
 * @param {number} props.rows - 网格行数 (grid mode)
 * @param {number} props.columns - 网格列数 (grid mode)
 * @param {string} props.gridFillMode - 网格填充模式 'cover' | 'fit'
 * @param {number} props.spacing - 图片间距
 * @param {string} props.backgroundColor - 背景颜色
 * @param {number} props.exportResolution - 导出倍率
 */
const StitchCanvas = React.forwardRef(({
  images = [],
  layoutMode = 'linear', // 'linear' | 'grid'
  direction = 'vertical', // 'vertical' | 'horizontal'
  rows = 1,
  columns = 1,
  gridFillMode = 'cover', // 'cover' | 'fit'
  spacing = 0,
  backgroundColor = null, // 透明背景
  exportResolution = 2,
  onOpenLibrary,
  isMobile = false,
}, ref) => {
  const canvasRef = useRef(null)
  const fabricCanvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isCanvasReady, setIsCanvasReady] = useState(false)
  const [loadedImages, setLoadedImages] = useState({}) // Cache loaded fabric images
  const [previewScale, setPreviewScale] = useState(1) // 预览缩放比例

  // 初始化 Fabric Canvas
  useEffect(() => {
    let canvasInstance = null

    const initCanvas = async () => {
      try {
        await loadFabric()
        const fabric = getFabric()

        if (!canvasRef.current || !containerRef.current) return

        // 创建新的 canvas 实例
        canvasInstance = new fabric.Canvas(canvasRef.current, {
          backgroundColor: backgroundColor,
          selection: false, // 拼接模式下通常不需要框选
          preserveObjectStacking: true,
          renderOnAddRemove: false, // 性能优化：禁止自动渲染，必须手动调用 renderAll()
        })

        fabricCanvasRef.current = canvasInstance
        setIsCanvasReady(true)

        // 初始调整大小
        resizeCanvas()
      } catch (error) {
        console.error("Failed to initialize fabric canvas:", error)
      }
    }

    initCanvas()

    const handleResize = () => resizeCanvas()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (canvasInstance) {
        canvasInstance.dispose()
        fabricCanvasRef.current = null
      }
    }
  }, [])

  // 监听容器大小变化
  useEffect(() => {
    if (!containerRef.current) return

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas()
    })

    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
    }
  }, [])

  // 调整画布 CSS 大小以适应容器 (Zoom)
  const resizeCanvas = useCallback(() => {
    const canvas = fabricCanvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const containerWidth = container.clientWidth
    const containerHeight = container.clientHeight
    if (containerWidth === 0 || containerHeight === 0) return

    const contentWidth = canvas.width || 800
    const contentHeight = canvas.height || 600

    const horizontalPadding = 40
    const verticalPadding = isMobile ? 260 : 160 // Adjust padding to match visual safe area

    const availableWidth = containerWidth - horizontalPadding
    const availableHeight = containerHeight - verticalPadding

    const scaleX = availableWidth / contentWidth
    const scaleY = availableHeight / contentHeight
    const zoom = Math.min(scaleX, scaleY)

    const wrapperEl = canvas.wrapperEl
    if (wrapperEl) {
      wrapperEl.style.width = `${contentWidth}px`
      wrapperEl.style.height = `${contentHeight}px`
      wrapperEl.style.transform = `scale(${zoom})`
      wrapperEl.style.transformOrigin = 'center center' // Always center
    }
  }, [isMobile])

  // 预加载所有图片
  useEffect(() => {
    let isActive = true
    const loadImages = async () => {
      const fabric = getFabric()
      if (!fabric) return

      const newLoadedImages = { ...loadedImages }
      let hasChanges = false

      const loadPromises = images.map(async (img) => {
        // 如果已经加载且url没变，跳过
        if (newLoadedImages[img.id] && newLoadedImages[img.id].src === img.url) {
          return
        }

        try {
          const fabricImg = await (fabric.FabricImage || fabric.Image).fromURL(img.url, { crossOrigin: 'anonymous' })
          if (!fabricImg) throw new Error('Failed to load image')

          newLoadedImages[img.id] = {
            object: fabricImg,
            src: img.url,
            width: fabricImg.width,
            height: fabricImg.height
          }
          hasChanges = true
        } catch (err) {
          console.error(`Failed to load image ${img.id}`, err)
        }
      })

      await Promise.all(loadPromises)
      // 只有在组件未卸载且确实有新图片加载时才更新状态
      if (isActive && hasChanges) {
        setLoadedImages(newLoadedImages)
      }
    }

    if (images.length > 0) {
      loadImages()
    }

    return () => { isActive = false }
  }, [images]) // 移除 loadedImages 依赖，避免循环触发

  // 核心逻辑：重新排列和渲染图片
  useEffect(() => {
    if (!isCanvasReady || !fabricCanvasRef.current) return
    const canvas = fabricCanvasRef.current
    let isCancelled = false

    const renderLayout = async () => {
      if (images.length === 0) {
        canvas.clear()
        canvas.setDimensions({ width: 0, height: 0 })
        return
      }

      // 清除画布并设置背景
      canvas.clear()
      canvas.backgroundColor = backgroundColor

      if (layoutMode === 'grid') {
        await renderGridStitch(canvas, isCancelled)
      } else {
        await renderLinearStitch(canvas, isCancelled)
      }

      if (!isCancelled) {
        resizeCanvas()
      }
    }

    renderLayout()

    return () => {
      isCancelled = true
    }
  }, [images, loadedImages, layoutMode, direction, rows, columns, gridFillMode, spacing, backgroundColor, isCanvasReady, resizeCanvas])

  // 线性拼接逻辑 (纵向/横向)
  const renderLinearStitch = async (canvas, isCancelled) => {
    if (images.length === 0) return

    // 计算交叉轴最大值
    const crossAxisMax = images.reduce((max, img) => {
      const imgData = loadedImages[img.id]
      if (!imgData) return max
      return Math.max(max, direction === 'vertical' ? imgData.width : imgData.height)
    }, 0)

    if (crossAxisMax === 0 || isCancelled) return

    let currentPos = 0
    let totalMainAxis = 0

    // 计算总长度
    images.forEach(img => {
      const imgData = loadedImages[img.id]
      if (!imgData) return
      if (direction === 'vertical') {
        totalMainAxis += (imgData.height * (crossAxisMax / imgData.width)) + spacing
      } else {
        totalMainAxis += (imgData.width * (crossAxisMax / imgData.height)) + spacing
      }
    })
    if (images.length > 0) totalMainAxis -= spacing

    // 预览缩放
    const maxDim = Math.max(crossAxisMax, totalMainAxis)
    const currentPreviewScale = maxDim > MAX_PREVIEW_DIMENSION ? MAX_PREVIEW_DIMENSION / maxDim : 1

    if (isCancelled) return
    setPreviewScale(currentPreviewScale)

    const scaledCrossAxis = crossAxisMax * currentPreviewScale
    const scaledSpacing = spacing * currentPreviewScale

    for (const img of images) {
      if (isCancelled) return
      const imgData = loadedImages[img.id]
      if (!imgData) continue

      const fabricImg = imgData.object
      const clonedImg = await fabricImg.clone()

      if (isCancelled) return

      const scale = direction === 'vertical'
        ? scaledCrossAxis / imgData.width
        : scaledCrossAxis / imgData.height

      clonedImg.set({
        scaleX: scale,
        scaleY: scale,
        left: direction === 'vertical' ? 0 : currentPos,
        top: direction === 'vertical' ? currentPos : 0,
        selectable: false,
        imageId: img.id
      })

      canvas.add(clonedImg)
      currentPos += (direction === 'vertical' ? clonedImg.getScaledHeight() : clonedImg.getScaledWidth()) + scaledSpacing
    }

    if (isCancelled) return
    const finalMainSize = currentPos - (images.length > 0 ? scaledSpacing : 0)
    canvas.setDimensions({
      width: direction === 'vertical' ? scaledCrossAxis : finalMainSize,
      height: direction === 'vertical' ? finalMainSize : scaledCrossAxis
    })
    canvas.renderAll()
  }

  // 网格拼接逻辑 (三模式：裁剪填满 vs 比例缩放 vs 边缘对齐)
  const renderGridStitch = async (canvas, isCancelled) => {
    if (images.length === 0 || isCancelled) return

    const capacity = rows * columns
    const displayImages = images.slice(0, capacity)

    if (gridFillMode === 'cover') {
      // 1. Cover 模式：标准单元格对齐 (带裁剪)
      await renderGridCoverMode(canvas, isCancelled, displayImages)
    } else if (gridFillMode === 'contain') {
      // 2. Contain 模式：标准单元格对齐 (等比缩放，不裁剪)
      await renderGridContainMode(canvas, isCancelled, displayImages)
    } else {
      // 3. Fit 模式：行高度归一化，宽度完美对齐 (边缘对齐，无缝不裁剪)
      await renderGridFitMode(canvas, isCancelled, displayImages)
    }
  }

  // Cover 模式：标准化单元格对齐 (带裁剪)
  const renderGridCoverMode = async (canvas, isCancelled, displayImages) => {
    let totalAspect = 0
    let count = 0
    displayImages.forEach(img => {
      const imgData = loadedImages[img.id]
      if (imgData) {
        totalAspect += imgData.width / imgData.height
        count++
      }
    })

    const avgAspect = count > 0 ? (totalAspect / count) : 1
    const cellWidth = 1200
    const cellHeight = cellWidth / avgAspect
    const actualRows = Math.ceil(displayImages.length / columns)
    const renderRows = Math.min(rows, actualRows)
    const totalWidth = cellWidth * columns + spacing * (columns - 1)
    const totalHeight = cellHeight * renderRows + spacing * (renderRows - 1)

    const maxDim = Math.max(totalWidth, totalHeight)
    const currentPreviewScale = maxDim > MAX_PREVIEW_DIMENSION ? MAX_PREVIEW_DIMENSION / maxDim : 1

    if (isCancelled) return
    setPreviewScale(currentPreviewScale)

    const scaledCellWidth = cellWidth * currentPreviewScale
    const scaledCellHeight = cellHeight * currentPreviewScale
    const scaledSpacing = spacing * currentPreviewScale

    const fabric = getFabric()

    for (let r = 0; r < renderRows; r++) {
      for (let c = 0; c < columns; c++) {
        if (isCancelled) return
        const index = r * columns + c
        const img = displayImages[index]
        if (!img) continue

        const imgData = loadedImages[img.id]
        if (!imgData) continue

        const fabricImg = imgData.object
        const clonedImg = await fabricImg.clone()
        if (isCancelled) return

        const scaleX = scaledCellWidth / imgData.width
        const scaleY = scaledCellHeight / imgData.height
        const scale = Math.max(scaleX, scaleY)

        const imgW = imgData.width * scale
        const imgH = imgData.height * scale
        const cellLeft = c * (scaledCellWidth + scaledSpacing)
        const cellTop = r * (scaledCellHeight + scaledSpacing)
        const imgLeft = cellLeft + (scaledCellWidth - imgW) / 2
        const imgTop = cellTop + (scaledCellHeight - imgH) / 2

        const clipRect = new fabric.Rect({
          left: cellLeft,
          top: cellTop,
          width: scaledCellWidth,
          height: scaledCellHeight,
          absolutePositioned: true
        })

        clonedImg.set({
          scaleX: scale,
          scaleY: scale,
          left: imgLeft,
          top: imgTop,
          selectable: false,
          imageId: img.id,
          clipPath: clipRect
        })
        canvas.add(clonedImg)
      }
    }

    if (isCancelled) return
    canvas.setDimensions({
      width: scaledCellWidth * columns + scaledSpacing * (columns - 1),
      height: scaledCellHeight * renderRows + scaledSpacing * (renderRows - 1)
    })
    canvas.renderAll()
  }

  // Contain 模式：标准化单元格对齐 (等比缩放完整显示，不带裁剪)
  const renderGridContainMode = async (canvas, isCancelled, displayImages) => {
    // 确定统一的单元格比例 (基于所有选中图片的平均宽高比)
    let totalAspect = 0
    let count = 0
    displayImages.forEach(img => {
      const imgData = loadedImages[img.id]
      if (imgData) {
        totalAspect += imgData.width / imgData.height
        count++
      }
    })

    const avgAspect = count > 0 ? (totalAspect / count) : 1
    const cellWidth = 1200
    const cellHeight = cellWidth / avgAspect
    const actualRows = Math.ceil(displayImages.length / columns)
    const renderRows = Math.min(rows, actualRows)
    const totalWidth = cellWidth * columns + spacing * (columns - 1)
    const totalHeight = cellHeight * renderRows + spacing * (renderRows - 1)

    const maxDim = Math.max(totalWidth, totalHeight)
    const currentPreviewScale = maxDim > MAX_PREVIEW_DIMENSION ? MAX_PREVIEW_DIMENSION / maxDim : 1

    if (isCancelled) return
    setPreviewScale(currentPreviewScale)

    const scaledCellWidth = cellWidth * currentPreviewScale
    const scaledCellHeight = cellHeight * currentPreviewScale
    const scaledSpacing = spacing * currentPreviewScale

    for (let r = 0; r < renderRows; r++) {
      for (let c = 0; c < columns; c++) {
        if (isCancelled) return
        const index = r * columns + c
        const img = displayImages[index]
        if (!img) continue

        const imgData = loadedImages[img.id]
        if (!imgData) continue

        const fabricImg = imgData.object
        const clonedImg = await fabricImg.clone()
        if (isCancelled) return

        const scaleX = scaledCellWidth / imgData.width
        const scaleY = scaledCellHeight / imgData.height
        const scale = Math.min(scaleX, scaleY) // 使用 min 保证完整显示

        const imgW = imgData.width * scale
        const imgH = imgData.height * scale
        const cellLeft = c * (scaledCellWidth + scaledSpacing)
        const cellTop = r * (scaledCellHeight + scaledSpacing)
        const imgLeft = cellLeft + (scaledCellWidth - imgW) / 2
        const imgTop = cellTop + (scaledCellHeight - imgH) / 2

        clonedImg.set({
          scaleX: scale,
          scaleY: scale,
          left: imgLeft,
          top: imgTop,
          selectable: false,
          imageId: img.id
        })
        canvas.add(clonedImg)
      }
    }

    if (isCancelled) return
    canvas.setDimensions({
      width: scaledCellWidth * columns + scaledSpacing * (columns - 1),
      height: scaledCellHeight * renderRows + scaledSpacing * (renderRows - 1)
    })
    canvas.renderAll()
  }

  // Fit 模式：行高度归一化，宽度智能对齐 (无损且视觉均衡)
  const renderGridFitMode = async (canvas, isCancelled, displayImages) => {
    // 1. 将图片按列数分组
    const rowGroups = []
    for (let i = 0; i < displayImages.length; i += columns) {
      rowGroups.push(displayImages.slice(i, i + columns))
    }

    // 2. 计算所有图片的平均宽高比，作为全局基准高度的参考
    let totalAspectAll = 0
    let countAll = 0
    displayImages.forEach(img => {
      const imgData = loadedImages[img.id]
      if (imgData) {
        totalAspectAll += imgData.width / imgData.height
        countAll++
      }
    })
    const avgAspectGlobal = countAll > 0 ? totalAspectAll / countAll : 1

    // 我们设定一个目标宽度
    const targetCanvasWidth = 1200 * columns
    // 基准行高：目标宽度 / (列数 * 平均比例)
    const baseRowHeight = targetCanvasWidth / (columns * avgAspectGlobal)

    // 3. 预计算每一行的自然状态
    const rowsSpec = rowGroups.map((group, rowIndex) => {
      const groupData = group.map(img => loadedImages[img.id]).filter(Boolean)
      if (groupData.length === 0) return null

      let totalWidthRatio = 0
      const items = groupData.map(data => {
        const ratio = data.width / data.height
        totalWidthRatio += ratio
        return { data, ratio }
      })

      const isLastRow = rowIndex === rowGroups.length - 1
      const isFullRow = group.length === columns

      return {
        items,
        totalWidthRatio,
        baseRowHeight,
        count: group.length,
        isFullRow,
        isLastRow
      }
    }).filter(Boolean)

    if (rowsSpec.length === 0 || isCancelled) return

    // 4. 计算总高度和缩放
    // 为了防止预览卡顿，我们需要计算最大维度来确定预览缩放
    const totalEstHeight = rowsSpec.reduce((sum, row) => {
      // 满行：强制对齐宽度。如果不满行：使用平均行高
      const h = row.isFullRow ? (targetCanvasWidth / row.totalWidthRatio) : baseRowHeight
      return sum + h + spacing
    }, 0)

    const maxDim = Math.max(targetCanvasWidth, totalEstHeight)
    const currentPreviewScale = maxDim > MAX_PREVIEW_DIMENSION ? MAX_PREVIEW_DIMENSION / maxDim : 1

    if (isCancelled) return
    setPreviewScale(currentPreviewScale)

    const scaledTargetWidth = targetCanvasWidth * currentPreviewScale
    const scaledSpacing = spacing * currentPreviewScale
    const scaledBaseHeight = baseRowHeight * currentPreviewScale

    // 5. 开始渲染
    let currentY = 0
    let maxRenderedWidth = 0
    for (const row of rowsSpec) {
      if (isCancelled) return

      let rowHeight
      let rowWidth

      if (row.isFullRow) {
        // 满行：强制拉伸/压缩至目标宽度以达到“边缘对齐”，高度随之变化
        const usableWidth = scaledTargetWidth - (row.count - 1) * scaledSpacing
        rowHeight = usableWidth / row.totalWidthRatio
        rowWidth = scaledTargetWidth
      } else {
        // 非满行（通常是最后一行）：保持全局平均高度，宽度随内容自然延伸
        rowHeight = scaledBaseHeight
        rowWidth = (rowHeight * row.totalWidthRatio) + (row.count - 1) * scaledSpacing
      }

      let currentX = 0
      for (const item of row.items) {
        if (isCancelled) return
        const fabricImg = item.data.object
        const clonedImg = await fabricImg.clone()

        const scale = rowHeight / item.data.height
        clonedImg.set({
          scaleX: scale,
          scaleY: scale,
          left: currentX,
          top: currentY,
          selectable: false,
          imageId: item.data.id
        })

        canvas.add(clonedImg)
        currentX += clonedImg.getScaledWidth() + scaledSpacing
      }
      currentY += rowHeight + scaledSpacing
    }

    if (isCancelled) return
    const finalHeight = currentY - (rowsSpec.length > 0 ? scaledSpacing : 0)
    canvas.setDimensions({
      width: scaledTargetWidth,
      height: finalHeight
    })
    canvas.renderAll()
  }

  // 导出功能暴露给父组件
  useImperativeHandle(ref, () => ({
    exportImage: async (options = {}) => {
      const { format = 'png', quality = 1 } = options
      const canvas = fabricCanvasRef.current
      if (!canvas) return null

      try {
        canvas.discardActiveObject()

        // 让 UI 有机会更新
        await new Promise(resolve => setTimeout(resolve, 100))

        const originalBg = canvas.backgroundColor
        if (format === 'jpeg' && !originalBg) {
          canvas.backgroundColor = '#ffffff'
        }

        canvas.renderAll()

        const baseMultiplier = (exportResolution / 2) / previewScale
        const MAX_SIZE = 16384
        let finalMultiplier = baseMultiplier
        const exportWidth = canvas.width * baseMultiplier
        const exportHeight = canvas.height * baseMultiplier

        if (exportWidth > MAX_SIZE || exportHeight > MAX_SIZE) {
          const ratio = Math.min(MAX_SIZE / exportWidth, MAX_SIZE / exportHeight)
          finalMultiplier *= ratio
        }

        await new Promise(resolve => setTimeout(resolve, 50))

        const tempCanvas = canvas.toCanvasElement(finalMultiplier, {
          format: format,
          quality: quality,
          enableRetinaScaling: false
        })

        const blobUrl = await new Promise((resolve) => {
          tempCanvas.toBlob((blob) => {
            if (blob) {
              resolve(URL.createObjectURL(blob))
            } else {
              resolve(null)
            }
          }, format === 'jpeg' ? 'image/jpeg' : 'image/png', quality)
        })

        if (format === 'jpeg' && !originalBg) {
          canvas.backgroundColor = originalBg
          canvas.renderAll()
        }

        return blobUrl
      } catch (error) {
        console.error("Stitch export error:", error)
        return null
      }
    }
  }))

  const getStatusTip = () => {
    if (images.length === 0 || layoutMode !== 'grid') return null

    const capacity = rows * columns
    const total = images.length

    if (total > capacity) {
      return { text: `共 ${total} 张，网格显示前 ${capacity} 张`, type: 'warn' }
    } else if (total === capacity) {
      return { text: `共 ${total} 张，网格已填满`, type: 'success' }
    } else {
      return { text: `共 ${total} 张，网格还可放 ${capacity - total} 张`, type: 'info' }
    }
  }

  const tip = getStatusTip()

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 overflow-hidden relative"
    >
      {tip && (
        <div className={`
          ${isMobile ? 'absolute top-4 left-1/2 -translate-x-1/2 z-20' : 'mt-6 mb-2'}
          px-4 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-black shadow-sm transition-all animate-in fade-in slide-in-from-top-2
          ${tip.type === 'info' ? 'bg-blue-500 text-white' : ''}
          ${tip.type === 'success' ? 'bg-green-500 text-white' : ''}
          ${tip.type === 'warn' ? 'bg-orange-500 text-white' : ''}
        `}>
          {tip.text}
        </div>
      )}

      <div className={`flex-1 w-full flex overflow-hidden p-4 ${isMobile ? 'pb-[240px] items-center justify-center' : 'items-center justify-center'}`}>
        <canvas ref={canvasRef} />
      </div>

      {!isCanvasReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 z-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}

      {images.length === 0 && isCanvasReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
          {isMobile ? (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 max-w-sm pointer-events-auto">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2">图片拼接</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
                还没有选择图片。请打开图片库上传并选择您想要拼接的图片。
              </p>
              <button
                onClick={onOpenLibrary}
                className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/30 transition-all active:scale-95"
              >
                打开图片库
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 opacity-50">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-gray-400 text-lg font-medium">请从左侧图片库选择或上传图片开始拼接</p>
              <p className="text-gray-400 text-sm mt-2">也可以直接把图片拖拽到页面任意位置</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
})

StitchCanvas.displayName = "StitchCanvas"

export default StitchCanvas
