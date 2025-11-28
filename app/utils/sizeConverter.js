/**
 * 物理尺寸与像素转换工具
 */

/**
 * 将物理尺寸转换为像素
 * @param {number} physicalSize - 物理尺寸值
 * @param {string} unit - 单位：'cm' | 'inch'
 * @param {number} dpi - DPI（每英寸点数），默认300
 * @returns {number} 像素值
 */
export function physicalToPixels(physicalSize, unit = 'cm', dpi = 300) {
  if (!physicalSize || physicalSize <= 0) return 0
  
  if (unit === 'inch') {
    // 英寸转像素：英寸 × DPI
    return Math.round(physicalSize * dpi)
  } else if (unit === 'cm') {
    // 厘米转像素：厘米 × DPI / 2.54
    return Math.round(physicalSize * dpi / 2.54)
  }
  
  return 0
}

/**
 * 将像素转换为物理尺寸
 * @param {number} pixels - 像素值
 * @param {string} unit - 单位：'cm' | 'inch'
 * @param {number} dpi - DPI（每英寸点数），默认300
 * @returns {number} 物理尺寸值（保留2位小数）
 */
export function pixelsToPhysical(pixels, unit = 'cm', dpi = 300) {
  if (!pixels || pixels <= 0 || !dpi || dpi <= 0) return 0
  
  if (unit === 'inch') {
    // 像素转英寸：像素 / DPI
    return Math.round((pixels / dpi) * 100) / 100
  } else if (unit === 'cm') {
    // 像素转厘米：像素 × 2.54 / DPI
    return Math.round((pixels * 2.54 / dpi) * 100) / 100
  }
  
  return 0
}

/**
 * 格式化物理尺寸显示
 * @param {number} value - 物理尺寸值
 * @param {string} unit - 单位：'cm' | 'inch'
 * @returns {string} 格式化后的字符串
 */
export function formatPhysicalSize(value, unit = 'cm') {
  if (!value || value <= 0) return '0'
  
  // 如果是整数，不显示小数
  if (value === Math.floor(value)) {
    return String(value)
  }
  
  // 保留最多2位小数，去除末尾的0
  return value.toFixed(2).replace(/\.?0+$/, '')
}

