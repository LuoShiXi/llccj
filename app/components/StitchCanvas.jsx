"use client"

import React, { useRef, useEffect, useState, useImperativeHandle, useCallback } from "react"
import { loadFabric, getFabric } from "../utils/fabricLoader"

/**
 * 长图拼接核心画布组件
 * 
 * @param {Object} props
 * @param {Array} props.images - 图片列表 [{id, url, ...}]
 * @param {string} props.direction - 拼接方向 'vertical' | 'horizontal'
 * @param {number} props.spacing - 图片间距
 * @param {string} props.backgroundColor - 背景颜色
 * @param {number} props.exportResolution - 导出倍率
 */
const StitchCanvas = React.forwardRef(({
  images = [],
  direction = 'vertical', // 'vertical' | 'horizontal'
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
          renderOnAddRemove: false, // 性能优化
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
    const verticalPadding = isMobile ? 120 : 160 // 为移动端底部工具栏和PC端顶部工具栏留出更多空间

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
      wrapperEl.style.transformOrigin = 'center center'
    }
  }, [])

  // 预加载所有图片
  useEffect(() => {
    const loadImages = async () => {
      const fabric = getFabric()
      if (!fabric) return

      const newLoadedImages = { ...loadedImages }
      let hasChanges = false

      const loadPromises = images.map(async (img) => {
        if (!newLoadedImages[img.id] || newLoadedImages[img.id].src !== img.url) {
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
        }
      })

      await Promise.all(loadPromises)
      if (hasChanges) {
        setLoadedImages(newLoadedImages)
      }
    }

    if (images.length > 0) {
      loadImages()
    }
  }, [images])

  // 核心逻辑：重新排列和渲染图片
  useEffect(() => {
    if (!isCanvasReady || !fabricCanvasRef.current) return
    const canvas = fabricCanvasRef.current
    let isCancelled = false

    // 清除画布
    canvas.clear()
    canvas.backgroundColor = backgroundColor

    if (images.length === 0) {
      canvas.renderAll()
      resizeCanvas()
      return
    }

    // 计算交叉轴（对齐方向）的最大宽度/高度，作为对齐基准
    const crossAxisMax = images.reduce((max, img) => {
      const imgData = loadedImages[img.id]
      if (!imgData) return max
      return Math.max(max, direction === 'vertical' ? imgData.width : imgData.height)
    }, 0)

    if (crossAxisMax === 0) return

    const setupImages = async () => {
      let currentPos = 0

      for (const img of images) {
        if (isCancelled) return

        const imgData = loadedImages[img.id]
        if (!imgData) continue

        const fabricImg = imgData.object
        const clonedImg = await fabricImg.clone()

        clonedImg.set({
          scaleX: 1,
          scaleY: 1,
          angle: 0,
          originX: 'left',
          originY: 'top',
          selectable: false,
          hoverCursor: 'default'
        })

        let scale = 1
        if (direction === 'vertical') {
          scale = crossAxisMax / clonedImg.width
          clonedImg.scale(scale)
          clonedImg.set({ left: 0, top: currentPos })
          currentPos += clonedImg.getScaledHeight() + spacing
        } else {
          scale = crossAxisMax / clonedImg.height
          clonedImg.scale(scale)
          clonedImg.set({ left: currentPos, top: 0 })
          currentPos += clonedImg.getScaledWidth() + spacing
        }

        clonedImg.set('pieceData', { imageId: img.url })
        canvas.add(clonedImg)
      }

      if (isCancelled) return

      // 去掉最后一个多余的 spacing
      let finalTotalSize = currentPos
      if (images.length > 0 && spacing > 0) {
        finalTotalSize -= spacing
      }

      // 设置画布最终大小
      if (direction === 'vertical') {
        canvas.setDimensions({ width: crossAxisMax, height: finalTotalSize })
      } else {
        canvas.setDimensions({ width: finalTotalSize, height: crossAxisMax })
      }

      canvas.renderAll()
      resizeCanvas()
    }

    setupImages()

    return () => {
      isCancelled = true
    }
  }, [images, loadedImages, direction, spacing, backgroundColor, isCanvasReady, resizeCanvas])

  // 导出功能暴露给父组件
  useImperativeHandle(ref, () => ({
    exportImage: async (options = {}) => {
      const { format = 'png', quality = 1 } = options
      const canvas = fabricCanvasRef.current
      if (!canvas) return null

      try {
        canvas.discardActiveObject()

        // 如果是 JPEG，确保背景不是透明的（JPEG不支持透明，通常会变黑）
        // 临时设置背景色为白色（如果当前是透明的）
        const originalBg = canvas.backgroundColor
        if (format === 'jpeg' && !originalBg) {
          canvas.backgroundColor = '#ffffff'
        }

        canvas.renderAll()

        const baseMultiplier = exportResolution / 2
        const MAX_SIZE = 16384
        let finalMultiplier = baseMultiplier
        const exportWidth = canvas.width * baseMultiplier
        const exportHeight = canvas.height * baseMultiplier

        if (exportWidth > MAX_SIZE || exportHeight > MAX_SIZE) {
          const ratio = Math.min(MAX_SIZE / exportWidth, MAX_SIZE / exportHeight)
          finalMultiplier *= ratio
        }

        const dataUrl = canvas.toDataURL({
          format: format,
          quality: quality,
          multiplier: finalMultiplier,
          enableRetinaScaling: false
        })

        // 恢复背景色
        if (format === 'jpeg' && !originalBg) {
          canvas.backgroundColor = originalBg
          canvas.renderAll()
        }

        return dataUrl
      } catch (error) {
        console.error("Stitch export error:", error)
        return null
      }
    }
  }))

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-900 overflow-hidden relative"
    >
      <canvas ref={canvasRef} />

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
            </div>
          )}
        </div>
      )}
    </div>
  )
})

StitchCanvas.displayName = "StitchCanvas"

export default StitchCanvas
