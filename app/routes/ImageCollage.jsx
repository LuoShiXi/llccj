"use client"

import { useState, useRef, useCallback, useMemo, useEffect } from "react"
import PuzzleCanvas from "./PuzzleCanvas"
import ImageCropper from "../components/ImageCropper"
import ImageLibrary from "../components/ImageLibrary"
import SettingsPanel from "../components/SettingsPanel"
import { ImageIcon, Settings } from "lucide-react"

// SEO meta标签
export function meta() {
  return [
    { 
      title: "图片拼贴工具 - 在线图片编辑与合成 | 拼图" 
    },
    {
      name: "description",
      content: "专业在线图片拼贴工具，支持上传多张图片进行自由拼贴编辑。提供拖拽移动、缩放调整、旋转角度、双击裁剪等编辑功能，支持磁性吸附对齐、自定义背景颜色和背景图片、多倍分辨率导出高清作品。免费使用，无需注册，支持手机和电脑。"
    },
    {
      name: "keywords",
      content: "图片拼贴,图片编辑,图片合成,图片拼接,在线拼图工具,图片排版,图片设计,图片处理工具"
    }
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
  // 默认状态：大屏展开，小屏关闭
  const [leftPanelOpen, setLeftPanelOpen] = useState(true) // 左侧面板展开状态
  const [rightPanelOpen, setRightPanelOpen] = useState(true) // 右侧面板展开状态
  // 移动端底部导航栏状态
  const [mobileActiveTab, setMobileActiveTab] = useState('') // 'images' | 'settings'
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false) // 设置面板打开状态
  const puzzleCanvasRef = useRef(null) // Add ref to access PuzzleCanvas export function
  const fileInputRef = useRef(null) // 文件输入框引用，用于上传图片
  // 背景设置状态
  const [backgroundColor, setBackgroundColor] = useState("transparent") // 背景颜色，默认为透明
  const [backgroundImage, setBackgroundImage] = useState(null) // 背景图片URL（固定比例填充画布）
  const [backgroundImageScale, setBackgroundImageScale] = useState(1.0) // 背景图片缩放比例（0.1-3.0）
  const [backgroundImageOpacity, setBackgroundImageOpacity] = useState(1.0) // 背景图片透明度（0-1）
  // 分辨率选择状态
  const [exportResolution, setExportResolution] = useState(4) // 默认4x超高清
  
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

  // 保护机制：当 selectedImageIds 意外为空但 images 不为空时，自动恢复选中状态
  const prevSelectedImageIdsRef = useRef([])
  const isRestoringRef = useRef(false) // 防止恢复过程中再次触发
  useEffect(() => {
    // 如果正在恢复中，跳过
    if (isRestoringRef.current) {
      return
    }
    
    // 如果 selectedImageIds 从非空变成空，但 images 数组不为空
    // 且之前确实有选中的图片（通过 selectedImageUrlsRef 判断）
    // 说明可能是状态被意外重置了，尝试恢复
    const prevSelected = prevSelectedImageIdsRef.current
    const wasNotEmpty = prevSelected.length > 0
    const isNowEmpty = selectedImageIds.length === 0
    const hasImages = images.length > 0
    const hadSelectedUrls = selectedImageUrlsRef.current.length > 0
    
    // 只有当从非空变成空，且 images 不为空，且之前确实有选中的 URL 时，才恢复
    if (wasNotEmpty && isNowEmpty && hasImages && hadSelectedUrls) {
      console.warn('[ImageCollage] 检测到 selectedImageIds 被意外清空，尝试恢复', {
        prevSelectedLength: prevSelected.length,
        imagesLength: images.length,
        prevSelectedIds: prevSelected,
        imagesIds: images.map(img => img.id),
        prevSelectedUrlsLength: selectedImageUrlsRef.current.length,
      })
      
      // 设置恢复标志
      isRestoringRef.current = true
      
      // 立即恢复，不使用 setTimeout，确保同步恢复
      // 过滤掉已经不存在的图片 ID
      const validIds = prevSelected.filter(id => images.some(img => img.id === id))
      if (validIds.length > 0) {
        setSelectedImageIds(validIds)
      } else {
        // 如果没有有效的 ID，选中所有图片
        setSelectedImageIds(images.map(img => img.id))
      }
      
      // 在下一个事件循环中重置恢复标志
      setTimeout(() => {
        isRestoringRef.current = false
      }, 0)
    }
    
    // 更新 ref（无论是否恢复都要更新）
    prevSelectedImageIdsRef.current = selectedImageIds
  }, [selectedImageIds, images])

  // 上传图片处理函数
  const handleImageUpload = useCallback((event) => {
    const files = event.target.files
    const newImages = Array.from(files).map((file) => ({
      // 使用时间戳+随机数确保ID唯一性
      id: Date.now() + Math.floor(Math.random() * 1000),
      url: URL.createObjectURL(file),
      name: file.name,
    }))
    setImages((prevImages) => [...prevImages, ...newImages])
    
    // 上传后自动显示图片库（移动端）
    if (window.innerWidth < 1024) { // lg breakpoint
      setMobileActiveTab('images')
      setLeftPanelOpen(true)
      setRightPanelOpen(false)
      setSettingsSheetOpen(false)
    }
  }, [])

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
    
    // 调试：记录计算过程
    if (urls.length === 0 && images.length > 0) {
      console.warn('[ImageCollage] selectedImageUrls 为空', {
        imagesLength: images.length,
        selectedImageIdsLength: selectedImageIds.length,
        selectedImageIds,
        imagesIds: images.map(img => img.id),
      })
    }
    
    return urls
  }, [selectedImageIds, images])

  // 深度比较：只有当 URL 列表真正变化时才更新引用
  const selectedImageUrls = useMemo(() => {
    const oldUrls = selectedImageUrlsRef.current

    // 如果新 URL 列表为空，但旧列表不为空，且 images 数组不为空，可能是临时状态
    // 在这种情况下，保持旧的 URL 列表，避免图片突然消失
    if (newUrls.length === 0 && oldUrls.length > 0 && images.length > 0) {
      console.warn('[ImageCollage] 检测到 selectedImageUrls 可能被错误清空，保持旧值', {
        oldUrlsLength: oldUrls.length,
        newUrlsLength: newUrls.length,
        imagesLength: images.length,
        selectedImageIdsLength: selectedImageIds.length,
      })
      return oldUrls
    }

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
  }, [newUrls, images, selectedImageIds])

  const downloadImage = useCallback(() => {
    if (!puzzleCanvasRef.current) {
      console.error("PuzzleCanvas ref not available")
      return
    }

    // Call the export function from PuzzleCanvas with selected resolution
    const dataUrl = puzzleCanvasRef.current.exportHighResImage(exportResolution)

    if (!dataUrl) {
      console.error("Failed to export image")
      return
    }

    // Create download link
    const link = document.createElement("a")
    link.download = `拼图作品_${exportResolution}x_${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [exportResolution])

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

  return (
    <div className="w-full h-full bg-white p-2 sm:p-4 lg:p-6 relative">
      {/* 移动端：浮动切换按钮组 */}
      <div className={`lg:hidden fixed left-2 z-[55] flex flex-col gap-3 transition-all duration-300 ${
        mobileActiveTab === 'images' ? 'bottom-24' : 'bottom-2'
      }`}>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (mobileActiveTab === 'images') {
                // 如果当前是图片库，则关闭
                setMobileActiveTab('')
                setLeftPanelOpen(false)
              } else {
                // 如果当前不是图片库，则打开图片库并关闭设置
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
                // 如果当前是图片库，则关闭
                setMobileActiveTab('')
                setLeftPanelOpen(false)
              } else {
                // 如果当前不是图片库，则打开图片库并关闭设置
                setMobileActiveTab('images')
                setLeftPanelOpen(true)
                setRightPanelOpen(false)
                setSettingsSheetOpen(false)
              }
            }}
            className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation ${
              mobileActiveTab === 'images'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-600 border-2 border-gray-200'
            }`}
            style={{
              position: 'relative',
              zIndex: 60,
            }}
            title="图片库"
          >
            <ImageIcon size={24} />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (mobileActiveTab === 'settings') {
                // 如果当前是设置，则关闭
                setMobileActiveTab('')
                setRightPanelOpen(false)
                setSettingsSheetOpen(false)
              } else {
                // 如果当前不是设置，则打开设置并关闭图片库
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
                // 如果当前是设置，则关闭
                setMobileActiveTab('')
                setRightPanelOpen(false)
                setSettingsSheetOpen(false)
              } else {
                // 如果当前不是设置，则打开设置并关闭图片库
                setMobileActiveTab('settings')
                setLeftPanelOpen(false)
                setRightPanelOpen(true)
                setSettingsSheetOpen(true)
              }
            }}
            className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation ${
              mobileActiveTab === 'settings'
                ? 'bg-emerald-500 text-white'
                : 'bg-white text-gray-600 border-2 border-gray-200'
            }`}
            style={{
              position: 'relative',
              zIndex: 60,
            }}
            title="设置"
          >
            <Settings size={24} />
          </button>
        </div>
      
      <div className="h-full flex flex-col lg:grid lg:grid-cols-[auto_1fr_auto] gap-1 sm:gap-2 lg:gap-4">
        {/* 左边操作面板 - 响应式可折叠 */}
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

        {/* 中间画布 - 占据主要空间 */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <PuzzleCanvas
            ref={puzzleCanvasRef}
            images={selectedImageUrls}
            onImageDoubleClick={handleCanvasImageDoubleClick}
            maxImages={maxImages}
            previewMode={false}
            magneticSnapEnabled={magneticSnapEnabled}
            magneticSnapDistance={magneticSnapDistance}
            imageSpacing={imageSpacing}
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
          />
        </div>

        {/* 右边操作面板 - 响应式可折叠 */}
        <SettingsPanel
          isOpen={rightPanelOpen}
          onClose={() => setRightPanelOpen(false)}
          magneticSnapEnabled={magneticSnapEnabled}
          magneticSnapDistance={magneticSnapDistance}
          onMagneticSnapToggle={() => setMagneticSnapEnabled(!magneticSnapEnabled)}
          onMagneticSnapDistanceChange={setMagneticSnapDistance}
          imageSpacing={imageSpacing}
          onImageSpacingChange={setImageSpacing}
          backgroundColor={backgroundColor}
          backgroundImage={backgroundImage}
          backgroundImageScale={backgroundImageScale}
          backgroundImageOpacity={backgroundImageOpacity}
          onBackgroundColorChange={setBackgroundColor}
          onBackgroundImageChange={setBackgroundImage}
          onBackgroundImageScaleChange={setBackgroundImageScale}
          onBackgroundImageOpacityChange={setBackgroundImageOpacity}
          mobileActiveTab={mobileActiveTab}
          isSheetOpen={settingsSheetOpen}
          onSheetOpenChange={(open) => {
            setSettingsSheetOpen(open)
            if (!open) {
              // 关闭面板时，同步取消设置按钮的选中状态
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
  )
}

export default ImageCollage
