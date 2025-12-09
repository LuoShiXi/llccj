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
    left?: number | string
    right?: number | string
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
  const [currentFilter, setCurrentFilter] = useState<string | null>(null) // 当前选中的滤镜
  const savedSelectedImageIdRef = useRef<string | null>(null) // 保存打开面板时的 selectedImageId，防止应用滤镜时面板关闭
  const currentFilterRef = useRef<string | null>(null) // 使用 ref 保存当前滤镜，避免被 useEffect 重置
  const prevShowPanelRef = useRef<boolean>(false) // 跟踪面板的打开状态，用于检测面板是否刚刚打开
  const baseImageUrlRef = useRef<Record<string, string>>({}) // 保存每个图片的基准图片URL（originalUrl 或 croppedOriginalUrl），用于滤镜应用
  const selectedImageUrlRef = useRef<string | null>(null) // 保存打开面板时的图片URL，用于恢复原始状态
  const imagesRef = useRef<ImageItem[]>(images) // 使用 ref 保存 images，避免依赖 images 导致重新生成预览图

  // 更新 imagesRef
  useEffect(() => {
    imagesRef.current = images
  }, [images])

  // 当打开面板时，保存当前图片的URL和基准URL
  useEffect(() => {
    if (showPanel && selectedImageId && puzzleCanvasRef.current) {
      const canvas = puzzleCanvasRef.current?.fabricCanvasRef?.current
      if (canvas) {
        const activeObject = canvas.getActiveObject()
        if (activeObject) {
          const pieceData = activeObject.get('pieceData')
          if (pieceData && pieceData.imageId) {
            const currentImageUrl = pieceData.imageId

            // 保存打开面板时的图片URL，用于恢复原始状态
            selectedImageUrlRef.current = currentImageUrl

            // 找到图片数据
            const imageItem = imagesRef.current.find((img: ImageItem) =>
              img.url === currentImageUrl ||
              img.originalUrl === currentImageUrl ||
              img.id === selectedImageId
            )

            if (imageItem) {
              // ⭐ 关键修复：通过 croppedOriginalUrl 是否存在来判断，而不是通过 url 是否等于 originalUrl
              const isCropped = !!imageItem.croppedOriginalUrl
              // ⭐ 关键修复：确定基准图片URL（用于滤镜应用）
              // 优先使用已保存的原始图片URL，只有在它们不存在且当前URL确实是原始图片时才使用当前URL
              let sourceUrl: string
              if (isCropped) {
                // 图片被裁剪过
                if (imageItem.croppedOriginalUrl) {
                  // 优先使用已保存的裁剪后原始图片
                  sourceUrl = imageItem.croppedOriginalUrl
                } else if (imageItem.originalUrl && currentImageUrl === imageItem.originalUrl) {
                  // 如果 croppedOriginalUrl 不存在，但当前URL等于 originalUrl（裁剪前的原始图片）
                  // 说明这是第一次应用滤镜，且当前显示的是裁剪前的原始图片
                  // 但我们需要裁剪后的原始图片，所以使用 imageItem.url（如果它确实是裁剪后的原始图片）
                  // 更安全的做法：如果 currentImageUrl 等于 imageItem.url，说明当前显示的就是裁剪后的原始图片
                  sourceUrl = currentImageUrl === imageItem.url ? imageItem.url : imageItem.originalUrl
                } else {
                  // 如果都不存在，且当前URL不等于 originalUrl
                  // ⭐ 关键修复：检查 currentImageUrl 是否等于 imageItem.url
                  // 如果相等，说明当前显示的就是原始图片（没有滤镜），使用它
                  // 如果不相等，说明可能已经应用了滤镜，此时应该使用 currentImageUrl（画布上实际显示的URL）
                  // 但更安全的做法是：如果 currentImageUrl !== imageItem.url，说明 imageItem.url 可能已经更新为带滤镜的URL
                  // 此时无法确定真正的原始图片，应该警告用户
                  if (currentImageUrl === imageItem.url) {
                    sourceUrl = imageItem.url
                  } else {
                    // currentImageUrl !== imageItem.url，说明可能已经应用了滤镜
                    // 此时无法确定真正的原始图片，使用 currentImageUrl 作为后备（可能是原始图片，也可能是带滤镜的）
                    console.warn('无法确定真正的原始图片，使用 currentImageUrl 作为后备', {
                      currentImageUrl,
                      imageItemUrl: imageItem.url,
                      originalUrl: imageItem.originalUrl,
                      croppedOriginalUrl: imageItem.croppedOriginalUrl
                    })
                    sourceUrl = currentImageUrl
                  }
                }
              } else {
                // 图片没有被裁剪过
                if (imageItem.originalUrl) {
                  // 优先使用已保存的原始图片
                  sourceUrl = imageItem.originalUrl
                } else if (currentImageUrl === imageItem.url) {
                  // 如果 originalUrl 不存在，且当前URL等于 imageItem.url
                  // 说明这是第一次应用滤镜，当前显示的就是原始图片
                  sourceUrl = imageItem.url
                  // ⭐ 关键修复：立即保存当前图片作为原始图片，确保 originalUrl 存在
                  const imageKey = imageItem.id || selectedImageId || 'unknown'
                  if (imageKey && imageKey !== 'unknown') {
                    onImagesUpdate((prevImages: ImageItem[]) =>
                      prevImages.map((img: ImageItem) => {
                        if (img.id === imageKey || img.id === selectedImageId) {
                          if (!img.originalUrl) {
                            return { ...img, originalUrl: sourceUrl }
                          }
                        }
                        return img
                      })
                    )
                  }
                } else {
                  // 如果都不存在，且当前URL不等于 imageItem.url
                  // ⭐ 关键修复：检查 currentImageUrl 是否等于 imageItem.url
                  // 如果相等，说明当前显示的就是原始图片（没有滤镜），使用它
                  // 如果不相等，说明可能已经应用了滤镜，此时应该使用 currentImageUrl（画布上实际显示的URL）
                  // 但更安全的做法是：如果 currentImageUrl !== imageItem.url，说明 imageItem.url 可能已经更新为带滤镜的URL
                  // 此时无法确定真正的原始图片，应该警告用户
                  if (currentImageUrl === imageItem.url) {
                    sourceUrl = imageItem.url
                    // ⭐ 关键修复：立即保存当前图片作为原始图片，确保 originalUrl 存在
                    const imageKey = imageItem.id || selectedImageId || 'unknown'
                    if (imageKey && imageKey !== 'unknown') {
                      onImagesUpdate((prevImages: ImageItem[]) =>
                        prevImages.map((img: ImageItem) => {
                          if (img.id === imageKey || img.id === selectedImageId) {
                            if (!img.originalUrl) {
                              return { ...img, originalUrl: sourceUrl }
                            }
                          }
                          return img
                        })
                      )
                    }
                  } else {
                    // currentImageUrl !== imageItem.url，说明可能已经应用了滤镜
                    // 此时无法确定真正的原始图片，使用 currentImageUrl 作为后备（可能是原始图片，也可能是带滤镜的）
                    console.warn('无法确定真正的原始图片，使用 currentImageUrl 作为后备', {
                      currentImageUrl,
                      imageItemUrl: imageItem.url,
                      originalUrl: imageItem.originalUrl
                    })
                    sourceUrl = currentImageUrl
                  }
                }
              }

              const imageKey = imageItem.id || selectedImageId || 'unknown'

              // 保存基准图片URL
              baseImageUrlRef.current[imageKey] = sourceUrl

              // 检测面板是否刚刚打开（从 false 变为 true）
              const isPanelJustOpened = !prevShowPanelRef.current && showPanel

              // 只在面板刚刚打开时检测并更新滤镜状态
              if (isPanelJustOpened && currentFilterRef.current === null) {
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
            }
          }
        }
      }
    }

    // 更新面板状态
    prevShowPanelRef.current = showPanel
  }, [showPanel, selectedImageId, puzzleCanvasRef, onImagesUpdate])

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

    // 立即更新 ref 和 state，防止 useEffect 重新执行时重置滤镜状态
    currentFilterRef.current = filterName
    setCurrentFilter(filterName)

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
      // ⭐ 关键修复：通过 croppedOriginalUrl 是否存在来判断，而不是通过 url 是否等于 originalUrl
      // 因为当选择"原始"滤镜时，url 会被更新为 originalUrl，导致判断失效
      const isCropped = !!imageItem.croppedOriginalUrl

      // ⭐ 关键：在应用任何滤镜前，先确保原始图片被保存
      // 1. 如果图片被裁剪过，需要保存 croppedOriginalUrl（裁剪后的原始图片，没有滤镜）
      // 2. 如果图片没有被裁剪过，需要保存 originalUrl（原始图片，没有滤镜）
      // 3. 如果这些都不存在，说明这是第一次应用滤镜，应该先保存当前的图片作为原始图片
      // 4. ⭐ 重要：需要检查当前图片是否已经应用了滤镜。如果 currentImageUrl 不等于 originalUrl/croppedOriginalUrl，
      //    且不是裁剪导致的，说明已经应用了滤镜，此时应该使用已保存的 originalUrl/croppedOriginalUrl

      let baseImageUrl: string
      let needSaveOriginal = false // 标记是否需要保存原始图片

      // ⭐ 关键修复：确保始终使用真正的原始图片（没有滤镜的版本）
      // 核心原则：
      // 1. 如果 originalUrl/croppedOriginalUrl 已存在，说明之前已经保存过原始图片，应该始终使用它们
      // 2. 如果不存在，说明这是第一次应用滤镜，此时 imageItem.url 应该是原始图片（没有滤镜）
      //    应该使用 imageItem.url 作为基准，并保存它作为 originalUrl/croppedOriginalUrl
      // 3. 重要：一旦保存了 originalUrl/croppedOriginalUrl，就永远不要覆盖它，确保"原始"滤镜始终显示真正的原始图片
      // 4. ⭐ 关键：不要使用 baseImageUrlRef 缓存，因为它可能保存的是带滤镜的URL，应该始终优先使用 imageItem.originalUrl/croppedOriginalUrl

      if (isCropped) {
        // 图片被裁剪过
        if (imageItem.croppedOriginalUrl) {
          // 如果有 croppedOriginalUrl，始终使用它（裁剪后的原始图片，没有滤镜）
          baseImageUrl = imageItem.croppedOriginalUrl
        } else if (imageItem.originalUrl) {
          // 如果没有 croppedOriginalUrl 但有 originalUrl
          // ⭐ 关键修复：检查当前URL，以判断是否已经应用了滤镜
          if (currentImageUrl === imageItem.originalUrl) {
            // 当前URL等于 originalUrl（裁剪前的原始图片），说明当前显示的是裁剪前的原始图片
            // 但我们需要裁剪后的原始图片，检查 imageItem.url 是否确实是裁剪后的原始图片
            if (currentImageUrl === imageItem.url) {
              // 当前显示的就是裁剪后的原始图片，使用它
              baseImageUrl = imageItem.url
              needSaveOriginal = true
            } else {
              // 当前显示的是裁剪前的原始图片，但我们需要裁剪后的
              // 使用 originalUrl 作为后备（虽然可能不是裁剪后的）
              baseImageUrl = imageItem.originalUrl
            }
          } else if (currentImageUrl === imageItem.url) {
            // 当前URL等于 imageItem.url，且不等于 originalUrl
            // 说明当前显示的是裁剪后的图片，且可能是原始图片（没有滤镜）
            // 使用它作为基准
            baseImageUrl = imageItem.url
            needSaveOriginal = true
          } else {
            // 当前URL既不等于 originalUrl 也不等于 imageItem.url
            // 说明可能已经应用了滤镜，使用 originalUrl 作为后备（虽然可能不是裁剪后的）
            console.warn('检测到 croppedOriginalUrl 不存在，且当前URL可能已应用滤镜，使用 originalUrl 作为后备')
            baseImageUrl = imageItem.originalUrl
          }
        } else {
          // 如果 originalUrl 和 croppedOriginalUrl 都不存在
          // ⭐ 关键修复：检查当前URL是否等于 imageItem.url，以判断是否已经应用了滤镜
          if (currentImageUrl === imageItem.url) {
            // 当前URL等于 imageItem.url，说明这是第一次应用滤镜，当前显示的就是原始图片
            baseImageUrl = imageItem.url
            needSaveOriginal = true
          } else {
            // 当前URL不等于 imageItem.url，说明可能已经应用了滤镜
            // ⭐ 关键修复：如果 imageItem.url 可能已经更新为带滤镜的URL，使用 currentImageUrl 作为后备
            // 但更安全的做法是：如果 originalUrl 不存在，且 currentImageUrl !== imageItem.url，
            // 说明可能已经应用了滤镜，此时应该使用 currentImageUrl（画布上实际显示的URL）
            // 但这也可能不准确，所以记录警告
            console.warn('无法确定真正的原始图片，使用 currentImageUrl 作为后备', {
              currentImageUrl,
              imageItemUrl: imageItem.url,
              originalUrl: imageItem.originalUrl,
              croppedOriginalUrl: imageItem.croppedOriginalUrl
            })
            baseImageUrl = currentImageUrl
          }
        }
      } else {
        // 图片没有被裁剪过
        if (imageItem.originalUrl) {
          // 如果有 originalUrl，始终使用它（原始图片，没有滤镜）
          baseImageUrl = imageItem.originalUrl
        } else {
          // 如果没有 originalUrl
          // ⭐ 关键修复：检查当前URL是否等于 imageItem.url，以判断是否已经应用了滤镜
          if (currentImageUrl === imageItem.url) {
            // 当前URL等于 imageItem.url，说明这是第一次应用滤镜，当前显示的就是原始图片
            baseImageUrl = imageItem.url
            needSaveOriginal = true
          } else {
            // 当前URL不等于 imageItem.url，说明可能已经应用了滤镜
            // ⭐ 关键修复：如果 imageItem.url 可能已经更新为带滤镜的URL，使用 currentImageUrl 作为后备
            // 但这也可能不准确，所以记录警告
            console.warn('无法确定真正的原始图片，使用 currentImageUrl 作为后备', {
              currentImageUrl,
              imageItemUrl: imageItem.url,
              originalUrl: imageItem.originalUrl
            })
            baseImageUrl = currentImageUrl
          }
        }
      }

      // 找到该图片在 selectedImageUrls 中的索引
      const imageIndex = selectedImageUrls.findIndex((url: string) => url === currentImageUrl)
      if (imageIndex === -1) {
        throw new Error('图片不在选中列表中')
      }

      // ⭐ 如果需要保存原始图片，先更新 images 数组，保存原始图片URL
      // 重要：只有在 originalUrl/croppedOriginalUrl 不存在时才保存，确保不会覆盖已存在的原始图片
      if (needSaveOriginal) {
        const selectedId = selectedImageIds[imageIndex]
        if (selectedId) {
          // 同步更新 images 数组，保存原始图片URL
          // ⭐ 关键：使用函数式更新，确保基于最新的 images 状态
          onImagesUpdate((prevImages: ImageItem[]) =>
            prevImages.map((img: ImageItem) => {
              if (img.id === selectedId) {
                const updatedItem: ImageItem = { ...img }

                if (isCropped) {
                  // 图片被裁剪过
                  // 只有在 croppedOriginalUrl 不存在时才保存，确保不会覆盖
                  if (!updatedItem.croppedOriginalUrl) {
                    updatedItem.croppedOriginalUrl = baseImageUrl
                  }
                  // 保留原有的 originalUrl（裁剪前的原始图片），如果不存在则保持不变
                  if (!updatedItem.originalUrl && imageItem.originalUrl) {
                    updatedItem.originalUrl = imageItem.originalUrl
                  }
                } else {
                  // 图片没有被裁剪过
                  // 只有在 originalUrl 不存在时才保存，确保不会覆盖
                  if (!updatedItem.originalUrl) {
                    updatedItem.originalUrl = baseImageUrl
                  }
                }

                // 更新 imageItem 的引用，确保立即使用更新后的值
                if (isCropped) {
                  imageItem.croppedOriginalUrl = updatedItem.croppedOriginalUrl || baseImageUrl
                } else {
                  imageItem.originalUrl = updatedItem.originalUrl || baseImageUrl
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

      // 如果选择原始滤镜，恢复到真正的原始图片（没有滤镜的版本）
      let newImageUrl: string
      if (filterName === 'Original') {
        // ⭐ 关键修复：优先使用已保存的 originalUrl 或 croppedOriginalUrl
        // 如果它们不存在，才使用 baseImageUrl
        if (isCropped) {
          // 图片被裁剪过，优先使用裁剪后的原始图片
          if (imageItem.croppedOriginalUrl) {
            newImageUrl = imageItem.croppedOriginalUrl
          } else if (imageItem.originalUrl) {
            // 如果 croppedOriginalUrl 不存在，使用 originalUrl（裁剪前的原始图片）作为后备
            // 虽然它不是裁剪后的，但至少是没有滤镜的
            console.warn('croppedOriginalUrl 不存在，使用 originalUrl 作为后备', {
              originalUrl: imageItem.originalUrl,
              croppedOriginalUrl: imageItem.croppedOriginalUrl
            })
            newImageUrl = imageItem.originalUrl
          } else {
            // 如果都不存在，使用 baseImageUrl
            console.warn('已保存的原始URL不存在，使用 baseImageUrl', {
              baseImageUrl,
              originalUrl: imageItem.originalUrl,
              croppedOriginalUrl: imageItem.croppedOriginalUrl,
              isCropped
            })
            newImageUrl = baseImageUrl
          }
        } else {
          // 图片没有被裁剪过
          if (imageItem.originalUrl) {
            newImageUrl = imageItem.originalUrl
          } else {
            // 如果 originalUrl 不存在，使用 baseImageUrl
            console.warn('已保存的原始URL不存在，使用 baseImageUrl', {
              baseImageUrl,
              originalUrl: imageItem.originalUrl,
              isCropped
            })
            newImageUrl = baseImageUrl
          }
        }
      } else {
        // 应用滤镜：始终基于基准图片（没有滤镜的版本）应用，避免滤镜堆叠
        // ⭐ 关键修复：使用原始图片尺寸作为基准，限制最大值为1920px
        // 这样可以保证图片质量，同时避免处理过大的图片导致性能问题
        // 画布上的缩放只是显示层面的，滤镜处理应该基于原始图片尺寸
        let maxSize = 1920 // 默认最大尺寸1920px
        try {
          // 获取原始图片尺寸
          const originalWidth = activeObject.get('originalWidth')
          const originalHeight = activeObject.get('originalHeight')
          
          if (originalWidth && originalHeight) {
            // 使用原始图片的最大尺寸，但限制为1920px
            const originalMaxSize = Math.max(originalWidth, originalHeight)
            // 如果原始图片小于1920px，使用原始尺寸；否则使用1920px作为上限
            if (originalMaxSize > 0 && originalMaxSize < 1920) {
              maxSize = Math.ceil(originalMaxSize)
            } else {
              maxSize = 1920
            }
          } else {
            // 如果无法从 activeObject 获取原始尺寸，加载图片获取
            const img = new Image()
            img.crossOrigin = 'anonymous'
            await new Promise((resolve, reject) => {
              img.onload = resolve
              img.onerror = reject
              img.src = baseImageUrl
            })
            // 使用图片的实际尺寸
            const imgMaxSize = Math.max(img.naturalWidth || img.width || 0, img.naturalHeight || img.height || 0)
            if (imgMaxSize > 0 && imgMaxSize < 1920) {
              maxSize = Math.ceil(imgMaxSize)
            } else {
              maxSize = 1920
            }
          }
        } catch (error) {
          console.warn('无法检查图片尺寸，使用默认 maxSize:', error)
          // 如果检查失败，使用默认值
        }

        newImageUrl = await applyFilter(baseImageUrl, filterName, {
          maxSize: maxSize, // 基于原始图片尺寸，限制最大值为1920px，保证图片质量
          format: 'jpeg', // 使用JPEG格式，文件更小，处理更快
          quality: 0.85, // 高质量JPEG
          useCache: true, // 启用缓存，相同图片+相同滤镜会直接返回缓存结果
        })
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
        // 先更新 ref，确保即使 useEffect 重新执行也不会覆盖用户的选择
        currentFilterRef.current = filterName
        setCurrentFilter(filterName)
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
      selectedImageUrlRef.current = null // 清除保存的图片URL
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
        zIndex: 50,
        ...(position.left !== undefined && { left: typeof position.left === 'number' ? `${position.left}px` : position.left }),
        ...(position.right !== undefined && { right: typeof position.right === 'number' ? `${position.right}px` : position.right }),
        top: position.top,
      }}
    >
      <div
        className={`${isMobile ? 'left-0 top-full mt-2' : 'left-full ml-2 top-0'} bg-white/95 dark:bg-[#1a1a1a]/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 pointer-events-auto ${isMobile ? 'w-auto p-2' : 'min-w-[280px] max-w-[320px] p-2.5'} max-h-[500px] overflow-y-auto custom-scrollbar`}
        onClick={(e) => e.stopPropagation()}
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(156, 163, 175, 0.5) transparent',
        }}
      >
        <div className={`flex items-center justify-between ${isMobile ? 'mb-1.5' : 'mb-2'}`}>
          <h3 className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-800 dark:text-gray-200`}>选择滤镜</h3>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            aria-label="关闭滤镜面板"
          >
            <X size={isMobile ? 14 : 16} aria-hidden="true" />
          </button>
        </div>
        <div className={`grid ${isMobile ? 'grid-cols-2 gap-1' : 'grid-cols-3 gap-2'}`}>
          {getFilterNames().map((filterName) => {
            // 为每个滤镜生成一个颜色占位框
            // 使用滤镜名称的hash来生成一致的颜色
            const getFilterColor = (name: string) => {
              // 为不同滤镜生成不同的颜色
              const colors: Record<string, string> = {
                'Original': 'bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700',
                'VintageWarm': 'bg-gradient-to-br from-amber-300 to-orange-400 dark:from-amber-600 dark:to-orange-700',
                'SoftBlue': 'bg-gradient-to-br from-blue-300 to-cyan-400 dark:from-blue-600 dark:to-cyan-700',
                'HighContrast': 'bg-gradient-to-br from-purple-300 to-pink-400 dark:from-purple-600 dark:to-pink-700',
                'FreshGreen': 'bg-gradient-to-br from-green-300 to-emerald-400 dark:from-green-600 dark:to-emerald-700',
                'BlackWhite': 'bg-gradient-to-br from-gray-700 to-gray-900 dark:from-gray-800 dark:to-gray-950',
                'RetroVintage': 'bg-gradient-to-br from-yellow-300 to-amber-400 dark:from-yellow-600 dark:to-amber-700',
                'SoftGray': 'bg-gradient-to-br from-slate-300 to-slate-400 dark:from-slate-600 dark:to-slate-700',
                'WarmVintage': 'bg-gradient-to-br from-rose-300 to-pink-400 dark:from-rose-600 dark:to-pink-700',
                'WarmEnhanced': 'bg-gradient-to-br from-orange-300 to-red-400 dark:from-orange-600 dark:to-red-700',
                'CoolTeal': 'bg-gradient-to-br from-teal-300 to-cyan-400 dark:from-teal-600 dark:to-cyan-700',
                'StrongContrast': 'bg-gradient-to-br from-violet-300 to-purple-400 dark:from-violet-600 dark:to-purple-700',
                'SoftWarm': 'bg-gradient-to-br from-amber-200 to-yellow-300 dark:from-amber-700 dark:to-yellow-800',
              }
              return colors[name] || 'bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700'
            }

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
                className={`flex flex-col items-center ${isMobile ? 'gap-0.5 p-0.5' : 'gap-1 p-1.5'} rounded-md transition-all hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-95 ${currentFilter === filterName
                  ? 'bg-purple-50 dark:bg-purple-900/30 ring-2 ring-purple-500 dark:ring-purple-400'
                  : ''
                  } ${isMobile ? 'w-full max-w-[90px]' : ''}`}
                disabled={applyingFilter}
                title={filterName}
                aria-label={`应用${getFilterNameCN(filterName)}滤镜`}
              >
                <div className={`${isMobile ? 'w-8 h-8' : 'w-12 h-12'} rounded overflow-hidden flex items-center justify-center ${currentFilter === filterName
                  ? 'border-2 border-purple-500 dark:border-purple-400 shadow-md shadow-purple-500/50 dark:shadow-purple-400/50'
                  : 'border border-gray-200 dark:border-gray-700'
                  } ${getFilterColor(filterName)}`}>
                </div>
                <span className={`${isMobile ? 'text-[8px]' : 'text-[9px]'} font-medium text-gray-700 dark:text-gray-300 text-center leading-tight`}>
                  {getFilterNameCN(filterName)}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
