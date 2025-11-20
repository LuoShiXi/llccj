import { useState, useCallback } from "react"

/**
 * 画布尺寸管理 Hook
 * @param {number} maxImages - 最大图片数量
 * @returns {Object} { aspectRatio, setAspectRatio, getCanvasSize, aspectRatioOptions }
 */
export function useCanvasSize(maxImages = 20) {
  // 支持的宽高比选项
  const aspectRatioOptions = [
    { value: "1:1", label: "1:1 正方形" },
    { value: "16:9", label: "16:9 横屏" },
    { value: "9:16", label: "9:16 竖屏" },
    { value: "4:3", label: "4:3 标准" },
  ]

  const [aspectRatio, setAspectRatio] = useState("1:1")

  /**
   * 根据当前比例计算画布尺寸
   * 
   * 核心原则：
   * 1. 计算真实可用空间（扣除所有UI元素的实际高度）
   * 2. 根据选定的宽高比，在可用空间内计算最大画布尺寸
   * 3. 确保画布完全适配可用空间，不会超出或产生滚动条
   * 
   * 算法：
   * - 对于每个比例，先假设一个维度填满可用空间
   * - 然后根据比例计算另一个维度
   * - 如果另一个维度超出可用空间，则反向计算
   */
  const getCanvasSize = useCallback((ratio) => {
    // 使用传入的 ratio 参数，如果没有则使用 state 中的 aspectRatio
    const currentRatio = ratio || aspectRatio
    
    // 检测设备类型
    const isMobile = window.innerWidth < 1024
    
    // 计算真实可用空间
    // 重要：工具栏和图片库都是 fixed/absolute 定位，悬浮在画布上方
    // 由于悬浮元素可以部分覆盖画布边缘（半透明背景），我们可以更激进地利用空间
    // 只保留最小安全边距，让画布尽可能接近边界
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    
    // 边距设置：确保画布与页面边界保持10px间距
    const minMargin = 10 // 最小边距（左右各10px，上下各10px）
    
    // 水平方向：预留左右边距
    const horizontalPadding = minMargin * 2 // 左右各10px
    
    // 垂直方向：预留上下边距 + 悬浮元素空间
    // 桌面端顶部：10px边距 + 工具栏空间（top-4=16px + 工具栏高度约45px = 61px）
    // 移动端顶部：只需要10px边距（工具栏在右侧）
    // 底部：10px边距（悬浮元素可以部分覆盖，但保留最小边距）
    const topReserved = isMobile ? minMargin : (minMargin + 61) // 移动端只需边距，桌面端需要边距+工具栏
    const bottomReserved = minMargin // 底部保留最小边距
    
    // 计算真实可用空间（已经减去了边距）
    const availableWidth = viewportWidth - horizontalPadding
    const availableHeight = viewportHeight - topReserved - bottomReserved
    
    // 确保最小尺寸（防止异常情况）
    const minSize = 200
    const finalAvailableWidth = Math.max(availableWidth, minSize)
    const finalAvailableHeight = Math.max(availableHeight, minSize)
    
    // 解析宽高比
    let ratioW, ratioH
    switch (currentRatio) {
      case "1:1":
        ratioW = 1
        ratioH = 1
        break
      case "16:9":
        ratioW = 16
        ratioH = 9
        break
      case "9:16":
        ratioW = 9
        ratioH = 16
        break
      case "4:3":
        ratioW = 4
        ratioH = 3
        break
      default:
        ratioW = 1
        ratioH = 1
    }
    
    // 计算画布尺寸：在可用空间内最大化，同时保持精确比例
    let canvasWidth, canvasHeight
    
    // 方法：分别按宽度和高度约束计算，取较小的那个
    // 按宽度约束计算
    const widthConstrainedWidth = finalAvailableWidth
    const widthConstrainedHeight = (finalAvailableWidth * ratioH) / ratioW
    
    // 按高度约束计算
    const heightConstrainedHeight = finalAvailableHeight
    const heightConstrainedWidth = (finalAvailableHeight * ratioW) / ratioH
    
    // 选择不超出任何约束的方案
    if (widthConstrainedHeight <= finalAvailableHeight) {
      // 按宽度约束的结果没有超出高度限制
      canvasWidth = widthConstrainedWidth
      canvasHeight = widthConstrainedHeight
    } else {
      // 按宽度约束的结果超出了高度限制，使用按高度约束的结果
      canvasWidth = heightConstrainedWidth
      canvasHeight = heightConstrainedHeight
    }
    
    // 取整，确保是整数像素
    canvasWidth = Math.floor(canvasWidth)
    canvasHeight = Math.floor(canvasHeight)
    
    // 最终验证：确保比例精确（允许1px的误差）
    const actualRatio = canvasWidth / canvasHeight
    const expectedRatio = ratioW / ratioH
    const ratioDiff = Math.abs(actualRatio - expectedRatio)
    
    if (ratioDiff > 0.01) {
      // 如果比例偏差过大，重新调整
      canvasHeight = Math.floor((canvasWidth * ratioH) / ratioW)
    }
    
    return { 
      width: canvasWidth, 
      height: canvasHeight,
      // 调试信息（可选）
      debug: {
        viewportWidth,
        viewportHeight,
        availableWidth: finalAvailableWidth,
        availableHeight: finalAvailableHeight,
        ratio: `${ratioW}:${ratioH}`,
        actualRatio: (canvasWidth / canvasHeight).toFixed(3),
        expectedRatio: expectedRatio.toFixed(3)
      }
    }
  }, [aspectRatio])

  return {
    aspectRatio,
    setAspectRatio,
    getCanvasSize,
    aspectRatioOptions,
  }
}
