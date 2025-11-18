"use client"

import { useState, useRef, useCallback, useMemo, useEffect } from "react"
import PuzzleCanvas from "./PuzzleCanvas"
import ImageCropper from "../components/ImageCropper"
import ImageLibrary from "../components/ImageLibrary"
import ImageThumbnailList from "../components/ImageThumbnailList"
import SettingsPanel from "../components/SettingsPanel"
import { ImageIcon, Settings } from "lucide-react"

// SEO 配置常量
const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/img_collage`;
const TITLE_CN = "在线拼图 - 拼接图片 - 合并长图 - 免费拼图";
const TITLE_EN = "Combine images Online with HTML5 canvas, Stitch, Merge";
const TITLE = `${TITLE_CN} - ${TITLE_EN}`;
const DESCRIPTION_CN = "免费在线图片拼贴工具，100%安全不上传服务器，纯前端HTML5 Canvas处理。支持上传多张图片进行自由拼贴编辑，提供拖拽移动、缩放调整、旋转角度、双击裁剪等编辑功能，支持磁性吸附对齐、自定义背景颜色和背景图片、多倍分辨率导出高清作品。完全免费，无需注册，支持手机和电脑使用。";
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
  // 默认状态：大屏展开，小屏关闭
  const [leftPanelOpen, setLeftPanelOpen] = useState(true) // 左侧面板展开状态
  const [rightPanelOpen, setRightPanelOpen] = useState(true) // 右侧面板展开状态
  // 移动端底部导航栏状态
  const [mobileActiveTab, setMobileActiveTab] = useState('') // 'images' | 'settings'
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false) // 设置面板打开状态
  const puzzleCanvasRef = useRef(null) // Add ref to access PuzzleCanvas export function
  const fileInputRef = useRef(null) // 文件输入框引用，用于上传图片
  const alertRef = useRef({ shouldShow: false, message: '' }) // 用于避免重复弹窗
  // 背景设置状态
  const [backgroundColor, setBackgroundColor] = useState("transparent") // 背景颜色，默认为透明
  const [backgroundImage, setBackgroundImage] = useState(null) // 背景图片URL（固定比例填充画布）
  const [backgroundImageScale, setBackgroundImageScale] = useState(1.0) // 背景图片缩放比例（0.1-3.0）
  const [backgroundImageOpacity, setBackgroundImageOpacity] = useState(1.0) // 背景图片透明度（0-1）
  // 分辨率选择状态
  const [exportResolution, setExportResolution] = useState(4) // 默认4x超高清
  // 下载方式状态
  const [downloadMode, setDownloadMode] = useState('canvas') // 'canvas' | 'content' - 按画布尺寸或按内容区域
  
  // 裁剪器状态
  const [cropperState, setCropperState] = useState({
    isOpen: false,
    imageSrc: null,
    imageIndex: null,
  })
  
  // 根据屏幕大小初始化面板状态
  useEffect(() => {
    const checkScreenSize = () => {
      const isLargeScreen = window.innerWidth >= 1024 // lg breakpoint
      setLeftPanelOpen(isLargeScreen)
      setRightPanelOpen(isLargeScreen)
    }
    
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])
  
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
    
    // 上传后自动显示图片库（移动端）
    if (window.innerWidth < 1024) { // lg breakpoint
      setMobileActiveTab('images')
      setLeftPanelOpen(true)
      setRightPanelOpen(false)
      setSettingsSheetOpen(false)
    }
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
  const handleCanvasImageDoubleClick = useCallback((imageSrc, index) => {
    setCropperState({
      isOpen: true,
      imageSrc: imageSrc,
      imageIndex: index,
    })
  }, [])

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
      "多倍分辨率导出",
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
      <div className="w-full h-full bg-white dark:bg-[#0a0a0a] p-0 sm:p-4 lg:p-6 relative transition-colors flex flex-col overflow-hidden">
      {/* SEO: H1 标题 - 对屏幕阅读器可见，视觉上隐藏 */}
      <h1 className="sr-only">{TITLE_CN}</h1>
      {/* 桌面端布局：grid */}
      <div className="hidden lg:grid lg:grid-cols-[auto_1fr_auto] gap-4 flex-1 min-h-0">
        {/* 左边操作面板 */}
        <ImageLibrary
          images={images}
          selectedImageIds={selectedImageIds}
          maxImages={maxImages}
          isOpen={leftPanelOpen}
          onClose={() => setLeftPanelOpen(false)}
          onImageSelect={handleImageSelect}
          onImageUpload={handleImageUpload}
          onDeleteImage={handleDeleteImage}
          onImageReorder={handleImageReorder}
          mobileActiveTab={mobileActiveTab}
        />

        {/* 中间画布 */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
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
          />
        </div>

        {/* 右边操作面板 */}
        <SettingsPanel
          isOpen={rightPanelOpen}
          onClose={() => setRightPanelOpen(false)}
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
          backgroundColor={backgroundColor}
          backgroundImage={backgroundImage}
          backgroundImageScale={backgroundImageScale}
          backgroundImageOpacity={backgroundImageOpacity}
          onBackgroundColorChange={setBackgroundColor}
          onBackgroundImageChange={setBackgroundImage}
          onBackgroundImageScaleChange={setBackgroundImageScale}
          onBackgroundImageOpacityChange={setBackgroundImageOpacity}
          exportResolution={exportResolution}
          onExportResolutionChange={setExportResolution}
          downloadMode={downloadMode}
          onDownloadModeChange={setDownloadMode}
          mobileActiveTab={mobileActiveTab}
          isSheetOpen={settingsSheetOpen}
          onSheetOpenChange={(open) => {
            setSettingsSheetOpen(open)
            if (!open) {
              setMobileActiveTab('')
              setRightPanelOpen(false)
            }
          }}
        />
      </div>
      
      {/* 移动端布局：flex-col */}
      <div className="lg:hidden flex-1 min-h-0 flex flex-col overflow-hidden">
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
          />
        </div>
        
        {/* 图片库紧挨着画布底部 */}
        {mobileActiveTab === 'images' && (
          <div className="bg-white dark:bg-[#111111] shadow-lg border-t border-gray-200 dark:border-gray-700 flex-shrink-0 max-h-[40vh] flex flex-col overflow-hidden">
            {/* 标题栏 */}
            <div className="flex items-center justify-center p-2 bg-gray-50 dark:bg-[#1f1f1f] flex-shrink-0">
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                图片库 ({images.length}/{maxImages})
              </span>
            </div>
            {/* 缩略图列表 */}
            <div className="flex-1 min-h-0 overflow-y-auto">
              <ImageThumbnailList
                images={images}
                selectedImageIds={selectedImageIds}
                onImageSelect={handleImageSelect}
                onImageReorder={handleImageReorder}
              />
            </div>
          </div>
        )}
        
        {/* 移动端：浮动圆形按钮组 - 放在图片库下方或画布下方 */}
        <div className="flex items-center justify-center gap-3 p-2 sm:p-3 flex-shrink-0 relative z-[55]">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (mobileActiveTab === 'images') {
                setMobileActiveTab('')
                setLeftPanelOpen(false)
              } else {
                setMobileActiveTab('images')
                setLeftPanelOpen(true)
                setRightPanelOpen(false)
                setSettingsSheetOpen(false)
              }
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (mobileActiveTab === 'images') {
                setMobileActiveTab('')
                setLeftPanelOpen(false)
              } else {
                setMobileActiveTab('images')
                setLeftPanelOpen(true)
                setRightPanelOpen(false)
                setSettingsSheetOpen(false)
              }
            }}
            className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation ${
              mobileActiveTab === 'images'
                ? 'bg-blue-500 text-white'
                : 'bg-white dark:bg-[#111111] text-gray-600 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-700'
            }`}
            title="图片库"
          >
            <ImageIcon size={24} />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (mobileActiveTab === 'settings') {
                setMobileActiveTab('')
                setRightPanelOpen(false)
                setSettingsSheetOpen(false)
              } else {
                setMobileActiveTab('settings')
                setLeftPanelOpen(false)
                setRightPanelOpen(true)
                setSettingsSheetOpen(true)
              }
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (mobileActiveTab === 'settings') {
                setMobileActiveTab('')
                setRightPanelOpen(false)
                setSettingsSheetOpen(false)
              } else {
                setMobileActiveTab('settings')
                setLeftPanelOpen(false)
                setRightPanelOpen(true)
                setSettingsSheetOpen(true)
              }
            }}
            className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation ${
              mobileActiveTab === 'settings'
                ? 'bg-emerald-500 text-white'
                : 'bg-white dark:bg-[#111111] text-gray-600 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-700'
            }`}
            title="设置"
          >
            <Settings size={24} />
          </button>
        </div>
        
        {/* 移动端：设置面板（用于显示 MobileBottomSheet） */}
        <SettingsPanel
          isOpen={false}
          onClose={() => {}}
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
          backgroundColor={backgroundColor}
          backgroundImage={backgroundImage}
          backgroundImageScale={backgroundImageScale}
          backgroundImageOpacity={backgroundImageOpacity}
          onBackgroundColorChange={setBackgroundColor}
          onBackgroundImageChange={setBackgroundImage}
          onBackgroundImageScaleChange={setBackgroundImageScale}
          onBackgroundImageOpacityChange={setBackgroundImageOpacity}
          exportResolution={exportResolution}
          onExportResolutionChange={setExportResolution}
          downloadMode={downloadMode}
          onDownloadModeChange={setDownloadMode}
          mobileActiveTab={mobileActiveTab}
          isSheetOpen={settingsSheetOpen}
          onSheetOpenChange={(open) => {
            setSettingsSheetOpen(open)
            if (!open) {
              setMobileActiveTab('')
              setRightPanelOpen(false)
            }
          }}
        />
      </div>

      {/* 图片裁剪组件 */}
      <ImageCropper
        imageSrc={cropperState.imageSrc}
        isOpen={cropperState.isOpen}
        onClose={handleCloseCropper}
        onCropComplete={handleCropComplete}
      />
      </div>
    </>
  )
}

export default ImageCollage
