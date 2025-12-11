import { useEffect, useCallback, useRef, useMemo } from "react"
import * as fabric from "fabric"
import { setupPuzzlePiece } from "../utils/puzzlePieceUtils"

/**
 * 图片管理 Hook
 * @param {Object} params - 参数对象
 * @param {React.RefObject} params.fabricCanvasRef - Fabric.js canvas 实例的 ref
 * @param {Array} params.images - 图片数组
 * @param {number} params.forceReloadImages - 强制重新加载图片的触发器
 * @param {Function} params.generatePiecesFromImages - 生成拼图块数据的函数
 * @param {boolean} params.previewMode - 是否为预览模式
 * @param {Function} params.getCanvasSize - 获取画布尺寸的函数
 * @param {Function} params.onImageDoubleClick - 图片双击回调函数
 * @param {Object} params.positionedPiecesRef - 已定位图片的位置信息引用
 * @param {Object} params.loadedImagesRef - 已加载图片的引用
 * @param {Function} params.arrangeImagesInGrid - 自动排列图片的函数
 * @returns {Object} { updateImage }
 */
export function useImageManagement({
  fabricCanvasRef,
  images,
  forceReloadImages,
  generatePiecesFromImages,
  previewMode,
  getCanvasSize,
  onImageDoubleClick,
  positionedPiecesRef,
  loadedImagesRef,
  arrangeImagesInGrid,
  unrestrictedRatio = false, // 是否不限制画布比例
}) {
  // 使用 ref 保存上一次的图片 URL 列表的字符串化版本和数组，用于深度比较和顺序比较
  const prevImageUrlsKeyRef = useRef('[]') // 初始化为空数组的字符串化版本，用于快速比较
  const prevImageUrlsArrayRef = useRef([]) // 保存上一次的数组，用于顺序比较等操作
  const prevForceReloadImagesRef = useRef(forceReloadImages)

  // 使用 useMemo 缓存 imageUrls，只有当 images 数组的 URL 真正变化时才重新计算
  // 直接计算字符串化的 key，避免中间数组的引用变化
  const imageUrlsKey = useMemo(() => {
    const urls = images.map(img => {
      if (typeof img === "string") {
        return img
      } else if (img && typeof img === "object") {
        return img.url || img.src || ""
      }
      return ""
    }).filter(url => url) // 过滤掉空字符串
    
    const key = JSON.stringify(urls)
    return key
  }, [images])
  
  // 从 key 解析回数组（如果需要）
  const imageUrls = useMemo(() => {
    try {
      return JSON.parse(imageUrlsKey)
    } catch {
      return []
    }
  }, [imageUrlsKey])

  /**
   * 处理图片更新的副作用钩子
   * 使用增量更新策略：只添加新图片，删除不存在的图片，保留已有图片的位置
   */
  useEffect(() => {
    // 确保画布已初始化
    const canvas = fabricCanvasRef?.current
    if (!canvas) {
      return
    }

    // 使用字符串化的方式比较，更稳定
    const prevUrlsKey = prevImageUrlsKeyRef.current
    const prevUrls = prevImageUrlsArrayRef.current // 保存上一次的数组，用于顺序比较
    const prevForceReload = prevForceReloadImagesRef.current
    const currentUrlsKey = imageUrlsKey
    
    // 比较 URL 列表的字符串化版本
    const urlsChanged = prevUrlsKey !== currentUrlsKey
    const forceReloadChanged = forceReloadImages !== prevForceReload
    
    // 如果 URL 列表没有变化且没有强制重新加载，跳过更新
    // 这是关键：避免在用户操作时触发不必要的更新
    if (!urlsChanged && !forceReloadChanged) {
      // 即使跳过更新，也要确保所有对象都可见（防止之前的问题残留）
      const allObjects = canvas.getObjects()
      allObjects.forEach(obj => {
        if (obj && obj.visible === false) {
          obj.set('visible', true)
        }
      })
      return
    }
    
    
    // 更新 ref
    if (urlsChanged) {
      prevImageUrlsKeyRef.current = currentUrlsKey
      prevImageUrlsArrayRef.current = [...imageUrls] // 保存数组的副本
    }
    if (forceReloadChanged) {
      prevForceReloadImagesRef.current = forceReloadImages
    }

    if (imageUrls.length === 0) {
      // 只有在之前有图片的情况下才清空画布
      if (Object.keys(loadedImagesRef.current).length > 0) {
        canvas.clear()
        loadedImagesRef.current = {}
        positionedPiecesRef.current = {}
      }
      return
    }

    // 使用标志来防止异步操作在组件卸载或依赖变化后继续执行
    let isCancelled = false

    // 获取当前已加载的图片ID集合
    const currentImageIds = Object.keys(loadedImagesRef.current)
    const newImageIds = imageUrls // URL 就是 imageId

    // 找出需要删除的图片（在画布上但不在新列表中）
    // 重要：只有在 URL 列表真正变化时才删除，避免在用户操作时误删
    const toRemove = currentImageIds.filter(id => !newImageIds.includes(id))

    // 删除不再需要的图片
    if (toRemove.length > 0) {
      toRemove.forEach(imageId => {
        const loadedImg = loadedImagesRef.current[imageId]
        if (loadedImg && loadedImg.fabricObject) {
          canvas.remove(loadedImg.fabricObject)
        }
        delete loadedImagesRef.current[imageId]
        // 注意：不删除 positionedPiecesRef，以便将来重新添加时恢复位置
      })
      
      // 删除后确保剩余对象都可见
      const remainingObjects = canvas.getObjects()
      remainingObjects.forEach(obj => {
        if (obj && obj.visible === false) {
          obj.set('visible', true)
        }
      })
    }

    // 生成所有拼图块数据（提前生成，避免重复声明）
    const allPieces = generatePiecesFromImages()

    // 找出需要添加的图片（在新列表中但不在画布上）
    const toAdd = newImageIds.filter(id => !currentImageIds.includes(id))

    // 更新所有现有图片的 sortIndex 和 pieceData.imageIndex
    // 这确保当图片顺序改变时，imageIndex 也会更新，从而触发正确的重新排列
    currentImageIds.forEach(imageId => {
      const piece = allPieces.find(p => p.imageId === imageId)
      if (piece) {
        const loadedImg = loadedImagesRef.current[imageId]
        if (loadedImg && loadedImg.fabricObject) {
          // 更新 sortIndex（用于层级排序）
          loadedImg.fabricObject.set('sortIndex', piece.imageIndex)
          
          // 更新 pieceData.imageIndex（用于自动排列时的排序）
          const pieceData = loadedImg.fabricObject.get('pieceData')
          if (pieceData) {
            loadedImg.fabricObject.set('pieceData', {
              ...pieceData,
              imageIndex: piece.imageIndex, // 更新为新的索引
            })
          }
          
          // 确保对象可见
          if (loadedImg.fabricObject.visible === false) {
            loadedImg.fabricObject.set('visible', true)
          }
        }
      }
    })

    // 如果只是顺序改变了（URL 列表相同但顺序不同，且没有添加或删除），需要重新调整层级
    // 检查是否只是顺序改变：URL 集合相同但顺序不同
    const prevUrlsSet = new Set(prevUrls)
    const currentUrlsSet = new Set(imageUrls)
    const isOnlyOrderChanged = 
      urlsChanged && 
      toRemove.length === 0 && 
      toAdd.length === 0 && 
      imageUrls.length > 0 &&
      prevUrls.length === imageUrls.length &&
      prevUrlsSet.size === currentUrlsSet.size &&
      [...prevUrlsSet].every(url => currentUrlsSet.has(url))
    
    if (isOnlyOrderChanged) {
      // 按照新的顺序调整所有对象的层级：索引越小的图片，显示层级越高（显示在前面）
      // 按照新顺序对所有对象进行排序
      const sortedObjects = imageUrls
        .map(url => {
          const loadedImg = loadedImagesRef.current[url]
          return loadedImg?.fabricObject || null
        })
        .filter(obj => obj !== null)
      
      // 按照新顺序调整层级：从后往前，依次将对象移到前面
      // 这样索引小的对象会在前面（上层）
      // 注意：在 Fabric.js 中，应该使用 canvas.bringObjectToFront(obj) 或 obj.bringToFront()
      sortedObjects.forEach((obj) => {
        if (obj && canvas.getObjects().includes(obj)) {
          canvas.bringObjectToFront(obj)
        }
      })
      
      // 渲染画布以反映层级变化
      canvas.renderAll()
    }

    // 如果没有新图片需要添加，检查是否需要触发自动排列（顺序改变的情况）
    if (toAdd.length === 0) {
      // 如果只是顺序改变了，且启用了自动排列，需要触发重新排列
      // 因为 imageIndex 已经更新了，需要重新排列以反映新的顺序
      if (arrangeImagesInGrid && isOnlyOrderChanged) {
        setTimeout(() => {
          if (!isCancelled && canvas) {
            arrangeImagesInGrid(canvas, getCanvasSize, positionedPiecesRef, loadedImagesRef, null)
          }
        }, 150)
      }
      return
    }

    // 生成需要添加的拼图块数据
    const piecesToAdd = allPieces.filter(piece => toAdd.includes(piece.imageId))

    // 先检查并记录已存在的对象
    const existingObjectsMap = new Map()
    canvas.getObjects().forEach(obj => {
      const pieceData = obj.get('pieceData')
      if (pieceData && pieceData.imageId) {
        existingObjectsMap.set(pieceData.imageId, obj)
      }
    })
    
    // 遍历需要添加的拼图块，创建视觉元素
    const addPromises = piecesToAdd.map((piece) => {
      // 检查画布上是否已经存在这个图片对象（通过 imageId 判断）
      const existingObj = existingObjectsMap.get(piece.imageId)
      
      if (existingObj) {
        return Promise.resolve(existingObj)
      }
      
      return fabric.FabricImage.fromURL(piece.imageUrl, { crossOrigin: "anonymous" })
        .then((fabricImg) => {
          // 检查是否已取消，防止添加过期的图片
          if (isCancelled) return null

          if (fabricImg && fabricImg.getElement()) {
            // 关键修复：根据文档，Canvas 的物理分辨率必须等于或大于原图分辨率
            // 在加载图片时，检查图片的原始尺寸，如果大于 Canvas 的物理分辨率，动态调整 Canvas 尺寸
            const imgElement = fabricImg.getElement()
            const originalWidth = imgElement ? (imgElement.naturalWidth || imgElement.width || fabricImg.width) : fabricImg.width
            const originalHeight = imgElement ? (imgElement.naturalHeight || imgElement.height || fabricImg.height) : fabricImg.height
            
            // 关键修复：立即强制设置图片的 width/height 为原图尺寸，防止 Fabric.js 自动调整为 Canvas 尺寸
            // 这必须在任何其他操作之前完成
            if (fabricImg.width !== originalWidth || fabricImg.height !== originalHeight) {
              // 直接赋值，不使用 set()，确保不被其他逻辑影响
              fabricImg.width = originalWidth
              fabricImg.height = originalHeight
              fabricImg.scaleX = 1
              fabricImg.scaleY = 1
              fabricImg.setCoords()
            }
            
            // 注意：画布尺寸应该根据屏幕计算，而不是根据图片大小
            // 画布的物理分辨率和 CSS 显示尺寸都应该由 useCanvas 和 useCanvasSizeManager 管理
            // 这里不再根据图片大小调整画布尺寸
            
            setupPuzzlePiece({
              fabricObj: fabricImg,
              piece,
              canvas,
              previewMode,
              getCanvasSize,
              onImageDoubleClick,
              positionedPiecesRef,
              loadedImagesRef,
              unrestrictedRatio,
            })
            return fabricImg
          }
          return null
        })
        .catch((err) => {
          console.error("Failed to load image:", err)
          return null
        })
    })

    // 等待所有图片加载完成后，确保所有对象都可见
    Promise.all(addPromises).then(() => {
      if (isCancelled) return
      
      // 使用 requestAnimationFrame 确保在渲染完成后执行
      requestAnimationFrame(() => {
        if (isCancelled) return
        
        const allObjects = canvas.getObjects()
        if (allObjects.length === 0) return
        
        // 确保所有对象都可见
        allObjects.forEach(obj => {
          if (obj && obj.visible === false) {
            obj.set('visible', true)
          }
        })
        
        // 如果启用了自动排列，无论图片列表如何变化（添加、删除、顺序变化），都重新排列
        // 确保按照图片索引从小到大排列
        if (arrangeImagesInGrid && (toAdd.length > 0 || toRemove.length > 0 || urlsChanged)) {
          // 延迟一下，确保所有图片都已正确渲染
          setTimeout(() => {
            if (!isCancelled && canvas) {
              arrangeImagesInGrid(canvas, getCanvasSize, positionedPiecesRef, loadedImagesRef, null)
            }
          }, 100)
        } else {
          // 如果没有启用自动排列
          // 注意：在固定比例模式下，不应该触发 object:added 事件，避免画布"动一下"
          // Fabric.js 会自动处理渲染，不需要手动调用 renderAll
          // 只在非限制比例模式下才需要更新画布尺寸
        }
        
        // 注意：Fabric.js 在添加对象时会自动调用 renderAll
        // 这里不需要手动调用，避免画布"动一下"
        // canvas.renderAll()
      })
    })

    // Cleanup function: 当依赖变化或组件卸载时，取消所有未完成的异步操作
    return () => {
      isCancelled = true
    }
  }, [
    // 只依赖真正会变化的值
    imageUrlsKey, // 使用字符串化的 key，更稳定
    forceReloadImages,
    // 注意：fabricCanvasRef, positionedPiecesRef, loadedImagesRef 是 ref，引用不会变化
    // previewMode, arrangeImagesInGrid 等如果变化，会在 useEffect 内部通过比较逻辑处理
    // 不将它们作为依赖，避免不必要的重复触发
  ])

  /**
   * 更新图片的方法
   */
  const updateImage = useCallback((imageIndex, oldImageUrl, newImageUrl, cropInfo) => {
    const canvas = fabricCanvasRef?.current
    if (!canvas) {
      console.error("canvas 不存在")
      return
    }

    // 使用传入的 oldImageUrl（更可靠，因为可能已经被裁剪过）
    if (!oldImageUrl) {
      console.error("oldImageUrl 参数为空, imageIndex:", imageIndex)
      return
    }

    // ⭐ 关键修复：立即更新 loadedImagesRef 的 key，防止 useEffect 误判为新图片
    // 这样即使 images prop 变化触发 useEffect，也不会重复加载
    const oldLoadedInfo = loadedImagesRef.current[oldImageUrl]
    if (oldLoadedInfo) {
      // 先占位新 URL，防止被 useEffect 当作"新图片"加载
      loadedImagesRef.current[newImageUrl] = {
        ...oldLoadedInfo,
        fabricObject: null, // 临时设为 null，后面会更新
      }
      delete loadedImagesRef.current[oldImageUrl]
    }

    // 查找画布上对应的对象
    const objects = canvas.getObjects()
    const targetObj = objects.find(obj => {
      const pieceData = obj.get("pieceData")
      return pieceData && pieceData.imageId === oldImageUrl
    })

    if (!targetObj) {
      console.warn("未找到要更新的图片对象, oldImageUrl:", oldImageUrl)
      return
    }

    const savedState = {
      left: targetObj.left,
      top: targetObj.top,
      angle: targetObj.angle || 0,
      originalWidth: targetObj.get("originalWidth"),
      originalHeight: targetObj.get("originalHeight"),
      displayWidth: typeof targetObj.getScaledWidth === 'function' ? targetObj.getScaledWidth() : (targetObj.width * (targetObj.scaleX || 1)),
      displayHeight: typeof targetObj.getScaledHeight === 'function' ? targetObj.getScaledHeight() : (targetObj.height * (targetObj.scaleY || 1)),
    }

    const pieceData = targetObj.get("pieceData")

    // 加载新图片
    fabric.FabricImage.fromURL(newImageUrl, { crossOrigin: "anonymous" })
      .then((newImg) => {
        if (!newImg) {
          console.error("新图片加载失败")
          return
        }

        // 获取图片元素的原始像素尺寸
        const imgElement = newImg.getElement()
        const originalWidth = imgElement ? (imgElement.naturalWidth || imgElement.width || newImg.width) : newImg.width
        const originalHeight = imgElement ? (imgElement.naturalHeight || imgElement.height || newImg.height) : newImg.height

        // 设置原始尺寸信息
        newImg.set({
          originalWidth: originalWidth,
          originalHeight: originalHeight,
        })

        let newScaleX, newScaleY
        const oldDisplayWidth = savedState.displayWidth
        const oldDisplayHeight = savedState.displayHeight
        
        if (originalWidth > 0 && originalHeight > 0) {
          // 如果有裁剪信息，按照裁剪后的实际比例显示，但保持合适的显示大小
          if (cropInfo && cropInfo.originalWidth && cropInfo.originalHeight) {
            // 裁剪后的实际宽高比
            const croppedAspectRatio = cropInfo.originalWidth / cropInfo.originalHeight
            
            // 计算裁剪前的显示面积（用于确定合适的显示大小）
            const oldDisplayArea = oldDisplayWidth * oldDisplayHeight
            
            // 根据裁剪后的宽高比和裁剪前的显示面积，计算新的显示尺寸
            // 保持裁剪后的比例，但显示大小基于裁剪前的面积
            let newDisplayWidth, newDisplayHeight
            if (croppedAspectRatio >= 1) {
              // 横向或正方形：以宽度为准
              newDisplayWidth = Math.sqrt(oldDisplayArea * croppedAspectRatio)
              newDisplayHeight = newDisplayWidth / croppedAspectRatio
            } else {
              // 纵向：以高度为准
              newDisplayHeight = Math.sqrt(oldDisplayArea / croppedAspectRatio)
              newDisplayWidth = newDisplayHeight * croppedAspectRatio
            }
            
            // 根据新的显示尺寸和原始图片尺寸计算缩放比例
            newScaleX = newDisplayWidth / originalWidth
            newScaleY = newDisplayHeight / originalHeight
          } else {
            // ⭐ 关键修复：没有裁剪信息时（如应用滤镜），保持原有的显示尺寸
            // 根据旧图片的显示尺寸和新图片的原始尺寸，计算新的缩放比例
            // 这样可以确保切换滤镜时图片的显示大小和位置完全不变
            newScaleX = oldDisplayWidth / originalWidth
            newScaleY = oldDisplayHeight / originalHeight
          }
        } else {
          // 如果无法获取原始尺寸，回退到保持原有的缩放比例
          newScaleX = (targetObj.scaleX || 1)
          newScaleY = (targetObj.scaleY || 1)
        }

        // 设置与原对象相同的属性
        newImg.set({
          left: savedState.left,
          top: savedState.top,
          scaleX: newScaleX,
          scaleY: newScaleY,
          angle: savedState.angle,
          selectable: true,
          hasControls: true,
          hasBorders: true,
          lockUniScaling: false,
          lockScalingFlip: true,
          lockRotation: false,
          cornerSize: 10,
          transparentCorners: false,
          cornerColor: "#3b82f6",
          borderColor: "#3b82f6",
          borderScaleFactor: 2,
          objectCaching: false,
          filtering: "bilinear",
          noScaleCache: true,
          imageSmoothingEnabled: true,
          imageSmoothingQuality: "high",
          cornerStyle: "circle",
          shadow: new fabric.Shadow({
            color: "rgba(0,0,0,0.2)",
            blur: 8,
            offsetX: 2,
            offsetY: 2,
          }),
        })

        // 更新 pieceData，使用新的 imageId，但保持 imageIndex
        newImg.set("pieceData", {
          ...pieceData,
          imageId: newImageUrl,
          imageUrl: newImageUrl,
          imageIndex: imageIndex, // 保持原始索引，这样裁剪后还能再次双击
        })

        // 添加双击事件监听（与 setupPuzzlePiece 中一样）
        newImg.set("_lastClickTime", 0)
        newImg.on("mousedown", () => {
          const currentTime = new Date().getTime()
          const lastTime = newImg.get("_lastClickTime") || 0
          const timeDiff = currentTime - lastTime

          if (timeDiff < 300 && timeDiff > 0) {
            if (onImageDoubleClick) {
              const pieceData = newImg.get("pieceData")
              if (pieceData && pieceData.imageIndex !== undefined) {
                onImageDoubleClick(newImageUrl, pieceData.imageIndex)
              }
            }
            newImg.set("_lastClickTime", 0)
          } else {
            newImg.set("_lastClickTime", currentTime)
          }
        })

        // 移除旧对象
        canvas.remove(targetObj)

        // 添加新对象
        canvas.add(newImg)

        // 更新 loadedImagesRef（之前已经创建了占位，现在更新 fabricObject）
        loadedImagesRef.current[newImageUrl] = {
          fabricObject: newImg,
          left: savedState.left,
          top: savedState.top,
        }

        // 更新 positionedPiecesRef
        if (positionedPiecesRef.current[oldImageUrl]) {
          positionedPiecesRef.current[newImageUrl] = {
            ...positionedPiecesRef.current[oldImageUrl],
          }
          delete positionedPiecesRef.current[oldImageUrl]
        }

        canvas.renderAll()
      })
      .catch((err) => {
        console.error("加载新图片失败:", err)
      })
  }, [fabricCanvasRef, onImageDoubleClick, loadedImagesRef, positionedPiecesRef])

  return { updateImage }
}

