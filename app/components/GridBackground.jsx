import React, { useEffect, useState } from "react"

/**
 * 网格背景层组件
 * @param {Object} props - 组件属性
 * @param {React.RefObject} props.gridBackgroundRef - 网格背景层的引用
 */
export default function GridBackground({ gridBackgroundRef }) {
  const [dimensions, setDimensions] = useState({ width: '100%', height: '100%' })

  // 监听父容器尺寸变化，确保网格背景与容器同步
  useEffect(() => {
    if (!gridBackgroundRef.current) return

    const element = gridBackgroundRef.current
    const parentContainer = element.parentElement // .puzzle-canvas-container
    
    if (!parentContainer) return

    // 确保定位属性正确
    element.style.position = 'absolute'
    element.style.top = '0'
    element.style.left = '0'
    element.style.zIndex = '10'

    // 使用 ResizeObserver 监听父容器尺寸变化
    const updateDimensions = () => {
      if (!parentContainer || !element) return
      
      // 获取父容器的实际尺寸
      const rect = parentContainer.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        // 使用实际像素值，确保与容器完全一致
        element.style.width = `${rect.width}px`
        element.style.height = `${rect.height}px`
        setDimensions({ width: `${rect.width}px`, height: `${rect.height}px` })
      }
    }

    // 立即更新一次
    updateDimensions()

    // 使用 ResizeObserver 监听容器尺寸变化
    let resizeObserver = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        requestAnimationFrame(updateDimensions)
      })
      resizeObserver.observe(parentContainer)
    }

    // 也监听 CSS 变量变化（作为后备）
    const checkCSSVars = () => {
      const width = getComputedStyle(parentContainer).getPropertyValue('--canvas-width')
      const height = getComputedStyle(parentContainer).getPropertyValue('--canvas-height')
      if (width && height && width !== '100%' && height !== '100%') {
        element.style.width = width
        element.style.height = height
        setDimensions({ width, height })
      }
    }

    // 定期检查 CSS 变量（作为后备）
    const intervalId = setInterval(checkCSSVars, 100)

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
      clearInterval(intervalId)
    }
  }, [gridBackgroundRef])

  return (
    <div 
      ref={gridBackgroundRef}
      className="grid-background-layer absolute pointer-events-none"
      style={{
        top: 0,
        left: 0,
        width: dimensions.width,
        height: dimensions.height,
        zIndex: 10,
        position: 'absolute',
        backgroundImage: `linear-gradient(45deg, #f0f0f0 25%, transparent 25%),
             linear-gradient(-45deg, #f0f0f0 25%, transparent 25%),
             linear-gradient(45deg, transparent 75%, #f0f0f0 75%),
             linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)`,
        backgroundColor: '#ffffff',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        transition: 'background-color 0.3s ease, background-image 0.3s ease',
      }}
    />
  )
}

