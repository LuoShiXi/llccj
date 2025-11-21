"use client"

import { useState, useRef, useCallback, useMemo, useEffect } from "react"
import { useNavigate } from "react-router"
import { Info, Crop, Trash2 } from "lucide-react"
import PuzzleCanvas from "./PuzzleCanvas"
import ImageCropper from "../components/ImageCropper"
import ImageThumbnailList from "../components/ImageThumbnailList"
import FloatingToolbar from "../components/FloatingToolbar"
import ThemeToggle from "../components/ThemeToggle"

// SEO 配置常量
const SITE_URL = "https://llccj.cn";
const PAGE_URL = SITE_URL;
const TITLE_CN = "在线拼图 - 拼接图片 - 合并长图 - 免费拼图";
const TITLE_EN = "Combine images Online with HTML5 canvas, Stitch, Merge";
const TITLE = `${TITLE_CN} - ${TITLE_EN}`;
const DESCRIPTION_CN = "免费在线图片拼贴工具，100%安全不上传服务器，纯前端HTML5 Canvas处理。支持上传多张图片进行自由拼贴编辑，提供拖拽移动、缩放调整、旋转角度、双击裁剪等编辑功能，支持磁性吸附对齐、自定义背景颜色和背景图片、多倍清晰度导出高清作品。完全免费，无需注册，支持手机和电脑使用。";
const DESCRIPTION_EN = "Free online image collage tool, 100% secure with no server upload, pure frontend HTML5 Canvas processing. Upload multiple images for free collage editing with drag, scale, rotate, crop, magnetic snap alignment, custom background colors and images, multi-resolution HD export. Completely free, no registration required, works on mobile and desktop.";
const DESCRIPTION = `${DESCRIPTION_CN} ${DESCRIPTION_EN}`;
const KEYWORDS = "在线拼图,拼接图片,合并长图,免费拼图,图片拼贴,图片编辑,图片合成,图片拼接,在线拼图工具,图片排版,图片设计,图片处理工具,长图生成器,HTML5 canvas,Stitch images,Merge images,Combine images,Image collage,Online puzzle tool";
const IMAGE_URL = `${SITE_URL}/static/img/LOGO.png`;

// SEO meta标签
export function meta() {
  return [
    { 
      title: TITLE
    },
    {
      name: "description",
      content: DESCRIPTION
    },
    {
      name: "keywords",
      content: KEYWORDS
    },
    // Open Graph 标签 - 用于社交媒体分享（Facebook, LinkedIn, 微信等）
    { property: "og:type", content: "website" },
    { property: "og:url", content: PAGE_URL },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION_CN },
    { property: "og:image", content: IMAGE_URL },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:locale", content: "zh_CN" },
    { property: "og:site_name", content: "在线拼图工具" },
    // Twitter Card 标签 - 用于 Twitter 分享
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: TITLE },
    { name: "twitter:description", content: DESCRIPTION_CN },
    { name: "twitter:image", content: IMAGE_URL },
    // 其他 SEO 标签
    { name: "author", content: "IMeL" },
    { name: "robots", content: "index, follow" },
    { name: "language", content: "zh-CN" },
    // 移动端优化
    { name: "mobile-web-app-capable", content: "yes" },
    { name: "apple-mobile-web-app-capable", content: "yes" },
  ];
}

// Links 配置 - 用于 canonical URL 等链接标签
export function links() {
  return [
    { rel: "canonical", href: PAGE_URL },
  ];
}

