"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { useImageUpload } from "../hooks/useImageUpload"
import { useFileDrop } from "../hooks/useFileDrop"
import { useToast } from "../hooks/useToast"
import ImageLibrary from "../components/ImageLibrary"
import StitchCanvas from "../components/StitchCanvas"
import StitchSettingsPanel from "../components/StitchSettingsPanel"
import GlobalHeader from "../components/GlobalHeader"
import Footer from "../components/Footer"
import FileDropOverlay from "../components/FileDropOverlay"
import ToastViewport from "../components/ui/ToastViewport"
import { SEO_CONFIG } from "./seo"
import ToolGuide, { type ToolGuideData } from "../components/ToolGuide"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import LoadingOverlay from "../components/LoadingOverlay"
import DownloadModal from "../components/DownloadModal"

const { TITLE_CN, DESCRIPTION_CN, PAGE_URL, IMAGE_URL } = SEO_CONFIG

// 本页正文：长图拼接工具专属内容（与其余工具页不重复）
const stitchGuide: ToolGuideData = {
  lead: '长图、电影台词、九宫格，用同一套排版逻辑一次搞定。',
  problem: '聊天记录、电影台词、网页长截图要拼成一张完整的长图，或者把九张照片排成整齐的宫格，是很多人日常都会遇到的需求。手动拼接时最常遇到三个麻烦：图片宽度不一致导致边缘对不齐、强行拉伸让画面变形、最后一行只剩一张图时被放得很大。这个工具把「线性拼接」和「网格布局」两种模式放在同一页，配合边缘对齐算法，让不同比例的图片也能和谐排列，整个过程都在浏览器本地完成，不上传任何图片。',
  steps: [
    {
      title: '上传并调整图片顺序',
      content: '点击上传或直接把图片拖进页面，最多支持 50 张。上传后图片会出现在左侧图片库，长按并拖动缩略图即可调整先后顺序，画布预览会实时更新。顺序就是最终拼接的顺序，建议先排好再设置布局。',
    },
    {
      title: '选择布局模式',
      content: '在右侧「布局模式」中选择：做长图、聊天记录或电影台词，选「线性拼接」；做九宫格、照片墙或规整的宫格排版，选「网格布局」。两种模式的参数完全不同，先选模式再调细节。',
    },
    {
      title: '设置方向或行列数',
      content: '线性模式下选择「纵向」（图片上下相接，适合长图与台词）或「横向」（图片左右相接，适合横幅）。网格模式下点选 1–3 行 × 1–3 列，例如朋友圈九宫格设为 3 行 3 列。',
    },
    {
      title: '选择填充方式与间距',
      content: '网格模式提供三种填充方式：边缘对齐让不同比例的图片左右边缘齐平且不裁剪；裁剪填满用统一格子裁齐，画面更工整；比例缩放完整保留图片、四周留白。再用「图片间距」滑块微调图片之间的空隙，范围 0–1000px。',
    },
    {
      title: '导出高清图片',
      content: '点击「立即下载」，选择 0.5x、1x 或 2x 分辨率，并选 PNG（透明背景）或 JPG（可调节质量）。做社交分享选 1x 即可，需要打印或大屏展示建议选 2x。',
    },
  ],
  params: [
    {
      name: '线性 / 网格',
      desc: '线性拼接把图片按顺序首尾相连，纵向适合长图与台词，横向适合横幅；网格布局把图片放进行列格子，适合宫格与照片墙。',
    },
    {
      name: '边缘对齐（fit）',
      desc: '每行高度自适应以填满宽度，不同比例的图片边缘齐平且不裁剪，专门解决电影台词截图宽高不一的问题，也不会强行拉伸最后一行。',
    },
    {
      name: '裁剪填满（cover）',
      desc: '使用固定大小的格子并自动裁剪多余部分，适合追求工整边框的九宫格；介意画面被裁掉时请改用边缘对齐或比例缩放。',
    },
    {
      name: '比例缩放（contain）',
      desc: '图片等比例缩放至格子内，不裁剪任何内容，四周会有留白，适合想完整保留每张图片的相册式排版。',
    },
    {
      name: '间距 / 分辨率',
      desc: '间距可调 0–1000px，做九宫格时设为 0 最整齐；分辨率提供 0.5x、1x、2x，越高越清晰，文件也越大。',
    },
  ],
  faqs: [
    {
      q: '电影台词拼接应该用哪种模式？',
      a: '用「线性拼接」并选「纵向」，图片会按上传顺序上下首尾相连，保持对话的连续性。不要用网格模式，否则台词顺序会被打乱。',
    },
    {
      q: '图片比例不一致，怎么才能对齐？',
      a: '在网格模式下选「边缘对齐」，系统会自动按比例缩放，让同一行图片的左右边缘齐平，而且不裁剪画面内容。想要完全统一的方块再选「裁剪填满」。',
    },
    {
      q: '最后一行只有一张图会被拉伸吗？',
      a: '不会。边缘对齐算法会自动控制最后一行的尺寸，按原比例显示，不会把单张图片强行拉满整行。',
    },
    {
      q: '拼接后图片会变模糊吗？',
      a: '不会。工具使用浏览器原生 Canvas 渲染，保留原图像素细节，导出时选 1x 或 2x 即可获得清晰长图。清晰度上限仍取决于你上传的原图。',
    },
    {
      q: '一次最多能拼多少张？',
      a: '最多支持 50 张。由于是本地处理，实际流畅度取决于设备内存；图片始终留在你的浏览器里，不会上传服务器。',
    },
  ],
}

