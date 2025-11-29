import { useCallback, useRef } from "react"

const SNAPSHOT_STORAGE_KEY = 'imageCollage_snapshot'

/**
 * 快照管理 Hook
 * @param {Object} params - 参数对象
 * @param {React.RefObject} params.puzzleCanvasRef - PuzzleCanvas 组件引用
 * @param {Array} params.images - 图片数组
 * @param {Array} params.selectedImageIds - 选中的图片ID数组
 * @param {string} params.backgroundColor - 背景颜色
 * @param {string} params.backgroundImage - 背景图片URL
 * @param {number} params.backgroundImageScale - 背景图片缩放比例
 * @param {number} params.backgroundImageOpacity - 背景图片透明度
 * @param {number} params.borderWidth - 边框大小
 * @param {string} params.borderColor - 边框颜色
 * @param {string} params.borderPosition - 边框位置
 * @param {string} params.aspectRatio - 画布比例
 * @param {boolean} params.unrestrictedRatio - 是否不限制比例
 * @param {number} params.exportResolution - 导出分辨率
 * @param {string} params.downloadMode - 下载方式
 * @param {boolean} params.magneticSnapEnabled - 磁性吸附开关
 * @param {number} params.magneticSnapDistance - 磁性吸附距离
 * @param {number} params.imageSpacing - 图片间距
 * @param {boolean} params.autoArrange - 自动排列开关
 * @param {number} params.columns - 自动排列时的列数
 * @param {number} params.rows - 自动排列时的行数
 * @returns {Object} { saveCanvasSnapshot, restoreCanvasSnapshot, resetPageState, isRestoringSnapshotRef }
 */
