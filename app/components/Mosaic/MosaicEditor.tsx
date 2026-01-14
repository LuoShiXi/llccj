"use client"

import React, { useState, useRef } from "react"
import MosaicCanvas from "./MosaicCanvas"
import MosaicToolbar from "./MosaicToolbar"
import DownloadModal from "../DownloadModal"
import { Upload } from "lucide-react"

interface MosaicEditorProps {
  initialImage?: string | HTMLImageElement | null
  onApply?: (dataUrl: string) => void
  onCancel?: () => void
}

export default function MosaicEditor({
  initialImage,
  onApply,
  onCancel
}: MosaicEditorProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null)

  // Load initial image if provided
  React.useEffect(() => {
    if (!initialImage) return

    if (initialImage instanceof HTMLImageElement) {
      setImage(initialImage)
    } else if (typeof initialImage === 'string') {
      const img = new Image()
      img.crossOrigin = "anonymous"
      img.src = initialImage
      img.onload = () => {
        setImage(img)
      }
    }
  }, [initialImage])

  const [brushSize, setBrushSize] = useState(20)
  const [mosaicStrength, setMosaicStrength] = useState(10)
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush')
  const [mosaicStyle, setMosaicStyle] = useState<'pixel' | 'blur' | 'hex' | 'circle' | 'diamond' | 'triangle' | 'scatter'>('pixel')
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const img = new Image()
    img.src = URL.createObjectURL(file)
    img.onload = () => {
      setImage(img)
    }
  }

  const canvasRef = useRef<{ exportImage: () => void; getDataUrl: () => string | null }>(null)

  const handleDownload = () => {
    setIsDownloadModalOpen(true)
  }

  const performDownload = () => {
    if (canvasRef.current) {
      canvasRef.current.exportImage()
    }
  }

  const handleApply = () => {
    if (onApply && canvasRef.current) {
      const dataUrl = canvasRef.current.getDataUrl()
      if (dataUrl) {
        onApply(dataUrl)
      }
    }
  }

  return (
    <div className="flex flex-col h-full relative">
      <input
        id="mosaic-upload"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      {/* Toolbar */}
      <div className="flex-none p-4 bg-white dark:bg-[#111111] border-b border-gray-200 dark:border-gray-800 z-10">
        <MosaicToolbar
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          mosaicStrength={mosaicStrength}
          setMosaicStrength={setMosaicStrength}
          tool={tool}
          setTool={setTool}
          mosaicStyle={mosaicStyle}
          setMosaicStyle={setMosaicStyle}
          onDownload={handleDownload}
          onApply={onApply ? handleApply : undefined}
          hasImage={!!image}
          onUploadClick={() => document.getElementById('mosaic-upload')?.click()}
        />
      </div>

      {/* Canvas Area */}
      <div className="flex-1 relative overflow-hidden bg-gray-100 dark:bg-black/50 flex items-center justify-center p-8">
        {!image ? (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl bg-white/50 dark:bg-white/5">
            <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4">
              <Upload size={32} />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">上传照片</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              上传一张照片开始涂抹马赛克，支持马赛克和模糊效果
            </p>
            <button
              onClick={() => document.getElementById('mosaic-upload')?.click()}
              className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full font-medium transition-colors"
            >
              选择图片
            </button>
          </div>
        ) : (
          <MosaicCanvas
            ref={canvasRef}
            image={image}
            brushSize={brushSize}
            mosaicStrength={mosaicStrength}
            tool={tool}
            mosaicStyle={mosaicStyle}
          />
        )}
      </div>

      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        onConfirm={performDownload}
        resourceType="mosaic"
      />
    </div>
  )
}
