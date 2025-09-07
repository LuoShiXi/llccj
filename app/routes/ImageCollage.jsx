import React, { useState, useRef, useEffect, useCallback } from 'react'
import PuzzleCanvas from './PuzzleCanvas'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Plus, Trash2, Download, Eye, X } from 'lucide-react'

// 缓存空数组引用，避免频繁创建新引用
const EMPTY_ARRAY = []

// 图片拼贴应用，使用PuzzleCanvas组件处理拼图逻辑
const ImageCollage = () => {
  // 配置项
  const maxImages = 20; // 最多支持的图片数量

  // 状态管理
  const [images, setImages] = useState([]) // 所有上传的图片URL数组
  const [selectedImageIds, setSelectedImageIds] = useState([]) // 选中的图片ID数组
  const [showPreviewModal, setShowPreviewModal] = useState(false) // 预览模态框显示状态
  const [puzzleCompleted, setPuzzleCompleted] = useState(false) // 拼图完成状态
  const fileInputRef = useRef(null) // 文件输入引用
  const previewContainerRef = useRef(null) // 预览容器引用
  const [selectedImageUrls, setSelectedImageUrls] = useState([])
  // 预览图片数据URL
  const [previewImageUrl, setPreviewImageUrl] = useState('')
  // 画布原始尺寸信息
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 })

  // 处理图片上传（优化版）
  const handleImageUpload = useCallback((e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    // 限制最多上传maxImages张
    const remain = Math.max(0, maxImages - images.length)
    const limitedFiles = files.slice(0, remain)

    Promise.all(
      limitedFiles.map((file, index) => {
        return new Promise((resolve) => {
          const reader = new FileReader()
          reader.onload = (event) => {
            resolve({
              id: `img-${Date.now()}-${index}`,
              url: event.target?.result,
              name: file.name,
            })
          }
          reader.readAsDataURL(file)
        })
      })
    ).then((newImages) => {
      // 使用concat保持引用稳定性
      setImages(prev => prev.concat(newImages))
    })

    // 清空input值，允许重复选择同一文件
    if (e.target) e.target.value = ''
  }, [images.length])

  // 处理图片选择 - 优化避免无效更新
  const handleImageSelect = useCallback((id) => {
    setSelectedImageIds(prev => {
      const isSelected = prev.includes(id)
      let newIds

      if (isSelected) {
        // 取消选择
        newIds = prev.filter(imgId => imgId !== id)
      } else if (prev.length < maxImages) {
        // 添加选择（最多maxImages个）
        newIds = [...prev, id]
      } else {
        // 已达上限，不改变
        return prev
      }

      // 只有当数组真正变化时才返回新数组
      if (newIds.length !== prev.length ||
          !newIds.every((val, index) => val === prev[index])) {
        console.log(`[选择更新] 新选中ID:`, newIds)
        return newIds
      }

      return prev
    })
  }, [])

  // 删除图片
  const handleDeleteImage = useCallback((id, e) => {
    e.stopPropagation()
    // 使用filter创建新数组，避免直接修改原数组
    setImages(prev => prev.filter(img => img.id !== id))
    setSelectedImageIds(prev => prev.filter(imgId => imgId !== id))
  }, [])

  // 生成预览图片 - 优化版，捕获画布的当前状态和原始尺寸
  const generatePreview = useCallback(() => {
    try {
      // 从画布获取当前状态的图片数据
      const canvas = document.querySelector('canvas')
      if (!canvas) {
        alert('生成预览失败，未找到画布元素')
        return
      }

      // 获取画布的原始尺寸信息
      const originalWidth = canvas.width
      const originalHeight = canvas.height
      setCanvasDimensions({ width: originalWidth, height: originalHeight })

      // 获取画布的图片数据URL
      const imageDataUrl = canvas.toDataURL('image/png')
      setPreviewImageUrl(imageDataUrl)
      setShowPreviewModal(true)
    } catch (error) {
      console.error('Error generating preview:', error)
      alert('生成预览失败，请重试')
    }
  }, [])

  // 下载图片
  const downloadImage = useCallback(() => {
    try {
      // 获取画布元素
      const canvas = document.querySelector('canvas')
      if (canvas) {
        // 使用画布的toDataURL方法获取图片数据
        const dataUrl = canvas.toDataURL('image/png')
        const link = document.createElement('a')
        link.download = 'puzzle-collage.png'
        link.href = dataUrl
        link.click()
      }
    } catch (error) {
      console.error('Error downloading image:', error)
      alert('下载图片失败，请重试')
    }
  }, [])

  // 使用useMemo确保selectedImageUrls在依赖项变化时正确更新
  useEffect(() => {
    console.log(`[URL生成] 开始生成，selectedImageIds:`, selectedImageIds)

    const urls = selectedImageIds
      .map(id => {
        const foundImage = images.find(img => img.id === id)
        if (!foundImage) {
          console.warn(`[URL生成] 未找到ID为 ${id} 的图片`)
          return null
        }
        return foundImage.url || null
      })
      .filter(Boolean) // 过滤空值

    console.log(`[URL生成] 最终URL列表:`, urls)
    // let _items = JSON.parse(JSON.stringify(urls));
	  //或者
	  let _items = [...urls];
    setSelectedImageUrls(_items)
  }, [selectedImageIds, images])

  // 监听selectedImageUrls变化
  useEffect(() => {
    console.log(`[父组件] selectedImageUrls已更新:`, selectedImageUrls)
  }, [selectedImageUrls])

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 to-gray-100 p-2 md:p-4">
      <div className="max-w-7xl mx-auto">
        {/* 主要内容区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* 左侧：图片上传和缩略图 */}
          <Card className="p-4 bg-white border border-gray-200 shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">图片库</h2>

            {/* 上传按钮 */}
            <div className="mb-6">
              <label
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors whitespace-nowrap"
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  ref={fileInputRef}
                />
                <Plus size={32} className="text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500 text-center whitespace-nowrap">
                    点击或拖拽图片到此处上传<br/>支持JPG、PNG格式，最多上传{maxImages}张
                  </p>
              </label>
            </div>

            {/* 缩略图显示区 */}
            {images.length > 0 && (
              <div>
                <h3 className="text-md font-medium text-gray-700 mb-3">我的图片 ({images.length}/{maxImages})</h3>
                <div className="grid grid-cols-2 gap-3">
                  {images.map(img => (
                    <div
                      key={img.id}
                      className={`relative rounded-md overflow-hidden border-2 cursor-pointer transition-all duration-200
                        ${selectedImageIds.includes(img.id) 
                          ? 'border-violet-500 shadow-lg scale-105' 
                          : 'border-gray-200 hover:border-violet-300'}`}
                      onClick={() => handleImageSelect(img.id)}
                    >
                      <img
                        src={img.url}
                        alt={img.name}
                        className="w-full h-24 object-cover"
                      />
                      <div className="absolute top-1 right-1">
                        <button
                          className="w-6 h-6 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-red-500 transition-all whitespace-nowrap"
                          onClick={(e) => handleDeleteImage(img.id, e)}
                          title="删除图片"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      {selectedImageIds.includes(img.id) && (
                        <div className="absolute bottom-0 left-0 right-0 bg-violet-500/90 text-white text-xs p-1 text-center">
                          已选择 {selectedImageIds.indexOf(img.id) + 1}/{maxImages}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {images.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                还没有上传图片，点击上方按钮开始上传
              </div>
            )}
          </Card>

          {/* 右侧：拼图区域和操作按钮 */}
          <Card className="p-4 bg-white border border-gray-200 shadow-md lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 min-w-0">
              <h2 className="text-xl font-semibold text-gray-800 whitespace-nowrap">拼图画布</h2>
              <div className="flex gap-2 flex-shrink-0">
                {selectedImageUrls.length > 0 && (
                  <Button
                    onClick={generatePreview}
                    className="bg-blue-500 hover:bg-blue-600 text-white whitespace-nowrap"
                    disabled={!selectedImageUrls.length}
                  >
                    <Eye size={16} className="mr-2" />
                    预览
                  </Button>
                )}
              </div>
            </div>

            {/* 拼图区域 */}
            <div ref={previewContainerRef}>
              <PuzzleCanvas
                images={selectedImageUrls}
                onComplete={() => setPuzzleCompleted(true)}
                maxImages={maxImages}
                previewMode={false}
              ></PuzzleCanvas>
            </div>

            {/* 提示信息 */}
            {/* 拼图完成提示 */}

            {/* 拼图完成提示 */}
            {puzzleCompleted && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-center">
                <p className="font-medium">恭喜您完成了拼图！</p>
                <p className="text-sm mt-1">点击上方预览按钮查看完整拼图效果</p>
              </div>
            )}
          </Card>
        </div>

        {/* 页脚信息 */}
        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} 拼图拼贴创作工具 | 享受创作乐趣</p>
        </footer>
      </div>

      {/* 预览模态框 - 使用图片数据显示预览 */}
        {showPreviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowPreviewModal(false)}>
            <div
              className="max-w-[98vw] max-h-[98vh] overflow-hidden bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 简化的标题栏 */}
              <div className="flex justify-between items-center p-2 mb-2">
                <h3 className="text-lg font-semibold text-black">拼图预览</h3>
                <button
                  className="text-black hover:text-gray-500"
                  onClick={() => setShowPreviewModal(false)}
                >
                  <X size={24} />
                </button>
              </div>

              {/* 保持原始比例的图片显示区域 */}
              <div 
                className="flex justify-center items-center" 
                style={{ 
                  maxHeight: 'calc(85vh - 50px)',
                  width: '100%',
                  padding: '0 10px'
                }}
              >
                {previewImageUrl && (
                  <div 
                    className="border-dashed border-2 border-amber-200"
                    style={{
                      // 计算预览容器的尺寸，确保严格按照原始画布比例
                      maxWidth: '90vw',
                      maxHeight: '80vh',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      aspectRatio: canvasDimensions.width > 0 ? `${canvasDimensions.width} / ${canvasDimensions.height}` : 'auto'
                    }}
                  >
                    <img
                      src={previewImageUrl}
                      alt="拼图预览"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        aspectRatio: canvasDimensions.width > 0 ? `${canvasDimensions.width} / ${canvasDimensions.height}` : 'auto'
                      }}
                    />
                  </div>
                )}
              </div>

              {/* 底部按钮 - 简化设计 */}
              <div className="flex justify-end gap-2 mt-2 p-2">
                <Button
                  variant="secondary"
                  className="whitespace-nowrap"
                  onClick={() => setShowPreviewModal(false)}
                >
                  关闭
                </Button>
                <Button
                  className="bg-green-500 hover:bg-green-600 text-white whitespace-nowrap"
                  onClick={downloadImage}
                >
                  <Download size={16} className="mr-2" />
                  下载图片
                </Button>
              </div>
            </div>
          </div>
        )}
    </div>
  )
}

export default ImageCollage