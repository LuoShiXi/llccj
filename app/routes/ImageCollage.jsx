"use client"

import { useState, useRef, useCallback, useMemo, useEffect, lazy, Suspense } from "react"
import { useNavigate } from "react-router"
import { Crop, Trash2, Info } from "lucide-react"
import PuzzleCanvas from "./PuzzleCanvas"
// 懒加载 ImageCropper（仅在需要时加载，减少初始包大小）
const ImageCropper = lazy(() => import("../components/ImageCropper"))
import ImageThumbnailList from "../components/ImageThumbnailList"
import FloatingToolbar from "../components/FloatingToolbar"
import ThemeToggle from "../components/ThemeToggle"
import { useTheme } from "../contexts/ThemeContext"
import logo from '~/static/img/LOGO.png'

// 导入 SEO 配置
export { meta, links } from "./ImageCollage.seo"
import { SEO_CONFIG } from "./ImageCollage.seo"

// 导入自定义 hooks
import { useSnapshot } from "../hooks/useSnapshot"
import { useImageUpload } from "../hooks/useImageUpload"
import { useCanvasPosition } from "../hooks/useCanvasPosition"

const { TITLE_CN, TITLE_EN, DESCRIPTION_CN, DESCRIPTION_EN, PAGE_URL } = SEO_CONFIG

