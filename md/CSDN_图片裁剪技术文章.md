# 前端实现图片裁剪功能：基于 HTML5 Canvas 的完整解决方案

## 引言

在前端开发中，图片裁剪是常见需求。本文将介绍如何使用 HTML5 Canvas API 实现功能完整的前端图片裁剪组件。

## 技术方案

实现前端图片裁剪主要有两种方案：使用第三方库（如 cropperjs）或基于 Canvas API 自研。本文采用自研方案，具有更好的定制性和性能控制。

## 核心实现

### 1. 画布绘制

将图片绘制到 Canvas 上，并绘制裁剪框和遮罩层：

```javascript
const ctx = canvas.getContext('2d')
ctx.drawImage(image, x, y, scaledWidth, scaledHeight)

// 绘制遮罩
ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
ctx.fillRect(0, 0, canvas.width, crop.y) // 上方遮罩
ctx.fillRect(0, crop.y + crop.height, canvas.width, canvas.height) // 下方遮罩

// 绘制裁剪框
ctx.strokeStyle = '#3b82f6'
ctx.strokeRect(crop.x, crop.y, crop.width, crop.height)
```

### 2. 交互控制点

实现8个控制点（四个角和四条边的中点），支持拖拽调整：

**绘制8个控制点：**

```javascript
// 定义8个控制点坐标
const handles = [
  { x: crop.x, y: crop.y }, // 左上
  { x: crop.x + crop.width / 2, y: crop.y }, // 上
  { x: crop.x + crop.width, y: crop.y }, // 右上
  { x: crop.x + crop.width, y: crop.y + crop.height / 2 }, // 右
  { x: crop.x + crop.width, y: crop.y + crop.height }, // 右下
  { x: crop.x + crop.width / 2, y: crop.y + crop.height }, // 下
  { x: crop.x, y: crop.y + crop.height }, // 左下
  { x: crop.x, y: crop.y + crop.height / 2 }, // 左
]

// 绘制控制点
const handleRadius = isMobile ? 10 : 6
ctx.fillStyle = '#fff'
ctx.strokeStyle = '#3b82f6'
ctx.lineWidth = 2
handles.forEach((handle) => {
  ctx.beginPath()
  ctx.arc(handle.x, handle.y, handleRadius, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
})
```

**检测点击控制点：**

```javascript
// 检测点击位置是否在控制点范围内
const handles = [
  { name: 'nw', x: crop.x, y: crop.y }, // 左上
  { name: 'n', x: crop.x + crop.width / 2, y: crop.y }, // 上
  { name: 'ne', x: crop.x + crop.width, y: crop.y }, // 右上
  { name: 'e', x: crop.x + crop.width, y: crop.y + crop.height / 2 }, // 右
  { name: 'se', x: crop.x + crop.width, y: crop.y + crop.height }, // 右下
  { name: 's', x: crop.x + crop.width / 2, y: crop.y + crop.height }, // 下
  { name: 'sw', x: crop.x, y: crop.y + crop.height }, // 左下
  { name: 'w', x: crop.x, y: crop.y + crop.height / 2 }, // 左
]

const touchThreshold = isMobile ? 20 : 10
for (const handle of handles) {
  const dist = Math.sqrt((x - handle.x) ** 2 + (y - handle.y) ** 2)
  if (dist < touchThreshold) {
    setDragging({ type: 'handle', name: handle.name, startX: x, startY: y, startCrop: { ...crop } })
    return
  }
}
```

**拖拽调整逻辑：**

```javascript
// 根据不同的控制点调整裁剪区域
switch (dragging.name) {
  case 'nw': // 左上角：同时调整位置和尺寸
    newCrop.x += dx
    newCrop.y += dy
    newCrop.width -= dx
    newCrop.height -= dy
    break
  case 'n': // 上边：调整高度和Y位置
    newCrop.y += dy
    newCrop.height -= dy
    break
  case 'ne': // 右上角
    newCrop.y += dy
    newCrop.width += dx
    newCrop.height -= dy
    break
  case 'e': // 右边：调整宽度
    newCrop.width += dx
    break
  case 'se': // 右下角：调整宽度和高度
    newCrop.width += dx
    newCrop.height += dy
    break
  case 's': // 下边：调整高度
    newCrop.height += dy
    break
  case 'sw': // 左下角
    newCrop.x += dx
    newCrop.width -= dx
    newCrop.height += dy
    break
  case 'w': // 左边：调整X位置和宽度
    newCrop.x += dx
    newCrop.width -= dx
    break
}
```

### 3. 坐标转换与裁剪

关键难点在于将画布显示坐标转换为原始图片像素坐标，确保裁剪结果保持高清：

```javascript
// 计算缩放比例
const scaleX = image.width / displayWidth
const scaleY = image.height / displayHeight

// 转换到原始图片坐标
const sourceX = (crop.x - imagePos.x) * scaleX
const sourceY = (crop.y - imagePos.y) * scaleY
const sourceWidth = crop.width * scaleX
const sourceHeight = crop.height * scaleY

// 创建新画布进行裁剪
const outputCanvas = document.createElement('canvas')
outputCanvas.width = sourceWidth
outputCanvas.height = sourceHeight
const outputCtx = outputCanvas.getContext('2d')

// 从原始图片裁剪
outputCtx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight)

// 导出为 DataURL
const croppedImage = outputCanvas.toDataURL('image/png', 1.0)
```

### 4. 移动端适配

统一处理鼠标和触摸事件，并增大控制点尺寸：

```javascript
const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent)
const handleRadius = isMobile ? 20 : 10

const getCoordinates = (e) => {
  if (e.touches && e.touches.length > 0) {
    return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top }
  }
  return { x: e.clientX - rect.left, y: e.clientY - rect.top }
}
```

## 关键技术点

1. **坐标系统转换**：正确处理画布显示尺寸与原始图片尺寸的比例关系
2. **事件处理**：统一处理鼠标和触摸事件，确保跨平台兼容
3. **高质量输出**：设置 `imageSmoothingQuality = "high"` 保证裁剪质量

## 总结

基于 HTML5 Canvas 实现图片裁剪，核心在于坐标转换和交互控制。通过合理设计裁剪框、控制点和事件处理，可以打造出功能完善、体验流畅的裁剪组件。相比第三方库，自研方案具有更好的定制性和性能控制。

---

**作者**：IMeL | **技术栈**：React + HTML5 Canvas | **项目地址**：https://llccj.cn
