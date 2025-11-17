import { useRef, useEffect } from "react"

/**
 * 图片间距控制 Hook
 * @param {number} imageSpacing - 图片间距（0-20）
 * @returns {Object} { imageSpacingRef, applySpacingConstraint }
 */
export function useImageSpacing(imageSpacing = 0) {
  // 用 ref 存储图片间距参数
  const imageSpacingRef = useRef(imageSpacing)

  // 监听图片间距变化，更新 ref
  useEffect(() => {
    imageSpacingRef.current = imageSpacing
  }, [imageSpacing])

  /**
   * 应用图片间距约束
   * @param {fabric.Canvas} canvas - Fabric.js canvas 实例
   * @param {fabric.Object} obj - 正在移动的对象
   * @param {Object} dragStateRef - 拖动状态引用
   * @returns {Object|null} 约束后的位置 {left, top} 或 null（如果不需要约束）
   */
  const applySpacingConstraint = (canvas, obj, dragStateRef) => {
    const spacing = imageSpacingRef.current
    if (spacing <= 0) return null

    // 先更新坐标，确保边界框计算准确
    obj.setCoords()
    const currentBounds = obj.getBoundingRect()
    const objects = canvas.getObjects()
    
    // 保存之前的位置
    const prevX = dragStateRef.current.lastX
    const prevY = dragStateRef.current.lastY
    
    let constrainedX = obj.left
    let constrainedY = obj.top
    let needsConstraint = false

    // 用于累积多个对象的约束，取最严格的约束
    let minX = -Infinity
    let maxX = Infinity
    let minY = -Infinity
    let maxY = Infinity

    for (const otherObj of objects) {
      if (otherObj === obj) continue

      // 确保其他对象的坐标也是最新的
      otherObj.setCoords()
      const otherBounds = otherObj.getBoundingRect()
      
      // 计算两个矩形的边界（基于当前拖动位置）
      const r1Left = currentBounds.left
      const r1Right = currentBounds.left + currentBounds.width
      const r1Top = currentBounds.top
      const r1Bottom = currentBounds.top + currentBounds.height
        
      const r2Left = otherBounds.left
      const r2Right = otherBounds.left + otherBounds.width
      const r2Top = otherBounds.top
      const r2Bottom = otherBounds.top + otherBounds.height

      // 计算水平方向的距离
      let horizontalDist = 0
      if (r1Right <= r2Left) {
        horizontalDist = r2Left - r1Right
      } else if (r1Left >= r2Right) {
        horizontalDist = r1Left - r2Right
      } else {
        horizontalDist = 0
      }

      // 计算垂直方向的距离
      let verticalDist = 0
      if (r1Bottom <= r2Top) {
        verticalDist = r2Top - r1Bottom
      } else if (r1Top >= r2Bottom) {
        verticalDist = r1Top - r2Bottom
      } else {
        verticalDist = 0
      }

      // 检查两个图片是否在水平或垂直方向对齐
      const horizontalOverlap = Math.min(r1Right, r2Right) - Math.max(r1Left, r2Left)
      const verticalOverlap = Math.min(r1Bottom, r2Bottom) - Math.max(r1Top, r2Top)
      const hasHorizontalOverlap = horizontalOverlap > 0
      const hasVerticalOverlap = verticalOverlap > 0
      
      // 根据重叠情况判断是否需要限制
      let shouldConstrain = false
      
      // 如果两个图片是上下排列（水平方向有重叠），检查垂直距离
      if (hasHorizontalOverlap && !hasVerticalOverlap) {
        shouldConstrain = verticalDist < spacing
      }
      // 如果两个图片是左右排列（垂直方向有重叠），检查水平距离
      else if (hasVerticalOverlap && !hasHorizontalOverlap) {
        shouldConstrain = horizontalDist < spacing
      }
      // 如果两个图片是对角排列（没有重叠），检查两个方向的距离
      else if (!hasHorizontalOverlap && !hasVerticalOverlap) {
        shouldConstrain = (horizontalDist < spacing || verticalDist < spacing)
      }
      
      if (shouldConstrain) {
        needsConstraint = true
        
        // 如果两个图片是上下排列（水平方向有重叠），只限制垂直方向
        if (hasHorizontalOverlap && !hasVerticalOverlap) {
          if (r1Bottom <= r2Top) {
            // 当前对象在上方，限制不能太靠近下方对象
            const maxYValue = r2Top - currentBounds.height - spacing
            maxY = Math.min(maxY, maxYValue)
          } else if (r1Top >= r2Bottom) {
            // 当前对象在下方，限制不能太靠近上方对象
            const minYValue = r2Bottom + spacing
            minY = Math.max(minY, minYValue)
          } else {
            // 如果已经重叠，根据中心点位置决定推向哪边
            const center1Y = (r1Top + r1Bottom) / 2
            const center2Y = (r2Top + r2Bottom) / 2
            if (center1Y < center2Y) {
              const maxYValue = r2Top - currentBounds.height - spacing
              maxY = Math.min(maxY, maxYValue)
            } else {
              const minYValue = r2Bottom + spacing
              minY = Math.max(minY, minYValue)
            }
          }
        }
        // 如果两个图片是左右排列（垂直方向有重叠），只限制水平方向
        else if (hasVerticalOverlap && !hasHorizontalOverlap) {
          if (r1Right <= r2Left) {
            // 当前对象在左侧，限制不能太靠近右侧对象
            const maxXValue = r2Left - currentBounds.width - spacing
            maxX = Math.min(maxX, maxXValue)
          } else if (r1Left >= r2Right) {
            // 当前对象在右侧，限制不能太靠近左侧对象
            const minXValue = r2Right + spacing
            minX = Math.max(minX, minXValue)
          } else {
            // 如果已经重叠，根据中心点位置决定推向哪边
            const center1X = (r1Left + r1Right) / 2
            const center2X = (r2Left + r2Right) / 2
            if (center1X < center2X) {
              const maxXValue = r2Left - currentBounds.width - spacing
              maxX = Math.min(maxX, maxXValue)
            } else {
              const minXValue = r2Right + spacing
              minX = Math.max(minX, minXValue)
            }
          }
        }
        // 如果两个图片是斜对角排列（两个方向都没有重叠），需要同时限制两个方向
        else if (!hasHorizontalOverlap && !hasVerticalOverlap) {
          if (horizontalDist < spacing && verticalDist < spacing) {
            // 两个方向都需要限制
            if (r1Right <= r2Left) {
              const maxXValue = r2Left - currentBounds.width - spacing
              maxX = Math.min(maxX, maxXValue)
            } else if (r1Left >= r2Right) {
              const minXValue = r2Right + spacing
              minX = Math.max(minX, minXValue)
            }
            
            if (r1Bottom <= r2Top) {
              const maxYValue = r2Top - currentBounds.height - spacing
              maxY = Math.min(maxY, maxYValue)
            } else if (r1Top >= r2Bottom) {
              const minYValue = r2Bottom + spacing
              minY = Math.max(minY, minYValue)
            }
          }
          else if (horizontalDist < spacing) {
            // 只限制水平方向
            if (r1Right <= r2Left) {
              const maxXValue = r2Left - currentBounds.width - spacing
              maxX = Math.min(maxX, maxXValue)
            } else if (r1Left >= r2Right) {
              const minXValue = r2Right + spacing
              minX = Math.max(minX, minXValue)
            }
          }
          else if (verticalDist < spacing) {
            // 只限制垂直方向
            if (r1Bottom <= r2Top) {
              const maxYValue = r2Top - currentBounds.height - spacing
              maxY = Math.min(maxY, maxYValue)
            } else if (r1Top >= r2Bottom) {
              const minYValue = r2Bottom + spacing
              minY = Math.max(minY, minYValue)
            }
          }
        }
      }
    }

    // 应用累积的约束
    if (needsConstraint) {
      // 应用水平约束
      if (minX !== -Infinity && constrainedX < minX) {
        constrainedX = minX
      }
      if (maxX !== Infinity && constrainedX > maxX) {
        constrainedX = maxX
      }
      
      // 应用垂直约束
      if (minY !== -Infinity && constrainedY < minY) {
        constrainedY = minY
      }
      if (maxY !== Infinity && constrainedY > maxY) {
        constrainedY = maxY
      }
    }

    // 如果需要限制，返回约束后的位置
    if (needsConstraint && (constrainedX !== obj.left || constrainedY !== obj.top)) {
      return { left: constrainedX, top: constrainedY }
    }

    return null
  }

  return { imageSpacingRef, applySpacingConstraint }
}