// 图片拼接应用，使用PuzzleCanvas组件处理拼图逻辑
const ImageCollage = () => {
  const navigate = useNavigate()
  const { themeMode } = useTheme()
  // 配置项
  const maxImages = 36 // 最多支持的图片数量

  // 状态管理
  const [images, setImages] = useState([]) // 所有上传的图片URL数组，包含 pixelWidth 和 pixelHeight
  const [selectedImageIds, setSelectedImageIds] = useState([]) // 选中的图片ID数组
  const [magneticSnapEnabled, setMagneticSnapEnabled] = useState(true) // 磁性吸附开关
  const [magneticSnapDistance, setMagneticSnapDistance] = useState(10) // 磁性吸附距离
  const [imageSpacing, setImageSpacing] = useState(0) // 图片间距（0-20），非0时与吸附功能互斥
  const [autoArrange, setAutoArrange] = useState(false) // 自动排列开关
  const [columns, setColumns] = useState(3) // 自动排列时的列数
  const [rows, setRows] = useState(null) // 自动排列时的行数（null 表示自动计算）
  const puzzleCanvasRef = useRef(null) // Add ref to access PuzzleCanvas export function
  const canvasContainerRef = useRef(null) // 画布容器引用，用于计算位置
  // 缓存画布中的图片IDs（添加到画布上的图片）
  const canvasImageIdsRef = useRef(new Set())
  // 缓存图库中的所有图片IDs（所有上传的图片）
  const libraryImageIdsRef = useRef(new Set())
  // 背景设置状态
  const [backgroundColor, setBackgroundColor] = useState("transparent") // 背景颜色，默认为透明
  const [backgroundImage, setBackgroundImage] = useState(null) // 背景图片URL（固定比例填充画布）
  const [backgroundImageScale, setBackgroundImageScale] = useState(1.0) // 背景图片缩放比例（0.1-3.0）
  const [backgroundImageOpacity, setBackgroundImageOpacity] = useState(1.0) // 背景图片透明度（0-1）
  // 清晰度选择状态
  const [exportResolution, setExportResolution] = useState(4) // 默认4x超高清
  // 下载方式状态
  const [downloadMode, setDownloadMode] = useState('canvas') // 'canvas' | 'content' - 按画布尺寸或按图片区域
  // 边框设置状态
  const [borderWidth, setBorderWidth] = useState(0) // 边框大小（0-50px）
  const [borderColor, setBorderColor] = useState('#d1d5db') // 边框颜色（浅灰色）
  const [borderPosition, setBorderPosition] = useState('canvas') // 边框位置：'canvas' | 'content' - 画布边界 | 图片区域边界
  
  // 画布比例状态（从PuzzleCanvas中移出，在这里管理）
  const [aspectRatio, setAspectRatio] = useState("1:1")
  // 不限制比例状态
  const [unrestrictedRatio, setUnrestrictedRatio] = useState(false)
  
  // 使用快照管理 hook
  const {
    saveCanvasSnapshot,
    restoreCanvasSnapshot,
    resetPageState: _resetPageState,
    isRestoringSnapshotRef,
    canvasStateRef,
    hasRestoredRef,
  } = useSnapshot({
    puzzleCanvasRef,
    images,
    selectedImageIds,
    backgroundColor,
    backgroundImage,
    backgroundImageScale,
    backgroundImageOpacity,
    borderWidth,
    borderColor,
    borderPosition,
    aspectRatio,
    unrestrictedRatio,
    exportResolution,
    downloadMode,
    magneticSnapEnabled,
    magneticSnapDistance,
    imageSpacing,
    autoArrange,
    columns,
    rows,
    setImages,
    setSelectedImageIds,
    setBackgroundColor,
    setBackgroundImage,
    setBackgroundImageScale,
    setBackgroundImageOpacity,
    setBorderWidth,
    setBorderColor,
    setBorderPosition,
    setAspectRatio,
    setUnrestrictedRatio,
    setExportResolution,
    setDownloadMode,
    setMagneticSnapEnabled,
    setMagneticSnapDistance,
    setImageSpacing,
    setAutoArrange,
    setColumns,
    setRows,
  })
  
  // 在画布初始化后恢复图片位置
  useEffect(() => {
    // 如果已经有图片且画布已初始化，且还没有恢复过状态
    if (canvasStateRef.current && images.length > 0 && selectedImageIds.length > 0 && !hasRestoredRef.current) {
      // 使用轮询检查画布是否已准备好
      let attempts = 0
      const maxAttempts = 20 // 最多尝试20次（约2秒）
      
      const checkAndRestore = () => {
        attempts++
        
        // 检查画布是否已初始化且有图片对象
        const canvas = puzzleCanvasRef.current?.fabricCanvasRef?.current
        const canvasObjects = canvas?.getObjects() || []
        const hasCanvasObjects = canvasObjects.length > 0
        
        // 检查是否有图片对象且数量匹配（确保图片已加载）
        const expectedCount = selectedImageIds.length
        const hasAllImages = hasCanvasObjects && canvasObjects.length >= expectedCount
        
        if (hasAllImages && canvasStateRef.current && puzzleCanvasRef.current?.restoreCanvasState) {
          // 画布已准备好，恢复状态
          puzzleCanvasRef.current.restoreCanvasState(canvasStateRef.current)
          // 标记已恢复
          hasRestoredRef.current = true
          // 清除已恢复的状态（避免重复恢复）
          canvasStateRef.current = null
        } else if (attempts < maxAttempts) {
          // 继续等待
          setTimeout(checkAndRestore, 100)
        } else {
          // 超时，清除状态
          if (canvasStateRef.current) {
            // 即使超时也尝试恢复一次
            if (puzzleCanvasRef.current?.restoreCanvasState) {
              puzzleCanvasRef.current.restoreCanvasState(canvasStateRef.current)
            }
            canvasStateRef.current = null
          }
          hasRestoredRef.current = true
        }
      }
      
      // 延迟开始检查，确保画布有时间初始化
      const timer = setTimeout(checkAndRestore, 300)
      
      return () => clearTimeout(timer)
    }
  }, [images.length, selectedImageIds.length])
  
  // 当 selectedImageIds 变化时，重置恢复标记（允许重新恢复）
  useEffect(() => {
    if (selectedImageIds.length === 0) {
      hasRestoredRef.current = false
    }
  }, [selectedImageIds.length])
  
  // 组件挂载时检查并恢复状态
  useEffect(() => {
    const restored = restoreCanvasSnapshot()
    if (restored) {
      // 恢复成功，清除快照（避免重复恢复）
      // 注意：这里不清除，因为用户可能再次离开页面
    }
  }, []) // 只在组件挂载时执行一次
  
  // 监听页面刷新事件，提示用户并清空快照
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      // 检查是否有需要保存的状态（有图片或选中的图片）
      const hasState = images.length > 0 || selectedImageIds.length > 0
      if (!hasState) {
        // 没有状态，直接允许刷新，清空快照
        try {
          localStorage.removeItem(SNAPSHOT_STORAGE_KEY)
        } catch (error) {
          console.warn('Failed to clear snapshot on refresh:', error)
        }
        return undefined
      }
      
      // 有状态，显示提示
      // 现代浏览器（Chrome 51+, Firefox 44+, Safari 9.1+）会忽略自定义消息
      // 但为了兼容所有浏览器，我们需要同时设置 preventDefault 和 returnValue
      const message = '刷新页面将清空当前的拼图状态和数据，确定要继续吗？'
      
      // 标准方式：设置 returnValue（现代浏览器需要）
      if (e) {
        e.preventDefault()
        // Chrome 和 Edge 需要设置 returnValue
        e.returnValue = message
      }
      
      // 标记需要清空快照（如果用户确认刷新）
      try {
        sessionStorage.setItem('shouldClearSnapshot', 'true')
      } catch (error) {
        console.warn('Failed to set snapshot clear flag:', error)
      }
      
      // 返回消息字符串（某些旧浏览器可能需要）
      return message
    }
    
    const handleUnload = () => {
      // 如果用户确认刷新（页面即将卸载），清空快照
      try {
        if (sessionStorage.getItem('shouldClearSnapshot') === 'true') {
          localStorage.removeItem(SNAPSHOT_STORAGE_KEY)
          sessionStorage.removeItem('shouldClearSnapshot')
        }
      } catch (error) {
        console.warn('Failed to clear snapshot on unload:', error)
      }
    }
    
    // 使用 pagehide 作为 unload 的备选方案（更好的移动端支持）
    const handlePageHide = (e) => {
      // 如果页面被卸载（不是进入后台），清空快照
      if (e.persisted === false) {
        try {
          if (sessionStorage.getItem('shouldClearSnapshot') === 'true') {
            localStorage.removeItem(SNAPSHOT_STORAGE_KEY)
            sessionStorage.removeItem('shouldClearSnapshot')
          }
        } catch (error) {
          console.warn('Failed to clear snapshot on pagehide:', error)
        }
      }
    }
    
    // 监听页面刷新/关闭事件
    // beforeunload: 所有主流浏览器都支持（Chrome, Firefox, Safari, Edge）
    window.addEventListener('beforeunload', handleBeforeUnload)
    
    // unload: 大多数浏览器支持，但在某些移动浏览器中可能不可靠
    window.addEventListener('unload', handleUnload)
    
    // pagehide: 更好的移动端支持（iOS Safari, Chrome Mobile）
    window.addEventListener('pagehide', handlePageHide)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('unload', handleUnload)
      window.removeEventListener('pagehide', handlePageHide)
    }
  }, [images.length, selectedImageIds.length])
  
  // 检测是否为移动端
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024
      setIsMobile(mobile)
      
      // 如果切换到移动端，且当前比例不支持，则切换到1:1
      if (mobile && (aspectRatio === "16:9" || aspectRatio === "4:3")) {
        setAspectRatio("1:1")
      }
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [aspectRatio, setAspectRatio])

  // 当下载方式为图片区域时，自动将边框位置设置为图片区域边界
  useEffect(() => {
    if (downloadMode === 'content' && borderPosition !== 'content') {
      setBorderPosition('content')
    }
  }, [downloadMode, borderPosition, setBorderPosition])
  
  // 使用画布位置计算 hook
  const {
    toolbarLeft,
    imageActionLeft,
    imageActionLeftMobile,
    imageLibraryLeft,
    imageLibraryLeftMobile,
    canvasWidth,
  } = useCanvasPosition({
    canvasContainerRef,
    isMobile,
    aspectRatio,
  })
  
  // 移动端和桌面端使用不同的比例选项
  const aspectRatioOptions = isMobile 
    ? [
        { key: "1:1", label: "1:1 (正方形)" },
        { key: "9:16", label: "9:16 (竖屏)" },
      ]
    : [
        { key: "1:1", label: "1:1 (正方形)" },
        { key: "16:9", label: "16:9 (宽屏)" },
        { key: "4:3", label: "4:3 (标准)" },
        { key: "9:16", label: "9:16 (竖屏)" },
      ]
  
  // 裁剪器状态
  const [cropperState, setCropperState] = useState({
    isOpen: false,
    imageSrc: null,
    imageIndex: null,
  })

  // 使用图片上传和管理 hook
  const {
    handleImageUpload,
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
    isRestoringSnapshotRef,
    rows,
    columns,
    autoArrange,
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
    libraryImageIdsRef.current = new Set(images.map(img => img.id))
    
    // 如果正在恢复快照，只更新缓存，不清理 selectedImageIds（避免干扰恢复）
    if (isRestoringSnapshotRef.current) {
      // 只同步更新缓存，不修改 selectedImageIds
      // 使用函数式更新获取最新的 selectedImageIds，避免依赖
      setSelectedImageIds((prevIds) => {
        const validIds = prevIds.filter(id => libraryImageIdsRef.current.has(id))
        canvasImageIdsRef.current = new Set(validIds)
        return prevIds // 不修改，只更新缓存
      })
      return
    }
    
    // 同时清理 selectedImageIds 中不存在的图片 ID
    // 使用函数式更新，避免依赖 selectedImageIds，防止无限循环
    const validImageIdsSet = libraryImageIdsRef.current
    setSelectedImageIds((prevIds) => {
      const validIds = prevIds.filter(id => validImageIdsSet.has(id))
      
      // 只有当有无效 ID 时才更新状态，避免无限循环
      if (validIds.length === prevIds.length) {
        // 没有无效 ID，只更新缓存，不触发状态更新
        canvasImageIdsRef.current = new Set(validIds)
        return prevIds // 返回原数组，避免触发重新渲染
      }
      
      // 有无效 ID，需要清理
      canvasImageIdsRef.current = new Set(validIds)
      return validIds
    })
  }, [images]) // 移除 selectedImageIds 依赖，避免无限循环
  
  // 当 selectedImageIds 变化时，同步更新画布图片IDs缓存
  useEffect(() => {
    canvasImageIdsRef.current = new Set(selectedImageIds)
  }, [selectedImageIds])
  
  // 使用 ref 跟踪上一次弹窗的时间，避免在用户操作画布时频繁弹窗
  const lastExceedLimitAlertTimeRef = useRef(0)
  
  // 处理图片超出行列限制的回调函数
  const handleImagesExceedLimit = useCallback((imageUrls) => {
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
      [...currentUrlsSet].every(url => lastProcessedUrlsRef.current.has(url))
    
    // 根据URL找到对应的图片ID
    const imageIdsToUnselect = imageUrls
      .map(url => {
        const image = images.find(img => img.url === url)
        return image?.id
      })
      .filter(id => id !== undefined)
    
    if (imageIdsToUnselect.length === 0) return
    
    // 如果URL相同且已经弹过窗，只更新选中状态，不弹窗
    if (urlsEqual && hasShownAlertRef.current) {
      setSelectedImageIds((prevIds) => prevIds.filter(id => !imageIdsToUnselect.includes(id)))
      return
    }
    
    // 防抖：如果距离上次弹窗不到5秒，且URL相同，不弹窗（避免用户操作画布时频繁弹窗）
    const now = Date.now()
    const timeSinceLastAlert = now - lastExceedLimitAlertTimeRef.current
    if (urlsEqual && timeSinceLastAlert < 5000) {
      // 只更新选中状态，不弹窗
      setSelectedImageIds((prevIds) => prevIds.filter(id => !imageIdsToUnselect.includes(id)))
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
    setSelectedImageIds((prevIds) => prevIds.filter(id => !imageIdsToUnselect.includes(id)))
  }, [images, autoArrange, rows, columns])

  // 根据 selectedImageId 删除图片（用于移动端操作栏）
  // 注意：selectedImageId 实际上是图片的 URL，不是 ID
  const handleDeleteImageById = useCallback((imageIdOrUrl) => {
    if (!imageIdOrUrl) {
      console.warn('handleDeleteImageById: imageIdOrUrl is null or undefined')
      return
    }
    // 先尝试通过 URL 查找（因为 selectedImageId 实际上是 URL）
    let image = images.find((img) => img.url === imageIdOrUrl)
    // 如果找不到，再尝试通过 ID 查找
    if (!image) {
      image = images.find((img) => img.id === imageIdOrUrl)
    }
    if (image) {
      // 同时从选中列表中移除
      setSelectedImageIds((prevIds) => prevIds.filter((id) => id !== image.id))
      // 删除图片
      handleDeleteImageByIdFromHook(image.id)
      // 清除画布上的选中状态
      if (puzzleCanvasRef.current?.clearSelection) {
        puzzleCanvasRef.current.clearSelection()
      }
    } else {
      console.warn('handleDeleteImageById: image not found for id/url:', imageIdOrUrl)
    }
  }, [images, handleDeleteImageByIdFromHook, setSelectedImageIds])

  // 获取当前选中的图片ID（从 PuzzleCanvas ref）
  const [selectedImageIdFromCanvas, setSelectedImageIdFromCanvas] = useState(null)
  
  // 定期检查 selectedImageId 变化（因为 ref 的变化不会触发重新渲染）
  useEffect(() => {
    const checkSelectedImageId = () => {
      const currentId = puzzleCanvasRef.current?.selectedImageId || null
      setSelectedImageIdFromCanvas(prev => {
        // 只有当值真正变化时才更新，避免不必要的重新渲染
        return currentId !== prev ? currentId : prev
      })
    }
    
    const interval = setInterval(checkSelectedImageId, 200)
    checkSelectedImageId() // 立即检查一次
    
    return () => clearInterval(interval)
  }, [])


  // 使用 useRef 保存 selectedImageUrls，只有真正变化时才更新引用
  const selectedImageUrlsRef = useRef([])

  // 计算新的 URL 列表 - 按照 images 数组的顺序，而不是 selectedImageIds 的顺序
  const newUrls = useMemo(() => {
    // 创建一个 selectedImageIds 的 Set，用于快速查找
    const selectedIdsSet = new Set(selectedImageIds)
    // 按照 images 数组的顺序，只包含选中的图片
    const urls = images
      .filter((img) => selectedIdsSet.has(img.id))
      .map((img) => img.url)
    
    return urls
  }, [selectedImageIds, images])

  // 深度比较：只有当 URL 列表真正变化时才更新引用
  const selectedImageUrls = useMemo(() => {
    const oldUrls = selectedImageUrlsRef.current

    // 检查长度是否相同
    if (oldUrls.length !== newUrls.length) {
      selectedImageUrlsRef.current = newUrls
      return newUrls
    }

    // 检查每个 URL 是否相同
    const hasChanged = newUrls.some((url, index) => url !== oldUrls[index])

    if (hasChanged) {
      selectedImageUrlsRef.current = newUrls
      return newUrls
    }

    // 如果没有变化，返回旧的引用
    return oldUrls
  }, [newUrls])

  const downloadImage = useCallback(() => {
    if (!puzzleCanvasRef.current) {
      console.error("PuzzleCanvas ref not available")
      return
    }

    // Call the export function from PuzzleCanvas with selected resolution and download mode
    const dataUrl = puzzleCanvasRef.current.exportHighResImage(exportResolution, downloadMode)

    if (!dataUrl) {
      console.error("Failed to export image")
      return
    }

    // Create download link
    const link = document.createElement("a")
    const modeText = downloadMode === 'content' ? '图片区域' : '画布尺寸'
    link.download = `拼图作品_${modeText}_${exportResolution}x_${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [exportResolution, downloadMode])

  // 处理画布上图片双击事件
  const handleCanvasImageDoubleClick = useCallback((imageIdOrUrl, index) => {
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
  const handleCropImage = useCallback((imageIdOrUrl) => {
    if (!imageIdOrUrl) {
      console.warn('handleCropImage: imageIdOrUrl is null or undefined')
      return
    }
    
    // 找到对应的图片
    let image = images.find((img) => img.url === imageIdOrUrl)
    if (!image) {
      image = images.find((img) => img.id === imageIdOrUrl)
    }
    
    if (!image) {
      console.warn('handleCropImage: image not found for id/url:', imageIdOrUrl)
      return
    }
    
    // 找到该图片在 selectedImageUrls 中的索引
    const imageIndex = selectedImageUrls.findIndex((url) => url === image.url)
    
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
  const handleCropComplete = useCallback((croppedImageUrl, cropInfo) => {
    if (cropperState.imageIndex !== null && puzzleCanvasRef.current) {
      // 更新 selectedImageUrls 数组中的 URL
      const newUrls = [...selectedImageUrls]
      newUrls[cropperState.imageIndex] = croppedImageUrl
      
      // ⭐ 关键修复：同步更新 images 数组中的 URL，防止添加新图片时被重置
      // 找到对应的图片 ID
      const selectedId = selectedImageIds[cropperState.imageIndex]
      if (selectedId) {
        setImages(prevImages => 
          prevImages.map(img => 
            img.id === selectedId 
              ? { ...img, url: croppedImageUrl }  // 更新为裁剪后的 URL
              : img
          )
        )
      }
      
      // 调用 PuzzleCanvas 的方法更新图片，传递裁剪信息和原始 imageSrc
      puzzleCanvasRef.current.updateImage(
        cropperState.imageIndex, 
        cropperState.imageSrc, // 原始 URL（可能是 blob 或 data）
        croppedImageUrl,        // 新 URL（data URL）
        cropInfo
      )
    }
  }, [cropperState, selectedImageUrls, selectedImageIds])

  // 关闭裁剪器
  const handleCloseCropper = useCallback(() => {
    setCropperState({
      isOpen: false,
      imageSrc: null,
      imageIndex: null,
    })
  }, [])

  // 结构化数据 (JSON-LD Schema)
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": TITLE_CN,
    "name_en": TITLE_EN,
    "description": DESCRIPTION_CN,
    "description_en": DESCRIPTION_EN,
    "url": PAGE_URL,
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web Browser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "CNY"
    },
    "featureList": [
      "免费在线图片拼接",
      "拖拽移动图片",
      "缩放调整大小",
      "旋转角度",
      "双击裁剪",
      "磁性吸附对齐",
      "自定义背景颜色",
      "自定义背景图片",
      "多倍清晰度导出",
      "100%安全不上传服务器",
      "纯前端HTML5 Canvas处理"
    ],
    "browserRequirements": "HTML5 Canvas support",
    "softwareVersion": "1.0",
    "datePublished": "2025-01-01",
    "inLanguage": ["zh-CN", "en"]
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
      {/* SEO: H1 标题 - 对屏幕阅读器可见，视觉上隐藏 */}
      <h1 className="sr-only">{TITLE_CN}</h1>
      {/* 主题切换组件 */}
      <ThemeToggle />
      {/* 桌面端布局：flex-col */}
      <div className="hidden lg:flex flex-1 min-h-0 flex-col overflow-hidden relative">
        {/* 画布区域 - 改为横向布局，画布居中，操作区域在右侧 */}
        <div ref={canvasContainerRef} className="flex-1 min-h-0 flex items-center justify-center overflow-hidden relative">
          {/* 画布 */}
          <PuzzleCanvas
            ref={puzzleCanvasRef}
            images={selectedImageUrls}
            onImageDoubleClick={handleCanvasImageDoubleClick}
            maxImages={maxImages}
            totalImageCount={images.length}
            previewMode={false}
            magneticSnapEnabled={magneticSnapEnabled}
            magneticSnapDistance={magneticSnapDistance}
            imageSpacing={imageSpacing}
            autoArrange={autoArrange}
            columns={columns}
            rows={rows}
            backgroundColor={backgroundColor}
            backgroundImage={backgroundImage}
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
          />
          
          {/* 图片操作按钮容器 - 紧贴画布左侧，仅在选中图片时显示 */}
          {selectedImageIdFromCanvas && (
            <div 
              className="absolute bottom-0 flex flex-col items-start justify-start gap-2 p-4 pointer-events-none" 
              style={{ 
                zIndex: 50,
                left: `${imageActionLeft}px`,
                top: '60px', // 避免与下载按钮重叠
                transition: 'left 0.3s ease'
              }}
            >
              <div className="pointer-events-auto flex flex-col gap-2">
                {/* 裁剪按钮 */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCropImage(selectedImageIdFromCanvas)
                  }}
                  className="flex flex-col items-center gap-0 transition-all duration-200 active:scale-95"
                  aria-label="裁剪选中的图片"
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200">
                    <Crop size={22} strokeWidth={2.5} className="text-blue-500 dark:text-blue-400" />
                  </div>
                  <span className="text-[10px] -mt-1 text-blue-500 dark:text-blue-400 font-medium">裁剪</span>
                </button>
                
                {/* 删除按钮 */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    if (window.confirm('确定要删除这张图片吗？')) {
                      handleDeleteImageById(selectedImageIdFromCanvas)
                      if (puzzleCanvasRef.current?.clearSelection) {
                        puzzleCanvasRef.current.clearSelection()
                      }
                    }
                  }}
                  className="flex flex-col items-center gap-0 transition-all duration-200 active:scale-95"
                  aria-label="删除选中的图片"
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200">
                    <Trash2 size={22} strokeWidth={2.5} className="text-rose-500 dark:text-rose-400" />
                  </div>
                  <span className="text-[10px] -mt-1 text-rose-500 dark:text-rose-400 font-medium">删除</span>
                </button>
              </div>
            </div>
          )}
          
          {/* 操作区域容器 - 紧贴画布右侧，尽量在画布外侧 */}
          <div 
            className="absolute bottom-0 flex flex-col items-end justify-start gap-4 p-4 pointer-events-none" 
            style={{ 
              zIndex: 50,
              left: `${toolbarLeft}px`,
              top: '60px', // 避免与下载按钮重叠
              transition: 'left 0.3s ease'
            }}
          >
            {/* 悬浮操作栏 */}
            <div className="pointer-events-auto">
              <FloatingToolbar
                backgroundColor={backgroundColor}
                backgroundImage={backgroundImage}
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
                rows={rows}
                onRowsChange={setRows}
                exportResolution={exportResolution}
                onExportResolutionChange={setExportResolution}
                downloadMode={downloadMode}
                onDownloadModeChange={setDownloadMode}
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
                aspectRatioOptions={aspectRatioOptions}
                unrestrictedRatio={unrestrictedRatio}
                onUnrestrictedRatioChange={setUnrestrictedRatio}
                getCanvasSize={() => {
                  // 获取当前画布实际尺寸的函数（优先使用实际尺寸）
                  if (puzzleCanvasRef.current?.getActualCanvasSize) {
                    return puzzleCanvasRef.current.getActualCanvasSize()
                  }
                  // 后备：使用计算值
                  if (puzzleCanvasRef.current?.getCanvasSize) {
                    return puzzleCanvasRef.current.getCanvasSize()
                  }
                  return { width: 0, height: 0 }
                }}
                getContentBounds={() => {
                  // 获取图片区域最小尺寸的函数
                  if (puzzleCanvasRef.current?.getContentBounds) {
                    return puzzleCanvasRef.current.getContentBounds()
                  }
                  return { width: 0, height: 0 }
                }}
                getMaxImagePixels={() => {
                  // 获取所有图片的最大像素值的函数
                  if (puzzleCanvasRef.current?.getMaxImagePixels) {
                    return puzzleCanvasRef.current.getMaxImagePixels()
                  }
                  return { width: 0, height: 0 }
                }}
                onClearSelection={() => puzzleCanvasRef.current?.clearSelection?.()}
              />
            </div>
          </div>
        </div>
        
        {/* 图片库 - 悬浮显示在画布下方，从画布左边界开始 */}
        {images.length > 0 && (
          <div 
            className="absolute bottom-4 z-40 pointer-events-none"
            style={{ 
              left: `${Math.max(0, imageLibraryLeft)}px`,
              // 限制宽度为画布宽度，9:16比例下可以适当放宽（最大不超过画布宽度的1.5倍）
              // 如果 canvasWidth 为 0，使用容器宽度作为后备
              width: canvasWidth > 0 
                ? (aspectRatio === "9:16" 
                  ? `${Math.min(canvasWidth * 1.5, window.innerWidth - Math.max(0, imageLibraryLeft) * 2)}px`
                  : `${canvasWidth}px`)
                : `calc(100% - ${Math.max(0, imageLibraryLeft) * 2}px)`,
              maxWidth: canvasWidth > 0
                ? (aspectRatio === "9:16" 
                  ? `${Math.min(canvasWidth * 1.5, window.innerWidth - 64)}px`
                  : `${Math.min(canvasWidth, window.innerWidth - Math.max(0, imageLibraryLeft) - 16)}px`)
                : `calc(100vw - ${Math.max(0, imageLibraryLeft) + 16}px)`,
              minWidth: '200px', // 确保最小宽度
            }}
          >
            <div className="bg-transparent overflow-x-auto overflow-y-hidden pointer-events-auto scrollbar-hide">
              <div className="p-3" style={{ minWidth: 'fit-content' }}>
                <ImageThumbnailList
                  images={images}
                  selectedImageIds={selectedImageIds}
                  onImageSelect={handleImageSelect}
                  onImageReorder={handleImageReorder}
                />
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* 移动端布局：flex-col */}
      <div className="lg:hidden flex-1 min-h-0 flex flex-col overflow-hidden relative">
        {/* 画布区域 */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
          <PuzzleCanvas
            ref={puzzleCanvasRef}
            images={selectedImageUrls}
            onImageDoubleClick={handleCanvasImageDoubleClick}
            maxImages={maxImages}
            totalImageCount={images.length}
            previewMode={false}
            magneticSnapEnabled={magneticSnapEnabled}
            magneticSnapDistance={magneticSnapDistance}
            imageSpacing={imageSpacing}
            autoArrange={autoArrange}
            columns={columns}
            rows={rows}
            backgroundColor={backgroundColor}
            backgroundImage={backgroundImage}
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
          />
          
          {/* 移动端图片操作按钮容器 - 紧贴画布左侧，仅在选中图片时显示 */}
          {selectedImageIdFromCanvas && (
            <div 
              className="absolute top-20 flex flex-col items-start justify-start gap-2 p-2 pointer-events-none" 
              style={{ 
                zIndex: 50,
                left: `${imageActionLeftMobile}px`,
                transition: 'left 0.3s ease'
              }}
            >
              <div className="pointer-events-auto flex flex-col gap-2">
                {/* 裁剪按钮 */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCropImage(selectedImageIdFromCanvas)
                  }}
                  className="flex flex-col items-center gap-0 transition-all duration-200 active:scale-95"
                  aria-label="裁剪选中的图片"
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200">
                    <Crop size={22} strokeWidth={2.5} className="text-blue-500 dark:text-blue-400" />
                  </div>
                  <span className="text-[10px] -mt-1 text-blue-500 dark:text-blue-400 font-medium">裁剪</span>
                </button>
                
                {/* 删除按钮 */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    if (window.confirm('确定要删除这张图片吗？')) {
                      handleDeleteImageById(selectedImageIdFromCanvas)
                      if (puzzleCanvasRef.current?.clearSelection) {
                        puzzleCanvasRef.current.clearSelection()
                      }
                    }
                  }}
                  className="flex flex-col items-center gap-0 transition-all duration-200 active:scale-95"
                  aria-label="删除选中的图片"
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200">
                    <Trash2 size={22} strokeWidth={2.5} className="text-rose-500 dark:text-rose-400" />
                  </div>
                  <span className="text-[10px] -mt-1 text-rose-500 dark:text-rose-400 font-medium">删除</span>
                </button>
              </div>
            </div>
          )}
          
          {/* 移动端操作区域容器 - 从顶部开始，右侧排列 */}
          <div className="absolute right-0 top-20 bottom-0 flex flex-col items-end justify-start gap-4 p-2 pointer-events-none" style={{ zIndex: 50 }}>
            {/* 悬浮操作栏 */}
            <div className="pointer-events-auto">
              <FloatingToolbar
                backgroundColor={backgroundColor}
                backgroundImage={backgroundImage}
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
                rows={rows}
                onRowsChange={setRows}
                exportResolution={exportResolution}
                onExportResolutionChange={setExportResolution}
                downloadMode={downloadMode}
                onDownloadModeChange={setDownloadMode}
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
                onClearSelection={() => {
                  if (puzzleCanvasRef.current?.clearSelection) {
                    puzzleCanvasRef.current.clearSelection()
                  }
                }}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                aspectRatioOptions={aspectRatioOptions}
                unrestrictedRatio={unrestrictedRatio}
                onUnrestrictedRatioChange={setUnrestrictedRatio}
                getCanvasSize={() => {
                  // 获取当前画布尺寸的函数
                  if (puzzleCanvasRef.current?.getCanvasSize) {
                    return puzzleCanvasRef.current.getCanvasSize()
                  }
                  return { width: 0, height: 0 }
                }}
                getContentBounds={() => {
                  // 获取图片区域最小尺寸的函数
                  if (puzzleCanvasRef.current?.getContentBounds) {
                    return puzzleCanvasRef.current.getContentBounds()
                  }
                  return { width: 0, height: 0 }
                }}
              />
            </div>
          </div>
        </div>
        
        {/* 图片库 - 悬浮显示在画布下方，从画布左边界开始 */}
        {images.length > 0 && (
          <div 
            className="absolute bottom-4 z-40 pointer-events-none"
            style={{ 
              left: `${Math.max(0, imageLibraryLeftMobile)}px`,
              // 限制宽度为画布宽度，超出屏幕时允许滚动
              // 如果 canvasWidth 为 0，使用容器宽度作为后备
              width: canvasWidth > 0 
                ? `${canvasWidth}px`
                : `calc(100% - ${Math.max(0, imageLibraryLeftMobile) * 2}px)`,
              maxWidth: `calc(100vw - ${Math.max(0, imageLibraryLeftMobile) + 16}px)`,
              minWidth: '200px', // 确保最小宽度，避免在小屏幕上完全不显示
            }}
          >
            <div className="bg-transparent overflow-x-auto overflow-y-hidden pointer-events-auto scrollbar-hide">
              <div className="p-2" style={{ minWidth: 'fit-content' }}>
                <ImageThumbnailList
                  images={images}
                  selectedImageIds={selectedImageIds}
                  onImageSelect={handleImageSelect}
                  onImageReorder={handleImageReorder}
                />
              </div>
            </div>
          </div>
        )}
      </div>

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

      {/* 导航入口 - 左上角悬浮按钮 */}
      <div 
        className="fixed top-4 left-4 sm:top-6 sm:left-6 z-40 pointer-events-none"
      >
        {/* Logo + 首页 */}
        <div
          className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-lg transition-all backdrop-blur-md cursor-pointer"
          style={{
            backgroundColor: themeMode === 'dark' 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(255, 255, 255, 0.8)',
            border: `1px solid ${themeMode === 'dark' 
              ? 'rgba(255, 255, 255, 0.15)' 
              : 'rgba(251, 146, 60, 0.2)'}`,
            color: themeMode === 'dark' 
              ? 'rgba(255, 247, 237, 0.95)' 
              : 'rgba(124, 45, 18, 0.9)',
            boxShadow: themeMode === 'dark'
              ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
              : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          }}
          onClick={() => {
            saveCanvasSnapshot()
            navigate('/img_collage')
          }}
          onTouchEnd={(e) => {
            e.preventDefault()
            saveCanvasSnapshot()
            navigate('/img_collage')
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = themeMode === 'dark'
              ? 'rgba(255, 255, 255, 0.15)'
              : 'rgba(255, 255, 255, 0.95)'
            e.currentTarget.style.transform = 'scale(1.05)'
            e.currentTarget.style.boxShadow = themeMode === 'dark'
              ? '0 6px 12px -2px rgba(0, 0, 0, 0.4)'
              : '0 6px 12px -2px rgba(0, 0, 0, 0.15)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = themeMode === 'dark'
              ? 'rgba(255, 255, 255, 0.1)'
              : 'rgba(255, 255, 255, 0.8)'
            e.currentTarget.style.transform = 'scale(1)'
            e.currentTarget.style.boxShadow = themeMode === 'dark'
              ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
              : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}
          aria-label="首页"
        >
          <img src={logo} alt="logo" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
          <span className="text-xs sm:text-sm font-medium whitespace-nowrap">首页</span>
        </div>
      </div>

      {/* 关于入口 - 右下角浮动跳动按钮 */}
      <style>{`
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2.5s ease-in-out infinite;
        }
      `}</style>
      <button
        onClick={() => {
          saveCanvasSnapshot()
          navigate('/about')
        }}
        onTouchEnd={(e) => {
          e.preventDefault()
          saveCanvasSnapshot()
          navigate('/about')
        }}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-lg hover:shadow-xl transition-all touch-manipulation animate-bounce-slow"
        style={{
          backgroundColor: themeMode === 'dark'
            ? 'rgba(99, 102, 241, 0.9)'
            : 'rgba(99, 102, 241, 0.85)',
          backdropFilter: 'blur(10px)',
          color: '#ffffff',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 1)'
          e.currentTarget.style.transform = 'scale(1.05) translateY(0)'
          e.currentTarget.style.animationPlayState = 'paused'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = themeMode === 'dark'
            ? 'rgba(99, 102, 241, 0.9)'
            : 'rgba(99, 102, 241, 0.85)'
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.animationPlayState = 'running'
        }}
        aria-label="关于"
      >
        <Info size={14} className="sm:w-4 sm:h-4" />
        <span className="text-xs sm:text-sm font-medium whitespace-nowrap">关于</span>
      </button>
      </main>
    </>
  )
}

export default ImageCollage
