import { useCallback, useRef, useEffect } from "react"

/**
 * 图片上传和管理 Hook
 * @param {Object} params - 参数对象
 * @param {number} params.maxImages - 最多支持的图片数量
 * @param {Array} params.images - 图片数组
 * @param {Function} params.setImages - 设置图片数组的函数
 * @param {Array} params.selectedImageIds - 选中的图片ID数组
 * @param {Function} params.setSelectedImageIds - 设置选中图片ID数组的函数
 * @param {React.RefObject} params.canvasImageIdsRef - 画布中的图片IDs引用
 * @param {React.RefObject} params.libraryImageIdsRef - 图库中的所有图片IDs引用
 * @param {React.RefObject} params.isRestoringSnapshotRef - 是否正在恢复快照的引用
 * @param {number} params.rows - 自动排列时的行数
 * @param {number} params.columns - 自动排列时的列数
 * @param {boolean} params.autoArrange - 自动排列开关
 * @returns {Object} { handleImageUpload, handleImageSelect, handleDeleteImage, handleDeleteImageByUrl, handleDeleteImageById, handleImageReorder, alertRef, lastLimitAlertTimeRef }
 */
export function useImageUpload({
  maxImages,
  images,
  setImages,
  selectedImageIds,
  setSelectedImageIds,
  canvasImageIdsRef,
  libraryImageIdsRef,
  isRestoringSnapshotRef,
  rows,
  columns,
  autoArrange,
}) {
  const fileInputRef = useRef(null)
  const alertRef = useRef({ shouldShow: false, message: '' })
  const lastLimitAlertTimeRef = useRef(0)
  const prevImagesCountRef = useRef(0)
  const lastUploadedImageIdsRef = useRef(new Set())
  const isInitializedRef = useRef(false)

  // 监听 images 变化，自动选中新上传的图片
  useEffect(() => {
    // 如果正在恢复快照，跳过自动选中逻辑
    if (isRestoringSnapshotRef?.current) {
      return
    }
    
    const currentCount = images.length
    const prevCount = prevImagesCountRef.current
    
    // 初始化：记录当前所有图片的ID
    if (!isInitializedRef.current) {
      images.forEach(img => lastUploadedImageIdsRef.current.add(img.id))
      prevImagesCountRef.current = currentCount
      isInitializedRef.current = true
      return
    }
    
    // 如果图片数量增加了，说明有新图片上传
    if (currentCount > prevCount) {
      // 找出新上传的图片ID（不在上一次记录的ID集合中）
      const newImageIds = images
        .filter(img => !lastUploadedImageIdsRef.current.has(img.id))
        .map(img => img.id)
      
      if (newImageIds.length > 0) {
        // 更新记录的ID集合
        newImageIds.forEach(id => lastUploadedImageIdsRef.current.add(id))
        
        // 自动选中新上传的图片
        setSelectedImageIds((prevIds) => {
          const existingIdsSet = new Set(prevIds)
          const uniqueNewIds = newImageIds.filter(id => !existingIdsSet.has(id))
          if (uniqueNewIds.length > 0) {
            return [...prevIds, ...uniqueNewIds]
          }
          return prevIds
        })
      }
    }
    
    // 更新记录的图片数量
    prevImagesCountRef.current = currentCount
    
    // 同步更新记录的ID集合（删除已不存在的图片ID）
    const currentImageIds = new Set(images.map(img => img.id))
    lastUploadedImageIdsRef.current = new Set(
      Array.from(lastUploadedImageIdsRef.current).filter(id => currentImageIds.has(id))
    )
  }, [images, setSelectedImageIds, isRestoringSnapshotRef])

  // 上传图片处理函数
  const handleImageUpload = useCallback((event) => {
    const files = event.target?.files
    if (!files || files.length === 0) return
    
    // 重置提示标志
    alertRef.current = { shouldShow: false, message: '' }
    
    // 先获取当前图片数量，用于计算剩余槽位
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
      
      // 异步获取图片像素值
      const imagePromises = filesToAdd.map((file, index) => {
        return new Promise((resolve) => {
          const img = new Image()
          img.onload = () => {
            // 确保使用原始像素尺寸（naturalWidth/naturalHeight）
            const pixelWidth = img.naturalWidth || img.width || 0
            const pixelHeight = img.naturalHeight || img.height || 0
            resolve({
              // 使用时间戳+随机数+索引确保ID唯一性
              id: `img_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
              url: URL.createObjectURL(file),
              name: file.name,
              pixelWidth: pixelWidth,
              pixelHeight: pixelHeight,
            })
          }
          img.onerror = () => {
            // 如果加载失败，使用默认值
            resolve({
              id: `img_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
              url: URL.createObjectURL(file),
              name: file.name,
              pixelWidth: 0,
              pixelHeight: 0,
            })
          }
          img.src = URL.createObjectURL(file)
        })
      })
      
      // 等待所有图片加载完成后再更新状态（避免重复添加）
      Promise.all(imagePromises).then((newImages) => {
        // 使用函数式更新，确保获取最新的图片列表
        setImages((prev) => {
          // 检查新图片是否已经存在（通过ID去重，防止重复添加）
          const existingIds = new Set(prev.map(img => img.id))
          const uniqueNewImages = newImages.filter(img => !existingIds.has(img.id))
          
          if (uniqueNewImages.length === 0) {
            // 如果所有图片都已存在，不更新状态
            return prev
          }
          
          // 如果选择的文件数量超过剩余槽位，提示用户
          if (files.length > remainingSlots) {
            alertRef.current = {
              shouldShow: true,
              message: `最多只能上传 ${maxImages} 张图片。已添加 ${uniqueNewImages.length} 张，还有 ${files.length - remainingSlots} 张未添加。`
            }
          }
          
          return [...prev, ...uniqueNewImages]
        })
        
        // 重置文件输入框（延迟执行，确保状态更新完成）
        setTimeout(() => {
          if (event.target) {
            event.target.value = ''
          }
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
        }, 0)
      })
      
      // 立即返回，不等待异步操作
      return prevImages
    })
    
    // 在状态更新外部显示提示（只显示一次，避免重复弹窗）
    setTimeout(() => {
      if (alertRef.current.shouldShow && alertRef.current.message) {
        alert(alertRef.current.message)
        // 显示后重置，避免重复
        alertRef.current = { shouldShow: false, message: '' }
      }
    }, 50)
  }, [maxImages, setImages])

  // 选择图片处理函数
  const handleImageSelect = useCallback((id, _event) => {
    // 使用 ref 获取最新的画布图片IDs，避免闭包问题
    const canvasImageIds = canvasImageIdsRef.current
    const libraryImageIds = libraryImageIdsRef.current
    
    // ========== 步骤1：检查图片是否在图库中 ==========
    if (!libraryImageIds.has(id)) {
      // 图片不在图库中，忽略
      return
    }
    
    // ========== 步骤2：检查是否是取消选中操作 ==========
    if (canvasImageIds.has(id)) {
      // 图片已经在画布中，执行取消选中操作
      lastLimitAlertTimeRef.current = 0
      setSelectedImageIds((prevIds) => prevIds.filter((prevId) => prevId !== id))
      return
    }
    
    // ========== 步骤3：检查是否需要应用行列限制 ==========
    const shouldCheckLimit = autoArrange && rows !== null && rows > 0 && columns > 0
    
    if (!shouldCheckLimit) {
      // 未启用自动排列或未设置行列，直接允许添加
      lastLimitAlertTimeRef.current = 0
      setSelectedImageIds((prevIds) => {
        // 再次检查避免重复添加
        if (prevIds.includes(id)) return prevIds
        return [...prevIds, id]
      })
      return
    }
    
    // ========== 步骤4：应用行列限制检查 ==========
    const maxImagesToDisplay = rows * columns
    const currentSelectedCount = canvasImageIds.size
    
    // 如果画布还有空间，允许添加
    if (currentSelectedCount < maxImagesToDisplay) {
      lastLimitAlertTimeRef.current = 0
      setSelectedImageIds((prevIds) => {
        // 再次检查避免重复添加
        if (prevIds.includes(id)) return prevIds
        return [...prevIds, id]
      })
      return
    }
    
    // 画布已满，阻止添加并弹窗提示
    // 防重复弹窗：如果距离上次弹窗不到2秒，不重复弹窗
    const now = Date.now()
    const timeSinceLastAlert = now - lastLimitAlertTimeRef.current
    
    if (timeSinceLastAlert >= 2000) {
      // 更新弹窗时间
      lastLimitAlertTimeRef.current = now
      
      // 延迟弹窗，避免与画布选中事件冲突
      setTimeout(() => {
        const message = `当前行列设置（${rows}行 × ${columns}列）最多只能显示 ${maxImagesToDisplay} 张图片。请先取消选中一些图片后再添加新图片。`
        alert(message)
      }, 50)
    }
  }, [rows, columns, autoArrange, canvasImageIdsRef, libraryImageIdsRef, setSelectedImageIds])

  // 删除图片处理函数
  const handleDeleteImage = useCallback((id, event) => {
    if (event && event.stopPropagation) {
      event.stopPropagation()
    }
    // 同时从选中列表中移除
    setSelectedImageIds((prevIds) => prevIds.filter((selectedId) => selectedId !== id))
    setImages((prevImages) => prevImages.filter((img) => img.id !== id))
  }, [setImages, setSelectedImageIds])

  // 根据图片URL删除图片（用于画布选中删除）
  const handleDeleteImageByUrl = useCallback((imageUrl) => {
    const image = images.find((img) => img.url === imageUrl)
    if (image) {
      // 同时从选中列表中移除
      setSelectedImageIds((prevIds) => prevIds.filter((id) => id !== image.id))
      // 删除图片
      handleDeleteImage(image.id, { stopPropagation: () => {} })
    }
  }, [images, handleDeleteImage, setSelectedImageIds])

  // 根据 selectedImageId 删除图片（用于移动端操作栏）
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
    } else {
      console.warn('handleDeleteImageById: image not found for id/url:', imageIdOrUrl)
    }
  }, [images, handleDeleteImage, setSelectedImageIds])

  // 图片重新排序处理函数
  const handleImageReorder = useCallback((fromIndex, toIndex) => {
    setImages((prevImages) => {
      const newImages = [...prevImages]
      const [movedImage] = newImages.splice(fromIndex, 1)
      newImages.splice(toIndex, 0, movedImage)
      return newImages
    })
  }, [setImages])

  return {
    handleImageUpload,
    handleImageSelect,
    handleDeleteImage,
    handleDeleteImageByUrl,
    handleDeleteImageById,
    handleImageReorder,
    fileInputRef,
    alertRef,
    lastLimitAlertTimeRef,
  }
}

