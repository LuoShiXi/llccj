"use client"

import { useState, useRef, useCallback, useMemo, useEffect } from "react"
import PuzzleCanvas from "./PuzzleCanvas"
import ImageCropper from "../components/ImageCropper"
import ImageLibrary from "../components/ImageLibrary"
import SettingsPanel from "../components/SettingsPanel"
import PanelToggleButtons from "../components/PanelToggleButtons"
import { Card } from "../components/ui/Card"
import { ChevronLeft, ChevronRight } from "lucide-react"

// 图片拼贴应用，使用PuzzleCanvas组件处理拼图逻辑
const ImageCollage = () => {
  // 配置项
  const maxImages = 20 // 最多支持的图片数量

  // 状态管理
  const [images, setImages] = useState([]) // 所有上传的图片URL数组
  const [selectedImageIds, setSelectedImageIds] = useState([]) // 选中的图片ID数组
  const [magneticSnapEnabled, setMagneticSnapEnabled] = useState(true) // 磁性吸附开关
  const [magneticSnapDistance, setMagneticSnapDistance] = useState(10) // 磁性吸附距离
  // 默认状态：大屏展开，小屏关闭
  const [leftPanelOpen, setLeftPanelOpen] = useState(true) // 左侧面板展开状态
  const [rightPanelOpen, setRightPanelOpen] = useState(true) // 右侧面板展开状态
  const puzzleCanvasRef = useRef(null) // Add ref to access PuzzleCanvas export function
  // 背景设置状态
  const [backgroundColor, setBackgroundColor] = useState("rgb(248, 250, 252)") // 背景颜色，默认为浅灰色
  const [backgroundImage, setBackgroundImage] = useState(null) // 背景图片URL
  const [backgroundImageOpacity, setBackgroundImageOpacity] = useState(1) // 背景图片透明度，默认为1（不透明）
  const [backgroundImageScale, setBackgroundImageScale] = useState(1) // 背景图片缩放比例，默认为1（原始大小）
  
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
    event.stopPropagation()
    setImages((prevImages) => prevImages.filter((img) => img.id !== id))
  }, [])

  // 使用 useRef 保存 selectedImageUrls，只有真正变化时才更新引用
  const selectedImageUrlsRef = useRef([])

  // 计算新的 URL 列表
  const newUrls = useMemo(() => {
    return selectedImageIds
      .map((id) => {
        const img = images.find((img) => img.id === id)
        return img ? img.url : null
      })
      .filter(Boolean)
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

    // Call the export function from PuzzleCanvas
    const dataUrl = puzzleCanvasRef.current.exportHighResImage()

    if (!dataUrl) {
      console.error("Failed to export image")
      return
    }

    // Create download link
    const link = document.createElement("a")
    link.download = `puzzle-collage-${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [])

  // 处理画布上图片双击事件
  const handleCanvasImageDoubleClick = useCallback((imageSrc, index) => {
    console.log("双击画布图片:", index, imageSrc)
    setCropperState({
      isOpen: true,
      imageSrc: imageSrc,
      imageIndex: index,
    })
  }, [])

  // 处理裁剪完成
  const handleCropComplete = useCallback((croppedImageUrl, cropInfo) => {
    console.log("裁剪完成，更新图片", cropperState, cropInfo)
    if (cropperState.imageIndex !== null && puzzleCanvasRef.current) {
      console.log("调用 updateImage:", cropperState.imageIndex)
      
      // 更新 selectedImageUrls 数组中的 URL
      const newUrls = [...selectedImageUrls]
      newUrls[cropperState.imageIndex] = croppedImageUrl
      
      // ⭐ 关键修复：同步更新 images 数组中的 URL，防止添加新图片时被重置
      // 找到对应的图片 ID
      const selectedId = selectedImageIds[cropperState.imageIndex]
      if (selectedId) {
        console.log("更新 images 数组中的图片 URL, id:", selectedId)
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
    <div className="w-full h-full bg-gradient-to-br from-slate-50 to-blue-50 p-2 sm:p-4 lg:p-6 relative">
      {/* 移动端悬浮切换按钮 */}
      <PanelToggleButtons
        leftPanelOpen={leftPanelOpen}
        rightPanelOpen={rightPanelOpen}
        onLeftPanelToggle={() => setLeftPanelOpen(!leftPanelOpen)}
        onRightPanelToggle={() => setRightPanelOpen(!rightPanelOpen)}
      />
      
      <div className="h-full flex flex-col lg:grid lg:grid-cols-[auto_1fr_auto] gap-2 sm:gap-4 lg:gap-6">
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
        />

        {/* 中间画布 - 占据主要空间 */}
        <Card className="flex-1 min-h-0 p-2 sm:p-3 lg:p-4 bg-white border border-gray-200 shadow-lg flex flex-col overflow-hidden">
          <div className="flex-1 rounded-lg lg:rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-50">
            <PuzzleCanvas
              ref={puzzleCanvasRef}
              images={selectedImageUrls}
              onImageDoubleClick={handleCanvasImageDoubleClick}
              maxImages={maxImages}
              previewMode={false}
              magneticSnapEnabled={magneticSnapEnabled}
              magneticSnapDistance={magneticSnapDistance}
              backgroundColor={backgroundColor}
              backgroundImage={backgroundImage}
              backgroundImageOpacity={backgroundImageOpacity}
              backgroundImageScale={backgroundImageScale}
            />
          </div>
        </Card>

        {/* 右边操作面板 - 响应式可折叠 */}
        <SettingsPanel
          isOpen={rightPanelOpen}
          onClose={() => setRightPanelOpen(false)}
          magneticSnapEnabled={magneticSnapEnabled}
          magneticSnapDistance={magneticSnapDistance}
          onMagneticSnapToggle={() => setMagneticSnapEnabled(!magneticSnapEnabled)}
          onMagneticSnapDistanceChange={setMagneticSnapDistance}
          onDownload={downloadImage}
          selectedImageUrls={selectedImageUrls}
          backgroundColor={backgroundColor}
          backgroundImage={backgroundImage}
          backgroundImageOpacity={backgroundImageOpacity}
          backgroundImageScale={backgroundImageScale}
          onBackgroundColorChange={setBackgroundColor}
          onBackgroundImageChange={setBackgroundImage}
          onBackgroundImageOpacityChange={setBackgroundImageOpacity}
          onBackgroundImageScaleChange={setBackgroundImageScale}
        />
      </div>
      
      {/* 大屏幕上显示折叠按钮 - 当面板关闭时 */}
      {!leftPanelOpen && (
        <button
          onClick={() => setLeftPanelOpen(true)}
          className="hidden lg:flex fixed left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-16 bg-white border border-gray-300 rounded-r-lg items-center justify-center hover:bg-gray-50 shadow-md transition-all"
        >
          <ChevronRight size={16} />
        </button>
      )}
      
      {!rightPanelOpen && (
        <button
          onClick={() => setRightPanelOpen(true)}
          className="hidden lg:flex fixed right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-16 bg-white border border-gray-300 rounded-l-lg items-center justify-center hover:bg-gray-50 shadow-md transition-all"
        >
          <ChevronLeft size={16} />
        </button>
      )}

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
