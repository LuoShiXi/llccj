import { useState, useEffect } from "react"

/**
 * 画布位置计算 Hook
 * @param {Object} params - 参数对象
 * @param {React.RefObject} params.canvasContainerRef - 画布容器引用
 * @param {boolean} params.isMobile - 是否为移动端
 * @param {string} params.aspectRatio - 画布比例
 * @returns {Object} { toolbarLeft, imageActionLeft, imageActionLeftMobile, imageLibraryLeft, imageLibraryLeftMobile, canvasWidth }
 */
export function useCanvasPosition({
  canvasContainerRef,
  isMobile,
  aspectRatio,
}) {
  const [toolbarLeft, setToolbarLeft] = useState(0)
  const [imageActionLeft, setImageActionLeft] = useState(0)
  const [imageActionLeftMobile, setImageActionLeftMobile] = useState(0)
  const [imageLibraryLeft, setImageLibraryLeft] = useState(0)
  const [imageLibraryLeftMobile, setImageLibraryLeftMobile] = useState(0)
  const [canvasWidth, setCanvasWidth] = useState(0)

  // 计算画布容器的位置，用于定位操作区域（桌面端）
  useEffect(() => {
    if (isMobile) return // 移动端有单独的计算逻辑
    
    const updateCanvasPosition = () => {
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      const container = canvasContainerRef.current
      if (canvasContainer && container) {
        const canvasRect = canvasContainer.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()
        
        // 计算画布右侧相对于容器的位置（从容器左边界到画布右边界）
        const canvasRightInContainer = canvasRect.right - containerRect.left
        // 计算画布左侧相对于容器的位置（从容器左边界到画布左边界）
        const canvasLeftInContainer = canvasRect.left - containerRect.left
        
        // 计算画布相对于外层容器（图片库的父容器）的位置
        const outerContainer = container.closest('.flex.flex-col.overflow-hidden.relative')
        let canvasLeftInOuterContainer = canvasLeftInContainer
        if (outerContainer) {
          const outerRect = outerContainer.getBoundingClientRect()
          canvasLeftInOuterContainer = canvasRect.left - outerRect.left
        }
        
        // 操作面板与画布的间距
        const spacing = 16
        
        // 操作面板的左侧位置 = 画布右侧位置 + 间距
        const left = canvasRightInContainer + spacing
        
        // 检查是否有足够空间（操作面板宽度约280px）
        const toolbarWidth = 280
        const containerWidth = containerRect.width
        const availableSpace = containerWidth - left
        
        if (availableSpace >= toolbarWidth) {
          // 空间足够，放在画布外侧
          setToolbarLeft(left)
        } else if (availableSpace >= 20) {
          // 空间不足但还有一点，紧贴画布右侧
          setToolbarLeft(canvasRightInContainer)
        } else {
          // 空间很小，覆盖在画布上（稍微向左偏移）
          setToolbarLeft(Math.max(0, canvasRightInContainer - toolbarWidth + 20))
        }
        
        // 图片操作按钮：按钮右侧对齐到画布左侧边界（类似右侧操作面板左侧对齐到画布右侧）
        const imageActionButtonWidth = 60 // 按钮宽度约60px
        // 按钮的左侧位置 = 画布左侧位置 - 间距 - 按钮宽度
        const imageActionLeft = canvasLeftInContainer - spacing - imageActionButtonWidth
        
        if (imageActionLeft >= 0) {
          // 空间足够，放在画布外侧
          setImageActionLeft(imageActionLeft)
        } else if (canvasLeftInContainer >= imageActionButtonWidth) {
          // 空间不足但还有一点，紧贴画布左侧（按钮右侧对齐画布左侧）
          setImageActionLeft(canvasLeftInContainer - imageActionButtonWidth)
        } else {
          // 空间很小，覆盖在画布上（稍微向右偏移）
          setImageActionLeft(Math.max(0, canvasLeftInContainer - imageActionButtonWidth + 20))
        }
        
        // 图片库：从画布左边界开始，留一点距离（8px）
        // 使用相对于外层容器的位置，因为图片库的定位是相对于外层容器的
        const imageLibrarySpacing = 8
        let imageLibraryLeft = canvasLeftInOuterContainer + imageLibrarySpacing
        
        // 9:16比例下，图片库可以适当放宽并在屏幕居中
        if (aspectRatio === "9:16" && outerContainer) {
          const outerContainerWidth = outerContainer.clientWidth
          const maxLibraryWidth = Math.min(canvasRect.width * 1.5, outerContainerWidth - 64) // 最大不超过画布宽度的1.5倍或容器宽度减去边距
          const libraryWidth = Math.max(canvasRect.width, maxLibraryWidth)
          // 居中计算：容器中心 - 图片库宽度的一半
          imageLibraryLeft = Math.max(0, (outerContainerWidth - libraryWidth) / 2)
        }
        
        setImageLibraryLeft(imageLibraryLeft)
        
        // 更新画布宽度，用于限制图片库宽度
        setCanvasWidth(canvasRect.width)
      }
    }
    
    // 初始计算（延迟一下确保 DOM 已渲染）
    const timer = setTimeout(updateCanvasPosition, 100)
    
    // 使用防抖优化更新频率，避免过于频繁的计算
    let rafId = null
    let lastUpdateTime = 0
    const throttledUpdate = () => {
      const now = Date.now()
      if (now - lastUpdateTime < 200) { // 限制最小更新间隔为 200ms
        if (rafId) cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(() => {
          if (Date.now() - lastUpdateTime >= 200) {
            updateCanvasPosition()
            lastUpdateTime = Date.now()
          }
        })
        return
      }
      updateCanvasPosition()
      lastUpdateTime = now
    }
    
    // 监听窗口大小变化和画布尺寸变化
    window.addEventListener('resize', throttledUpdate)
    const observer = new MutationObserver(throttledUpdate)
    const canvasContainer = document.querySelector('.puzzle-canvas-container')
    if (canvasContainer) {
      observer.observe(canvasContainer, {
        attributes: true,
        attributeFilter: ['style', 'class']
      })
    }
    
    // 使用 ResizeObserver 监听容器尺寸变化，替代定时器
    let resizeObserver = null
    const container = canvasContainerRef.current
    if (container && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(throttledUpdate)
      resizeObserver.observe(container)
    }
    
    // 作为后备，使用较长的间隔定期检查（仅在 ResizeObserver 不可用时）
    const fallbackInterval = setInterval(throttledUpdate, 500)
    
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', throttledUpdate)
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
      if (resizeObserver) resizeObserver.disconnect()
      clearInterval(fallbackInterval)
    }
  }, [isMobile, aspectRatio, canvasContainerRef])

  // 计算画布容器的位置，用于定位操作区域（移动端）
  useEffect(() => {
    if (!isMobile) return // 桌面端有单独的计算逻辑
    
    const updateCanvasPosition = () => {
      const canvasContainer = document.querySelector('.puzzle-canvas-container')
      // 移动端的父容器是画布区域的容器
      const parentContainer = canvasContainer?.closest('.flex.flex-col.overflow-hidden.relative')
      if (canvasContainer && parentContainer) {
        const canvasRect = canvasContainer.getBoundingClientRect()
        const parentRect = parentContainer.getBoundingClientRect()
        
        // 计算画布左侧相对于父容器的位置
        const canvasLeftInContainer = canvasRect.left - parentRect.left
        
        // 图片操作按钮：按钮右侧对齐到画布左侧边界
        const imageActionButtonWidth = 60 // 按钮宽度约60px
        const spacing = 8 // 移动端间距稍小
        // 按钮的左侧位置 = 画布左侧位置 - 间距 - 按钮宽度
        const imageActionLeft = canvasLeftInContainer - spacing - imageActionButtonWidth
        
        if (imageActionLeft >= 0) {
          // 空间足够，放在画布外侧
          setImageActionLeftMobile(imageActionLeft)
        } else if (canvasLeftInContainer >= imageActionButtonWidth) {
          // 空间不足但还有一点，紧贴画布左侧（按钮右侧对齐画布左侧）
          setImageActionLeftMobile(canvasLeftInContainer - imageActionButtonWidth)
        } else {
          // 空间很小，覆盖在画布上（稍微向右偏移）
          setImageActionLeftMobile(Math.max(0, canvasLeftInContainer - imageActionButtonWidth + 8))
        }
        
        // 图片库：从画布左边界开始，留一点距离（8px）
        const imageLibrarySpacing = 8
        const imageLibraryLeft = canvasLeftInContainer + imageLibrarySpacing
        setImageLibraryLeftMobile(imageLibraryLeft)
        
        // 更新画布宽度，用于限制图片库宽度
        setCanvasWidth(canvasRect.width)
      }
    }
    
    // 初始计算（延迟一下确保 DOM 已渲染）
    const timer = setTimeout(updateCanvasPosition, 100)
    
    // 监听窗口大小变化和画布尺寸变化
    window.addEventListener('resize', updateCanvasPosition)
    const observer = new MutationObserver(updateCanvasPosition)
    const canvasContainer = document.querySelector('.puzzle-canvas-container')
    if (canvasContainer) {
      observer.observe(canvasContainer, {
        attributes: true,
        attributeFilter: ['style', 'class']
      })
    }
    
    // 使用防抖优化更新频率
    let rafId = null
    let lastUpdateTime = 0
    const throttledUpdate = () => {
      const now = Date.now()
      if (now - lastUpdateTime < 200) {
        if (rafId) cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(() => {
          if (Date.now() - lastUpdateTime >= 200) {
            updateCanvasPosition()
            lastUpdateTime = Date.now()
          }
        })
        return
      }
      updateCanvasPosition()
      lastUpdateTime = now
    }
    
    // 使用 ResizeObserver 监听容器尺寸变化
    let resizeObserver = null
    // 获取父容器（移动端的父容器是画布区域的容器）
    const parentContainer = canvasContainer?.closest('.flex.flex-col.overflow-hidden.relative')
    if (parentContainer && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(throttledUpdate)
      resizeObserver.observe(parentContainer)
    }
    
    // 作为后备，使用较长的间隔定期检查
    const fallbackInterval = setInterval(throttledUpdate, 500)
    
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', throttledUpdate)
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
      if (resizeObserver) resizeObserver.disconnect()
      clearInterval(fallbackInterval)
    }
  }, [isMobile, canvasContainerRef])

  return {
    toolbarLeft,
    imageActionLeft,
    imageActionLeftMobile,
    imageLibraryLeft,
    imageLibraryLeftMobile,
    canvasWidth,
  }
}