// 图片拼贴应用，使用PuzzleCanvas组件处理拼图逻辑
const ImageCollage = () => {
  const navigate = useNavigate()
  // 配置项
  const maxImages = 10 // 最多支持的图片数量

  // 状态管理
  const [images, setImages] = useState([]) // 所有上传的图片URL数组
  const [selectedImageIds, setSelectedImageIds] = useState([]) // 选中的图片ID数组
  const [magneticSnapEnabled, setMagneticSnapEnabled] = useState(true) // 磁性吸附开关
  const [magneticSnapDistance, setMagneticSnapDistance] = useState(10) // 磁性吸附距离
  const [imageSpacing, setImageSpacing] = useState(0) // 图片间距（0-20），非0时与吸附功能互斥
  const [autoArrange, setAutoArrange] = useState(false) // 自动排列开关
  const [columns, setColumns] = useState(3) // 自动排列时的列数
  const puzzleCanvasRef = useRef(null) // Add ref to access PuzzleCanvas export function
  const fileInputRef = useRef(null) // 文件输入框引用，用于上传图片
  const alertRef = useRef({ shouldShow: false, message: '' }) // 用于避免重复弹窗
  const canvasContainerRef = useRef(null) // 画布容器引用，用于计算位置
  const [toolbarLeft, setToolbarLeft] = useState(0) // 操作面板左侧位置（相对于容器）
  const [imageActionLeft, setImageActionLeft] = useState(0) // 图片操作按钮左侧位置（相对于容器，桌面端）
  const [imageActionLeftMobile, setImageActionLeftMobile] = useState(0) // 图片操作按钮左侧位置（移动端）
  const [imageLibraryLeft, setImageLibraryLeft] = useState(0) // 图片库左侧位置（相对于容器，桌面端）
  const [imageLibraryLeftMobile, setImageLibraryLeftMobile] = useState(0) // 图片库左侧位置（移动端）
  // 背景设置状态
  const [backgroundColor, setBackgroundColor] = useState("transparent") // 背景颜色，默认为透明
  const [backgroundImage, setBackgroundImage] = useState(null) // 背景图片URL（固定比例填充画布）
  const [backgroundImageScale, setBackgroundImageScale] = useState(1.0) // 背景图片缩放比例（0.1-3.0）
  const [backgroundImageOpacity, setBackgroundImageOpacity] = useState(1.0) // 背景图片透明度（0-1）
  // 清晰度选择状态
  const [exportResolution, setExportResolution] = useState(4) // 默认4x超高清
  // 下载方式状态
  const [downloadMode, setDownloadMode] = useState('canvas') // 'canvas' | 'content' - 按画布尺寸或按内容区域
  
  // 画布比例状态（从PuzzleCanvas中移出，在这里管理）
  const [aspectRatio, setAspectRatio] = useState("1:1")
  // 不限制比例状态
  const [unrestrictedRatio, setUnrestrictedRatio] = useState(false)
  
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
  }, [aspectRatio])
  
  // 计算画布容器的位置，用于定位操作区域（桌面端）
  useEffect(() => {
    if (isMobile) return // 移动端有单独的计算逻辑
    
    const updateCanvasPosition = () => {
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      const container = canvasContainerRef.current
      if (canvasContainer && container) {
        const canvasRect = canvasContainer.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()
        
        // 计算画布右侧相对于容器的位置（从容器左边界到画布右边界）
        const canvasRightInContainer = canvasRect.right - containerRect.left
        // 计算画布左侧相对于容器的位置（从容器左边界到画布左边界）
        const canvasLeftInContainer = canvasRect.left - containerRect.left
        
        // 计算画布相对于外层容器（图片库的父容器）的位置
        const outerContainer = container.closest('.flex.flex-col.overflow-hidden.relative')
        let canvasLeftInOuterContainer = canvasLeftInContainer
        if (outerContainer) {
          const outerRect = outerContainer.getBoundingClientRect()
          canvasLeftInOuterContainer = canvasRect.left - outerRect.left
        }
        
        // 操作面板与画布的间距
        const spacing = 16
        
        // 操作面板的左侧位置 = 画布右侧位置 + 间距
        const left = canvasRightInContainer + spacing
        
        // 检查是否有足够空间（操作面板宽度约280px）
        const toolbarWidth = 280
        const containerWidth = containerRect.width
        const availableSpace = containerWidth - left
        
        if (availableSpace >= toolbarWidth) {
          // 空间足够，放在画布外侧
          setToolbarLeft(left)
        } else if (availableSpace >= 20) {
          // 空间不足但还有一点，紧贴画布右侧
          setToolbarLeft(canvasRightInContainer)
        } else {
          // 空间很小，覆盖在画布上（稍微向左偏移）
          setToolbarLeft(Math.max(0, canvasRightInContainer - toolbarWidth + 20))
        }
        
        // 图片操作按钮：按钮右侧对齐到画布左侧边界（类似右侧操作面板左侧对齐到画布右侧）
        const imageActionButtonWidth = 60 // 按钮宽度约60px
        // 按钮的左侧位置 = 画布左侧位置 - 间距 - 按钮宽度
        const imageActionLeft = canvasLeftInContainer - spacing - imageActionButtonWidth
        
        if (imageActionLeft >= 0) {
          // 空间足够，放在画布外侧
          setImageActionLeft(imageActionLeft)
        } else if (canvasLeftInContainer >= imageActionButtonWidth) {
          // 空间不足但还有一点，紧贴画布左侧（按钮右侧对齐画布左侧）
          setImageActionLeft(canvasLeftInContainer - imageActionButtonWidth)
        } else {
          // 空间很小，覆盖在画布上（稍微向右偏移）
          setImageActionLeft(Math.max(0, canvasLeftInContainer - imageActionButtonWidth + 20))
        }
        
        // 图片库：从画布左边界开始，留一点距离（8px）
        // 使用相对于外层容器的位置，因为图片库的定位是相对于外层容器的
        const imageLibrarySpacing = 8
        const imageLibraryLeft = canvasLeftInOuterContainer + imageLibrarySpacing
        setImageLibraryLeft(imageLibraryLeft)
      }
    }
    
    // 初始计算（延迟一下确保 DOM 已渲染）
    const timer = setTimeout(updateCanvasPosition, 100)
    
    // 监听窗口大小变化和画布尺寸变化
    window.addEventListener('resize', updateCanvasPosition)
    const observer = new MutationObserver(updateCanvasPosition)
    const canvasContainer = document.querySelector('.puzzle-canvas-container')
    if (canvasContainer) {
      observer.observe(canvasContainer, {
        attributes: true,
        attributeFilter: ['style', 'class']
      })
    }
    
    // 使用定时器定期检查（因为画布尺寸可能通过动画变化）
    const interval = setInterval(updateCanvasPosition, 300)
    
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', updateCanvasPosition)
      observer.disconnect()
      clearInterval(interval)
    }
  }, [isMobile, aspectRatio])
  
  // 计算画布容器的位置，用于定位操作区域（移动端）
  useEffect(() => {
    if (!isMobile) return // 桌面端有单独的计算逻辑
    
    const updateCanvasPosition = () => {
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      // 移动端的父容器是画布区域的容器
      const parentContainer = canvasContainer?.closest('.flex.flex-col.overflow-hidden.relative')
      if (canvasContainer && parentContainer) {
        const canvasRect = canvasContainer.getBoundingClientRect()
        const parentRect = parentContainer.getBoundingClientRect()
        
        // 计算画布左侧相对于父容器的位置
        const canvasLeftInContainer = canvasRect.left - parentRect.left
        
        // 图片操作按钮：按钮右侧对齐到画布左侧边界
        const imageActionButtonWidth = 60 // 按钮宽度约60px
        const spacing = 8 // 移动端间距稍小
        // 按钮的左侧位置 = 画布左侧位置 - 间距 - 按钮宽度
        const imageActionLeft = canvasLeftInContainer - spacing - imageActionButtonWidth
        
        if (imageActionLeft >= 0) {
          // 空间足够，放在画布外侧
          setImageActionLeftMobile(imageActionLeft)
        } else if (canvasLeftInContainer >= imageActionButtonWidth) {
          // 空间不足但还有一点，紧贴画布左侧（按钮右侧对齐画布左侧）
          setImageActionLeftMobile(canvasLeftInContainer - imageActionButtonWidth)
        } else {
          // 空间很小，覆盖在画布上（稍微向右偏移）
          setImageActionLeftMobile(Math.max(0, canvasLeftInContainer - imageActionButtonWidth + 8))
        }
        
        // 图片库：从画布左边界开始，留一点距离（8px）
        const imageLibrarySpacing = 8
        const imageLibraryLeft = canvasLeftInContainer + imageLibrarySpacing
        setImageLibraryLeftMobile(imageLibraryLeft)
      }
    }
    
    // 初始计算（延迟一下确保 DOM 已渲染）
    const timer = setTimeout(updateCanvasPosition, 100)
    
    // 监听窗口大小变化和画布尺寸变化
    window.addEventListener('resize', updateCanvasPosition)
    const observer = new MutationObserver(updateCanvasPosition)
    const canvasContainer = document.querySelector('.puzzle-canvas-container')
    if (canvasContainer) {
      observer.observe(canvasContainer, {
        attributes: true,
        attributeFilter: ['style', 'class']
      })
    }
    
    // 使用定时器定期检查（因为画布尺寸可能通过动画变化）
    const interval = setInterval(updateCanvasPosition, 300)
    
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', updateCanvasPosition)
      observer.disconnect()
      clearInterval(interval)
    }
  }, [isMobile, aspectRatio])
  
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
  
  // 调试：监控 images 状态变化
  useEffect(() => {
    console.log('ImageCollage: images 状态更新，当前数量:', images.length, images)
  }, [images])

  // 上传图片处理函数
  const handleImageUpload = useCallback((event) => {
    const files = event.target?.files
    if (!files || files.length === 0) return
    
    // 重置提示标志
    alertRef.current = { shouldShow: false, message: '' }
    
    // 使用函数式更新确保获取最新的图片数量
    setImages((prevImages) => {
      // 计算还能添加多少张图片
      const currentCount = prevImages.length
      const remainingSlots = maxImages - currentCount
      
      if (remainingSlots <= 0) {
        // 已经达到最大数量
        alertRef.current = {
          shouldShow: true,
          message: `最多只能上传 ${maxImages} 张图片，请先删除一些图片后再上传。`
        }
        
        // 重置文件输入框
        setTimeout(() => {
          if (event.target) {
            event.target.value = ''
          }
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
        }, 0)
        return prevImages
      }
      
      // 只处理能够添加的图片数量
      const filesToAdd = Array.from(files).slice(0, remainingSlots)
      const newImages = filesToAdd.map((file, index) => ({
        // 使用时间戳+随机数+索引确保ID唯一性
        id: `img_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
        url: URL.createObjectURL(file),
        name: file.name,
      }))
      
      // 如果选择的文件数量超过剩余槽位，提示用户
      if (files.length > remainingSlots) {
        alertRef.current = {
          shouldShow: true,
          message: `最多只能上传 ${maxImages} 张图片。已添加 ${remainingSlots} 张，还有 ${files.length - remainingSlots} 张未添加。`
        }
      }
      
      // 重置文件输入框（延迟执行，确保状态更新完成）
      setTimeout(() => {
        if (event.target) {
          event.target.value = ''
        }
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }, 0)
      
      // 自动选中新上传的图片，直接显示到画布上
      const newImageIds = newImages.map(img => img.id)
      setSelectedImageIds((prevIds) => [...prevIds, ...newImageIds])
      
      // 返回更新后的图片数组
      return [...prevImages, ...newImages]
    })
    
    // 在状态更新外部显示提示（只显示一次，避免重复弹窗）
    setTimeout(() => {
      if (alertRef.current.shouldShow && alertRef.current.message) {
        alert(alertRef.current.message)
        // 显示后重置，避免重复
        alertRef.current = { shouldShow: false, message: '' }
      }
    }, 50)
  }, [maxImages])

  // 选择图片处理函数
  const handleImageSelect = useCallback((id) => {
    setSelectedImageIds((prevIds) => {
      if (prevIds.includes(id)) {
        return prevIds.filter((prevId) => prevId !== id)
      } else {
        return [...prevIds, id]
      }
    })
  }, [])

  // 删除图片处理函数
  const handleDeleteImage = useCallback((id, event) => {
    if (event && event.stopPropagation) {
      event.stopPropagation()
    }
    setImages((prevImages) => prevImages.filter((img) => img.id !== id))
  }, [])

  // 根据图片URL删除图片（用于画布选中删除）
  const handleDeleteImageByUrl = useCallback((imageUrl) => {
    const image = images.find((img) => img.url === imageUrl)
    if (image) {
      // 同时从选中列表中移除
      setSelectedImageIds((prevIds) => prevIds.filter((id) => id !== image.id))
      // 删除图片
      handleDeleteImage(image.id, { stopPropagation: () => {} })
    }
  }, [images, handleDeleteImage])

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
      handleDeleteImage(image.id, { stopPropagation: () => {} })
      // 清除画布上的选中状态
      if (puzzleCanvasRef.current?.clearSelection) {
        puzzleCanvasRef.current.clearSelection()
      }
    } else {
      console.warn('handleDeleteImageById: image not found for id/url:', imageIdOrUrl)
    }
  }, [images, handleDeleteImage])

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

  // 图片重新排序处理函数
  const handleImageReorder = useCallback((fromIndex, toIndex) => {
    setImages((prevImages) => {
      const newImages = [...prevImages]
      const [movedImage] = newImages.splice(fromIndex, 1)
      newImages.splice(toIndex, 0, movedImage)
      return newImages
    })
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
    const modeText = downloadMode === 'content' ? '内容区域' : '画布尺寸'
    link.download = `拼图作品_${modeText}_${exportResolution}x_${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [exportResolution, downloadMode])

  // 处理画布上图片双击事件
  const handleCanvasImageDoubleClick = useCallback((imageIdOrUrl, index) => {
    // imageIdOrUrl 实际上是图片的 URL（在 usePuzzlePieces 中，imageId = imageUrl）
    // index 是图片在 selectedImageUrls 数组中的索引
    console.log('handleCanvasImageDoubleClick called:', { imageIdOrUrl, index })
    if (imageIdOrUrl && index !== undefined && index !== null) {
      console.log('Opening cropper with:', { imageSrc: imageIdOrUrl, imageIndex: index })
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
      "免费在线图片拼贴",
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
      <div className="w-full h-full bg-white dark:bg-[#0a0a0a] p-0 relative transition-colors flex flex-col overflow-hidden">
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
            backgroundColor={backgroundColor}
            backgroundImage={backgroundImage}
            backgroundImageScale={backgroundImageScale}
            backgroundImageOpacity={backgroundImageOpacity}
            onDownload={downloadImage}
            selectedImageUrls={selectedImageUrls}
            onDeleteImage={handleDeleteImageByUrl}
            onImageUpload={handleImageUpload}
            fileInputRef={fileInputRef}
            exportResolution={exportResolution}
            onExportResolutionChange={setExportResolution}
            downloadMode={downloadMode}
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
                  title="裁剪"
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
                  title="删除"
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
                exportResolution={exportResolution}
                onExportResolutionChange={setExportResolution}
                downloadMode={downloadMode}
                onDownloadModeChange={setDownloadMode}
                onImageUpload={handleImageUpload}
                fileInputRef={fileInputRef}
                currentImageCount={images.length}
                maxImages={maxImages}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                aspectRatioOptions={aspectRatioOptions}
                unrestrictedRatio={unrestrictedRatio}
                onUnrestrictedRatioChange={setUnrestrictedRatio}
                onClearSelection={() => puzzleCanvasRef.current?.clearSelection?.()}
              />
            </div>
          </div>
        </div>
        
        {/* 图片库 - 悬浮显示在画布下方，从画布左边界开始 */}
        {images.length > 0 && (
          <div 
            className="absolute bottom-4 z-40 max-w-[calc(100vw-4rem)] pointer-events-none"
            style={{ left: `${imageLibraryLeft}px` }}
          >
            <div className="bg-transparent overflow-hidden pointer-events-auto">
              <div className="p-3">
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
            backgroundColor={backgroundColor}
            backgroundImage={backgroundImage}
            backgroundImageScale={backgroundImageScale}
            backgroundImageOpacity={backgroundImageOpacity}
            onDownload={downloadImage}
            selectedImageUrls={selectedImageUrls}
            onDeleteImage={handleDeleteImageByUrl}
            onImageUpload={handleImageUpload}
            fileInputRef={fileInputRef}
            exportResolution={exportResolution}
            onExportResolutionChange={setExportResolution}
            downloadMode={downloadMode}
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
                  title="裁剪"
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
                  title="删除"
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
                exportResolution={exportResolution}
                onExportResolutionChange={setExportResolution}
                downloadMode={downloadMode}
                onDownloadModeChange={setDownloadMode}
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
              />
            </div>
          </div>
        </div>
        
        {/* 图片库 - 悬浮显示在画布下方，从画布左边界开始 */}
        {images.length > 0 && (
          <div 
            className="absolute bottom-4 z-40 max-w-[calc(100vw-4rem)] pointer-events-none"
            style={{ left: `${imageLibraryLeftMobile}px` }}
          >
            <div className="bg-transparent overflow-hidden pointer-events-auto">
              <div className="p-2">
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

      {/* 图片裁剪组件 */}
      <ImageCropper
        imageSrc={cropperState.imageSrc}
        isOpen={cropperState.isOpen}
        onClose={handleCloseCropper}
        onCropComplete={handleCropComplete}
      />

      {/* 了解更多入口 - 右下角悬浮按钮 */}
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
        onClick={() => navigate('/img_collage')}
        onTouchEnd={(e) => {
          e.preventDefault()
          navigate('/img_collage')
        }}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-lg hover:shadow-xl transition-all touch-manipulation animate-bounce-slow"
        style={{
          backgroundColor: 'rgba(99, 102, 241, 0.9)',
          backdropFilter: 'blur(10px)',
          color: '#ffffff',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 1)'
          e.currentTarget.style.transform = 'scale(1.05) translateY(0)'
          e.currentTarget.style.animationPlayState = 'paused'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.9)'
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.animationPlayState = 'running'
        }}
        aria-label="了解更多"
      >
        <Info size={14} className="sm:w-4 sm:h-4" />
        <span className="text-xs sm:text-sm font-medium whitespace-nowrap">了解更多</span>
      </button>
      </div>
    </>
  )
}

export default ImageCollage
