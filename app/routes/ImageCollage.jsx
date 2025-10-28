"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import PuzzleCanvas from "./PuzzleCanvas"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { Plus, Trash2, Download, ImageIcon } from "lucide-react"

// 缓存空数组引用，避免频繁创建新引用
const EMPTY_ARRAY = []

// 图片拼贴应用，使用PuzzleCanvas组件处理拼图逻辑
const ImageCollage = () => {
  // 配置项
  const maxImages = 20 // 最多支持的图片数量

  // 状态管理
  const [images, setImages] = useState([]) // 所有上传的图片URL数组
  const [selectedImageIds, setSelectedImageIds] = useState([]) // 选中的图片ID数组
  const [puzzleCompleted, setPuzzleCompleted] = useState(false) // 拼图完成状态
  const fileInputRef = useRef(null) // 文件输入引用
  const previewContainerRef = useRef(null) // 预览容器引用
  const [selectedImageUrls, setSelectedImageUrls] = useState([])
  // 预览图片数据URL
  const [previewImageUrl, setPreviewImageUrl] = useState("")
  // 画布原始尺寸信息
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 })
  const puzzleCanvasRef = useRef(null) // Add ref to access PuzzleCanvas export function
  const [qualityMultiplier, setQualityMultiplier] = useState(2) // Default to 2x quality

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

  useEffect(() => {
    const urls = selectedImageIds
      .map((id) => {
        const img = images.find((img) => img.id === id)
        return img ? img.url : null
      })
      .filter(Boolean)
    setSelectedImageUrls(urls)
  }, [selectedImageIds, images])

  const downloadImage = useCallback(() => {
    if (!puzzleCanvasRef.current) {
      console.error("PuzzleCanvas ref not available")
      return
    }

    // Call the export function from PuzzleCanvas with quality multiplier
    const dataUrl = puzzleCanvasRef.current.exportHighResImage()

    if (!dataUrl) {
      console.error("Failed to export image")
      return
    }

    // Create download link
    const link = document.createElement("a")
    link.download = `puzzle-collage-${qualityMultiplier}x-${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [qualityMultiplier])

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <ImageIcon className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">拼图拼贴创作工具</h1>
              <p className="text-sm text-gray-600">上传图片，自由裁剪拼接，创作属于你的作品</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-1">
            <Card className="p-5 bg-white border border-gray-200 shadow-lg sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">图片库</h2>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                  {images.length}/{maxImages}
                </span>
              </div>

              {/* 上传按钮 */}
              <div className="mb-5">
                <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-blue-300 rounded-xl cursor-pointer bg-blue-50/50 hover:bg-blue-100/50 hover:border-blue-400 transition-all duration-200">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    ref={fileInputRef}
                  />
                  <Plus size={28} className="text-blue-500 mb-2" />
                  <p className="text-xs text-gray-600 text-center px-3 leading-relaxed">
                    点击上传图片
                    <br />
                    <span className="text-gray-500">支持JPG、PNG格式</span>
                  </p>
                </label>
              </div>

              {images.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-700">已上传图片</h3>
                  <div className="grid grid-cols-2 gap-2 max-h-[calc(100vh-400px)] overflow-y-auto pr-1">
                    {images.map((img) => (
                      <div
                        key={img.id}
                        className={`relative rounded-lg overflow-hidden border-2 cursor-pointer transition-all duration-200 group
                          ${
                            selectedImageIds.includes(img.id)
                              ? "border-blue-500 shadow-md ring-2 ring-blue-200"
                              : "border-gray-200 hover:border-blue-300 hover:shadow-sm"
                          }`}
                        onClick={() => handleImageSelect(img.id)}
                      >
                        <img src={img.url || "/placeholder.svg"} alt={img.name} className="w-full h-20 object-cover" />
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            className="w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-md transition-all"
                            onClick={(e) => handleDeleteImage(img.id, e)}
                            title="删除图片"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        {selectedImageIds.includes(img.id) && (
                          <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                              {selectedImageIds.indexOf(img.id) + 1}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 px-4">
                  <ImageIcon size={40} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 leading-relaxed">还没有上传图片</p>
                  <p className="text-xs text-gray-400 mt-1">点击上方按钮开始上传</p>
                </div>
              )}
            </Card>
          </div>

          <div className="xl:col-span-3">
            <Card className="p-6 bg-white border border-gray-200 shadow-lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800 mb-1">创作画布</h2>
                  <p className="text-sm text-gray-500">
                    {selectedImageUrls.length > 0
                      ? `已选择 ${selectedImageUrls.length} 张图片`
                      : "从左侧选择图片开始创作"}
                  </p>
                </div>
                {selectedImageUrls.length > 0 && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                      <label htmlFor="qualitySelect" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                        导出质量:
                      </label>
                      <select
                        id="qualitySelect"
                        value={qualityMultiplier}
                        onChange={(e) => setQualityMultiplier(Number(e.target.value))}
                        className="text-sm border-0 bg-transparent focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 font-medium text-gray-900 cursor-pointer"
                      >
                        <option value={1}>1x (标准)</option>
                        <option value={2}>2x (高清)</option>
                        <option value={3}>3x (超清)</option>
                        <option value={4}>4x (极清)</option>
                      </select>
                    </div>
                    <Button
                      onClick={downloadImage}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2 px-6"
                      disabled={!selectedImageUrls.length}
                    >
                      <Download size={18} />
                      下载作品
                    </Button>
                  </div>
                )}
              </div>

              {selectedImageUrls.length > 0 && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white text-lg">💡</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-blue-900 mb-2">操作指南</p>
                      <ul className="space-y-1.5 text-sm text-blue-800">
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>拖动图片到画布上进行自由排列</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>双击图片进入裁剪模式，调整显示区域</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>选择导出质量倍数，质量越高图片越清晰但文件越大</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>完成创作后点击"下载作品"保存高质量图片</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* 拼图区域 */}
              <div className="w-full rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                <PuzzleCanvas
                  ref={puzzleCanvasRef}
                  images={selectedImageUrls}
                  onComplete={() => setPuzzleCompleted(true)}
                  maxImages={maxImages}
                  previewMode={false}
                />
              </div>

              {puzzleCompleted && (
                <div className="mt-6 p-5 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xl">🎉</span>
                    </div>
                    <div>
                      <p className="font-semibold text-green-900">恭喜您完成了拼图创作!</p>
                      <p className="text-sm text-green-700 mt-1">点击右上角"下载作品"按钮保存您的创意作品</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        <footer className="mt-12 pb-8 text-center">
          <div className="inline-block px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-200">
            <p className="text-sm text-gray-600">© {new Date().getFullYear()} 拼图拼贴创作工具 · 享受创作乐趣</p>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default ImageCollage
