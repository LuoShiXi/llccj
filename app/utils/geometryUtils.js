/**
 * 几何计算工具函数
 */

/**
 * 计算两个矩形之间的最小距离
 * @param {Object} rect1 - 第一个矩形的边界 {left, top, width, height}
 * @param {Object} rect2 - 第二个矩形的边界 {left, top, width, height}
 * @returns {number} 两个矩形之间的最小距离
 */
export function calculateMinDistance(rect1, rect2) {
  // 计算两个矩形的中心点
  const center1X = rect1.left + rect1.width / 2
  const center1Y = rect1.top + rect1.height / 2
  const center2X = rect2.left + rect2.width / 2
  const center2Y = rect2.top + rect2.height / 2

  // 计算两个矩形在x和y方向上的重叠情况
  const overlapX = Math.max(0, Math.min(rect1.left + rect1.width, rect2.left + rect2.width) - Math.max(rect1.left, rect2.left))
  const overlapY = Math.max(0, Math.min(rect1.top + rect1.height, rect2.top + rect2.height) - Math.max(rect1.top, rect2.top))

  if (overlapX > 0 && overlapY > 0) {
    // 如果重叠，距离为0
    return 0
  }

  // 计算最小距离
  let minDistance = Infinity

  // 检查各种情况
  if (overlapX > 0) {
    // 垂直方向有重叠，计算水平距离
    if (rect1.left + rect1.width < rect2.left) {
      minDistance = Math.min(minDistance, rect2.left - (rect1.left + rect1.width))
    } else if (rect2.left + rect2.width < rect1.left) {
      minDistance = Math.min(minDistance, rect1.left - (rect2.left + rect2.width))
    }
  } else if (overlapY > 0) {
    // 水平方向有重叠，计算垂直距离
    if (rect1.top + rect1.height < rect2.top) {
      minDistance = Math.min(minDistance, rect2.top - (rect1.top + rect1.height))
    } else if (rect2.top + rect2.height < rect1.top) {
      minDistance = Math.min(minDistance, rect1.top - (rect2.top + rect2.height))
    }
  } else {
    // 没有重叠，计算最近角点之间的距离
    const corners1 = [
      { x: rect1.left, y: rect1.top },
      { x: rect1.left + rect1.width, y: rect1.top },
      { x: rect1.left, y: rect1.top + rect1.height },
      { x: rect1.left + rect1.width, y: rect1.top + rect1.height }
    ]
    const corners2 = [
      { x: rect2.left, y: rect2.top },
      { x: rect2.left + rect2.width, y: rect2.top },
      { x: rect2.left, y: rect2.top + rect2.height },
      { x: rect2.left + rect2.width, y: rect2.top + rect2.height }
    ]

    for (const c1 of corners1) {
      for (const c2 of corners2) {
        const dist = Math.sqrt(Math.pow(c1.x - c2.x, 2) + Math.pow(c1.y - c2.y, 2))
        minDistance = Math.min(minDistance, dist)
      }
    }
  }

  return minDistance
}

