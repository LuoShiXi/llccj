import { useCallback, useEffect, useRef } from "react"
import {
  MAX_FILE_SIZE,
  MAX_IMAGE_SIDE,
  MAX_IMAGE_PIXELS,
  MEMORY_WARNING_PIXELS,
  DECODE_CONCURRENCY,
  getImageFileRejectReason,
  loadImageDimensions,
  buildImageRejectMessage,
} from "../lib/imageFileValidation"

/**
 * 图片上传限制说明：
 * - 30MB 只是 UX 保护，不是浏览器硬限制。
 * - 真正影响稳定性的是解码后的像素内存（宽 × 高 × 4 bytes）。
 * - 单边超过 16384px 或总像素超过 1 亿时，Canvas / Fabric 可能无法正常渲染。
 * - 解码并发限制在 3，避免一次拖入大量图片时内存瞬间飙升。
 */
async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length)
  let nextIndex = 0

  const runners = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (true) {
        const index = nextIndex++
        if (index >= items.length) return
        results[index] = await worker(items[index], index)
      }
    }
  )

  await Promise.all(runners)
  return results
}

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
 * @param {number} params.rows - 自动排列时的行数
 * @param {number} params.columns - 自动排列时的列数
 * @param {boolean} params.autoArrange - 自动排列开关
 * @param {Function} [params.onNotify] - 消息提示回调 (message, type)
 * @returns {Object} { addFiles, handleImageUpload, handleImageSelect, ... }
 */
