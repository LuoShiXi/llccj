import { useRef, useEffect } from "react"

/**
 * 磁性吸附功能 Hook
 * @param {boolean} magneticSnapEnabled - 是否启用磁性吸附
 * @param {number} magneticSnapDistance - 磁性吸附距离
 * @returns {Object} { calculateMagneticSnap, magneticSnapParamsRef }
 */
export function useMagneticSnap(magneticSnapEnabled = true, magneticSnapDistance = 10) {
  // 用 ref 存储吸附参数，确保实时读取最新值
  const magneticSnapParamsRef = useRef({
    enabled: magneticSnapEnabled,
    distance: magneticSnapDistance,
  })

  // 监听吸附参数变化，更新 ref（不会触发画布重新初始化）
  useEffect(() => {
    magneticSnapParamsRef.current = {
      enabled: magneticSnapEnabled,
      distance: magneticSnapDistance,
    }
  }, [magneticSnapEnabled, magneticSnapDistance])

  /**
   * 计算与其他对象的磁性吸附位置
   * @param {fabric.Canvas} canvas - Fabric.js canvas 实例
   * @param {fabric.Object} movingObj - 正在移动的对象
   * @returns {Object|null} 吸附位置 {left, top, snappedX, snappedY} 或 null
   */
  const calculateMagneticSnap = (canvas, movingObj) => {
    if (!canvas || !movingObj) return null

    // 对于旋转后的多选对象，直接跳过吸附计算
    // Fabric.js 中 ActiveSelection 的类型可能是 'activeSelection' 或类名（如 '_Jo'）
    const isActiveSelection = (movingObj.type === 'activeSelection' || movingObj.constructor?.name === 'ActiveSelection') && movingObj._objects && movingObj._objects.length > 1
    const hasRotation = Math.abs(movingObj.angle || 0) > 0.01
    
    if (isActiveSelection && hasRotation) {
      return null // 不应用任何吸附
    }
    
    // 额外检查：如果没有 pieceData 且有 _objects，也可能是多选对象
    const pieceData = movingObj.get?.('pieceData')
    if (!pieceData && movingObj._objects && movingObj._objects.length > 1 && hasRotation) {
      return null
    }
    
    // 对于旋转后的单张图片，也跳过吸附计算，因为 getBoundingRect() 在旋转后计算不准确
    if (hasRotation && pieceData) {
      return null
    }

    const objects = canvas.getObjects()
    const snapDistance = magneticSnapParamsRef.current.distance

    const movingBounds = movingObj.getBoundingRect()
    
    let snapLeft = movingObj.left
    let snapTop = movingObj.top
    let snappedX = false
    let snappedY = false
    let minDistanceX = snapDistance
    let minDistanceY = snapDistance

    for (const otherObj of objects) {
      if (otherObj === movingObj) continue

      const otherBounds = otherObj.getBoundingRect()

      // 水平方向吸附检测
      // 左边对齐左边
      const leftToLeft = Math.abs(movingBounds.left - otherBounds.left)
      if (leftToLeft <= snapDistance && leftToLeft < minDistanceX) {
        snapLeft = otherBounds.left
        minDistanceX = leftToLeft
        snappedX = true
      }

      // 右边对齐右边
      const rightToRight = Math.abs((movingBounds.left + movingBounds.width) - (otherBounds.left + otherBounds.width))
      if (rightToRight <= snapDistance && rightToRight < minDistanceX) {
        snapLeft = otherBounds.left + otherBounds.width - movingBounds.width
        minDistanceX = rightToRight
        snappedX = true
      }

      // 右边吸附到左边（相邻）
      const rightToLeft = Math.abs((movingBounds.left + movingBounds.width) - otherBounds.left)
      if (rightToLeft <= snapDistance && rightToLeft < minDistanceX) {
        snapLeft = otherBounds.left - movingBounds.width
        minDistanceX = rightToLeft
        snappedX = true
      }

      // 左边吸附到右边（相邻）
      const leftToRight = Math.abs(movingBounds.left - (otherBounds.left + otherBounds.width))
      if (leftToRight <= snapDistance && leftToRight < minDistanceX) {
        snapLeft = otherBounds.left + otherBounds.width
        minDistanceX = leftToRight
        snappedX = true
      }

      // 垂直方向吸附检测
      // 上边对齐上边
      const topToTop = Math.abs(movingBounds.top - otherBounds.top)
      if (topToTop <= snapDistance && topToTop < minDistanceY) {
        snapTop = otherBounds.top
        minDistanceY = topToTop
        snappedY = true
      }

      // 下边对齐下边
      const bottomToBottom = Math.abs((movingBounds.top + movingBounds.height) - (otherBounds.top + otherBounds.height))
      if (bottomToBottom <= snapDistance && bottomToBottom < minDistanceY) {
        snapTop = otherBounds.top + otherBounds.height - movingBounds.height
        minDistanceY = bottomToBottom
        snappedY = true
      }

      // 下边吸附到上边（相邻）
      const bottomToTop = Math.abs((movingBounds.top + movingBounds.height) - otherBounds.top)
      if (bottomToTop <= snapDistance && bottomToTop < minDistanceY) {
        snapTop = otherBounds.top - movingBounds.height
        minDistanceY = bottomToTop
        snappedY = true
      }

      // 上边吸附到下边（相邻）
      const topToBottom = Math.abs(movingBounds.top - (otherBounds.top + otherBounds.height))
      if (topToBottom <= snapDistance && topToBottom < minDistanceY) {
        snapTop = otherBounds.top + otherBounds.height
        minDistanceY = topToBottom
        snappedY = true
      }
    }

    // 如果至少有一个方向吸附成功，返回吸附位置
    if (snappedX || snappedY) {
      return {
        left: snappedX ? snapLeft : movingObj.left,
        top: snappedY ? snapTop : movingObj.top,
        snappedX,
        snappedY
      }
    }

    return null
  }

  return { calculateMagneticSnap, magneticSnapParamsRef }
}