export default function StitchPage() {
  // 状态管理
  const [images, setImages] = useState<any[]>([]) // 所有上传的图片
  const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]) // 选中的图片ID
  const [isMobile, setIsMobile] = useState(false)
  const [mobileActiveTab, setMobileActiveTab] = useState<'images' | 'puzzles'>('images')

  // 移动端检测
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Refs required by useImageUpload
  const canvasImageIdsRef = useRef(new Set())
  const libraryImageIdsRef = useRef(new Set())

  // 全局消息提示
  const { toasts, show: showToast, dismiss: dismissToast } = useToast()

  // 图片管理 hook
  const {
    addFiles,
    handleImageUpload,
    handleDeleteImage,
    handleImageReorder,
    handleImageSelect: handleImageSelectFromHook
  } = useImageUpload({
    maxImages: 50,
    images,
    setImages,
    selectedImageIds,
    setSelectedImageIds,
    canvasImageIdsRef,
    libraryImageIdsRef,
    autoArrange: false,
    rows: null as any,
    columns: 3,
    onNotify: showToast,
  }) as any

  // 包装选择逻辑
  const handleImageSelect = (id: string) => {
    handleImageSelectFromHook(id)
  }

  // 状态管理 - 其他
  const [layoutMode, setLayoutMode] = useState('linear') // 'linear' | 'grid'
  const [direction, setDirection] = useState('vertical') // 'vertical' | 'horizontal'
  const [rows, setRows] = useState(1) // Grid rows
  const [columns, setColumns] = useState(1) // Grid columns
  const [gridFillMode, setGridFillMode] = useState('fit') // 'fit' | 'cover' | 'contain'
  const [spacing, setSpacing] = useState(0)
  const [isLibraryOpen, setIsLibraryOpen] = useState(true)
  const [isSettingsPanelOpen, setIsSettingsPanelOpen] = useState(true) // PC端右侧设置面板
  const [exportResolution, setExportResolution] = useState(2)
  const [exportFormat, setExportFormat] = useState('jpeg') // 'png' | 'jpeg'
  const [exportQuality, setExportQuality] = useState(0.8) // 0 - 1
  const [isExporting, setIsExporting] = useState(false)
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false)

  // 初始化时，如果移动端，默认收起库以显示画布
  useEffect(() => {
    if (isMobile) {
      setIsLibraryOpen(false)
      setIsSettingsPanelOpen(false) // 移动端不显示右侧面板
    } else {
      setIsLibraryOpen(true)
      setIsSettingsPanelOpen(true)
    }
  }, [isMobile])

  // Refs
  const stitchCanvasRef = useRef<any>(null)

  // 同步更新 ref 缓存
  useEffect(() => {
    canvasImageIdsRef.current = new Set(selectedImageIds)
  }, [selectedImageIds])

  useEffect(() => {
    libraryImageIdsRef.current = new Set(images.map(img => img.id))
  }, [images])

  // 处理图片选择
  const selectedImages = images.filter(img => selectedImageIds.includes(img.id))

  // 整页拖拽添加图片
  const isFileDropBlocked = isDownloadModalOpen || isExporting
  const { isDragging: isFileDragging, fileCount: draggedFileCount } = useFileDrop({
    enabled: !isFileDropBlocked,
    onFiles: async (files) => {
      const result = await addFiles(files)
      if (result.added > 0) {
        showToast(`已添加 ${result.added} 张图片`, "success")
      }
    },
    onDisabledDrop: () => {
      showToast("正在导出图片，请稍后再添加", "info")
    },
  })

  // 导出处理
  const handleExport = () => {
    if (!stitchCanvasRef.current || isExporting) return
    setIsDownloadModalOpen(true)
  }

  const performActualExport = async () => {
    if (!stitchCanvasRef.current || isExporting) return

    try {
      setIsExporting(true)

      // 给浏览器渲染 LoadingOverlay 的时间 (300ms)
      await new Promise(resolve => setTimeout(resolve, 300))

      if (!stitchCanvasRef.current) return

      const dataUrl = await stitchCanvasRef.current.exportImage({
        format: exportFormat,
        quality: exportQuality
      })

      if (dataUrl) {
        // 创建下载链接
        const extension = exportFormat === 'jpeg' ? 'jpg' : 'png'
        const link = document.createElement('a')
        link.href = dataUrl
        link.download = `stitch_image_${new Date().getTime()}.${extension}`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        // 释放 Blob URL 内存
        setTimeout(() => URL.revokeObjectURL(dataUrl), 100)
      } else {
        alert("导出失败，请重试")
      }
    } catch (error) {
      console.error("Export failed:", error)
      alert("导出失败，请重试")
    } finally {
      setIsExporting(false)
    }
  }

  // 结构化数据 (JSON-LD Schema)
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": TITLE_CN,
    "description": DESCRIPTION_CN,
    "url": PAGE_URL,
    "image": IMAGE_URL,
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web浏览器（无需安装）",
    "browserRequirements": "Chrome、Edge、Firefox、Safari最新版",
    "featureList": [
      "图片纵向一键拼接",
      "图片横向一键拼接",
      "网格布局拼接（1-3行 × 1-3列）",
      "自定义图片间距 (0-1000px)",
      "透明背景支持",
      "高清 JPG/PNG 导出",
      "多倍分辨率选择 (0.5x, 1.0x, 2.0x)",
      "纯前端处理，不上传图片到服务器"
    ],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "CNY"
    }
  }

  return (
    <>
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      {/* 结构化数据 (JSON-LD Schema) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData)
        }}
      />

      {/* SEO: H1 标题 - 对屏幕阅读器可见，视觉上隐藏 */}
      <h1 className="sr-only">{TITLE_CN}</h1>
      {/* SEO: H2 子标题 - 描述主要功能区域 */}
      <h2 className="sr-only">长图拼接编辑区域</h2>

      {/* SEO: 页面说明文字 - 对搜索引擎可见，视觉上隐藏 */}
      <div className="sr-only">
        <p>
          免费在线长图拼接工具，专业的无损拼图制作软件。支持多张图片纵向拼接（垂直拼接）、横向拼接（水平拼接）以及智能网格布局（1-3行×1-3列）。
          内置“边缘对齐”（Seamless）、“裁剪填满”（Cover）和“比例缩放”（Contain）多种排版模式，让电影台词拼接、手机长图制作与宫格排版更专业。
        </p>
        <p>
          核心功能：自定义图片间距、无损边缘对齐算法、2倍超高清导出。采用纯本地 Canvas 技术，100% 保护隐私，无需上传。
        </p>
      </div>

      <GlobalHeader />

      {/* 文件拖拽提示层 */}
      <FileDropOverlay
        visible={isFileDragging}
        count={draggedFileCount}
        maxImages={50}
      />

      {/* 全局消息提示 */}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />



      <div className="flex-1 flex overflow-hidden relative">
        {/* 左侧图片库 */}
        <div
          className={`
            transition-all duration-300 ease-in-out relative z-50 overflow-hidden
            ${isMobile ? (isLibraryOpen ? 'w-full fixed inset-0' : 'w-0') : (isLibraryOpen ? 'w-[320px]' : 'w-0')}
            flex-shrink-0 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111111]
          `}
        >
          <div className="h-full flex flex-col">
            {isMobile && (
              <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">选择拼接图片</h2>
                  <p className="text-xs text-gray-400">选择您想要拼接的图片</p>
                </div>
                <button
                  onClick={() => setIsLibraryOpen(false)}
                  className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full"
                >
                  <PanelLeftClose size={20} />
                </button>
              </div>
            )}
            <div className={`flex-1 overflow-hidden ${isMobile ? 'w-full' : 'w-[320px]'} p-4`}>
              <ImageLibrary
                images={images}
                selectedImageIds={selectedImageIds}
                maxImages={50}
                isOpen={true}
                onImageSelect={handleImageSelect}
                onImageUpload={handleImageUpload}
                onDeleteImage={handleDeleteImage}
                onImageReorder={handleImageReorder}
                mobileActiveTab={mobileActiveTab}
                isMobile={isMobile}
                onClose={() => setIsLibraryOpen(false)}
                dragDropHint
              />
            </div>
          </div>
        </div>

        {/* 侧边栏切换按钮 (Desktop only, mobile has it inside library or managed differently) */}
        {!isMobile && (
          <button
            onClick={() => setIsLibraryOpen(!isLibraryOpen)}
            className="absolute top-4 z-[60] p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 ease-in-out flex items-center justify-center"
            style={{
              left: '16px',
              transform: isLibraryOpen ? 'translateX(310px)' : 'translateX(0)',
            }}
            aria-label={isLibraryOpen ? "收起图片库" : "展开图片库"}
          >
            {isLibraryOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
          </button>
        )}

        {/* 移动端顶部悬浮切换按钮 */}
        {isMobile && !isLibraryOpen && (
          <button
            onClick={() => setIsLibraryOpen(true)}
            className={`
              absolute top-4 left-4 z-40 flex items-center gap-2 px-4 py-2.5 
              bg-blue-600 text-white rounded-full shadow-lg shadow-blue-500/30 
              active:scale-95 transition-all
              ${selectedImageIds.length === 0 ? 'animate-bounce' : ''}
            `}
          >
            <PanelLeftOpen size={20} />
            {selectedImageIds.length === 0 && <span className="text-sm font-bold">打开图片库</span>}
            {selectedImageIds.length === 0 && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            )}
          </button>
        )}

        {/* 中间画布区域 */}
        <div className="flex-1 relative flex flex-col min-w-0">
          {/* 画布 */}
          <div className="flex-1 overflow-hidden relative p-4 lg:p-6">
            {(() => {
              const StitchCanvasAny = StitchCanvas as any
              return (
                <StitchCanvasAny
                  ref={stitchCanvasRef}
                  images={selectedImages}
                  layoutMode={layoutMode}
                  direction={direction}
                  rows={rows}
                  columns={columns}
                  gridFillMode={gridFillMode}
                  spacing={spacing}
                  exportResolution={exportResolution}
                  onOpenLibrary={() => setIsLibraryOpen(true)}
                  isMobile={isMobile}
                />
              )
            })()}
          </div>
        </div>

        {/* 右侧设置面板 */}
        <StitchSettingsPanel
          layoutMode={layoutMode}
          onLayoutModeChange={setLayoutMode}
          direction={direction}
          onDirectionChange={setDirection}
          rows={rows}
          onRowsChange={setRows}
          columns={columns}
          onColumnsChange={setColumns}
          gridFillMode={gridFillMode}
          onGridFillModeChange={setGridFillMode}
          spacing={spacing}
          onSpacingChange={setSpacing}
          onExport={handleExport}
          isExporting={isExporting}
          exportResolution={exportResolution}
          onExportResolutionChange={setExportResolution}
          exportFormat={exportFormat}
          onExportFormatChange={setExportFormat}
          exportQuality={exportQuality}
          onExportQualityChange={setExportQuality}
          isMobile={isMobile}
          mobileVisible={!isLibraryOpen}
          hasImages={selectedImageIds.length > 0}
          isOpen={isSettingsPanelOpen}
          onToggle={() => setIsSettingsPanelOpen(!isSettingsPanelOpen)}
        />
      </div>

      {/* Loading Overlay placed at the end to ensure it sits on top */}
      <LoadingOverlay isVisible={isExporting} message="正在生成高清长图，请稍候..." />

      <DownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        onConfirm={performActualExport}
        resourceType="stitch"
      />
    </div>

    <ToolGuide data={stitchGuide} />
    <Footer />
    </>
  )
}
