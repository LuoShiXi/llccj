'use client'

import React, { useState, useRef, useCallback, useMemo, useEffect, lazy, Suspense } from "react"
import { useRouter } from "next/navigation"
import { Crop, Trash2, Info, Sparkles, Settings, Upload, Download, QrCode } from "lucide-react"
import PuzzleCanvas from "~/components/PuzzleCanvas"
// 懒加载 ImageCropper（仅在需要时加载，减少初始包大小）
const ImageCropper = lazy(() => import("~/components/ImageCropper"))
const MosaicEditor = lazy(() => import("~/components/Mosaic/MosaicEditor"))
import ImageThumbnailList from "~/components/ImageThumbnailList"
import FloatingToolbar from "~/components/FloatingToolbar"
import FilterPanel from "~/components/FilterPanel"
import ControlSidebar from "~/components/ControlSidebar"
import GlobalHeader from "~/components/GlobalHeader"
import Footer from "~/components/Footer"
import LoadingOverlay from "~/components/LoadingOverlay"
import DownloadModal from "~/components/DownloadModal"
import FileDropOverlay from "~/components/FileDropOverlay"
import ToastViewport from "~/components/ui/ToastViewport"

// 导入 SEO 配置（Next.js 中不需要导出 meta 和 links）
import { SEO_CONFIG } from "./seo"
import ToolGuide, { type ToolGuideData } from "~/components/ToolGuide"

// 导入自定义 hooks
import { useImageUpload } from "~/hooks/useImageUpload"
import { useCanvasPosition } from "~/hooks/useCanvasPosition"
import { useFileDrop } from "~/hooks/useFileDrop"
import { useToast } from "~/hooks/useToast"

const { TITLE_CN, TITLE_EN, DESCRIPTION_CN, DESCRIPTION_EN, PAGE_URL, IMAGE_URL } = SEO_CONFIG

// 本页正文：在线图片编辑器专属内容（与其余工具页不重复）
const collageGuide: ToolGuideData = {
  lead: '把多张零散照片，排成一张你想要的图。',
  problem: '做朋友圈九宫格、电商主图、长图，或者把几张截图并在一起时，多数人要么打开复杂的修图软件，要么一张张手动对齐，既费时间又容易出错。这个工具把「上传、排版、修饰、导出」放进同一个页面：你可以自由拖拽摆放，也可以让图片自动排列；可以给单张图片裁剪、套滤镜、打马赛克，还可以调整背景、边框和间距。所有处理都在浏览器本地完成，图片不会上传到服务器。',
  steps: [
    {
      title: '上传图片',
      content: '点击上传或把图片直接拖进页面，支持 JPG、PNG、WebP、GIF、AVIF、BMP 等格式，一次最多 36 张。上传后图片进入底部图片库，拖动缩略图即可调整顺序。',
    },
    {
      title: '选择画布比例与排版方式',
      content: '在右侧面板选择 1:1、16:9、16:10、3:2、4:3、9:16 等画布比例，或勾选「不限制比例」让画布随内容伸缩。想快速对齐就开启「自动排列」并设置行列数——做九宫格设为 3 列 3 行；想自由摆放就用「磁性吸附」，图片拖到相近位置时会自动贴齐。',
    },
    {
      title: '修饰单张图片',
      content: '在画布上双击任意图片可进入裁剪模式，拖动 8 个控制点精准裁切；用「滤镜」给图片套用 12 种风格；用「马赛克」遮盖人脸、车牌或证件信息。选中图片后还能旋转、缩放，或添加文字说明。',
    },
    {
      title: '微调间距、背景与边框',
      content: '图片间距可在 0–20px 之间调节，让排列更整齐；背景支持纯色或自定义图片，并可调整缩放与透明度；边框可设置宽度、颜色和位置（画布边界或图片区域边界），做出统一的视觉风格。',
    },
    {
      title: '选择清晰度并导出',
      content: '点击下载，选择 1x、2x、3x 或 4x 清晰度，并决定按「画布尺寸」（含背景与边框）还是「图片区域」（仅图片内容）导出。选择 PNG 格式可保留透明背景，适合做设计素材。',
    },
  ],
  params: [
    {
      name: '画布比例',
      desc: '1:1 正方形、16:9 与 16:10 宽屏、3:2 与 4:3 标准、9:16 竖屏；移动端提供 1:1 与 9:16。选择「不限制比例」时画布会随图片内容自动伸缩。',
    },
    {
      name: '磁性吸附 / 图片间距',
      desc: '磁性吸附让图片拖到相近位置时自动对齐，吸附距离可调；图片间距设为 0–20px 可让排列更均匀。两者互斥，设置了间距就相当于关闭吸附。',
    },
    {
      name: '自动排列',
      desc: '按指定的行数和列数自动排布图片，PC 端最多 10 列，移动端最多 6 列。做九宫格时设为 3 列 3 行、间距 0，即可一键对齐。',
    },
    {
      name: '背景与边框',
      desc: '背景可为纯色或自定义图片，支持缩放与透明度调节；边框可设宽度（0–50px）、颜色，并决定加在画布边界还是图片区域边界。',
    },
    {
      name: '导出清晰度 / 下载方式',
      desc: '清晰度 1x–4x，做印刷或大屏展示建议 2x 以上；「画布尺寸」保留背景边框，「图片区域」只导出内容，配合透明背景可得到干净素材。',
    },
  ],
  faqs: [
    {
      q: '为什么导出的图片有点模糊？',
      a: '先在下载时选择 2x 以上的清晰度。另外，清晰度上限取决于原图分辨率，工具不会对不存在的细节凭空放大，建议尽量使用高清原图。',
    },
    {
      q: '一次最多能处理多少张图片？',
      a: '一次最多 36 张。超出数量的图片会被忽略，建议分批完成后再合成。图片在浏览器本地处理，数量较多时流畅度取决于设备内存。',
    },
    {
      q: '图片顺序乱了怎么调整？',
      a: '在底部图片库中直接拖动缩略图即可重新排序，画布会实时更新。做九宫格时建议先排好顺序再开启自动排列。',
    },
    {
      q: '怎么做出透明背景的拼图？',
      a: '把背景设置为「透明」，下载方式选「图片区域」，并以 PNG 格式导出，即可得到透明背景的拼图素材。',
    },
    {
      q: '图片会被上传到服务器吗？',
      a: '不会。所有上传、排版、修饰和导出都在你的浏览器本地完成，图片不会离开设备，也不需要注册账号。',
    },
  ],
}

// 类型定义
interface ImageItem {
  id: string
  url: string
  originalUrl?: string // 原始图片URL（裁剪前的原始图片），用于滤镜时恢复
  croppedOriginalUrl?: string // 裁剪后的原始图片URL（没有滤镜的版本），用于滤镜应用
  pixelWidth?: number
  pixelHeight?: number
}

interface CropperState {
  isOpen: boolean
  imageSrc: string | null
  imageIndex: number | null
}

interface AspectRatioOption {
  key: string
  label: string
}

interface MosaicState {
  isOpen: boolean
  imageSrc: string | null
  imageIndex: number | null
}

interface PuzzleCanvasRef {
  exportHighResImage: (resolution: number, downloadMode: string) => Promise<string | null>
  updateImage: (index: number, oldUrl: string, newUrl: string, cropInfo?: any) => void
  selectedImageId: string | null
  clearSelection: () => void
  getCanvasSize: () => { width: number; height: number }
  getActualCanvasSize: () => { width: number; height: number }
  getContentBounds: () => { width: number; height: number }
  getMaxImagePixels: () => { width: number; height: number }
  getCanvasState: () => any
  restoreCanvasState: (state: any) => void
  setPositionedPieces: (pieces: any[]) => void
  fabricCanvasRef: React.RefObject<any>
  addText: () => void
  updateActiveObjectStyle: (style: any) => void
  deleteActiveObject: () => void
}

const go: string = '/img/LOGO.png'

