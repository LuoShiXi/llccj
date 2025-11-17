import { useEffect, useCallback, useRef } from "react"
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
}) {
  // 使用 ref 保存上一次的图片 URL 列表和 forceReloadImages，用于深度比较
  const prevImageUrlsRef = useRef([])
  const prevForceReloadImagesRef = useRef(forceReloadImages)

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

    // 调试：记录 useEffect 触发
    console.log('[useImageManagement] useEffect triggered', {
      imagesLength: images?.length,
      canvasObjectsCount: canvas.getObjects().length,
      loadedImagesCount: Object.keys(loadedImagesRef.current).length,
    })

    // 提取图片 URL（处理可能是字符串或对象的数组）
    const imageUrls = images.map(img => {
      if (typeof img === "string") {
        return img
      } else if (img && typeof img === "object") {
        return img.url || img.src || ""
      }
      return ""
    }).filter(url => url) // 过滤掉空字符串

    // 深度比较：如果 URL 列表没有变化且没有强制重新加载，跳过更新
    const prevUrls = prevImageUrlsRef.current
    const prevForceReload = prevForceReloadImagesRef.current
    
    // 更严格的比较：先比较长度，再逐个比较 URL
    const urlsChanged = prevUrls.length !== imageUrls.length || 
                        !prevUrls.every((url, index) => url === imageUrls[index]) ||
                        !imageUrls.every((url, index) => url === prevUrls[index])
    const forceReloadChanged = forceReloadImages !== prevForceReload
    
    // 额外检查：如果画布上已经有对象，且 URL 列表相同，绝对不要删除
    const hasCanvasObjects = canvas.getObjects().length > 0
    const urlsAreSame = !urlsChanged && !forceReloadChanged
    
    // 如果 URL 列表没有变化且没有强制重新加载，跳过更新
    // 这是关键：避免在用户操作时触发不必要的更新
    if (urlsAreSame) {
      // 即使跳过更新，也要确保所有对象都可见（防止之前的问题残留）
      const allObjects = canvas.getObjects()
      allObjects.forEach(obj => {
        if (obj && obj.visible === false) {
          obj.set('visible', true)
        }
      })
      // 调试：记录跳过更新的情况
      console.log('[useImageManagement] 跳过更新（URL 列表未变化）', {
        hasCanvasObjects,
        canvasObjectsCount: allObjects.length,
      })
      return
    }
    
    // 调试：记录 URL 列表变化
    console.log('[useImageManagement] URL 列表变化', {
      prevUrls,
      imageUrls,
      urlsChanged,
      forceReloadChanged,
    })
    
    // 更新 ref
    if (urlsChanged) {
      prevImageUrlsRef.current = imageUrls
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

    // 调试：记录删除操作
    if (toRemove.length > 0) {
      console.warn('[useImageManagement] 准备删除图片:', toRemove, {
        currentImageIds,
        newImageIds,
        urlsChanged,
        forceReloadChanged,
      })
    }

    // 删除不再需要的图片（只有在真正需要删除时才执行）
    // 添加额外的安全检查：确保对象确实不在新列表中，并且不是用户正在操作的对象
    if (toRemove.length > 0) {
      const activeObject = canvas.getActiveObject()
      const activeObjectId = activeObject?.get?.("pieceData")?.imageId
      
      // 获取所有画布上的对象，用于更严格的检查
      const allCanvasObjects = canvas.getObjects()
      const canvasObjectIds = new Set(
        allCanvasObjects
          .map(obj => obj.get?.("pieceData")?.imageId)
          .filter(Boolean)
      )
      
      toRemove.forEach(imageId => {
        // 如果这个对象是当前选中的对象，不要删除（可能是用户正在操作）
        if (imageId === activeObjectId) {
          console.warn("[useImageManagement] 跳过删除当前选中的对象:", imageId)
          return
        }
        
        // 如果这个对象还在画布上，说明可能是误判，不要删除
        if (canvasObjectIds.has(imageId)) {
          console.warn("[useImageManagement] 跳过删除：对象仍在画布上:", imageId)
          return
        }
        
        const loadedImg = loadedImagesRef.current[imageId]
        if (loadedImg && loadedImg.fabricObject) {
          // 确保对象还在画布上再删除
          const objects = canvas.getObjects()
          if (objects.includes(loadedImg.fabricObject)) {
            // 再次检查：如果对象是当前选中的，不要删除
            if (loadedImg.fabricObject === activeObject) {
              console.warn("[useImageManagement] 跳过删除当前选中的对象（通过引用）:", imageId)
              return
            }
            // 如果对象还在画布上，说明可能是误判，不要删除
            console.warn("[useImageManagement] 跳过删除：对象仍在画布上（通过引用）:", imageId)
            return
          }
          // 只有在对象确实不在画布上时才删除
          console.log("[useImageManagement] 删除对象:", imageId)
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

    // 更新所有现有图片的 sortIndex
    // 注意：不在这里调整层级，避免在用户操作时触发导致图片消失
    currentImageIds.forEach(imageId => {
      const piece = allPieces.find(p => p.imageId === imageId)
      if (piece) {
        const loadedImg = loadedImagesRef.current[imageId]
        if (loadedImg && loadedImg.fabricObject) {
          loadedImg.fabricObject.set('sortIndex', piece.imageIndex)
          // 确保对象可见
          if (loadedImg.fabricObject.visible === false) {
            loadedImg.fabricObject.set('visible', true)
          }
        }
      }
    })

    // 如果没有新图片需要添加，直接返回
    if (toAdd.length === 0) {
      return
    }

    // 生成需要添加的拼图块数据
    const piecesToAdd = allPieces.filter(piece => toAdd.includes(piece.imageId))

    // 遍历需要添加的拼图块，创建视觉元素
    const addPromises = piecesToAdd.map((piece) => {
      return fabric.FabricImage.fromURL(piece.imageUrl, { crossOrigin: "anonymous" })
        .then((fabricImg) => {
          // 检查是否已取消，防止添加过期的图片
          if (isCancelled) return null

          if (fabricImg && fabricImg.getElement()) {
            setupPuzzlePiece({
              fabricObj: fabricImg,
              piece,
              canvas,
              previewMode,
              getCanvasSize,
              onImageDoubleClick,
              positionedPiecesRef,
              loadedImagesRef,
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
        
        // 只渲染，不调整层级，避免导致图片消失
        canvas.renderAll()
      })
    })

    // Cleanup function: 当依赖变化或组件卸载时，取消所有未完成的异步操作
    return () => {
      isCancelled = true
    }
  }, [
    fabricCanvasRef, 
    images, // 只依赖 images 数组本身
    forceReloadImages,
    // 注意：不将 generatePiecesFromImages, getCanvasSize, onImageDoubleClick 等函数作为依赖
    // 因为这些函数可能在每次渲染时都创建新的引用，导致 useEffect 频繁触发
    // 我们只在 useEffect 内部调用这些函数，通过其他方式确保它们是最新的
    previewMode,
    // positionedPiecesRef 和 loadedImagesRef 是 ref，引用不会变化，但为了完整性还是包含
    positionedPiecesRef,
    loadedImagesRef,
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

    // 保存当前对象的变换信息和其他属性
    const savedState = {
      left: targetObj.left,
      top: targetObj.top,
      scaleX: targetObj.scaleX,
      scaleY: targetObj.scaleY,
      angle: targetObj.angle || 0,
      originalWidth: targetObj.get("originalWidth"),
      originalHeight: targetObj.get("originalHeight"),
    }

    const pieceData = targetObj.get("pieceData")

    // 加载新图片
    fabric.FabricImage.fromURL(newImageUrl, { crossOrigin: "anonymous" })
      .then((newImg) => {
        if (!newImg) {
          console.error("新图片加载失败")
          return
        }

        // 设置原始尺寸信息
        newImg.set({
          originalWidth: newImg.width,
          originalHeight: newImg.height,
        })

        // 计算新的缩放比例以保持与原对象相同的显示尺寸
        let newScaleX, newScaleY

        if (cropInfo && cropInfo.displayWidth && cropInfo.displayHeight) {
          // 如果有裁剪信息，使用裁剪前的显示尺寸
          newScaleX = cropInfo.displayWidth / newImg.width
          newScaleY = cropInfo.displayHeight / newImg.height
        } else {
          // 否则保持原缩放比例
          newScaleX = savedState.scaleX
          newScaleY = savedState.scaleY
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

