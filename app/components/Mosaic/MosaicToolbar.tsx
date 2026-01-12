"use client"

import React from "react"
import { Eraser, Brush, Download, ImagePlus } from "lucide-react"

type MosaicStyle = 'pixel' | 'blur' | 'hex' | 'circle' | 'diamond' | 'triangle' | 'scatter'

interface MosaicToolbarProps {
  brushSize: number
  setBrushSize: (size: number) => void
  mosaicStrength: number
  setMosaicStrength: (strength: number) => void
  tool: 'brush' | 'eraser'
  setTool: (tool: 'brush' | 'eraser') => void
  mosaicStyle: MosaicStyle
  setMosaicStyle: (style: MosaicStyle) => void
  onDownload: () => void
  onApply?: () => void
  hasImage: boolean
  onUploadClick: () => void
}

const STYLES: { id: MosaicStyle; name: string; icon: React.ReactNode }[] = [
  { id: 'pixel', name: '方块', icon: <div className="w-4 h-4 bg-current opacity-80" /> },
  { id: 'blur', name: '模糊', icon: <div className="w-4 h-4 bg-current opacity-80 blur-[2px] rounded-sm" /> },
  { id: 'hex', name: '六边形', icon: <div className="w-4 h-4 bg-current opacity-80" style={{ clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' }} /> },
  { id: 'circle', name: '圆形', icon: <div className="w-4 h-4 bg-current opacity-80 rounded-full" /> },
  { id: 'diamond', name: '菱形', icon: <div className="w-4 h-4 bg-current opacity-80 rotate-45 scale-75" /> },
  { id: 'triangle', name: '三角形', icon: <div className="w-4 h-4 bg-current opacity-80" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} /> },
  { id: 'scatter', name: '散点', icon: <div className="grid grid-cols-2 gap-0.5"><div className="w-1.5 h-1.5 bg-current opacity-80" /><div className="w-1.5 h-1.5 bg-current opacity-40" /><div className="w-1.5 h-1.5 bg-current opacity-20" /><div className="w-1.5 h-1.5 bg-current opacity-60" /></div> },
]

export default function MosaicToolbar({
  brushSize,
  setBrushSize,
  mosaicStrength,
  setMosaicStrength,
  tool,
  setTool,
  mosaicStyle,
  setMosaicStyle,
  onDownload,
  onApply,
  hasImage,
  onUploadClick
}: MosaicToolbarProps) {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between w-full max-w-6xl mx-auto gap-4">
      {/* Thinner Slider Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        input[type='range'] {
          -webkit-appearance: none;
          background: transparent;
        }
        input[type='range']::-webkit-slider-runnable-track {
          width: 100%;
          height: 3px;
          cursor: pointer;
          background: #e5e7eb;
          border-radius: 99px;
        }
        .dark input[type='range']::-webkit-slider-runnable-track {
          background: #374151;
        }
        input[type='range']::-webkit-slider-thumb {
          height: 12px;
          width: 12px;
          border-radius: 99px;
          background: #2563eb;
          cursor: pointer;
          -webkit-appearance: none;
          margin-top: -4.5px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        input[type='range']:focus {
          outline: none;
        }
      `}} />
      <div className="flex flex-wrap items-center gap-4">
        {/* Upload Button */}
        <button
          onClick={onUploadClick}
          className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
          title="更换图片"
        >
          <ImagePlus size={20} />
          <span className="text-[10px] mt-1">更换图片</span>
        </button>

        <div className="hidden md:block w-px h-8 bg-gray-200 dark:bg-gray-700" />

        {/* Tools */}
        <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <button
            onClick={() => setTool('brush')}
            className={`p-2 rounded-md transition-all ${tool === 'brush' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'}`}
            title="画笔"
          >
            <Brush size={20} />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-2 rounded-md transition-all ${tool === 'eraser' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'}`}
            title="橡皮擦"
          >
            <Eraser size={20} />
          </button>
        </div>

        {/* Sliders */}
        <div className="flex items-center gap-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[10px] text-gray-500 px-1">
              <span>画笔</span>
              <span>{brushSize}</span>
            </div>
            <input
              type="range"
              min="5"
              max="150"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-24 md:w-32 cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[10px] text-gray-500 px-1">
              <span>程度</span>
              <span>{mosaicStrength}</span>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              value={mosaicStrength}
              onChange={(e) => setMosaicStrength(parseInt(e.target.value))}
              className="w-24 md:w-32 cursor-pointer"
            />
          </div>
        </div>

        <div className="hidden lg:block w-px h-8 bg-gray-200 dark:bg-gray-700" />

        {/* Style Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-800">
          {STYLES.map((style) => (
            <button
              key={style.id}
              onClick={() => setMosaicStyle(style.id)}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg transition-all ${mosaicStyle === style.id
                ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 ring-1 ring-blue-500/20'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/5'
                }`}
            >
              <div className={`${mosaicStyle === style.id ? 'text-blue-600' : 'text-gray-400'}`}>
                {style.icon}
              </div>
              <span className="text-[9px] mt-1 font-medium">{style.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onApply && (
          <button
            onClick={onApply}
            disabled={!hasImage}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-medium transition-all ${hasImage
              ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/30 active:scale-95'
              : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
              }`}
          >
            确定
          </button>
        )}
        <button
          onClick={onDownload}
          disabled={!hasImage}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-medium transition-all ${hasImage
            ? (onApply ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30 active:scale-95')
            : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
            }`}
        >
          {onApply ? '预览下载' : (
            <>
              <Download size={18} />
              下载
            </>
          )}
        </button>
      </div>
    </div>
  )
}