// 图片拼接应用，使用PuzzleCanvas组件处理拼图逻辑
export default function ImageCollagePage() {
  const router = useRouter()
  // 配置项
  const maxImages = 36 // 最多支持的图片数量

  // 状态管理
  const [images, setImages] = useState<ImageItem[]>([]) // 所有上传的图片URL数组，包含 pixelWidth 和 pixelHeight
  const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]) // 选中的图片ID数组
  const [magneticSnapEnabled, setMagneticSnapEnabled] = useState(true) // 磁性吸附开关
  const [magneticSnapDistance, setMagneticSnapDistance] = useState(10) // 磁性吸附距离
  const [imageSpacing, setImageSpacing] = useState(0) // 图片间距（0-20），非0时与吸附功能互斥
  const [autoArrange, setAutoArrange] = useState(false) // 自动排列开关
  const [columns, setColumns] = useState(3) // 自动排列时的列数
  const [rows, setRows] = useState<number | null>(null) // 自动排列时的行数（null 表示自动计算）
  const puzzleCanvasRef = useRef<PuzzleCanvasRef | null>(null) // PC端画布引用
  const mobilePuzzleCanvasRef = useRef<PuzzleCanvasRef | null>(null) // 移动端画布引用
  const canvasContainerRef = useRef<HTMLDivElement | null>(null) // PC端画布容器引用，用于计算位置
  const mobileCanvasContainerRef = useRef<HTMLDivElement | null>(null) // 移动端画布容器引用，用于计算位置
  // 缓存画布中的图片IDs（添加到画布上的图片）
  const canvasImageIdsRef = useRef(new Set())
  // 缓存图库中的所有图片IDs（所有上传的图片）
  const libraryImageIdsRef = useRef(new Set())
  // 背景设置状态
  const [backgroundColor, setBackgroundColor] = useState("transparent") // 背景颜色，默认为透明
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null) // 背景图片URL（固定比例填充画布）
  const [backgroundImageScale, setBackgroundImageScale] = useState(1.0) // 背景图片缩放比例（0.1-3.0）
  const [backgroundImageOpacity, setBackgroundImageOpacity] = useState(1.0) // 背景图片透明度（0-1）
  // 清晰度选择状态
  const [exportResolution, setExportResolution] = useState(2) // 默认2x原图
  // 下载方式状态
  const [downloadMode, setDownloadMode] = useState('content') // 'canvas' | 'content' - 按画布尺寸或按图片区域，默认图片区域
  // 边框设置状态
  const [borderWidth, setBorderWidth] = useState(0) // 边框大小（0-50px）
  const [borderColor, setBorderColor] = useState('#d1d5db') // 边框颜色（浅灰色）
  const [borderPosition, setBorderPosition] = useState('content') // 边框位置：'canvas' | 'content' - 画布边界 | 图片区域边界

  // 文字编辑状态
  const [activeObjectType, setActiveObjectType] = useState<string | null>(null)
  const [activeTextStyle, setActiveTextStyle] = useState<any>(null)

  // 画布比例状态（从PuzzleCanvas中移出，在这里管理）
  const [aspectRatio, setAspectRatio] = useState("1:1")
  // 不限制比例状态 - 初始值统一为false，避免hydration mismatch
  const [unrestrictedRatio, setUnrestrictedRatio] = useState(false)
  // 下载状态
  const [downloading, setDownloading] = useState(false)
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false)

  // 处理导航（已移除确认提示）
  const handleNavigation = useCallback((targetPath: string) => {
    router.push(targetPath)
    return true
  }, [router])

  // 检测是否为移动端 - 初始值统一为false，避免hydration mismatch
  const [isMobile, setIsMobile] = useState(false)
  // 移动端控制面板展开状态
  const [isMobileSidebarExpanded, setIsMobileSidebarExpanded] = useState(false)
  // 客户端挂载状态，用于避免hydration mismatch
  const [isMounted, setIsMounted] = useState(false)

  // 在客户端挂载后设置isMounted，避免hydration mismatch
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // 使用useEffect在客户端挂载后检测设备类型，避免hydration mismatch
  useEffect(() => {
    const checkMobile = () => {
      if (typeof window === 'undefined') return
      const mobile = window.innerWidth < 1024 // 使用1024px作为断点，与Tailwind的lg断点一致
      setIsMobile(mobile)

      // 如果切换到移动端，且当前比例不支持，则切换到1:1，并启用不限制比例
      if (mobile) {
        if (aspectRatio === "16:9" || aspectRatio === "4:3" || aspectRatio === "16:10" || aspectRatio === "3:2") {
          setAspectRatio("1:1")
        }
        // 移动端默认不限制比例
        setUnrestrictedRatio(true)
      } else {
        // PC端默认限制比例
        setUnrestrictedRatio(false)
      }
    }
    // 立即执行一次，确保在客户端首次渲染时设置正确的值
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [aspectRatio, setAspectRatio])

  // 移动端：页面隐藏时清除图片选中状态（切换应用、最小化等）
  useEffect(() => {
    if (!isMobile) return // 仅在移动端生效

    const handleVisibilityChange = () => {
      // 只在页面真正隐藏时清除选中状态（切换应用、最小化窗口等）
      if (document.hidden) {
        // 清除选中状态
        setSelectedImageIdFromCanvas(null)
        // 清除画布选中状态
        const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
        if (currentCanvasRef.current?.clearSelection) {
          currentCanvasRef.current.clearSelection()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [isMobile])

  // 移动端：当设置面板打开时，禁止主页面滚动，防止滑动冲突
  useEffect(() => {
    if (!isMounted || !isMobile) return

    if (isMobileSidebarExpanded) {
      // 禁止主页面滚动
      document.body.style.overflow = 'hidden'
      // 同时禁止触摸滚动
      document.body.style.touchAction = 'none'
    } else {
      // 恢复主页面滚动
      document.body.style.overflow = ''
      document.body.style.touchAction = ''
    }

    return () => {
      // 清理：确保在组件卸载时恢复滚动
      document.body.style.overflow = ''
      document.body.style.touchAction = ''
    }
  }, [isMobileSidebarExpanded, isMounted, isMobile])

  // 当下载方式变化时，同步边框位置（仅在 downloadMode 变化时同步一次）
  // 使用 ref 跟踪上一次的 downloadMode，避免重复触发
  const prevDownloadModeRef = useRef(downloadMode)
  useEffect(() => {
    // 只在 downloadMode 真正变化时同步（不监听 borderPosition，避免用户手动设置后被覆盖）
    if (prevDownloadModeRef.current !== downloadMode) {
      prevDownloadModeRef.current = downloadMode
      // 当下载方式为图片区域时，自动将边框位置设置为图片区域边界
      // 当下载方式为画布尺寸时，自动将边框位置设置为画布边界
      if (downloadMode === 'content') {
        setBorderPosition('content')
      } else if (downloadMode === 'canvas') {
        setBorderPosition('canvas')
      }
    }
  }, [downloadMode, setBorderPosition])

  // 使用画布位置计算 hook
  const {
    toolbarLeft,
    imageActionLeft,
    imageActionLeftMobile,
    imageLibraryLeft,
    imageLibraryLeftMobile,
    canvasWidth,
  } = useCanvasPosition({
    canvasContainerRef: isMobile ? mobileCanvasContainerRef : canvasContainerRef,
    isMobile,
    aspectRatio,
  }) as {
    toolbarLeft: number
    imageActionLeft: number
    imageActionLeftMobile: number
    imageLibraryLeft: number
    imageLibraryLeftMobile: number
    canvasWidth: number
  }

  // 移动端和桌面端使用不同的比例选项
  const aspectRatioOptions: AspectRatioOption[] = isMobile
    ? [
      { key: "1:1", label: "1:1 (正方形)" },
      { key: "9:16", label: "9:16 (竖屏)" },
    ]
    : [
      { key: "1:1", label: "1:1 (正方形)" },
      { key: "16:9", label: "16:9 (宽屏)" },
      { key: "16:10", label: "16:10 (宽屏)" },
      { key: "3:2", label: "3:2 (标准)" },
      { key: "4:3", label: "4:3 (标准)" },
      { key: "9:16", label: "9:16 (竖屏)" },
    ]

  // 裁剪器状态
  const [cropperState, setCropperState] = useState<CropperState>({
    isOpen: false,
    imageSrc: null,
    imageIndex: null,
  })

  // 马赛克编辑器状态
  const [mosaicState, setMosaicState] = useState<MosaicState>({
    isOpen: false,
    imageSrc: null,
    imageIndex: null,
  })

  // 全局消息提示
  const { toasts, show: showToast, dismiss: dismissToast } = useToast()

  // 使用图片上传和管理 hook
  const {
    addFiles,
    handleImageUpload: _handleImageUpload,
    handleImageSelect,
    handleDeleteImage: _handleDeleteImage,
    handleDeleteImageByUrl,
    handleDeleteImageById: handleDeleteImageByIdFromHook,
    handleImageReorder,
    fileInputRef,
    alertRef: _alertRef,
    lastLimitAlertTimeRef: _lastLimitAlertTimeRef,
  } = useImageUpload({
    maxImages,
    images,
    setImages,
    selectedImageIds,
    setSelectedImageIds,
    canvasImageIdsRef,
    libraryImageIdsRef,
    rows: rows as any,
    columns,
    autoArrange,
    onNotify: showToast,
  }) as {
    addFiles: (files: File[] | FileList) => Promise<{
      added: number
      rejected: number
      limitSkipped: number
      limitReached: boolean
      memoryWarning: boolean
      reasons: Record<string, number>
    }>
    handleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void
    handleImageSelect: (imageId: string) => void
    handleDeleteImage: (imageId: string) => void
    handleDeleteImageByUrl: (imageUrl: string) => void
    handleDeleteImageById: (imageId: string) => void
    handleImageReorder: (dragIndex: number, hoverIndex: number) => void
    fileInputRef: React.RefObject<HTMLInputElement>
    alertRef: React.RefObject<{ shouldShow: boolean; message: string }>
    lastLimitAlertTimeRef: React.RefObject<number>
  }

  // 直接使用原始的 handleImageUpload
  const handleImageUpload = _handleImageUpload

  // 空状态卡片自己的上传入口，避免依赖右侧面板是否展开
  const emptyStateFileInputRef = useRef<HTMLInputElement>(null)

  // 文件拖拽提示层是否被弹窗 / 导出流程阻塞
  const isFileDropBlocked =
    cropperState.isOpen ||
    mosaicState.isOpen ||
    isDownloadModalOpen ||
    downloading

  const { isDragging: isFileDragging, fileCount: draggedFileCount } = useFileDrop({
    enabled: isMounted && !isFileDropBlocked,
    onFiles: async (files) => {
      const result = await addFiles(files)

      if (result.added > 0) {
        showToast(`已添加 ${result.added} 张图片`, "success")
      }
    },
    onDisabledDrop: () => {
      if (downloading) {
        showToast("正在导出图片，请稍后再添加", "info")
      } else {
        showToast("请先关闭当前弹窗再添加图片", "info")
      }
    },
  })


  // 使用 ref 跟踪上一次处理的图片URL，避免重复弹窗
  const lastProcessedUrlsRef = useRef(new Set())
  // 使用 ref 跟踪是否已经弹过窗，避免同一批图片重复弹窗
  const hasShownAlertRef = useRef(false)

  // 当行列设置变化时，重置跟踪状态，允许新的弹窗
  useEffect(() => {
    lastProcessedUrlsRef.current = new Set()
    hasShownAlertRef.current = false
  }, [columns, rows])

  // 同步更新图库图片IDs缓存
  useEffect(() => {
    libraryImageIdsRef.current = new Set(images.map((img: ImageItem) => img.id))
  }, [images])

  // PC端：自动选中新上传的图片（单独处理，避免与移动端冲突）
  const prevPcImageIdsRef = useRef<Set<string>>(new Set())
  const pcInitializedRef = useRef(false)
  useEffect(() => {
    // 等待 isMounted 和 isMobile 正确设置后再执行
    if (!isMounted) return

    if (isMobile) {
      // 移动端时，重置PC端的初始化状态
      if (pcInitializedRef.current) {
        pcInitializedRef.current = false
        prevPcImageIdsRef.current = new Set()
      }
      return
    }

    // PC端逻辑
    const currentImageIds = new Set(images.map((img: ImageItem) => img.id))

    // 初始化：记录当前所有图片的ID（只在PC端且未初始化时执行）
    if (!pcInitializedRef.current) {
      prevPcImageIdsRef.current = currentImageIds
      pcInitializedRef.current = true
      // 初始化时不自动选中已有图片，只记录
      return
    }

    const prevImageIds = prevPcImageIdsRef.current

    // 检查是否有新图片上传（当前图片IDs中有不在上一次列表中的）
    const newImageIds = Array.from(currentImageIds).filter(id => !prevImageIds.has(id))

    if (newImageIds.length > 0) {
      // 自动选中新上传的图片（使用 setTimeout 确保在状态更新后执行）
      setTimeout(() => {
        setSelectedImageIds((prevIds: string[]) => {
          const existingIdsSet = new Set(prevIds)
          const uniqueNewIds = newImageIds.filter(id => !existingIdsSet.has(id))
          if (uniqueNewIds.length > 0) {
            return [...prevIds, ...uniqueNewIds]
          }
          return prevIds
        })
      }, 0)
    }

    // 更新上一次的图片IDs
    prevPcImageIdsRef.current = currentImageIds
  }, [images, isMobile, isMounted, setSelectedImageIds])

  // 移动端：自动选中新上传的图片（单独处理，避免与PC端冲突）
  const prevMobileImageIdsRef = useRef<Set<string>>(new Set())
  const mobileInitializedRef = useRef(false)
  useEffect(() => {
    // 等待 isMounted 和 isMobile 正确设置后再执行
    if (!isMounted) return

    if (!isMobile) {
      // PC端时，重置移动端的初始化状态
      mobileInitializedRef.current = false
      prevMobileImageIdsRef.current = new Set()
      return
    }

    const currentImageIds = new Set(images.map((img: ImageItem) => img.id))

    // 初始化：记录当前所有图片的ID
    if (!mobileInitializedRef.current) {
      prevMobileImageIdsRef.current = currentImageIds
      mobileInitializedRef.current = true
      return
    }

    const prevImageIds = prevMobileImageIdsRef.current

    // 检查是否有新图片上传（当前图片IDs中有不在上一次列表中的）
    const newImageIds = Array.from(currentImageIds).filter(id => !prevImageIds.has(id))

    if (newImageIds.length > 0) {
      // 自动选中新上传的图片
      setSelectedImageIds((prevIds: string[]) => {
        const existingIdsSet = new Set(prevIds)
        const uniqueNewIds = newImageIds.filter(id => !existingIdsSet.has(id))
        if (uniqueNewIds.length > 0) {
          return [...prevIds, ...uniqueNewIds]
        }
        return prevIds
      })
    }

    // 更新上一次的图片IDs
    prevMobileImageIdsRef.current = currentImageIds
  }, [images, isMobile, isMounted, setSelectedImageIds])

  // 当 selectedImageIds 变化时，同步更新画布图片IDs缓存
  useEffect(() => {
    canvasImageIdsRef.current = new Set(selectedImageIds)
  }, [selectedImageIds])

  // 使用 ref 跟踪上一次弹窗的时间，避免在用户操作画布时频繁弹窗
  const lastExceedLimitAlertTimeRef = useRef(0)

  // 处理图片超出行列限制的回调函数
  const handleImagesExceedLimit = useCallback((imageUrls: string[]) => {
    // 只有在启用了自动排列时，才处理超出限制的图片
    // 如果未启用自动排列，用户可以自由拖动图片，不受限制
    if (!autoArrange) {
      return
    }

    if (!imageUrls || imageUrls.length === 0) return

    // 将URL数组转换为Set，用于比较
    const currentUrlsSet = new Set(imageUrls)

    // 检查是否与上一次处理的URL相同（避免重复弹窗）
    const urlsEqual = currentUrlsSet.size === lastProcessedUrlsRef.current.size &&
      [...currentUrlsSet].every((url: string) => lastProcessedUrlsRef.current.has(url))

    // 根据URL找到对应的图片ID
    const imageIdsToUnselect = imageUrls
      .map((url: string) => {
        const image = images.find((img: ImageItem) => img.url === url)
        return image?.id
      })
      .filter((id: string | undefined): id is string => id !== undefined)

    if (imageIdsToUnselect.length === 0) return

    // 如果URL相同且已经弹过窗，只更新选中状态，不弹窗
    if (urlsEqual && hasShownAlertRef.current) {
      setSelectedImageIds((prevIds: string[]) => prevIds.filter((id: string) => !imageIdsToUnselect.includes(id)))
      return
    }

    // 防抖：如果距离上次弹窗不到5秒，且URL相同，不弹窗（避免用户操作画布时频繁弹窗）
    const now = Date.now()
    const timeSinceLastAlert = now - lastExceedLimitAlertTimeRef.current
    if (urlsEqual && timeSinceLastAlert < 5000) {
      // 只更新选中状态，不弹窗
      setSelectedImageIds((prevIds: string[]) => prevIds.filter((id: string) => !imageIdsToUnselect.includes(id)))
      return
    }

    // 更新上一次处理的URL和弹窗状态
    lastProcessedUrlsRef.current = currentUrlsSet
    hasShownAlertRef.current = true
    lastExceedLimitAlertTimeRef.current = now

    // 弹窗提示用户（只弹一次）
    const count = imageIdsToUnselect.length
    const message = `由于设置了行列限制（${rows}行 × ${columns}列），有 ${count} 张图片超出了限制，这些图片将被自动取消选中。`

    // 直接使用 alert，不需要 setTimeout
    alert(message)

    // 从选中列表中移除这些图片
    setSelectedImageIds((prevIds: string[]) => prevIds.filter((id: string) => !imageIdsToUnselect.includes(id)))
  }, [images, autoArrange, rows, columns])

  // 根据 selectedImageId 删除图片（用于移动端操作栏）
  // 注意：selectedImageId 实际上是图片的 URL，不是 ID
  const handleDeleteImageById = useCallback((imageIdOrUrl: string) => {
    if (!imageIdOrUrl) {
      console.warn('handleDeleteImageById: imageIdOrUrl is null or undefined')
      return
    }
    // 先尝试通过 URL 查找（因为 selectedImageId 实际上是 URL）
    let image = images.find((img: ImageItem) => img.url === imageIdOrUrl)
    // 如果找不到，再尝试通过 ID 查找
    if (!image) {
      image = images.find((img: ImageItem) => img.id === imageIdOrUrl)
    }
    if (image) {
      // 同时从选中列表中移除
      setSelectedImageIds((prevIds: string[]) => prevIds.filter((id: string) => id !== image.id))
      // 删除图片
      handleDeleteImageByIdFromHook(image.id)
      // 清除画布上的选中状态
      const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
      if (currentCanvasRef.current?.clearSelection) {
        currentCanvasRef.current.clearSelection()
      }
    } else {
      console.warn('handleDeleteImageById: image not found for id/url:', imageIdOrUrl)
    }
  }, [images, handleDeleteImageByIdFromHook, setSelectedImageIds])

  // 获取当前选中的图片ID（从 PuzzleCanvas ref）
  const [selectedImageIdFromCanvas, setSelectedImageIdFromCanvas] = useState<string | null>(null)

  // 图库收起状态
  const [isImageLibraryCollapsed, setIsImageLibraryCollapsed] = useState(true) // 默认收起

  // 滤镜面板显示状态
  const [showFilterPanel, setShowFilterPanel] = useState(false)

  // 处理展开图库：同时清除画布选择并展开图库
  const handleExpandLibrary = useCallback((e?: React.MouseEvent) => {
    // 阻止事件冒泡，防止触发画布的点击事件
    if (e) {
      e.stopPropagation()
      e.preventDefault()
    }
    // 先清除 selectedImageIdFromCanvas 状态，避免触发自动收起逻辑
    setSelectedImageIdFromCanvas(null)
    // 清除画布选择
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    if (currentCanvasRef.current?.clearSelection) {
      currentCanvasRef.current.clearSelection()
    }
    // 展开图库
    setIsImageLibraryCollapsed(false)
  }, [])

  // 当画布上选中图片时，如果图库是展开的，就收起图库
  useEffect(() => {
    if (selectedImageIdFromCanvas && !isImageLibraryCollapsed) {
      setIsImageLibraryCollapsed(true)
    }
  }, [selectedImageIdFromCanvas, isImageLibraryCollapsed])

  // 使用事件监听替代轮询检查 selectedImageId 变化
  useEffect(() => {
    // 使用轮询方式检查，因为 canvas 可能异步初始化
    const checkSelection = () => {
      const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
      const currentId = currentCanvasRef.current?.selectedImageId || null
      setSelectedImageIdFromCanvas((prev: string | null) => {
        // 只有当值真正变化时才更新，避免不必要的重新渲染
        return currentId !== prev ? currentId : prev
      })
    }

    // 立即检查一次
    checkSelection()

    // 设置轮询检查（每100ms检查一次）
    const intervalId = setInterval(checkSelection, 100)

    // 同时尝试设置事件监听（如果 canvas 已初始化）
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    const canvas = currentCanvasRef.current?.fabricCanvasRef?.current
    if (canvas) {
      const handleSelectionChange = () => {
        // 延迟检查，避免频繁更新
        requestAnimationFrame(() => {
          checkSelection()
        })
      }

      // 监听画布选择变化事件
      canvas.on('selection:created', handleSelectionChange)
      canvas.on('selection:updated', handleSelectionChange)
      canvas.on('selection:cleared', handleSelectionChange)

      return () => {
        clearInterval(intervalId)
        if (canvas) {
          canvas.off('selection:created', handleSelectionChange)
          canvas.off('selection:updated', handleSelectionChange)
          canvas.off('selection:cleared', handleSelectionChange)
        }
      }
    }

    return () => {
      clearInterval(intervalId)
    }
  }, [isMobile])


  // 使用 useRef 保存 selectedImageUrls，只有真正变化时才更新引用
  const selectedImageUrlsRef = useRef<string[]>([])

  // 计算新的 URL 列表 - 按照 images 数组的顺序，而不是 selectedImageIds 的顺序
  const newUrls = useMemo(() => {
    // 创建一个 selectedImageIds 的 Set，用于快速查找
    const selectedIdsSet = new Set(selectedImageIds)
    // 按照 images 数组的顺序，只包含选中的图片
    const urls = images
      .filter((img: ImageItem) => selectedIdsSet.has(img.id))
      .map((img: ImageItem) => img.url)

    return urls
  }, [selectedImageIds, images])

  // 深度比较：只有当 URL 列表真正变化时才更新引用
  const selectedImageUrls: string[] = useMemo(() => {
    const oldUrls = selectedImageUrlsRef.current

    // 检查长度是否相同
    if (oldUrls.length !== newUrls.length) {
      selectedImageUrlsRef.current = newUrls
      return newUrls
    }

    // 检查每个 URL 是否相同
    const hasChanged = newUrls.some((url: string, index: number) => url !== oldUrls[index])

    if (hasChanged) {
      selectedImageUrlsRef.current = newUrls
      return newUrls
    }

    // 如果没有变化，返回旧的引用
    return oldUrls
  }, [newUrls])

  const downloadImage = useCallback(async () => {
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    if (!currentCanvasRef.current) {
      return
    }

    setIsDownloadModalOpen(true)
  }, [isMobile])

  const performActualDownload = useCallback(async () => {
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    if (!currentCanvasRef.current) {
      return
    }

    if (downloading) return;
    setDownloading(true);

    try {
      // 确保画布完全渲染后再导出
      const canvas = currentCanvasRef.current.fabricCanvasRef?.current;
      if (canvas) {
        canvas.renderAll();
        // 等待一帧，确保渲染完成
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }

      // Call the export function from PuzzleCanvas with selected resolution and download mode
      const dataUrl = await currentCanvasRef.current.exportHighResImage(exportResolution, downloadMode)

      if (!dataUrl) {
        alert("导出失败，请重试")
        return
      }

      // 验证 dataURL 是否有效
      if (!dataUrl.startsWith('data:image/')) {
        alert("导出失败：图片数据无效")
        return
      }

      // Create download link
      const link = document.createElement("a")
      const modeText = downloadMode === 'content' ? '图片区域' : '画布尺寸'
      const fileName = `图片作品_${modeText}_${exportResolution}x_${Date.now()}.png`

      // 设置下载属性
      link.download = fileName
      link.href = dataUrl
      link.style.display = 'none'

      // 添加到 DOM
      document.body.appendChild(link)

      // 使用 setTimeout 确保链接已添加到 DOM
      await new Promise(resolve => setTimeout(resolve, 10))

      // 触发点击
      link.click()

      // 清理
      await new Promise(resolve => setTimeout(resolve, 100))

      try {
        if (link.parentNode) {
          document.body.removeChild(link)
        }
      } catch (cleanupError) {
        // 清理失败，忽略错误
      }

      // 释放 blob URL（如果需要的话）
      // 注意：dataURL 不需要释放，只有 blob URL 才需要
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      alert(`导出失败：${errorMessage}`)
    } finally {
      setDownloading(false)
    }
  }, [exportResolution, downloadMode, isMobile, downloading])

  // 处理画布上图片双击事件
  const handleCanvasImageDoubleClick = useCallback((imageIdOrUrl: string, index: number) => {
    // imageIdOrUrl 实际上是图片的 URL（在 usePuzzlePieces 中，imageId = imageUrl）
    // index 是图片在 selectedImageUrls 数组中的索引
    if (imageIdOrUrl && index !== undefined && index !== null) {
      setCropperState({
        isOpen: true,
        imageSrc: imageIdOrUrl,
        imageIndex: index,
      })
    } else {
      console.warn('handleCanvasImageDoubleClick: invalid parameters', { imageIdOrUrl, index })
    }
  }, [])

  // 处理裁剪图片（从操作面板触发）
  const handleCropImage = useCallback((imageIdOrUrl: string) => {
    if (!imageIdOrUrl) {
      console.warn('handleCropImage: imageIdOrUrl is null or undefined')
      return
    }

    // 找到对应的图片
    let image = images.find((img: ImageItem) => img.url === imageIdOrUrl)
    if (!image) {
      image = images.find((img: ImageItem) => img.id === imageIdOrUrl)
    }

    if (!image) {
      console.warn('handleCropImage: image not found for id/url:', imageIdOrUrl)
      return
    }

    // 找到该图片在 selectedImageUrls 中的索引
    const imageIndex = selectedImageUrls.findIndex((url: string) => url === image.url)

    if (imageIndex === -1) {
      console.warn('handleCropImage: image not found in selectedImageUrls')
      return
    }

    setCropperState({
      isOpen: true,
      imageSrc: image.url,
      imageIndex: imageIndex,
    })
  }, [images, selectedImageUrls])

  // 处理裁剪完成
  const handleCropComplete = useCallback((croppedImageUrl: string, cropInfo: any) => {
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    if (cropperState.imageIndex !== null && currentCanvasRef.current && cropperState.imageSrc) {
      // 更新 selectedImageUrls 数组中的 URL
      const newUrls = [...selectedImageUrls]
      newUrls[cropperState.imageIndex] = croppedImageUrl

      // ⭐ 关键修复：同步更新 images 数组中的 URL，防止添加新图片时被重置
      // 找到对应的图片 ID
      const selectedId = selectedImageIds[cropperState.imageIndex]
      if (selectedId) {
        setImages((prevImages: ImageItem[]) =>
          prevImages.map((img: ImageItem) => {
            if (img.id === selectedId) {
              // 更新为裁剪后的 URL，但保留原始URL（如果存在）
              const updatedItem: ImageItem = { ...img, url: croppedImageUrl }
              // 如果还没有保存原始URL，则保存当前裁剪前的URL作为原始URL
              if (!updatedItem.originalUrl && cropperState.imageSrc) {
                updatedItem.originalUrl = cropperState.imageSrc
              }
              // 保存裁剪后的原始图片URL（没有滤镜的版本），用于后续滤镜应用
              updatedItem.croppedOriginalUrl = croppedImageUrl
              return updatedItem
            }
            return img
          })
        )
      }

      // 调用 PuzzleCanvas 的方法更新图片，传递裁剪信息和原始 imageSrc
      currentCanvasRef.current.updateImage(
        cropperState.imageIndex,
        cropperState.imageSrc, // 原始 URL（可能是 blob 或 data）
        croppedImageUrl,        // 新 URL（data URL）
        cropInfo
      )
    }
  }, [cropperState, selectedImageUrls, selectedImageIds, isMobile])

  // 关闭裁剪器
  const handleCloseCropper = useCallback(() => {
    setCropperState({
      isOpen: false,
      imageSrc: null,
      imageIndex: null,
    })
  }, [])

  // 处理马赛克操作（从操作面板触发）
  const handleMosaicImage = useCallback((imageIdOrUrl: string) => {
    if (!imageIdOrUrl) return

    // 找到对应的图片
    let image = images.find((img: ImageItem) => img.url === imageIdOrUrl)
    if (!image) {
      image = images.find((img: ImageItem) => img.id === imageIdOrUrl)
    }

    if (!image) {
      console.warn('handleMosaicImage: image not found for id/url:', imageIdOrUrl)
      return
    }

    // 找到该图片在 selectedImageUrls 中的索引
    const imageIndex = selectedImageUrls.findIndex((url: string) => url === image.url)

    if (imageIndex === -1) {
      console.warn('handleMosaicImage: image not found in selectedImageUrls')
      return
    }

    setMosaicState({
      isOpen: true,
      imageSrc: image.url,
      imageIndex: imageIndex,
    })
  }, [images, selectedImageUrls])

  // 处理马赛克完成
  const handleMosaicComplete = useCallback((mosaicImageUrl: string) => {
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    if (mosaicState.imageIndex !== null && currentCanvasRef.current && mosaicState.imageSrc) {
      // 更新 selectedImageUrls 数组中的 URL
      const newUrls = [...selectedImageUrls]
      newUrls[mosaicState.imageIndex] = mosaicImageUrl

      // 同步更新 images 数组中的 URL
      const selectedId = selectedImageIds[mosaicState.imageIndex]
      if (selectedId) {
        setImages((prevImages: ImageItem[]) =>
          prevImages.map((img: ImageItem) => {
            if (img.id === selectedId) {
              const updatedItem: ImageItem = { ...img, url: mosaicImageUrl }
              if (!updatedItem.originalUrl && mosaicState.imageSrc) {
                updatedItem.originalUrl = mosaicState.imageSrc
              }
              updatedItem.croppedOriginalUrl = mosaicImageUrl
              return updatedItem
            }
            return img
          })
        )
      }

      // 更新画布图片
      currentCanvasRef.current.updateImage(
        mosaicState.imageIndex,
        mosaicState.imageSrc,
        mosaicImageUrl
      )

      // 关闭编辑器
      setMosaicState({
        isOpen: false,
        imageSrc: null,
        imageIndex: null,
      })
    }
  }, [mosaicState, selectedImageUrls, selectedImageIds, isMobile])

  // 关闭马赛克编辑器
  const handleCloseMosaic = useCallback(() => {
    setMosaicState({
      isOpen: false,
      imageSrc: null,
      imageIndex: null,
    })
  }, [])

  // 处理图片更新（用于滤镜组件）
  const handleImageUpdate = useCallback((imageIndex: number, oldUrl: string, newUrl: string) => {
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    if (currentCanvasRef.current?.updateImage) {
      currentCanvasRef.current.updateImage(imageIndex, oldUrl, newUrl)
    }
  }, [isMobile])

  // 处理文字添加
  const handleAddText = useCallback(() => {
    const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
    if (currentCanvasRef.current?.addText) {
      currentCanvasRef.current.addText()
    }
  }, [isMobile])

  // 处理文字样式更新
  const handleUpdateTextStyle = (style: any) => {
    puzzleCanvasRef.current?.updateActiveObjectStyle(style)
    if (isMobile && mobilePuzzleCanvasRef.current) {
      mobilePuzzleCanvasRef.current.updateActiveObjectStyle(style)
    }
    // Optimistically update local state
    setActiveTextStyle((prev: any) => ({ ...prev, ...style }))
  }

  // 删除当前选中的文字
  const handleDeleteText = () => {
    if (puzzleCanvasRef.current?.deleteActiveObject) puzzleCanvasRef.current.deleteActiveObject()
    if (isMobile && mobilePuzzleCanvasRef.current?.deleteActiveObject) {
      mobilePuzzleCanvasRef.current.deleteActiveObject()
    }
  }

  // 处理选择变化
  const handleSelectionChange = useCallback((selection: { type: string, style?: any } | null) => {
    console.log('Selection change received:', selection)
    if (!selection) {
      setActiveObjectType(null)
      setActiveTextStyle(null)
      return
    }

    if (selection.type === 'text') {
      console.log('Switching to text editing mode')
      setActiveObjectType('text')
      setActiveTextStyle(selection.style)
    } else {
      console.log('Switching to other selection mode:', selection.type)
      setActiveObjectType(selection.type)
      setActiveTextStyle(null)
    }
  }, [])

  // 结构化数据 (JSON-LD Schema) - 优化版，包含评分、发布者等信息
  // 注意：name 必须与首页完全区分开，使用独立的工具专属名称，避免被百度认为是重复页面
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "在线图片编辑器 - 拼接裁剪滤镜高清导出",
    "description": "支持36张图片自由拼接、磁性吸附、拖拽裁剪、旋转缩放、12种专业滤镜，无水印4倍高清导出，纯本地Canvas处理，零上传更安全。",
    "url": PAGE_URL,
    "image": IMAGE_URL,
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web浏览器（无需安装）",
    "browserRequirements": "Chrome、Edge、Firefox、Safari最新版",
    "featureList": [
      "最多同时编辑36张图片",
      "磁性吸附自动对齐",
      "12种专业滤镜（Lomo、黑白、复古等）",
      "自由旋转缩放+在线裁剪",
      "马赛克防护（方块、模糊、六边形、散点等）",
      "最高4倍分辨率无损导出",
      "纯前端本地处理，绝不上传服务器"
    ],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "CNY"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "200",
      "bestRating": "5",
      "worstRating": "1"
    },
    "inLanguage": "zh-CN",
    "publisher": {
      "@type": "Organization",
      "name": "llccj.cn"
    }
  }

  return (
    <>
      {/* 结构化数据 (JSON-LD Schema) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData)
        }}
      />
      <main className="w-full h-full bg-white dark:bg-[#0a0a0a] p-0 relative transition-colors flex flex-col overflow-hidden">
        {/* PC端：统一的顶部导航栏 */}
        <GlobalHeader />

        {/* 全屏加载遮罩 */}
        <LoadingOverlay isVisible={downloading} message="正在生成高清图片，请稍候..." />
        <DownloadModal
          isOpen={isDownloadModalOpen}
          onClose={() => setIsDownloadModalOpen(false)}
          onConfirm={performActualDownload}
          resourceType="collage"
        />

        {/* 文件拖拽提示层 */}
        <FileDropOverlay
          visible={isFileDragging}
          count={draggedFileCount}
          maxImages={maxImages}
        />

        {/* 全局消息提示 */}
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />

        {/* SEO: H1 标题 - 对屏幕阅读器可见，视觉上隐藏 */}
        <h1 className="sr-only">{TITLE_CN}</h1>
        {/* SEO: H2 子标题 - 描述主要功能区域 */}
        <h2 className="sr-only">图片编辑画布区域</h2>
        {/* SEO: 页面说明文字 - 对搜索引擎可见，视觉上隐藏 */}
        <div className="sr-only">
          <p>
            免费在线图片编辑工具，专业的图片编辑软件。支持最多36张图片自由拼接、拖拽调整位置、旋转缩放、图片在线裁剪、12种照片滤镜等功能。无论您是想制作长图、九宫格拼图，还是创意图片合成，这款在线图片编辑工具都能满足您的需求。
          </p>
          <p>
            我们的图片编辑工具采用纯前端 HTML5 Canvas 技术，所有图片处理都在本地完成，100% 安全不上传服务器，保护您的隐私。支持 JPG、PNG 等多种图片格式，无需注册即可使用，手机和电脑都能流畅操作。
          </p>
          <p>
            图片编辑工具核心功能包括：图片上传（最多36张）、画布比例调整（支持多种预设比例，可自定义不限制比例）、旋转缩放、磁性吸附对齐（可调节吸附距离）、图片间距设置（0-20px）、自动网格排列（可设置行列数）、背景设置（自定义背景颜色和背景图片，支持缩放和透明度调节）、边框添加（可设置宽度、颜色和位置：画布边界或图片区域边界）、图片裁剪、照片滤镜（12种专业风格：复古暖色、柔和蓝调、高对比、清新绿调、黑白、复古低保真、柔和灰调、暖调复古、暖色增强、冷调青绿、强对比、柔和暖色）、多倍清晰度导出（1x/2x/3x/4x）、下载方式选择（按画布尺寸或按图片区域）等。支持拖拽移动，让图片拼接更加精准。
          </p>
          <p>
            编辑完成后，可导出高清无水印图片，满足各种使用场景。无论是制作社交媒体配图、产品展示图，还是个人创意作品，这款免费图片编辑工具都能帮您快速完成。
          </p>
        </div>
        {/* 桌面端布局：flex-row - 左侧画布区，右侧固定侧边栏 */}
        {/* PC端专用：使用独立的CSS类，避免与移动端冲突 */}
        {isMounted && !isMobile && (
          <div className="flex flex-1 min-h-0 flex-row overflow-hidden relative">
            {/* 左侧：画布区域 */}
            <div ref={canvasContainerRef} className="flex-1 min-h-0 flex items-center justify-center overflow-hidden relative">
              {/* 画布 */}
              <PuzzleCanvas
                ref={isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef}
                images={selectedImageUrls}
                onImageDoubleClick={handleCanvasImageDoubleClick}
                maxImages={maxImages}
                totalImageCount={images.length}
                {...({ previewMode: false } as any)}
                disableImageSelection={false}
                magneticSnapEnabled={magneticSnapEnabled}
                magneticSnapDistance={magneticSnapDistance}
                imageSpacing={imageSpacing}
                autoArrange={autoArrange}
                columns={columns}
                rows={rows as any}
                backgroundColor={backgroundColor}
                backgroundImage={backgroundImage as any}
                backgroundImageScale={backgroundImageScale}
                backgroundImageOpacity={backgroundImageOpacity}
                onDownload={downloadImage}
                selectedImageUrls={selectedImageUrls}
                onDeleteImage={handleDeleteImageByUrl}
                onImageUpload={handleImageUpload}
                fileInputRef={fileInputRef}
                onImagesExceedLimit={handleImagesExceedLimit}
                exportResolution={exportResolution}
                onExportResolutionChange={setExportResolution}
                downloadMode={downloadMode}
                borderWidth={borderWidth}
                borderColor={borderColor}
                borderPosition={borderPosition}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                aspectRatioOptions={aspectRatioOptions}
                unrestrictedRatio={unrestrictedRatio}
                onSelectionChange={handleSelectionChange}
              />

              {/* 空状态提示：点击空白状态区域即可上传，也支持直接拖拽 */}
              {images.length === 0 && (
                <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6">
                  <input
                    ref={emptyStateFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="点击上传图片"
                    title="点击上传图片，或拖拽图片到此页面"
                    onClick={() => emptyStateFileInputRef.current?.click()}
                    onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        emptyStateFileInputRef.current?.click()
                      }
                    }}
                    className="pointer-events-auto cursor-pointer rounded-2xl border-2 border-dashed border-blue-300/80 bg-white/85 px-8 py-6 text-center shadow-lg backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-blue-700 dark:bg-zinc-900/85 dark:hover:border-blue-500 dark:focus-visible:ring-offset-zinc-900"
                  >
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                      <Upload size={24} aria-hidden="true" />
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      上传图片开始创作
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      点击这里上传，或直接拖拽图片到此页面
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                      支持 JPG / PNG / WebP / GIF / AVIF / BMP
                    </p>
                  </div>
                </div>
              )}
              {selectedImageIdFromCanvas && (
                <div
                  className="absolute right-0 top-32 flex flex-col items-center gap-2 p-2 bg-transparent"
                  style={{
                    zIndex: 40,
                  }}
                >
                  {/* 裁剪按钮 */}
                  <button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation()
                      handleCropImage(selectedImageIdFromCanvas)
                    }}
                    className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                    aria-label="裁剪选中的图片"
                    title="裁剪"
                  >
                    <div className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-blue-50 dark:hover:bg-blue-900/20">
                      <Crop size={20} strokeWidth={2} className="text-blue-500 dark:text-blue-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
                    </div>
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">裁剪</span>
                  </button>

                  {/* 滤镜按钮 */}
                  <button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation()
                      setShowFilterPanel(!showFilterPanel)
                    }}
                    className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                    aria-label="应用滤镜"
                    title="滤镜"
                  >
                    <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${showFilterPanel ? 'bg-orange-50 dark:bg-orange-900/20' : 'hover:bg-orange-50 dark:hover:bg-orange-900/20'
                      }`}>
                      <Sparkles
                        size={20}
                        strokeWidth={2}
                        className={`${showFilterPanel ? 'text-orange-600 dark:text-orange-400' : 'text-orange-500 dark:text-orange-400'} group-hover:scale-110 transition-transform`}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">滤镜</span>
                  </button>

                  {/* 马赛克按钮 */}
                  <button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation()
                      handleMosaicImage(selectedImageIdFromCanvas!)
                    }}
                    className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                    aria-label="马赛克"
                    title="马赛克"
                  >
                    <div className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-900/20">
                      <QrCode size={20} strokeWidth={2} className="text-indigo-500 dark:text-indigo-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
                    </div>
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">马赛克</span>
                  </button>

                  {/* 删除按钮 */}
                  <button
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation()
                      if (window.confirm('确定要删除这张图片吗？')) {
                        handleDeleteImageById(selectedImageIdFromCanvas)
                        const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
                        if (currentCanvasRef.current?.clearSelection) {
                          currentCanvasRef.current.clearSelection()
                        }
                      }
                    }}
                    className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                    aria-label="删除选中的图片"
                    title="删除"
                  >
                    <div className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-rose-50 dark:hover:bg-rose-900/20">
                      <Trash2 size={20} strokeWidth={2} className="text-rose-500 dark:text-rose-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
                    </div>
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">删除</span>
                  </button>
                </div>
              )}

              {/* 桌面端滤镜面板 - 跟随滤镜按钮右侧显示 */}
              <FilterPanel
                selectedImageId={selectedImageIdFromCanvas}
                images={images}
                puzzleCanvasRef={isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef}
                selectedImageUrls={selectedImageUrls}
                selectedImageIds={selectedImageIds}
                onImageUpdate={handleImageUpdate}
                onImagesUpdate={setImages}
                showPanel={showFilterPanel}
                onClose={() => setShowFilterPanel(false)}
                position={{
                  right: '80px', // 按钮容器宽度(60px左右) + 间距(20px)
                  top: '80px'
                }}
                isMobile={false}
              />
            </div>

            {/* 右侧：固定侧边栏控制面板 */}
            <ControlSidebar
              backgroundColor={backgroundColor}
              backgroundImage={backgroundImage as any}
              backgroundImageScale={backgroundImageScale}
              backgroundImageOpacity={backgroundImageOpacity}
              onBackgroundColorChange={setBackgroundColor}
              onBackgroundImageChange={setBackgroundImage}
              onBackgroundImageScaleChange={setBackgroundImageScale}
              onBackgroundImageOpacityChange={setBackgroundImageOpacity}
              magneticSnapEnabled={magneticSnapEnabled}
              magneticSnapDistance={magneticSnapDistance}
              onMagneticSnapToggle={() => setMagneticSnapEnabled(!magneticSnapEnabled)}
              onMagneticSnapDistanceChange={setMagneticSnapDistance}
              imageSpacing={imageSpacing}
              onImageSpacingChange={setImageSpacing}
              autoArrange={autoArrange}
              onAutoArrangeChange={setAutoArrange}
              columns={columns}
              onColumnsChange={setColumns}
              rows={rows as any}
              onRowsChange={setRows}
              exportResolution={exportResolution}
              onExportResolutionChange={setExportResolution}
              downloadMode={downloadMode}
              onDownloadModeChange={setDownloadMode}
              onDownload={downloadImage}
              downloading={downloading}
              borderWidth={borderWidth}
              onBorderWidthChange={setBorderWidth}
              borderColor={borderColor}
              onBorderColorChange={setBorderColor}
              borderPosition={borderPosition}
              onBorderPositionChange={setBorderPosition}
              onImageUpload={handleImageUpload}
              fileInputRef={fileInputRef}
              currentImageCount={images.length}
              maxImages={maxImages}
              aspectRatio={aspectRatio}
              onAspectRatioChange={setAspectRatio}
              aspectRatioOptions={aspectRatioOptions as any}
              unrestrictedRatio={unrestrictedRatio}
              onUnrestrictedRatioChange={setUnrestrictedRatio}
              // 文字控制器
              onAddText={handleAddText}
              activeObjectType={activeObjectType as any}
              activeTextStyle={activeTextStyle}
              onUpdateTextStyle={handleUpdateTextStyle}
              onDeleteText={handleDeleteText}
            />

            {/* 图片库 - 悬浮显示在画布下方，从画布左边界开始 */}
            {images.length > 0 && (
              <div
                className="absolute bottom-4 left-4 z-40 pointer-events-none"
                style={{
                  // 使用 fit-content 让容器根据内容自适应宽度
                  width: 'fit-content',
                  // 限制最大宽度，考虑到右侧侧边栏的存在（320px）
                  maxWidth: 'calc(100vw - 320px - 32px)',
                  minWidth: 'auto', // 不设置最小宽度，让内容决定
                }}
              >
                <div className="bg-transparent overflow-x-auto overflow-y-hidden pointer-events-auto scrollbar-hide">
                  <div className="p-3" style={{ minWidth: 'fit-content' }}>
                    <ImageThumbnailList
                      images={images}
                      selectedImageIds={selectedImageIds}
                      onImageSelect={handleImageSelect}
                      onImageReorder={handleImageReorder}
                      isCollapsed={isImageLibraryCollapsed}
                      onCollapseChange={setIsImageLibraryCollapsed}
                      onExpand={handleExpandLibrary}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 移动端布局：flex-col */}
        {/* 移动端专用：使用独立的CSS类，避免与PC端冲突 */}
        {isMounted && isMobile && (
          <div className="flex flex-1 min-h-0 flex-col overflow-hidden relative">
            {/* 图片操作按钮 - 悬浮在画布右上角，圆形按钮 */}
            {selectedImageIdFromCanvas && (
              <div
                className="fixed right-0 top-32 flex flex-col items-center gap-2 p-2 bg-transparent z-50"
              >
                {/* 裁剪按钮 */}
                <button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation()
                    handleCropImage(selectedImageIdFromCanvas)
                  }}
                  className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                  aria-label="裁剪选中的图片"
                  title="裁剪"
                >
                  <div className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-blue-50 dark:hover:bg-blue-900/20 bg-blue-50/50 dark:bg-blue-900/20">
                    <Crop size={20} strokeWidth={2} className="text-blue-500 dark:text-blue-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
                  </div>
                  <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">裁剪</span>
                </button>

                {/* 滤镜按钮 */}
                <button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation()
                    setShowFilterPanel(!showFilterPanel)
                  }}
                  className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                  aria-label="应用滤镜"
                  title="滤镜"
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center ${showFilterPanel ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-orange-50/50 dark:bg-orange-900/20 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                    }`}>
                    <Sparkles
                      size={20}
                      strokeWidth={2}
                      className={`${showFilterPanel ? 'text-orange-600 dark:text-orange-400' : 'text-orange-500 dark:text-orange-400'} group-hover:scale-110 transition-transform`}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">滤镜</span>
                </button>

                {/* 马赛克按钮 */}
                <button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation()
                    handleMosaicImage(selectedImageIdFromCanvas!)
                  }}
                  className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                  aria-label="马赛克"
                  title="马赛克"
                >
                  <div className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-900/20 bg-indigo-50/50 dark:bg-indigo-900/20">
                    <QrCode size={20} strokeWidth={2} className="text-indigo-500 dark:text-indigo-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
                  </div>
                  <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">马赛克</span>
                </button>

                {/* 删除按钮 */}
                <button
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation()
                    if (window.confirm('确定要删除这张图片吗？')) {
                      handleDeleteImageById(selectedImageIdFromCanvas)
                      const currentCanvasRef = isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef
                      if (currentCanvasRef.current?.clearSelection) {
                        currentCanvasRef.current.clearSelection()
                      }
                    }
                  }}
                  className="flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 cursor-pointer group"
                  aria-label="删除选中的图片"
                  title="删除"
                >
                  <div className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-rose-50 dark:hover:bg-rose-900/20 bg-rose-50/50 dark:bg-rose-900/20">
                    <Trash2 size={20} strokeWidth={2} className="text-rose-500 dark:text-rose-400 group-hover:scale-110 transition-transform" aria-hidden="true" />
                  </div>
                  <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">删除</span>
                </button>
              </div>
            )}

            {/* 画布区域 - 占据剩余空间（不受图片操作按钮影响） */}
            <div
              ref={mobileCanvasContainerRef}
              className="flex-1 min-h-0 flex flex-col overflow-hidden relative"
              style={{
                // iOS Safari 优化：允许在画布容器区域进行垂直滚动
                // 这样用户可以在画布外的区域进行页面滚动
                touchAction: 'pan-y pinch-zoom',
                // 确保容器不会阻止滚动
                WebkitOverflowScrolling: 'touch',
                // 为底部工具栏预留空间（工具栏高度约 60px + safe-area）
                paddingBottom: 'calc(60px + env(safe-area-inset-bottom))',
              }}
            >
              <PuzzleCanvas
                ref={isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef}
                images={selectedImageUrls}
                onImageDoubleClick={handleCanvasImageDoubleClick}
                maxImages={maxImages}
                totalImageCount={images.length}
                {...({ previewMode: false } as any)}
                disableImageSelection={false}
                magneticSnapEnabled={magneticSnapEnabled}
                magneticSnapDistance={magneticSnapDistance}
                imageSpacing={imageSpacing}
                autoArrange={autoArrange}
                columns={columns}
                rows={rows as any}
                backgroundColor={backgroundColor}
                backgroundImage={backgroundImage as any}
                backgroundImageScale={backgroundImageScale}
                backgroundImageOpacity={backgroundImageOpacity}
                onDownload={downloadImage}
                selectedImageUrls={selectedImageUrls}
                onDeleteImage={handleDeleteImageByUrl}
                onImageUpload={handleImageUpload}
                fileInputRef={fileInputRef}
                onImagesExceedLimit={handleImagesExceedLimit}
                exportResolution={exportResolution}
                onExportResolutionChange={setExportResolution}
                downloadMode={downloadMode}
                borderWidth={borderWidth}
                borderColor={borderColor}
                borderPosition={borderPosition}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                aspectRatioOptions={aspectRatioOptions}
                unrestrictedRatio={unrestrictedRatio}
                onSelectionChange={handleSelectionChange}
              />

              {/* 移动端滤镜面板 - 右侧显示 */}
              <FilterPanel
                selectedImageId={selectedImageIdFromCanvas}
                images={images}
                puzzleCanvasRef={isMobile ? mobilePuzzleCanvasRef : puzzleCanvasRef}
                selectedImageUrls={selectedImageUrls}
                selectedImageIds={selectedImageIds}
                onImageUpdate={handleImageUpdate}
                onImagesUpdate={setImages}
                showPanel={showFilterPanel}
                onClose={() => setShowFilterPanel(false)}
                position={{
                  right: '16px',
                  top: '80px'
                }}
                isMobile={true}
              />

              {/* 移动端控制面板 - 从右侧滑入 */}
              {/* 在 hydration 完成前隐藏，避免闪烁 */}
              <div className={`fixed top-14 right-0 bottom-0 z-[110] transition-transform duration-300 ${!isMounted ? 'hidden' : isMobileSidebarExpanded ? 'translate-x-0' : 'translate-x-full'
                }`}
                style={{
                  // 为底部工具栏预留空间
                  paddingBottom: 'calc(60px + env(safe-area-inset-bottom))',
                }}
              >
                <ControlSidebar
                  backgroundColor={backgroundColor}
                  backgroundImage={backgroundImage as any}
                  backgroundImageScale={backgroundImageScale}
                  backgroundImageOpacity={backgroundImageOpacity}
                  onBackgroundColorChange={setBackgroundColor}
                  onBackgroundImageChange={setBackgroundImage}
                  onBackgroundImageScaleChange={setBackgroundImageScale}
                  onBackgroundImageOpacityChange={setBackgroundImageOpacity}
                  magneticSnapEnabled={magneticSnapEnabled}
                  magneticSnapDistance={magneticSnapDistance}
                  onMagneticSnapToggle={() => setMagneticSnapEnabled(!magneticSnapEnabled)}
                  onMagneticSnapDistanceChange={setMagneticSnapDistance}
                  imageSpacing={imageSpacing}
                  onImageSpacingChange={setImageSpacing}
                  autoArrange={autoArrange}
                  onAutoArrangeChange={setAutoArrange}
                  columns={columns}
                  onColumnsChange={setColumns}
                  rows={rows as any}
                  onRowsChange={setRows}
                  exportResolution={exportResolution}
                  onExportResolutionChange={setExportResolution}
                  downloadMode={downloadMode}
                  onDownloadModeChange={setDownloadMode}
                  onDownload={downloadImage}
                  downloading={downloading}
                  borderWidth={borderWidth}
                  onBorderWidthChange={setBorderWidth}
                  borderColor={borderColor}
                  onBorderColorChange={setBorderColor}
                  borderPosition={borderPosition}
                  onBorderPositionChange={setBorderPosition}
                  onImageUpload={handleImageUpload}
                  fileInputRef={fileInputRef}
                  currentImageCount={images.length}
                  maxImages={maxImages}
                  aspectRatio={aspectRatio}
                  onAspectRatioChange={setAspectRatio}
                  aspectRatioOptions={[]} // 移动端不显示比例选项
                  unrestrictedRatio={unrestrictedRatio}
                  onUnrestrictedRatioChange={setUnrestrictedRatio}
                  showToggleButton={false} // 移动端不显示内部展开/收起按钮
                  showDownloadButton={false} // 移动端下载按钮在底部工具栏
                  // 文字控制器
                  onAddText={handleAddText}
                  activeObjectType={activeObjectType as any}
                  activeTextStyle={activeTextStyle}
                  onUpdateTextStyle={handleUpdateTextStyle}
                  onDeleteText={handleDeleteText}
                />
              </div>

              {/* 遮罩层 - 当控制面板展开时显示 */}
              {/* 在 hydration 完成前隐藏，避免闪烁 */}
              {isMounted && isMobileSidebarExpanded && (
                <div
                  className="fixed inset-0 bg-black/30 z-[105] lg:hidden"
                  onClick={() => setIsMobileSidebarExpanded(false)}
                />
              )}
            </div>

          </div>
        )}

        {/* 移动端底部工具栏 - 移到布局容器外，确保始终可见 */}
        {isMounted && isMobile && (
          <div
            className="lg:hidden fixed left-0 right-0 bottom-0 w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200/50 dark:border-gray-700/50 flex items-center justify-center gap-3 px-4 py-2 z-[100]"
            style={{
              paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
              paddingTop: '0.5rem',
            }}
          >
            {/* 上传按钮 */}
            {handleImageUpload && fileInputRef && (
              <label
                className={`shrink-0 px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${images.length >= maxImages
                  ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                  : 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm hover:shadow-md cursor-pointer active:scale-95'
                  }`}
                style={{
                  pointerEvents: images.length >= maxImages ? 'none' : 'auto'
                }}
                aria-label="上传图片"
                title="点击上传图片"
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  ref={fileInputRef}
                  disabled={images.length >= maxImages}
                />
                <Upload size={18} aria-hidden="true" />
                <span className="text-sm font-medium">上传</span>
              </label>
            )}

            {/* 下载按钮 */}
            <button
              onClick={downloadImage}
              disabled={images.length === 0 || downloading}
              className={`shrink-0 px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${images.length === 0 || downloading
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                : 'bg-green-500 hover:bg-green-600 text-white shadow-sm hover:shadow-md active:scale-95'
                }`}
              aria-label="下载图片"
            >
              {downloading ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-medium">导出中...</span>
                </>
              ) : (
                <>
                  <Download size={18} aria-hidden="true" />
                  <span className="text-sm font-medium">下载</span>
                </>
              )}
            </button>

            {/* 设置按钮 */}
            <button
              onClick={() => setIsMobileSidebarExpanded(!isMobileSidebarExpanded)}
              className={`shrink-0 px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${isMobileSidebarExpanded
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              aria-label={isMobileSidebarExpanded ? "收起设置" : "展开设置"}
            >
              <Settings size={18} aria-hidden="true" />
              <span className="text-sm font-medium">设置</span>
            </button>
          </div>
        )}


        {/* 图片裁剪组件 - 懒加载 */}
        {cropperState.isOpen && (
          <Suspense fallback={null}>
            <ImageCropper
              imageSrc={cropperState.imageSrc}
              isOpen={cropperState.isOpen}
              onClose={handleCloseCropper}
              onCropComplete={handleCropComplete}
            />
          </Suspense>
        )}

        {/* 马赛克编辑器组件 - 弹窗模式 */}
        {mosaicState.isOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 md:p-8">
            <div className="bg-white dark:bg-[#111111] w-full h-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col relative animate-in fade-in zoom-in duration-300">
              <div className="flex-none flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">图片马赛克</h3>
                <button
                  onClick={handleCloseMosaic}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-gray-500"
                >
                  <Trash2 size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <Suspense fallback={<div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-black/20"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>}>
                  <MosaicEditor
                    initialImage={mosaicState.imageSrc}
                    onApply={handleMosaicComplete}
                    onCancel={handleCloseMosaic}
                    onNotify={showToast}
                  />
                </Suspense>
              </div>
            </div>
          </div>
        )}

      </main>

      <ToolGuide data={collageGuide} />
      <Footer />
    </>
  )
}
