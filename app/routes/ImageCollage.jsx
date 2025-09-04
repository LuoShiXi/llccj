import { useState, useRef, useCallback, useMemo, useEffect } from 'react'
import { toPng } from 'html-to-image'
import PuzzleCanvas from './PuzzleCanvas'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Plus, Trash2, Download, Eye, X } from 'lucide-react'

// 缓存空数组引用，避免频繁创建新引用
const EMPTY_ARRAY = []

// 图片拼贴应用，使用PuzzleCanvas组件处理拼图逻辑
const ImageCollage = () => {
  // 状态管理
  const [images, setImages] = useState([]) // 所有上传的图片URL数组
  const [selectedImageIds, setSelectedImageIds] = useState([]) // 选中的图片ID数组
  const [showPreviewModal, setShowPreviewModal] = useState(false) // 预览模态框显示状态
  const [previewImageUrl, setPreviewImageUrl] = useState('') // 预览图片URL
  const [puzzleCompleted, setPuzzleCompleted] = useState(false) // 拼图完成状态
  const fileInputRef = useRef(null) // 文件输入引用
  const previewContainerRef = useRef(null) // 预览容器引用
  const [selectedImageUrls, setSelectedImageUrls] = useState([])

  // 处理图片上传（优化版）
  const handleImageUpload = useCallback((e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    // 限制最多上传 8 张
    const remain = Math.max(0, 8 - images.length)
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
      } else if (prev.length < 4) {
        // 添加选择（最多4个）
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

  // 生成预览图片
  const generatePreview = useCallback(async () => {
    if (!previewContainerRef.current) return

    try {
      const dataUrl = await toPng(previewContainerRef.current, {
        backgroundColor: '#f8fafc',
        width: 800,
        height: 600,
        pixelRatio: window.devicePixelRatio * 2
      })
      setPreviewImageUrl(dataUrl)
      setShowPreviewModal(true)
    } catch (error) {
      console.error('Error generating preview:', error)
      alert('生成预览失败，请重试')
    }
  }, [])

  // 下载图片
  const downloadImage = useCallback(() => {
    if (!previewImageUrl) return
    const link = document.createElement('a')
    link.download = 'puzzle-collage.png'
    link.href = previewImageUrl
    link.click()
  }, [previewImageUrl])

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
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* 顶部标题和操作栏 */}
        <header className="mb-8 text-center">
          {/* <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">拼图拼贴创作工具</h1> */}
          <p className="text-gray-600 max-w-2xl mx-auto">
            上传图片，选择最多4张添加到拼图画布中，体验互动乐趣！
          </p>
        </header>

        {/* 主要内容区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：图片上传和缩略图 */}
          <Card className="p-6 bg-white border border-gray-200 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">图片库</h2>
            
            {/* 上传按钮 */}
            <div className="mb-6">
              <label 
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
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
                <p className="text-sm text-gray-500 text-center">
                  点击或拖拽图片到此处上传<br/>
                  支持JPG、PNG格式，最多上传8张
                </p>
              </label>
            </div>

            {/* 缩略图显示区 */}
            {images.length > 0 && (
              <div>
                <h3 className="text-md font-medium text-gray-700 mb-3">我的图片 ({images.length}/8)</h3>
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
                          className="w-6 h-6 bg-white/80 hover:bg-white rounded-full flex items-center justify-center text-red-500 transition-all"
                          onClick={(e) => handleDeleteImage(img.id, e)}
                          title="删除图片"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      {selectedImageIds.includes(img.id) && (
                        <div className="absolute bottom-0 left-0 right-0 bg-violet-500/90 text-white text-xs p-1 text-center">
                          已选择 {selectedImageIds.indexOf(img.id) + 1}/4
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
          <Card className="p-6 bg-white border border-gray-200 shadow-lg lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-semibold text-gray-800">拼图画布</h2>
              <div className="flex gap-2">
                {selectedImageUrls.length > 0 && (
                  <Button
                    onClick={generatePreview}
                    className="bg-blue-500 hover:bg-blue-600 text-white"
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
              ></PuzzleCanvas>
            </div>

            {/* 提示信息 */}
            {selectedImageUrls.length === 0 && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-center">
                <p className="text-sm">
                  从左侧图片库中选择最多4张图片添加到拼图中
                </p>
              </div>
            )}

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

      {/* 预览模态框 */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setShowPreviewModal(false)}>
          <div 
            className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden w-full m-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">拼图预览</h3>
              <button 
                className="text-gray-500 hover:text-gray-800"
                onClick={() => setShowPreviewModal(false)}
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 flex items-center justify-center bg-gray-50">
              <img 
                src={previewImageUrl} 
                alt="拼图预览" 
                className="max-w-full max-h-[70vh] object-contain"
              />
            </div>
            <div className="p-4 border-t flex justify-end gap-3">
              <Button 
                variant="secondary"
                onClick={() => setShowPreviewModal(false)}
              >
                关闭
              </Button>
              <Button
                className="bg-green-500 hover:bg-green-600 text-white"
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