export function useSnapshot({
  puzzleCanvasRef,
  images,
  selectedImageIds,
  backgroundColor,
  backgroundImage,
  backgroundImageScale,
  backgroundImageOpacity,
  borderWidth,
  borderColor,
  borderPosition,
  aspectRatio,
  unrestrictedRatio,
  exportResolution,
  downloadMode,
  magneticSnapEnabled,
  magneticSnapDistance,
  imageSpacing,
  autoArrange,
  columns,
  rows,
  setImages,
  setSelectedImageIds,
  setBackgroundColor,
  setBackgroundImage,
  setBackgroundImageScale,
  setBackgroundImageOpacity,
  setBorderWidth,
  setBorderColor,
  setBorderPosition,
  setAspectRatio,
  setUnrestrictedRatio,
  setExportResolution,
  setDownloadMode,
  setMagneticSnapEnabled,
  setMagneticSnapDistance,
  setImageSpacing,
  setAutoArrange,
  setColumns,
  setRows,
}) {
  const isRestoringSnapshotRef = useRef(false)
  const canvasStateRef = useRef(null)
  const hasRestoredRef = useRef(false)

  // 验证 blob URL 是否有效的辅助函数
  const validateBlobUrl = useCallback((url) => {
    return new Promise((resolve) => {
      // 如果不是 blob URL，直接返回 true（认为有效）
      if (!url || !url.startsWith('blob:')) {
        resolve(true)
        return
      }
      
      // 尝试加载 blob URL 来验证是否有效
      const img = new Image()
      let resolved = false
      
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true
          resolve(false) // 超时认为失效
        }
      }, 2000) // 2秒超时
      
      img.onload = () => {
        if (!resolved) {
          resolved = true
          clearTimeout(timeout)
          resolve(true) // 加载成功，有效
        }
      }
      
      img.onerror = () => {
        if (!resolved) {
          resolved = true
          clearTimeout(timeout)
          resolve(false) // 加载失败，失效
        }
      }
      
      img.src = url
    })
  }, [])
  
  // 重置页面状态到初始值
  const resetPageState = useCallback(() => {
    // 清空图片
    setImages([])
    setSelectedImageIds([])
    
    // 重置背景设置
    setBackgroundColor("transparent")
    setBackgroundImage(null)
    setBackgroundImageScale(1.0)
    setBackgroundImageOpacity(1.0)
    
    // 重置边框设置
    setBorderWidth(0)
    setBorderColor('#d1d5db')
    setBorderPosition('canvas')
    
    // 重置画布比例
    setAspectRatio("1:1")
    setUnrestrictedRatio(false)
    
    // 重置其他设置
    setExportResolution(4)
    setDownloadMode('canvas')
    setMagneticSnapEnabled(true)
    setMagneticSnapDistance(10)
    setImageSpacing(0)
    setAutoArrange(false)
    setColumns(3)
    setRows(null)
    
    // 清空画布
    if (puzzleCanvasRef.current?.fabricCanvasRef?.current) {
      puzzleCanvasRef.current.fabricCanvasRef.current.clear()
    }
    
    // 清空快照
    try {
      localStorage.removeItem(SNAPSHOT_STORAGE_KEY)
    } catch (error) {
      console.warn('Failed to clear snapshot:', error)
    }
    
    console.warn('检测到快照中包含失效的 blob URL，已重置页面状态')
  }, [
    setImages,
    setSelectedImageIds,
    setBackgroundColor,
    setBackgroundImage,
    setBackgroundImageScale,
    setBackgroundImageOpacity,
    setBorderWidth,
    setBorderColor,
    setBorderPosition,
    setAspectRatio,
    setUnrestrictedRatio,
    setExportResolution,
    setDownloadMode,
    setMagneticSnapEnabled,
    setMagneticSnapDistance,
    setImageSpacing,
    setAutoArrange,
    setColumns,
    setRows,
    puzzleCanvasRef,
  ])
  
  // 保存画布状态到 localStorage
  const saveCanvasSnapshot = useCallback(() => {
    try {
      // 获取画布上图片的位置信息
      const canvasState = puzzleCanvasRef.current?.getCanvasState?.() || []
      
      // 构建快照数据
      const snapshot = {
        timestamp: Date.now(),
        images: images.map(img => ({
          id: img.id,
          url: img.url,
          name: img.name,
          pixelWidth: img.pixelWidth,
          pixelHeight: img.pixelHeight,
        })),
        selectedImageIds,
        canvasState, // 画布上图片的位置信息
        settings: {
          backgroundColor,
          backgroundImage,
          backgroundImageScale,
          backgroundImageOpacity,
          borderWidth,
          borderColor,
          borderPosition,
          aspectRatio,
          unrestrictedRatio,
          exportResolution,
          downloadMode,
          magneticSnapEnabled,
          magneticSnapDistance,
          imageSpacing,
          autoArrange,
          columns,
          rows,
        },
      }
      
      // 保存到 localStorage（只保留最近的快照）
      localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshot))
    } catch (error) {
      console.error('Failed to save canvas snapshot:', error)
    }
  }, [
    images,
    selectedImageIds,
    backgroundColor,
    backgroundImage,
    backgroundImageScale,
    backgroundImageOpacity,
    borderWidth,
    borderColor,
    borderPosition,
    aspectRatio,
    unrestrictedRatio,
    exportResolution,
    downloadMode,
    magneticSnapEnabled,
    magneticSnapDistance,
    imageSpacing,
    autoArrange,
    columns,
    rows,
    puzzleCanvasRef,
  ])
  
  // 从 localStorage 恢复画布状态
  const restoreCanvasSnapshot = useCallback(async () => {
    try {
      const snapshotStr = localStorage.getItem(SNAPSHOT_STORAGE_KEY)
      if (!snapshotStr) return false
      
      const snapshot = JSON.parse(snapshotStr)
      if (!snapshot || !snapshot.images || !Array.isArray(snapshot.images)) return false
      
      // 检查快照中是否有 blob URL
      const hasBlobUrls = snapshot.images.some(img => img.url && img.url.startsWith('blob:')) ||
                          (snapshot.settings?.backgroundImage && snapshot.settings.backgroundImage.startsWith('blob:'))
      
      if (hasBlobUrls) {
        // 顺序验证所有 blob URL，一旦检测到失效立即重置
        // 先验证图片 URL
        for (const img of snapshot.images) {
          if (img.url && img.url.startsWith('blob:')) {
            const isValid = await validateBlobUrl(img.url)
            if (!isValid) {
              // 检测到失效的 blob URL，立即重置页面状态
              resetPageState()
              return false
            }
          }
        }
        
        // 验证背景图片 URL
        if (snapshot.settings?.backgroundImage && snapshot.settings.backgroundImage.startsWith('blob:')) {
          const isValid = await validateBlobUrl(snapshot.settings.backgroundImage)
          if (!isValid) {
            // 检测到失效的 blob URL，立即重置页面状态
            resetPageState()
            return false
          }
        }
      }
      
      // 标记正在恢复快照，避免自动选中逻辑干扰
      isRestoringSnapshotRef.current = true
      
      // 先设置位置信息（在图片加载之前），这样图片加载时就能读取到正确位置
      if (snapshot.canvasState && Array.isArray(snapshot.canvasState)) {
        const restoredPositions = {}
        snapshot.canvasState.forEach((imageState) => {
          if (imageState.imageId) {
            restoredPositions[imageState.imageId] = {
              offsetX: imageState.offsetX,
              offsetY: imageState.offsetY,
              scaleX: imageState.scaleX !== undefined ? imageState.scaleX : 1,
              scaleY: imageState.scaleY !== undefined ? imageState.scaleY : 1,
              angle: imageState.angle || 0,
              opacity: imageState.opacity !== undefined ? imageState.opacity : 1,
              flipX: imageState.flipX || false,
              flipY: imageState.flipY || false,
              visible: imageState.visible !== undefined ? imageState.visible : true,
              originalWidth: imageState.originalWidth,
              originalHeight: imageState.originalHeight,
            }
          }
        })
        
        // 立即设置位置信息（如果画布已初始化）
        if (puzzleCanvasRef.current?.setPositionedPieces) {
          puzzleCanvasRef.current.setPositionedPieces(restoredPositions)
        } else {
          // 如果画布还没初始化，延迟设置
          const checkAndSet = () => {
            if (puzzleCanvasRef.current?.setPositionedPieces) {
              puzzleCanvasRef.current.setPositionedPieces(restoredPositions)
            } else {
              setTimeout(checkAndSet, 100)
            }
          }
          setTimeout(checkAndSet, 100)
        }
      }
      
      // 恢复图片列表
      setImages(snapshot.images)
      
      // 延迟恢复选中的图片，确保 images 已更新
      setTimeout(() => {
        // 恢复选中的图片
        if (snapshot.selectedImageIds && Array.isArray(snapshot.selectedImageIds)) {
          // 过滤掉不存在的图片ID（确保只恢复有效的选中状态）
          const validSelectedIds = snapshot.selectedImageIds.filter(id => 
            snapshot.images.some(img => img.id === id)
          )
          setSelectedImageIds(validSelectedIds)
        }
        // 恢复完成后，取消标记
        setTimeout(() => {
          isRestoringSnapshotRef.current = false
        }, 100)
      }, 50)
      
      // 恢复画布设置
      if (snapshot.settings) {
        const settings = snapshot.settings
        if (settings.backgroundColor !== undefined) setBackgroundColor(settings.backgroundColor)
        if (settings.backgroundImage !== undefined) setBackgroundImage(settings.backgroundImage)
        if (settings.backgroundImageScale !== undefined) setBackgroundImageScale(settings.backgroundImageScale)
        if (settings.backgroundImageOpacity !== undefined) setBackgroundImageOpacity(settings.backgroundImageOpacity)
        if (settings.borderWidth !== undefined) setBorderWidth(settings.borderWidth)
        if (settings.borderColor !== undefined) setBorderColor(settings.borderColor)
        if (settings.borderPosition !== undefined) setBorderPosition(settings.borderPosition)
        if (settings.aspectRatio !== undefined) setAspectRatio(settings.aspectRatio)
        if (settings.unrestrictedRatio !== undefined) setUnrestrictedRatio(settings.unrestrictedRatio)
        if (settings.exportResolution !== undefined) setExportResolution(settings.exportResolution)
        if (settings.downloadMode !== undefined) setDownloadMode(settings.downloadMode)
        if (settings.magneticSnapEnabled !== undefined) setMagneticSnapEnabled(settings.magneticSnapEnabled)
        if (settings.magneticSnapDistance !== undefined) setMagneticSnapDistance(settings.magneticSnapDistance)
        if (settings.imageSpacing !== undefined) setImageSpacing(settings.imageSpacing)
        if (settings.autoArrange !== undefined) setAutoArrange(settings.autoArrange)
        if (settings.columns !== undefined) setColumns(settings.columns)
        if (settings.rows !== undefined) setRows(settings.rows)
      }
      
      // 保存画布状态信息到 ref，等待画布初始化后恢复
      if (snapshot.canvasState && Array.isArray(snapshot.canvasState)) {
        canvasStateRef.current = snapshot.canvasState
        
        // 立即设置 positionedPiecesRef（在图片加载之前），这样图片加载时就能读取到正确位置
        // 将保存的状态转换为 positionedPiecesRef 格式
        const restoredPositions = {}
        snapshot.canvasState.forEach((imageState) => {
          if (imageState.imageId) {
            restoredPositions[imageState.imageId] = {
              offsetX: imageState.offsetX,
              offsetY: imageState.offsetY,
              scaleX: imageState.scaleX !== undefined ? imageState.scaleX : 1,
              scaleY: imageState.scaleY !== undefined ? imageState.scaleY : 1,
              angle: imageState.angle || 0,
              opacity: imageState.opacity !== undefined ? imageState.opacity : 1,
              flipX: imageState.flipX || false,
              flipY: imageState.flipY || false,
              visible: imageState.visible !== undefined ? imageState.visible : true,
              originalWidth: imageState.originalWidth,
              originalHeight: imageState.originalHeight,
            }
          }
        })
        
        // 如果画布已初始化，立即设置位置信息
        if (puzzleCanvasRef.current?.setPositionedPieces) {
          puzzleCanvasRef.current.setPositionedPieces(restoredPositions)
        } else {
          // 如果画布还没初始化，延迟设置
          const checkAndSet = () => {
            if (puzzleCanvasRef.current?.setPositionedPieces) {
              puzzleCanvasRef.current.setPositionedPieces(restoredPositions)
            } else {
              setTimeout(checkAndSet, 100)
            }
          }
          setTimeout(checkAndSet, 100)
        }
        
        // 重置恢复标记，允许恢复
        hasRestoredRef.current = false
      }
      
      return true
    } catch (error) {
      console.error('Failed to restore canvas snapshot:', error)
      // 如果恢复过程中出错，也重置页面状态
      resetPageState()
      return false
    }
  }, [
    validateBlobUrl,
    resetPageState,
    setImages,
    setSelectedImageIds,
    setBackgroundColor,
    setBackgroundImage,
    setBackgroundImageScale,
    setBackgroundImageOpacity,
    setBorderWidth,
    setBorderColor,
    setBorderPosition,
    setAspectRatio,
    setUnrestrictedRatio,
    setExportResolution,
    setDownloadMode,
    setMagneticSnapEnabled,
    setMagneticSnapDistance,
    setImageSpacing,
    setAutoArrange,
    setColumns,
    setRows,
    puzzleCanvasRef,
  ])

  return {
    saveCanvasSnapshot,
    restoreCanvasSnapshot,
    resetPageState,
    isRestoringSnapshotRef,
    canvasStateRef,
    hasRestoredRef,
  }
}

