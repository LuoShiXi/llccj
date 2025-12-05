'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { X } from 'lucide-react'
import { applyFilter, getFilterNames, getFilterNameCN } from '~/utils/imageFilters'

interface ImageItem {
  id: string
  url: string
  originalUrl?: string // 原始图片URL（裁剪前的原始图片）
  croppedOriginalUrl?: string // 裁剪后的原始图片URL（没有滤镜的版本），用于滤镜应用
  pixelWidth?: number
  pixelHeight?: number
}

interface FilterPanelProps {
  selectedImageId: string | null
  images: ImageItem[]
  puzzleCanvasRef: React.RefObject<any>
  selectedImageUrls: string[]
  selectedImageIds: string[]
  onImageUpdate: (imageIndex: number, oldUrl: string, newUrl: string) => void
  onImagesUpdate: (updater: (prevImages: ImageItem[]) => ImageItem[]) => void
  showPanel: boolean
  onClose: () => void
  position: {
    left: number
    top: string
  }
  isMobile?: boolean
}

export default function FilterPanel({
  selectedImageId,
  images,
  puzzleCanvasRef,
  selectedImageUrls,
  selectedImageIds,
  onImageUpdate,
  onImagesUpdate,
  showPanel,
  onClose,
  position,
  isMobile = false,
}: FilterPanelProps) {
  const [applyingFilter, setApplyingFilter] = useState(false)
  const [filterPreviews, setFilterPreviews] = useState<Record<string, string>>({})
  const [generatingPreviews, setGeneratingPreviews] = useState(false)
  const [currentFilter, setCurrentFilter] = useState<string | null>(null) // 当前选中的滤镜
  const previewCacheRef = useRef<Record<string, Record<string, string>>>({}) // 缓存每个图片的预览图
  const savedSelectedImageIdRef = useRef<string | null>(null) // 保存打开面板时的 selectedImageId，防止应用滤镜时面板关闭
  const currentFilterRef = useRef<string | null>(null) // 使用 ref 保存当前滤镜，避免被 useEffect 重置
  const prevShowPanelRef = useRef<boolean>(false) // 跟踪面板的打开状态，用于检测面板是否刚刚打开
  const baseImageUrlRef = useRef<Record<string, string>>({}) // 保存每个图片的基准图片URL（originalUrl 或 croppedOriginalUrl），用于预览图生成
  const imagesRef = useRef<ImageItem[]>(images) // 使用 ref 保存 images，避免依赖 images 导致重新生成预览图

  // 生成滤镜预览图（优化版：先压缩图片，再应用滤镜，异步分批处理）
  const generateFilterPreviews = useCallback(async (sourceImageUrl: string, cacheKey: string) => {
    if (!sourceImageUrl) return

    // 检查缓存
    if (previewCacheRef.current[cacheKey]) {
      setFilterPreviews(previewCacheRef.current[cacheKey])
      return
    }

    setGeneratingPreviews(true)
    const previews: Record<string, string> = {}
    const filterNames = getFilterNames()

    try {
      // 加载图片
      const loadImage = (url: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => resolve(img)
          img.onerror = reject
          img.src = url
        })
      }

      // 极致压缩图片到预览尺寸（先压缩再应用滤镜，避免处理大图）
      const createCompressedCanvas = async (sourceUrl: string): Promise<HTMLCanvasElement> => {
        const img = await loadImage(sourceUrl)
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('无法获取canvas上下文')
        
        // 预览图最大尺寸设为 80x80，极致压缩
        const maxSize = 80
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1)
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        
        // 使用高质量缩放
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        
        return canvas
      }

      // 先压缩原始图片为小尺寸 canvas（只加载一次，避免重复加载大图）
      const compressedCanvas = await createCompressedCanvas(sourceImageUrl)
      
      // 原始滤镜预览图（直接使用压缩后的 canvas）
      previews['Original'] = compressedCanvas.toDataURL('image/jpeg', 0.8)

      // 异步分批处理其他滤镜，避免阻塞主线程
      const processFilterBatch = async (filterBatch: string[]) => {
        for (const filterName of filterBatch) {
          if (filterName === 'Original') continue
          
          try {
            // 对压缩后的小图应用滤镜（而不是对大图），直接使用 canvas 更高效
            const filteredDataUrl = await applyFilter(compressedCanvas, filterName)
            previews[filterName] = filteredDataUrl
            
            // 每处理一个滤镜，更新一次预览（渐进式显示）
            // 只在预览图真正变化时才更新，避免不必要的重新渲染
            setFilterPreviews(prev => {
              const newPreviews = { ...previews }
              const prevKeys = Object.keys(prev)
              const newKeys = Object.keys(newPreviews)
              // 检查是否有新滤镜或滤镜内容有变化
              if (prevKeys.length !== newKeys.length || 
                  !prevKeys.every(key => newKeys.includes(key) && prev[key] === newPreviews[key])) {
                return newPreviews
              }
              return prev // 没有变化，返回原状态，避免重新渲染
            })
            
            // 使用 requestIdleCallback 或 setTimeout 让出主线程
            await new Promise(resolve => {
              if ('requestIdleCallback' in window) {
                requestIdleCallback(() => resolve(undefined), { timeout: 100 })
              } else {
                setTimeout(resolve, 0)
              }
            })
          } catch (error) {
            console.warn(`生成滤镜 ${filterName} 预览图失败:`, error)
          }
        }
      }

      // 分批处理滤镜（每批3个，避免一次性处理太多）
      const batchSize = 3
      const otherFilters = filterNames.filter(name => name !== 'Original')
      
      for (let i = 0; i < otherFilters.length; i += batchSize) {
        const batch = otherFilters.slice(i, i + batchSize)
        await processFilterBatch(batch)
        
        // 批次之间也添加延迟，让出主线程给画布操作
        if (i + batchSize < otherFilters.length) {
          await new Promise(resolve => {
            if ('requestIdleCallback' in window) {
              requestIdleCallback(() => resolve(undefined), { timeout: 50 })
            } else {
              setTimeout(resolve, 10)
            }
          })
        }
      }

      // 缓存所有预览图
      previewCacheRef.current[cacheKey] = previews
      setFilterPreviews(previews)
    } catch (error) {
      console.error('生成滤镜预览图失败:', error)
    } finally {
      setGeneratingPreviews(false)
    }
  }, [])

  // 当图片被选中时，异步预加载滤镜预览图（后台静默加载，不阻塞画布操作）
  useEffect(() => {
    if (selectedImageId && puzzleCanvasRef.current) {
      // 使用 requestIdleCallback 在浏览器空闲时执行，避免影响画布操作
      const schedulePreload = () => {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(
            () => {
              const canvas = puzzleCanvasRef.current?.fabricCanvasRef?.current
              if (canvas) {
                const activeObject = canvas.getActiveObject()
                if (activeObject) {
                  const pieceData = activeObject.get('pieceData')
                  if (pieceData && pieceData.imageId) {
                    const currentImageUrl = pieceData.imageId
                    // 找到图片数据（使用 ref 访问 images，避免依赖 images）
                    const imageItem = imagesRef.current.find((img: ImageItem) => 
                      img.url === currentImageUrl || 
                      img.originalUrl === currentImageUrl ||
                      img.id === selectedImageId
                    )
                    if (imageItem) {
                      // 确定用于生成预览图的基准图片（与滤镜应用逻辑一致）
                      // 始终使用 originalUrl 或 croppedOriginalUrl，不依赖于当前已应用滤镜的 url
                      const isCropped = imageItem.originalUrl && imageItem.originalUrl !== imageItem.url
                      const sourceUrl = isCropped 
                        ? (imageItem.croppedOriginalUrl || imageItem.url)
                        : (imageItem.originalUrl || imageItem.url)
                      
                      // 保存基准图片URL到 ref，这样即使 images 更新，预览图也不会重新生成
                      const imageKey = imageItem.id || selectedImageId || 'unknown'
                      const previousBaseUrl = baseImageUrlRef.current[imageKey]
                      
                      // 如果基准图片URL没有变化，且已有缓存，直接使用，不重新生成
                      if (previousBaseUrl === sourceUrl && previewCacheRef.current[imageKey]) {
                        setFilterPreviews(previewCacheRef.current[imageKey])
                        return
                      }
                      
                      // 更新基准图片URL
                      baseImageUrlRef.current[imageKey] = sourceUrl
                      
                      // 缓存键使用 imageKey，确保同一图片的预览图使用相同的缓存
                      const cacheKey = imageKey
                      
                      // 如果缓存中没有，才生成预览图（静默加载）
                      if (!previewCacheRef.current[cacheKey]) {
                        // 异步执行，不阻塞
                        generateFilterPreviews(sourceUrl, cacheKey).catch(err => {
                          console.warn('预加载滤镜预览图失败:', err)
                        })
                      } else {
                        // 如果已有缓存，直接使用
                        setFilterPreviews(previewCacheRef.current[cacheKey])
                      }
                    }
                  }
                }
              }
            },
            { timeout: 2000 } // 最多等待2秒，确保即使浏览器忙碌也会执行
          )
        } else {
          // 降级方案：延迟执行
          setTimeout(() => {
            const canvas = puzzleCanvasRef.current?.fabricCanvasRef?.current
            if (canvas) {
              const activeObject = canvas.getActiveObject()
              if (activeObject) {
                const pieceData = activeObject.get('pieceData')
                if (pieceData && pieceData.imageId) {
                  const currentImageUrl = pieceData.imageId
                  const imageItem = images.find((img: ImageItem) => 
                    img.url === currentImageUrl || 
                    img.originalUrl === currentImageUrl ||
                    img.id === selectedImageId
                  )
                  if (imageItem) {
                    // 确定用于生成预览图的基准图片（与滤镜应用逻辑一致）
                    const isCropped = imageItem.originalUrl && imageItem.originalUrl !== imageItem.url
                    const sourceUrl = isCropped 
                      ? (imageItem.croppedOriginalUrl || imageItem.url)
                      : (imageItem.originalUrl || imageItem.url)
                    // 缓存键需要包含 sourceUrl，确保裁剪前后的预览图使用不同的缓存
                    const urlKey = sourceUrl.length > 100 ? sourceUrl.substring(0, 100) : sourceUrl
                    const cacheKey = `${imageItem.id || 'img'}_${urlKey}`
                    if (!previewCacheRef.current[cacheKey]) {
                      generateFilterPreviews(sourceUrl, cacheKey).catch(err => {
                        console.warn('预加载滤镜预览图失败:', err)
                      })
                    } else {
                      setFilterPreviews(previewCacheRef.current[cacheKey])
                    }
                  }
                }
              }
            }
          }, 300)
        }
      }

      // 延迟一下，确保 canvas 已初始化
      const timer = setTimeout(schedulePreload, 100)

      return () => clearTimeout(timer)
    }
  }, [selectedImageId, generateFilterPreviews, puzzleCanvasRef]) // 移除 images 依赖，避免应用滤镜后重新生成预览图

  // 更新 imagesRef
  useEffect(() => {
    imagesRef.current = images
  }, [images])

  // 当打开面板时，确保预览图已加载（如果缓存中没有才显示加载状态）
  useEffect(() => {
    if (showPanel && selectedImageId && puzzleCanvasRef.current) {
      const canvas = puzzleCanvasRef.current?.fabricCanvasRef?.current
      if (canvas) {
        const activeObject = canvas.getActiveObject()
        if (activeObject) {
          const pieceData = activeObject.get('pieceData')
          if (pieceData && pieceData.imageId) {
            const currentImageUrl = pieceData.imageId
            // 使用 ref 访问 images，避免依赖 images 导致重新生成预览图
            const imageItem = imagesRef.current.find((img: ImageItem) => 
              img.url === currentImageUrl || 
              img.originalUrl === currentImageUrl ||
              img.id === selectedImageId
            )
            if (imageItem) {
              // ⭐ 关键：在打开面板时，如果原始图片还没有保存，立即保存
              const isCropped = imageItem.originalUrl && imageItem.originalUrl !== imageItem.url
              let needSaveOriginal = false
              
              if (isCropped) {
                // 图片被裁剪过，需要保存 croppedOriginalUrl
                if (!imageItem.croppedOriginalUrl) {
                  needSaveOriginal = true
                }
              } else {
                // 图片没有被裁剪过，需要保存 originalUrl
                if (!imageItem.originalUrl) {
                  needSaveOriginal = true
                }
              }
              
              // 如果需要保存原始图片，立即保存
              if (needSaveOriginal) {
                const imageIndex = selectedImageUrls.findIndex((url: string) => url === currentImageUrl)
                const selectedId = selectedImageIds[imageIndex]
                if (selectedId) {
                  // 确定要保存的原始图片URL（当前图片，假设还没有应用滤镜）
                  const originalUrlToSave = imageItem.url
                  
                  // 更新 images 数组，保存原始图片URL
                  onImagesUpdate((prevImages: ImageItem[]) =>
                    prevImages.map((img: ImageItem) => {
                      if (img.id === selectedId) {
                        const updatedItem: ImageItem = { ...img }
                        
                        if (isCropped) {
                          if (!updatedItem.croppedOriginalUrl) {
                            updatedItem.croppedOriginalUrl = originalUrlToSave
                          }
                        } else {
                          if (!updatedItem.originalUrl) {
                            updatedItem.originalUrl = originalUrlToSave
                          }
                        }
                        
                        return updatedItem
                      }
                      return img
                    })
                  )
                  
                  // 更新 imageItem 的引用
                  if (isCropped) {
                    imageItem.croppedOriginalUrl = originalUrlToSave
                  } else {
                    imageItem.originalUrl = originalUrlToSave
                  }
                  
                  // 更新 imagesRef
                  imagesRef.current = imagesRef.current.map((img: ImageItem) => {
                    if (img.id === selectedId) {
                      if (isCropped) {
                        return { ...img, croppedOriginalUrl: originalUrlToSave }
                      } else {
                        return { ...img, originalUrl: originalUrlToSave }
                      }
                    }
                    return img
                  })
                }
              }
              
              // 确定用于生成预览图的基准图片（与滤镜应用逻辑一致）
              // 始终使用 originalUrl 或 croppedOriginalUrl，不依赖于当前已应用滤镜的 url
              const sourceUrl = isCropped 
                ? (imageItem.croppedOriginalUrl || imageItem.url)
                : (imageItem.originalUrl || imageItem.url)
              
              // 使用 imageItem.id 作为缓存键，确保同一图片的预览图使用相同的缓存
              const imageKey = imageItem.id || selectedImageId || 'unknown'
              const cacheKey = imageKey
              
              // 保存基准图片URL到 ref，这样即使 images 更新，预览图也不会重新生成
              const previousBaseUrl = baseImageUrlRef.current[imageKey]
              
              // 如果基准图片URL没有变化，且已有缓存，直接返回，不执行任何操作
              // 这是最重要的检查，避免应用滤镜后重新生成预览图
              if (previousBaseUrl === sourceUrl && previewCacheRef.current[cacheKey]) {
                // 完全不执行任何操作，包括不调用 setFilterPreviews，避免重新渲染
                return
              }
              
              // 检测面板是否刚刚打开（从 false 变为 true）
              const isPanelJustOpened = !prevShowPanelRef.current && showPanel
              
              // 只在面板刚刚打开时检测并更新滤镜，避免覆盖用户刚刚选择的滤镜
              if (isPanelJustOpened) {
                // 确定基准图片URL（用于判断当前是否应用了滤镜）
                const baseUrl = isCropped 
                  ? (imageItem.croppedOriginalUrl || imageItem.url)
                  : (imageItem.originalUrl || imageItem.url)
                
                // 如果当前URL等于基准URL，说明是原始图片（没有滤镜）
                if (currentImageUrl === baseUrl || (!imageItem.originalUrl && !imageItem.croppedOriginalUrl)) {
                  setCurrentFilter('Original')
                  currentFilterRef.current = 'Original'
                } else {
                  // 否则说明应用了某个滤镜，但无法确定具体是哪个
                  setCurrentFilter(null)
                  currentFilterRef.current = null
                }
              }
              
              // 更新基准图片URL
              baseImageUrlRef.current[imageKey] = sourceUrl
              
              // 如果缓存中已有，直接使用，不显示加载状态
              if (previewCacheRef.current[cacheKey]) {
                const cachedPreviews = previewCacheRef.current[cacheKey]
                const currentKeys = Object.keys(filterPreviews)
                const cachedKeys = Object.keys(cachedPreviews)
                // 只在预览图状态不同时才更新，避免不必要的重新渲染
                if (currentKeys.length === 0 || 
                    currentKeys.length !== cachedKeys.length ||
                    !currentKeys.every(key => cachedKeys.includes(key) && filterPreviews[key] === cachedPreviews[key])) {
                  setFilterPreviews(cachedPreviews)
                }
                setGeneratingPreviews(false)
              } else {
                // 如果缓存中没有，显示加载状态并生成
                setGeneratingPreviews(true)
                generateFilterPreviews(sourceUrl, cacheKey)
              }
            }
          }
        }
      }
    }
    
    // 更新面板状态
    prevShowPanelRef.current = showPanel
  }, [showPanel, selectedImageId, generateFilterPreviews, puzzleCanvasRef]) // 移除 images 依赖，避免应用滤镜后重新生成预览图

  // 点击外部关闭滤镜面板
  useEffect(() => {
    if (!showPanel) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      // 如果点击的是滤镜面板内的任何元素，不关闭面板
      if (target.closest('.filter-panel')) {
        return
      }
      // 如果点击的是滤镜按钮或滤镜选择按钮，也不关闭
      if (target.closest('[aria-label="应用滤镜"]') || target.closest('button[title]')) {
        return
      }
      onClose()
    }

    // 使用 click 事件，按钮的 onClick 会先处理并阻止冒泡
    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [showPanel, onClose])

  // 处理应用滤镜
  const handleApplyFilter = useCallback(async (filterName: string) => {
    // 使用保存的 selectedImageId，如果当前为 null 但面板是打开的，使用保存的值
    const effectiveId = selectedImageId || (showPanel ? savedSelectedImageIdRef.current : null)
    if (!effectiveId || !puzzleCanvasRef.current) {
      return
    }

    setApplyingFilter(true)

    try {
      // 获取画布上的选中对象
      const canvas = puzzleCanvasRef.current.fabricCanvasRef?.current
      if (!canvas) {
        throw new Error('画布未初始化')
      }

      // 如果当前没有选中对象，尝试通过 savedSelectedImageIdRef 找到对象
      let activeObject = canvas.getActiveObject()
      if (!activeObject) {
        // 尝试通过保存的 ID 找到对象
        const objects = canvas.getObjects()
        activeObject = objects.find((obj: any) => {
          const pieceData = obj.get('pieceData')
          if (!pieceData || !pieceData.imageId) return false
          // 检查是否匹配
          const imageItem = images.find((img: ImageItem) => 
            img.id === effectiveId || 
            img.url === effectiveId || 
            img.url === pieceData.imageId ||
            img.originalUrl === pieceData.imageId
          )
          return imageItem !== undefined
        }) as any
        
        // 如果找到了对象，选中它
        if (activeObject) {
          canvas.setActiveObject(activeObject)
          canvas.renderAll()
        }
      }

      if (!activeObject) {
        throw new Error('未选中任何图片')
      }

      // 获取图片的当前 URL
      const pieceData = activeObject.get('pieceData')
      if (!pieceData || !pieceData.imageId) {
        throw new Error('无法获取图片信息')
      }

      const currentImageUrl = pieceData.imageId
      
      // 找到图片数据（使用 effectiveId）
      let imageItem = images.find((img: ImageItem) => {
        if (img.url === effectiveId || img.url === currentImageUrl) {
          return true
        }
        if (img.id === effectiveId) {
          return true
        }
        if (img.originalUrl === effectiveId || img.originalUrl === currentImageUrl) {
          return true
        }
        return false
      })

      if (!imageItem) {
        imageItem = images.find((img: ImageItem) => 
          img.url === currentImageUrl || 
          img.originalUrl === currentImageUrl ||
          img.id === currentImageUrl
        )
      }

      if (!imageItem) {
        console.error('无法找到图片数据', {
          effectiveId,
          selectedImageId,
          currentImageUrl,
          imagesCount: images.length,
        })
        throw new Error('无法找到图片数据')
      }

      // 判断图片是否被裁剪过
      // 如果 originalUrl 存在且与当前 url 不同，说明图片被裁剪过
      const isCropped = imageItem.originalUrl && imageItem.originalUrl !== imageItem.url
      
      // ⭐ 关键：在应用任何滤镜前，先确保原始图片被保存
      // 1. 如果图片被裁剪过，需要保存 croppedOriginalUrl（裁剪后的原始图片，没有滤镜）
      // 2. 如果图片没有被裁剪过，需要保存 originalUrl（原始图片，没有滤镜）
      // 3. 如果这些都不存在，说明这是第一次应用滤镜，应该先保存当前的图片作为原始图片
      
      let baseImageUrl: string
      let needSaveOriginal = false // 标记是否需要保存原始图片
      
      if (isCropped) {
        // 图片被裁剪过
        if (imageItem.croppedOriginalUrl) {
          // 如果有 croppedOriginalUrl，使用它（裁剪后的原始图片，没有滤镜）
          baseImageUrl = imageItem.croppedOriginalUrl
        } else {
          // 如果没有 croppedOriginalUrl，说明这是第一次应用滤镜
          // 当前 imageItem.url 应该是裁剪后的原始图片（没有滤镜），使用它作为基准
          // 但需要先保存它作为 croppedOriginalUrl
          baseImageUrl = imageItem.url
          needSaveOriginal = true
        }
      } else {
        // 图片没有被裁剪过
        if (imageItem.originalUrl) {
          // 如果有 originalUrl，使用它（原始图片，没有滤镜）
          baseImageUrl = imageItem.originalUrl
        } else {
          // 如果没有 originalUrl，说明这是第一次应用滤镜
          // 当前 imageItem.url 应该是原始图片（没有滤镜），使用它作为基准
          // 但需要先保存它作为 originalUrl
          baseImageUrl = imageItem.url
          needSaveOriginal = true
        }
      }
      
      // 找到该图片在 selectedImageUrls 中的索引
      const imageIndex = selectedImageUrls.findIndex((url: string) => url === currentImageUrl)
      if (imageIndex === -1) {
        throw new Error('图片不在选中列表中')
      }
      
      // ⭐ 关键：如果需要保存原始图片，先更新 images 数组，保存原始图片URL
      if (needSaveOriginal) {
        const selectedId = selectedImageIds[imageIndex]
        if (selectedId) {
          // 先更新 imageItem 的引用，确保立即使用更新后的值
          if (isCropped) {
            // 保存裁剪后的原始图片（没有滤镜的版本）
            imageItem.croppedOriginalUrl = baseImageUrl
            // 保留原有的 originalUrl（裁剪前的原始图片），如果不存在则保持不变
          } else {
            // 保存原始图片（没有滤镜的版本）
            imageItem.originalUrl = baseImageUrl
          }
          
          // 同步更新 images 数组，保存原始图片URL
          onImagesUpdate((prevImages: ImageItem[]) =>
            prevImages.map((img: ImageItem) => {
              if (img.id === selectedId) {
                const updatedItem: ImageItem = { ...img }
                
                if (isCropped) {
                  if (!updatedItem.croppedOriginalUrl) {
                    updatedItem.croppedOriginalUrl = baseImageUrl
                  }
                  if (!updatedItem.originalUrl) {
                    updatedItem.originalUrl = imageItem.originalUrl
                  }
                } else {
                  if (!updatedItem.originalUrl) {
                    updatedItem.originalUrl = baseImageUrl
                  }
                }
                
                return updatedItem
              }
              return img
            })
          )
          
          // 更新 baseImageUrl，确保使用保存后的值
          if (isCropped) {
            baseImageUrl = imageItem.croppedOriginalUrl || baseImageUrl
          } else {
            baseImageUrl = imageItem.originalUrl || baseImageUrl
          }
        }
      }

      // 如果选择原始滤镜，恢复为基准图片（裁剪后的原始图片或原始图片）
      let newImageUrl: string
      if (filterName === 'Original') {
        // 直接使用 baseImageUrl，它已经是正确的基准图片（没有滤镜的版本）
        newImageUrl = baseImageUrl
      } else {
        // 应用滤镜：始终基于基准图片（没有滤镜的版本）应用，避免滤镜堆叠
        // applyFilter 函数内部已经有缓存机制和分批处理优化，相同图片+相同滤镜会直接返回缓存结果
        newImageUrl = await applyFilter(baseImageUrl, filterName)
      }

      // 更新图片
      if (puzzleCanvasRef.current.updateImage) {
        // 同步更新 images 数组中的 URL，但保留 originalUrl 和 croppedOriginalUrl
        const selectedId = selectedImageIds[imageIndex]
        if (selectedId) {
          onImagesUpdate((prevImages: ImageItem[]) =>
            prevImages.map((img: ImageItem) => {
              if (img.id === selectedId) {
                const updatedItem: ImageItem = { ...img, url: newImageUrl }
                
                // 保留原有的 originalUrl 和 croppedOriginalUrl
                // 如果图片被裁剪过：
                //   - originalUrl 保存的是裁剪前的原始图片
                //   - croppedOriginalUrl 保存的是裁剪后的原始图片（没有滤镜的版本）
                // 如果图片没有被裁剪过：
                //   - originalUrl 保存的是真正的原始图片
                
                // 确保 originalUrl 和 croppedOriginalUrl 被正确保存
                // 关键：这些值应该已经在应用滤镜前被保存了，这里只是确保它们不被覆盖
                
                // 如果图片被裁剪过
                if (isCropped) {
                  // 保留原有的 originalUrl（裁剪前的原始图片）
                  if (!updatedItem.originalUrl) {
                    updatedItem.originalUrl = imageItem.originalUrl
                  }
                  
                  // 确保 croppedOriginalUrl 被保存（裁剪后的原始图片，没有滤镜的版本）
                  // 如果还没有 croppedOriginalUrl，使用 baseImageUrl（应该已经在前面保存了）
                  if (!updatedItem.croppedOriginalUrl) {
                    updatedItem.croppedOriginalUrl = baseImageUrl
                  }
                } else {
                  // 如果图片没有被裁剪过
                  // 确保 originalUrl 被保存（原始图片，没有滤镜的版本）
                  // 如果还没有 originalUrl，使用 baseImageUrl（应该已经在前面保存了）
                  if (!updatedItem.originalUrl) {
                    updatedItem.originalUrl = baseImageUrl
                  }
                }
                
                return updatedItem
              }
              return img
            })
          )
        }

        // 更新画布上的图片
        onImageUpdate(imageIndex, currentImageUrl, newImageUrl)
        
        // 更新图片后，确保对象保持选中状态（防止面板关闭）
        setTimeout(() => {
          const canvas = puzzleCanvasRef.current?.fabricCanvasRef?.current
          if (canvas) {
            // 查找更新后的对象（通过新的 URL）
            const objects = canvas.getObjects()
            const updatedObject = objects.find((obj: any) => {
              const pieceData = obj.get('pieceData')
              return pieceData && pieceData.imageId === newImageUrl
            })
            
            if (updatedObject) {
              canvas.setActiveObject(updatedObject)
              canvas.renderAll()
            }
          }
        }, 100)
        
        // 更新选中的滤镜状态（不关闭面板）
        setCurrentFilter(filterName)
        currentFilterRef.current = filterName // 同步更新 ref
      }
    } catch (error) {
      console.error('应用滤镜失败:', error)
      alert('应用滤镜失败，请重试')
    } finally {
      setApplyingFilter(false)
    }
  }, [selectedImageId, showPanel, selectedImageUrls, selectedImageIds, images, puzzleCanvasRef, onImageUpdate, onImagesUpdate])

  // 当面板打开时，保存当前的 selectedImageId，防止应用滤镜时面板关闭
  useEffect(() => {
    if (showPanel && selectedImageId) {
      savedSelectedImageIdRef.current = selectedImageId
    } else if (!showPanel) {
      // 面板关闭时，清除保存的 ID 和滤镜状态
      savedSelectedImageIdRef.current = null
      currentFilterRef.current = null
      setCurrentFilter(null)
      prevShowPanelRef.current = false // 重置面板状态跟踪
    }
  }, [showPanel, selectedImageId])

  // 使用保存的 selectedImageId，如果当前为 null 但面板是打开的，使用保存的值
  const effectiveSelectedImageId = selectedImageId || (showPanel ? savedSelectedImageIdRef.current : null)

  if (!effectiveSelectedImageId || !showPanel) {
    return null
  }

  return (
    <div
      className="filter-panel absolute pointer-events-none"
      style={{
        zIndex: 110,
        left: `${position.left}px`,
        top: position.top,
      }}
    >
      <div
        className={`${isMobile ? 'left-0 top-full mt-2' : 'left-full ml-2 top-0'} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-3 pointer-events-auto ${isMobile ? 'w-[280px]' : 'min-w-[280px] max-w-[320px]'} max-h-[500px] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">选择滤镜</h3>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            aria-label="关闭滤镜面板"
          >
            <X size={16} />
          </button>
        </div>
        {generatingPreviews && Object.keys(filterPreviews).length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-gray-500 dark:text-gray-400">正在生成预览...</div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {getFilterNames().map((filterName) => {
              const previewUrl = filterPreviews[filterName]
              return (
                <button
                  key={filterName}
                  onClick={(e) => {
                    e.stopPropagation()
                    e.preventDefault()
                    handleApplyFilter(filterName)
                  }}
                  onMouseDown={(e) => {
                    e.stopPropagation()
                  }}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-lg transition-all hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-95 ${
                    currentFilter === filterName 
                      ? 'bg-purple-50 dark:bg-purple-900/30 ring-2 ring-purple-500 dark:ring-purple-400' 
                      : ''
                  }`}
                  disabled={applyingFilter}
                  title={getFilterNameCN(filterName)}
                >
                  <div className={`w-16 h-16 rounded-md overflow-hidden flex items-center justify-center ${
                    currentFilter === filterName
                      ? 'border-2 border-purple-500 dark:border-purple-400 shadow-md shadow-purple-500/50 dark:shadow-purple-400/50'
                      : 'border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800'
                  }`}>
                    {previewUrl ? (
                      <img 
                        src={previewUrl} 
                        alt={filterName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-gray-700 dark:text-gray-300 text-center leading-tight">
                    {getFilterNameCN(filterName)}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

