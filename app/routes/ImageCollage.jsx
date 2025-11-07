"use client"

import { useState, useRef, useCallback, useMemo, useEffect } from "react"
import PuzzleCanvas from "./PuzzleCanvas"
import ImageCropper from "../components/ImageCropper"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { Plus, Trash2, Download, ImageIcon, ChevronLeft, ChevronRight, Settings } from "lucide-react"

// 图片拼贴应用，使用PuzzleCanvas组件处理拼图逻辑
const ImageCollage = () => {
  // 配置项
  const maxImages = 20 // 最多支持的图片数量

  // 状态管理
  const [images, setImages] = useState([]) // 所有上传的图片URL数组
  const [selectedImageIds, setSelectedImageIds] = useState([]) // 选中的图片ID数组
  const [puzzleCompleted, setPuzzleCompleted] = useState(false) // 拼图完成状态
  const [magneticSnapEnabled, setMagneticSnapEnabled] = useState(true) // 磁性吸附开关
  const [magneticSnapDistance, setMagneticSnapDistance] = useState(10) // 磁性吸附距离
  // 默认状态：大屏展开，小屏关闭
  const [leftPanelOpen, setLeftPanelOpen] = useState(true) // 左侧面板展开状态
  const [rightPanelOpen, setRightPanelOpen] = useState(true) // 右侧面板展开状态
  const fileInputRef = useRef(null) // 文件输入引用
  const puzzleCanvasRef = useRef(null) // Add ref to access PuzzleCanvas export function
  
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

  // 使用 useCallback 缓存 onComplete 回调，避免每次渲染都创建新函数
  const handlePuzzleComplete = useCallback(() => {
    setPuzzleCompleted(true)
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
      console.log("调用 updateImage:", cropperState.imageIndex, croppedImageUrl)
      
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
      <div className="lg:hidden fixed top-4 right-4 z-30 flex gap-2">
        <button
          onClick={() => setLeftPanelOpen(!leftPanelOpen)}
          className={`p-2 rounded-full shadow-lg transition-all ${
            leftPanelOpen ? 'bg-blue-500 text-white' : 'bg-white text-gray-700'
          }`}
          title="切换图片库"
        >
          <ImageIcon size={20} />
        </button>
        <button
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
          className={`p-2 rounded-full shadow-lg transition-all ${
            rightPanelOpen ? 'bg-purple-500 text-white' : 'bg-white text-gray-700'
          }`}
          title="切换设置面板"
        >
          <Settings size={20} />
        </button>
      </div>
      
      <div className="h-full flex flex-col lg:grid lg:grid-cols-[auto_1fr_auto] gap-2 sm:gap-4 lg:gap-6">
        {/* 左边操作面板 - 响应式可折叠 */}
        {leftPanelOpen && (
        <>
        {/* 移动端遮罩层 */}
        <div 
          className="lg:hidden fixed inset-0 bg-black/30 z-40 backdrop-blur-sm"
          onClick={() => setLeftPanelOpen(false)}
        />
        <Card 
          className="
            w-full lg:w-[240px] xl:w-[300px]
            transition-all duration-300 ease-in-out
            bg-white border border-gray-200 shadow-lg flex flex-col overflow-hidden
            p-3 sm:p-4
            max-h-[70vh] lg:max-h-full
            lg:relative
            fixed lg:static bottom-0 left-0 right-0 lg:bottom-auto lg:left-auto lg:right-auto
            z-50
            rounded-t-2xl lg:rounded-xl
          "
        >
          {/* 移动端拖动指示器 */}
          <div className="lg:hidden flex justify-center pt-2 pb-3">
            <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
          </div>

          {/* 折叠按钮 - 大屏显示 */}
          <button
            onClick={() => setLeftPanelOpen(false)}
            className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-16 bg-white border border-gray-300 rounded-r-lg items-center justify-center hover:bg-gray-50 shadow-md transition-all"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center justify-between mb-3 flex-shrink-0">
            <h2 className="text-base lg:text-lg font-semibold text-gray-800">图片库</h2>
            <span className="text-xs lg:text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
              {images.length}/{maxImages}
            </span>
          </div>

          {/* 上传按钮 - 小屏简化 */}
          <div className="mb-3 flex-shrink-0">
            <label className="flex flex-col items-center justify-center w-full h-20 lg:h-28 border-2 border-dashed border-blue-300 rounded-lg lg:rounded-xl cursor-pointer bg-blue-50/50 hover:bg-blue-100/50 hover:border-blue-400 transition-all duration-200">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                ref={fileInputRef}
              />
              <Plus size={24} className="text-blue-500 mb-1" />
              <p className="text-xs lg:text-sm text-gray-700 font-medium">点击上传图片</p>
            </label>
          </div>

          {images.length > 0 ? (
            <div className="flex-1 overflow-y-auto min-h-0">
              <h3 className="text-xs lg:text-sm font-medium text-gray-700 mb-2 sticky top-0 bg-white">已上传图片</h3>
              <div className="grid grid-cols-2 gap-2">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className={`relative rounded-lg overflow-hidden border-2 cursor-pointer transition-all duration-200 group h-16 lg:h-20
                      ${
                        selectedImageIds.includes(img.id)
                          ? "border-blue-500 shadow-lg ring-2 ring-blue-200"
                          : "border-gray-200 hover:border-blue-300 hover:shadow-md"
                      }`}
                    onClick={() => handleImageSelect(img.id)}
                  >
                    <img src={img.url || "/placeholder.svg"} alt={img.name} className="w-full h-full object-cover" />
                    <div className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        className="w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg transition-all"
                        onClick={(e) => handleDeleteImage(img.id, e)}
                        title="删除图片"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    {selectedImageIds.includes(img.id) && (
                      <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                          {selectedImageIds.indexOf(img.id) + 1}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center py-4 px-2">
                <ImageIcon size={32} className="text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-500 font-medium">还没有上传图片</p>
              </div>
            </div>
          )}
        </Card>
        </>
        )}

        {/* 中间画布 - 占据主要空间 */}
        <Card className="flex-1 min-h-0 p-2 sm:p-3 lg:p-4 bg-white border border-gray-200 shadow-lg flex flex-col overflow-hidden">
          <div className="flex-1 rounded-lg lg:rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-50">
            <PuzzleCanvas
              ref={puzzleCanvasRef}
              images={selectedImageUrls}
              onComplete={handlePuzzleComplete}
              onImageDoubleClick={handleCanvasImageDoubleClick}
              maxImages={maxImages}
              previewMode={false}
              magneticSnapEnabled={magneticSnapEnabled}
              magneticSnapDistance={magneticSnapDistance}
            />
          </div>
        </Card>

        {/* 右边操作面板 - 响应式可折叠 */}
        {rightPanelOpen && (
        <>
        {/* 移动端遮罩层 */}
        <div 
          className="lg:hidden fixed inset-0 bg-black/30 z-40 backdrop-blur-sm"
          onClick={() => setRightPanelOpen(false)}
        />
        <Card 
          className="
            w-full lg:w-[240px] xl:w-[300px]
            transition-all duration-300 ease-in-out
            bg-white border border-gray-200 shadow-lg flex flex-col overflow-hidden
            p-3 sm:p-4
            max-h-[70vh] lg:max-h-full
            lg:relative
            fixed lg:static bottom-0 left-0 right-0 lg:bottom-auto lg:left-auto lg:right-auto
            z-50
            rounded-t-2xl lg:rounded-xl
          "
        >
          {/* 移动端拖动指示器 */}
          <div className="lg:hidden flex justify-center pt-2 pb-3">
            <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
          </div>

          {/* 折叠按钮 - 大屏显示 */}
          <button
            onClick={() => setRightPanelOpen(false)}
            className="hidden lg:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-16 bg-white border border-gray-300 rounded-l-lg items-center justify-center hover:bg-gray-50 shadow-md transition-all"
          >
            <ChevronRight size={16} />
          </button>

          <div className="flex flex-col gap-3 h-full overflow-y-auto">
            {/* 吸附控制面板 */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg lg:rounded-xl p-3 lg:p-4 flex-shrink-0">
              <div className="flex items-start gap-2 mb-3">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-purple-500 rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                  <span className="text-white text-lg lg:text-xl">🧲</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm lg:text-base font-semibold text-purple-900 mb-0.5">磁性吸附</p>
                  <p className="text-xs text-purple-700">图片相邻时自动对齐</p>
                </div>
              </div>

              {/* 吸附开关 */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-purple-200">
                <label htmlFor="snapToggle" className="text-xs lg:text-sm font-medium text-purple-900 cursor-pointer">
                  启用吸附
                </label>
                <button
                  id="snapToggle"
                  onClick={() => setMagneticSnapEnabled(!magneticSnapEnabled)}
                  className={`relative inline-flex h-5 w-9 lg:h-6 lg:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${
                    magneticSnapEnabled ? "bg-purple-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 lg:h-4 lg:w-4 transform rounded-full bg-white transition-transform ${
                      magneticSnapEnabled ? "translate-x-5 lg:translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* 吸附距离调整 */}
              {magneticSnapEnabled && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="snapDistance" className="text-xs lg:text-sm font-medium text-purple-900">
                      吸附距离
                    </label>
                    <span className="text-xs lg:text-sm font-bold text-purple-600">{magneticSnapDistance}px</span>
                  </div>
                  <input
                    id="snapDistance"
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    value={magneticSnapDistance}
                    onChange={(e) => setMagneticSnapDistance(Number(e.target.value))}
                    className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                  <div className="flex justify-between text-xs text-purple-600">
                    <span>5px</span>
                    <span>30px</span>
                  </div>
                </div>
              )}
            </div>

            {selectedImageUrls.length > 0 && (
              <>
                <Button
                  onClick={downloadImage}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 py-3 lg:py-4 text-sm lg:text-base font-semibold rounded-lg lg:rounded-xl"
                  disabled={!selectedImageUrls.length}
                >
                  <Download size={18} />
                  下载高清作品
                </Button>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg lg:rounded-xl p-3 lg:p-4 flex-shrink-0">
                  <div className="flex items-start gap-2">
                    <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-500 rounded-lg lg:rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                      <span className="text-white text-lg lg:text-xl">💡</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm lg:text-base font-semibold text-blue-900 mb-2">操作指南</p>
                      <ul className="space-y-1.5 lg:space-y-2 text-xs lg:text-sm text-blue-800">
                        <li className="flex items-start gap-1.5">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>点击左侧图片选中，拖动到画布上自由排列</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>双击画布上的图片可以裁剪编辑</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>完成创作后点击上方按钮下载作品</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </>
            )}

            {puzzleCompleted && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg lg:rounded-xl p-3 lg:p-4 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 lg:w-10 lg:h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                    <span className="text-white text-lg lg:text-xl">🎉</span>
                  </div>
                  <div>
                    <p className="text-sm lg:text-base font-semibold text-green-900">拼图完成!</p>
                    <p className="text-xs lg:text-sm text-green-700 mt-0.5">可以下载作品了</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
        </>
        )}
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