export function useImageUpload({
  maxImages,
  images,
  setImages,
  selectedImageIds,
  setSelectedImageIds,
  canvasImageIdsRef,
  libraryImageIdsRef,
  rows,
  columns,
  autoArrange,
  onNotify,
}) {
  const fileInputRef = useRef(null)
  const alertRef = useRef({ shouldShow: false, message: '' })
  const lastLimitAlertTimeRef = useRef(0)
  const imagesRef = useRef(images)
  // 串行处理多次拖拽 / 选择，避免并发导致超过 maxImages
  const processingRef = useRef(Promise.resolve())

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  const notify = useCallback((message, type = "info") => {
    if (!message) return

    if (onNotify) {
      onNotify(message, type)
      return
    }

    if (typeof window !== "undefined") {
      window.alert(message)
    }
  }, [onNotify])

  /**
   * 统一的添加文件入口，点击上传和拖拽上传共用。
   * 返回 { added, rejected, limitSkipped, limitReached, memoryWarning, reasons }
   */
  const addFiles = useCallback((fileList, options = {}) => {
    const silent = options.silent === true
    const inputFiles = fileList ? Array.from(fileList) : []

    const run = async () => {
      const result = {
        added: 0,
        rejected: 0,
        limitSkipped: 0,
        limitReached: false,
        memoryWarning: false,
        reasons: {},
      }

      if (inputFiles.length === 0) return result

      const seen = new Set()
      const validFiles = []

      for (const file of inputFiles) {
        const reason = getImageFileRejectReason(file)

        if (reason) {
          result.rejected += 1
          result.reasons[reason] = (result.reasons[reason] || 0) + 1
          continue
        }

        if (file.size > MAX_FILE_SIZE) {
          result.rejected += 1
          result.reasons.tooLarge = (result.reasons.tooLarge || 0) + 1
          continue
        }

        const duplicateKey = `${file.name}|${file.size}|${file.lastModified}`
        if (seen.has(duplicateKey)) {
          result.rejected += 1
          result.reasons.duplicate = (result.reasons.duplicate || 0) + 1
          continue
        }

        seen.add(duplicateKey)
        validFiles.push(file)
      }

      if (validFiles.length === 0) {
        if (!silent) {
          notify(buildImageRejectMessage(result.reasons, maxImages, 0), "error")
        }
        return result
      }

      const remainingSlots = Math.max(0, maxImages - imagesRef.current.length)

      if (remainingSlots <= 0) {
        result.limitReached = true
        result.limitSkipped = validFiles.length
        if (!silent) {
          notify(`最多只能添加 ${maxImages} 张图片，请先删除一些图片后再添加。`, "error")
        }
        return result
      }

      const filesToProcess = validFiles.slice(0, remainingSlots)
      result.limitSkipped = validFiles.length - filesToProcess.length
      result.limitReached = result.limitSkipped > 0

      let totalPixels = 0

      const decoded = await mapWithConcurrency(
        filesToProcess,
        DECODE_CONCURRENCY,
        async (file, index) => {
          const objectUrl = URL.createObjectURL(file)
          const dimensions = await loadImageDimensions(objectUrl)

          if (!dimensions) {
            URL.revokeObjectURL(objectUrl)
            result.rejected += 1
            result.reasons.decode = (result.reasons.decode || 0) + 1
            return null
          }

          const { width, height } = dimensions
          const tooLarge =
            width > MAX_IMAGE_SIDE ||
            height > MAX_IMAGE_SIDE ||
            width * height > MAX_IMAGE_PIXELS

          if (tooLarge) {
            URL.revokeObjectURL(objectUrl)
            result.rejected += 1
            result.reasons.dimensions = (result.reasons.dimensions || 0) + 1
            return null
          }

          totalPixels += width * height

          return {
            id: `img_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 11)}`,
            url: objectUrl,
            originalUrl: objectUrl,
            name: file.name,
            pixelWidth: width,
            pixelHeight: height,
          }
        }
      )

      const accepted = decoded.filter(Boolean)

      if (accepted.length > 0) {
        result.added = accepted.length
        result.memoryWarning = totalPixels > MEMORY_WARNING_PIXELS

        setImages((prevImages) => [...prevImages, ...accepted])
        setSelectedImageIds((prevIds) => {
          const existing = new Set(prevIds)
          const newIds = accepted
            .map((image) => image.id)
            .filter((id) => !existing.has(id))
          return newIds.length > 0 ? [...prevIds, ...newIds] : prevIds
        })

        // 立即更新 ref，确保下一次串行任务能拿到最新数量
        imagesRef.current = [...imagesRef.current, ...accepted]
      }

      if (!silent) {
        const message = buildImageRejectMessage(
          result.reasons,
          maxImages,
          result.limitSkipped
        )

        if (message) {
          notify(message, result.added > 0 ? "warning" : "error")
        }

        if (result.memoryWarning) {
          notify("本次添加的图片像素总量较大，编辑和导出时可能占用较多内存。", "info")
        }
      }

      return result
    }

    const task = processingRef.current.then(run, run)
    processingRef.current = task.then(
      () => undefined,
      () => undefined
    )
    return task
  }, [maxImages, notify, setImages, setSelectedImageIds])

  // 点击上传：保持原有 input change 行为
  const handleImageUpload = useCallback((event) => {
    const input = event?.target
    const files = input?.files

    if (!files || files.length === 0) return

    const fileArray = Array.from(files)

    // 立即清空 input，避免解码期间重复选择同一批文件
    setTimeout(() => {
      if (input) input.value = ""
      if (fileInputRef.current) fileInputRef.current.value = ""
    }, 0)

    addFiles(fileArray)
  }, [addFiles])

  // 选择图片处理函数
  const handleImageSelect = useCallback((id) => {
    // ========== 步骤1：检查图片是否在图库中 ==========
    const libraryImageIds = libraryImageIdsRef.current
    if (!libraryImageIds.has(id)) {
      return
    }

    // ========== 步骤2：检查是否是取消选中操作 ==========
    if (selectedImageIds.includes(id)) {
      lastLimitAlertTimeRef.current = 0
      setSelectedImageIds((prevIds) => prevIds.filter((prevId) => prevId !== id))
      return
    }

    // ========== 步骤3：检查是否需要应用行列限制 ==========
    const shouldCheckLimit = autoArrange && rows !== null && rows > 0 && columns > 0

    if (!shouldCheckLimit) {
      lastLimitAlertTimeRef.current = 0
      setSelectedImageIds((prevIds) => {
        if (prevIds.includes(id)) return prevIds
        return [...prevIds, id]
      })
      return
    }

    // ========== 步骤4：应用行列限制检查 ==========
    const maxImagesToDisplay = rows * columns
    const currentSelectedCount = selectedImageIds.length

    if (currentSelectedCount < maxImagesToDisplay) {
      lastLimitAlertTimeRef.current = 0
      setSelectedImageIds((prevIds) => {
        if (prevIds.includes(id)) return prevIds
        return [...prevIds, id]
      })
      return
    }

    // 画布已满，阻止添加并提示
    const now = Date.now()
    const timeSinceLastAlert = now - lastLimitAlertTimeRef.current

    if (timeSinceLastAlert >= 2000) {
      lastLimitAlertTimeRef.current = now
      setTimeout(() => {
        notify(
          `当前行列设置（${rows}行 × ${columns}列）最多只能显示 ${maxImagesToDisplay} 张图片。请先取消选中一些图片后再添加新图片。`,
          "error"
        )
      }, 50)
    }
  }, [
    rows,
    columns,
    autoArrange,
    selectedImageIds,
    libraryImageIdsRef,
    setSelectedImageIds,
    notify,
  ])

  // 删除图片处理函数
  const handleDeleteImage = useCallback((id, event) => {
    if (event && event.stopPropagation) {
      event.stopPropagation()
    }
    setSelectedImageIds((prevIds) => prevIds.filter((selectedId) => selectedId !== id))
    setImages((prevImages) => prevImages.filter((img) => img.id !== id))
  }, [setImages, setSelectedImageIds])

  // 根据图片URL删除图片（用于画布选中删除）
  const handleDeleteImageByUrl = useCallback((imageUrl) => {
    const image = images.find((img) => img.url === imageUrl)
    if (image) {
      setSelectedImageIds((prevIds) => prevIds.filter((id) => id !== image.id))
      handleDeleteImage(image.id, { stopPropagation: () => { } })
    }
  }, [images, handleDeleteImage, setSelectedImageIds])

  // 根据 selectedImageId 删除图片（用于移动端操作栏）
  const handleDeleteImageById = useCallback((imageIdOrUrl) => {
    if (!imageIdOrUrl) {
      console.warn('handleDeleteImageById: imageIdOrUrl is null or undefined')
      return
    }
    let image = images.find((img) => img.url === imageIdOrUrl)
    if (!image) {
      image = images.find((img) => img.id === imageIdOrUrl)
    }
    if (image) {
      setSelectedImageIds((prevIds) => prevIds.filter((id) => id !== image.id))
      handleDeleteImage(image.id, { stopPropagation: () => { } })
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
    addFiles,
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
