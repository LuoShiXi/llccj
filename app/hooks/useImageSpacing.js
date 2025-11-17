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

    for (const otherObj of objects) {
      if (otherObj === obj) continue

      // 确保其他对象的坐标也是最新的
      otherObj.setCoords()
      const otherBounds = otherObj.getBoundingRect()
      
      // 计算两个矩形的边界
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
      
      // 如果任一方向距离小于间距，需要限制位置
      if (horizontalDist < spacing || verticalDist < spacing) {
        needsConstraint = true
        
        // 如果两个图片是上下排列（水平方向有重叠），只限制垂直方向
        if (hasHorizontalOverlap) {
          if (r1Bottom <= r2Top) {
            const maxY = r2Top - currentBounds.height - spacing
            if (constrainedY > maxY) {
              constrainedY = maxY
            }
          } else if (r1Top >= r2Bottom) {
            const minY = r2Bottom + spacing
            if (constrainedY < minY) {
              constrainedY = minY
            }
          } else {
            const center1Y = (r1Top + r1Bottom) / 2
            const center2Y = (r2Top + r2Bottom) / 2
            if (center1Y < center2Y) {
              const maxY = r2Top - currentBounds.height - spacing
              if (constrainedY > maxY) {
                constrainedY = maxY
              }
            } else {
              const minY = r2Bottom + spacing
              if (constrainedY < minY) {
                constrainedY = minY
              }
            }
          }
        }
        // 如果两个图片是左右排列（垂直方向有重叠），只限制水平方向
        else if (hasVerticalOverlap) {
          if (r1Right <= r2Left) {
            const maxX = r2Left - currentBounds.width - spacing
            if (constrainedX > maxX) {
              constrainedX = maxX
            }
          } else if (r1Left >= r2Right) {
            const minX = r2Right + spacing
            if (constrainedX < minX) {
              constrainedX = minX
            }
          } else {
            const center1X = (r1Left + r1Right) / 2
            const center2X = (r2Left + r2Right) / 2
            if (center1X < center2X) {
              const maxX = r2Left - currentBounds.width - spacing
              if (constrainedX > maxX) {
                constrainedX = maxX
              }
            } else {
              const minX = r2Right + spacing
              if (constrainedX < minX) {
                constrainedX = minX
              }
            }
          }
        }
        // 如果两个图片是斜对角排列（两个方向都没有重叠），需要同时限制两个方向
        else {
          if (horizontalDist < spacing && verticalDist < spacing) {
            // 限制水平方向
            if (r1Right <= r2Left) {
              const maxX = r2Left - currentBounds.width - spacing
              if (constrainedX > maxX) {
                constrainedX = maxX
              }
            } else if (r1Left >= r2Right) {
              const minX = r2Right + spacing
              if (constrainedX < minX) {
                constrainedX = minX
              }
            }
            
            // 限制垂直方向
            if (r1Bottom <= r2Top) {
              const maxY = r2Top - currentBounds.height - spacing
              if (constrainedY > maxY) {
                constrainedY = maxY
              }
            } else if (r1Top >= r2Bottom) {
              const minY = r2Bottom + spacing
              if (constrainedY < minY) {
                constrainedY = minY
              }
            }
          }
          else if (horizontalDist < spacing) {
            if (r1Right <= r2Left) {
              const maxX = r2Left - currentBounds.width - spacing
              if (constrainedX > maxX) {
                constrainedX = maxX
              }
            } else if (r1Left >= r2Right) {
              const minX = r2Right + spacing
              if (constrainedX < minX) {
                constrainedX = minX
              }
            }
          }
          else if (verticalDist < spacing) {
            if (r1Bottom <= r2Top) {
              const maxY = r2Top - currentBounds.height - spacing
              if (constrainedY > maxY) {
                constrainedY = maxY
              }
            } else if (r1Top >= r2Bottom) {
              const minY = r2Bottom + spacing
              if (constrainedY < minY) {
                constrainedY = minY
              }
            }
          }
        }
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

