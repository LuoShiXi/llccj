"use client"

import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from "react"

interface MosaicCanvasProps {
  image: HTMLImageElement
  brushSize: number
  mosaicStrength: number
  tool: 'brush' | 'eraser'
  mosaicStyle: 'pixel' | 'blur' | 'hex' | 'circle' | 'diamond' | 'triangle' | 'scatter'
}

export interface MosaicCanvasRef {
  exportImage: () => void
}

const MosaicCanvas = forwardRef<MosaicCanvasRef, MosaicCanvasProps>((props, ref) => {
  const { image, brushSize, tool, mosaicStyle, mosaicStrength } = props

  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Offscreen canvases
  const processedRef = useRef<HTMLCanvasElement | null>(null)
  const maskRef = useRef<HTMLCanvasElement | null>(null)

  // State
  const [scale, setScale] = useState(1)
  const isDrawing = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })

  // Initialize and resize
  useEffect(() => {
    if (!image || !containerRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const container = containerRef.current

    // Set canvas size to match image size (high resolution)
    canvas.width = image.width
    canvas.height = image.height

    // Initialize Mask
    if (!maskRef.current) {
      maskRef.current = document.createElement('canvas')
    }
    maskRef.current.width = image.width
    maskRef.current.height = image.height
    // Clear mask on new image
    const maskCtx = maskRef.current.getContext('2d')
    if (maskCtx) maskCtx.clearRect(0, 0, image.width, image.height)

    // Initialize Processed Layer
    if (!processedRef.current) {
      processedRef.current = document.createElement('canvas')
    }
    processedRef.current.width = image.width
    processedRef.current.height = image.height

    // Calculate scale to fit
    const updateScale = () => {
      if (!containerRef.current) return
      const fitScale = Math.min(
        containerRef.current.clientWidth / image.width,
        containerRef.current.clientHeight / image.height
      )
      setScale(fitScale)
    }

    updateScale()
    updateProcessedImage()
    requestAnimationFrame(render)

    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [image])

  // Update processed image when style/strength changes
  useEffect(() => {
    if (image && processedRef.current) {
      updateProcessedImage()
      requestAnimationFrame(render)
    }
  }, [image, mosaicStyle, mosaicStrength])


  const updateProcessedImage = () => {
    if (!processedRef.current || !image) return
    const ctx = processedRef.current.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const w = image.width
    const h = image.height

    ctx.clearRect(0, 0, w, h)

    // blockSize range based on strength
    const blockSize = Math.max(8, (mosaicStrength / 50) * Math.min(w, h) * 0.12)

    if (mosaicStyle === 'blur') {
      ctx.filter = `blur(${mosaicStrength * 0.8}px)`
      ctx.drawImage(image, 0, 0, w, h)
      ctx.filter = 'none'
      return
    }

    // For geometric styles, we use average color sampling
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = w
    tempCanvas.height = h
    const tempCtx = tempCanvas.getContext('2d')
    if (!tempCtx) return
    tempCtx.drawImage(image, 0, 0)
    const imageData = tempCtx.getImageData(0, 0, w, h).data

    const getAverageColor = (x: number, y: number, sw: number, sh: number) => {
      let r = 0, g = 0, b = 0, count = 0
      const startX = Math.floor(Math.max(0, x))
      const startY = Math.floor(Math.max(0, y))
      const endX = Math.floor(Math.min(w, x + sw))
      const endY = Math.floor(Math.min(h, y + sh))

      const step = sw > 20 ? 2 : 1

      for (let py = startY; py < endY; py += step) {
        for (let px = startX; px < endX; px += step) {
          const idx = (py * w + px) * 4
          r += imageData[idx]
          g += imageData[idx + 1]
          b += imageData[idx + 2]
          count++
        }
      }
      if (count === 0) return 'rgb(0,0,0)'
      return `rgb(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)})`
    }

    if (mosaicStyle === 'pixel') {
      for (let y = 0; y < h; y += blockSize) {
        for (let x = 0; x < w; x += blockSize) {
          ctx.fillStyle = getAverageColor(x, y, blockSize, blockSize)
          ctx.fillRect(x, y, blockSize + 0.5, blockSize + 0.5)
        }
      }
    } else if (mosaicStyle === 'circle') {
      for (let y = 0; y < h + blockSize; y += blockSize) {
        for (let x = 0; x < w + blockSize; x += blockSize) {
          ctx.fillStyle = getAverageColor(x, y, blockSize, blockSize)
          ctx.beginPath()
          ctx.arc(x + blockSize / 2, y + blockSize / 2, blockSize / 2 * 1.05, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    } else if (mosaicStyle === 'diamond') {
      for (let y = 0; y < h + blockSize; y += blockSize) {
        for (let x = 0; x < w + blockSize; x += blockSize) {
          ctx.fillStyle = getAverageColor(x, y, blockSize, blockSize)
          ctx.beginPath()
          ctx.moveTo(x + blockSize / 2, y)
          ctx.lineTo(x + blockSize, y + blockSize / 2)
          ctx.lineTo(x + blockSize / 2, y + blockSize)
          ctx.lineTo(x, y + blockSize / 2)
          ctx.closePath()
          ctx.fill()
        }
      }
    } else if (mosaicStyle === 'hex') {
      const r = blockSize / 1.5
      const hexHeight = r * Math.sqrt(3)
      const hexWidth = r * 2
      const vertDist = hexHeight
      const horizDist = hexWidth * 0.75

      for (let row = 0; row * vertDist < h + vertDist; row++) {
        for (let col = 0; col * horizDist < w + horizDist; col++) {
          const x = col * horizDist
          const y = row * vertDist + (col % 2 === 0 ? 0 : vertDist / 2)

          ctx.fillStyle = getAverageColor(x - r, y - r, r * 2, r * 2)
          ctx.beginPath()
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i
            const px = x + r * Math.cos(angle)
            const py = y + r * Math.sin(angle)
            if (i === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.fill()
        }
      }
    } else if (mosaicStyle === 'triangle') {
      for (let y = 0; y < h + blockSize; y += blockSize) {
        for (let x = 0; x < w + blockSize; x += blockSize) {
          ctx.fillStyle = getAverageColor(x, y, blockSize, blockSize)
          ctx.beginPath()
          ctx.moveTo(x + blockSize / 2, y)
          ctx.lineTo(x + blockSize, y + blockSize)
          ctx.lineTo(x, y + blockSize)
          ctx.closePath()
          ctx.fill()

          ctx.fillStyle = getAverageColor(x + blockSize / 2, y, blockSize, blockSize)
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + blockSize, y)
          ctx.lineTo(x + blockSize / 2, y + blockSize)
          ctx.closePath()
          ctx.fill()
        }
      }
    } else if (mosaicStyle === 'scatter') {
      const sSize = Math.max(4, blockSize / 3)
      for (let y = 0; y < h; y += sSize) {
        for (let x = 0; x < w; x += sSize) {
          const rx = x + Math.random() * sSize
          const ry = y + Math.random() * sSize
          const idx = (Math.floor(Math.min(h - 1, ry)) * w + Math.floor(Math.min(w - 1, rx))) * 4
          ctx.fillStyle = `rgb(${imageData[idx]}, ${imageData[idx + 1]}, ${imageData[idx + 2]})`
          ctx.fillRect(x, y, sSize + 1, sSize + 1)
        }
      }
    }
  }

  const render = () => {
    if (!canvasRef.current || !image || !maskRef.current || !processedRef.current) return
    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    const w = image.width
    const h = image.height

    ctx.clearRect(0, 0, w, h)

    // 1. Draw Original
    ctx.drawImage(image, 0, 0)

    // 2. Draw Processed masked by Mask
    ctx.save()

    // Create a temp canvas for masking
    // We do this to avoid globalCompositeOperation messing with the Original image drawn below
    const compositeCanvas = document.createElement('canvas')
    compositeCanvas.width = w
    compositeCanvas.height = h
    const cCtx = compositeCanvas.getContext('2d')

    if (cCtx) {
      // Draw mask (White shapes)
      cCtx.drawImage(maskRef.current, 0, 0)

      // Source-In: Keep only where mask is
      cCtx.globalCompositeOperation = 'source-in'
      cCtx.drawImage(processedRef.current, 0, 0)

      // Draw result onto main canvas
      ctx.drawImage(compositeCanvas, 0, 0)
    }

    ctx.restore()
  }

  // Pointer Events
  const getPos = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 }
    const rect = canvasRef.current.getBoundingClientRect()

    let clientX, clientY
    if ('touches' in e) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = (e as MouseEvent).clientX
      clientY = (e as MouseEvent).clientY
    }

    // Map screen coords to canvas pixels
    // Note: rect.width/height might differ from image.width/height due to object-contain
    // The canvas element IS standard sized in DOM, but visually scaled?
    // No, in my JSX:
    // <canvas style={{ maxWidth: '100%', maxHeight: '100%' }} ... />
    // So the Rendered size (rect) <= Natural Size (width/height).

    const scaleX = image.width / rect.width
    const scaleY = image.height / rect.height

    const x = (clientX - rect.left) * scaleX
    const y = (clientY - rect.top) * scaleY
    return { x, y }
  }

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true
    const { x, y } = getPos(e)
    lastPos.current = { x, y }
    draw(x, y)
  }

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return
    const { x, y } = getPos(e)
    draw(x, y)
    lastPos.current = { x, y }
  }

  const handleEnd = () => {
    isDrawing.current = false
  }

  const draw = (x: number, y: number) => {
    if (!maskRef.current) return
    const ctx = maskRef.current.getContext('2d')
    if (!ctx) return

    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // brushSize comes from slider (e.g. 10-100). 
    // This is "screen pixels" roughly.
    // We need to scale it to canvas pixels.
    const scaledBrushSize = brushSize * (image.width / (canvasRef.current?.getBoundingClientRect().width || 1))

    ctx.lineWidth = scaledBrushSize

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'white'
      ctx.strokeStyle = 'white'
    }

    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(x, y)
    ctx.stroke()

    // Dot for single click
    if (x === lastPos.current.x && y === lastPos.current.y) {
      ctx.beginPath()
      ctx.arc(x, y, scaledBrushSize / 2, 0, Math.PI * 2)
      ctx.fill()
    }

    // Trigger render
    render()
  }

  useImperativeHandle(ref, () => ({
    exportImage: () => {
      if (canvasRef.current) {
        const dataUrl = canvasRef.current.toDataURL('image/png')
        const link = document.createElement('a')
        link.href = dataUrl
        link.download = `mosaic_${new Date().getTime()}.png`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    },
    getDataUrl: () => {
      if (canvasRef.current) {
        return canvasRef.current.toDataURL('image/png')
      }
      return null
    }
  }))

  return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center relative touch-none select-none p-4">
      <canvas
        ref={canvasRef}
        onMouseDown={handleStart}
        onMouseMove={handleMove}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={handleStart}
        onTouchMove={handleMove}
        onTouchEnd={handleEnd}
        className="shadow-lg object-contain cursor-crosshair bg-white"
        style={{
          maxWidth: '100%',
          maxHeight: '100%'
        }}
      />
    </div>
  )
})

MosaicCanvas.displayName = "MosaicCanvas"

export default MosaicCanvas
