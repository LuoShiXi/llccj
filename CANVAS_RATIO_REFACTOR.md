# 画布比例计算重构说明

## 问题描述

原有的画布比例计算存在以下问题：

1. **不精确的可用空间计算**：使用固定百分比（0.98 和 0.92）来计算可用空间，没有考虑实际UI元素的高度
2. **双重缩放冲突**：`useCanvasSize` 计算尺寸后，`useAutoScale` 又进行缩放，导致比例失真
3. **不是真实比例显示**：最终显示的画布并不是用户选择的真实比例

## 解决方案

### 1. 重写 `useCanvasSize.js` - 精确计算可用空间

**核心改进：**

- **精确计算可用空间**：根据实际UI元素（顶部工具栏、底部图片库）计算真实可用空间
- **区分移动端和桌面端**：不同设备类型使用不同的预留空间
- **精确的比例计算**：确保画布尺寸严格按照选定的宽高比计算

**具体实现：**

```javascript
// 计算真实可用空间
const viewportWidth = window.innerWidth
const viewportHeight = window.innerHeight

// 水平方向：预留左右边距
const horizontalPadding = isMobile ? 32 : 64

// 垂直方向：预留顶部和底部空间
const topReserved = isMobile ? 80 : 100 // 顶部工具栏 + 间距
const bottomReserved = isMobile ? 180 : 140 // 底部图片库 + 间距

const availableWidth = viewportWidth - horizontalPadding
const availableHeight = viewportHeight - topReserved - bottomReserved
```

**比例计算算法：**

1. 解析宽高比（如 16:9 -> ratioW=16, ratioH=9）
2. 分别按宽度和高度约束计算可能的画布尺寸
3. 选择不超出任何约束的方案
4. 验证最终比例的精确性（允许1px误差）

### 2. 重写 `useAutoScale.js` - 移除缩放逻辑

**核心改进：**

- **固定 scale 为 1**：因为 `useCanvasSize` 已经返回了精确适配的尺寸
- **移除动态缩放**：不再计算和应用缩放比例
- **保留 Hook 结构**：为了兼容性和未来可能的扩展

**实现逻辑：**

```javascript
const calculateScale = useCallback(() => {
  // 画布尺寸已经在 useCanvasSize 中精确计算
  // 无需额外缩放，直接返回 1
  return 1
}, [getCanvasSize])
```

### 3. 更新 `PuzzleCanvas.jsx` - 使用新的尺寸计算

**核心改进：**

- **直接使用计算的尺寸**：不再使用 CSS `aspect-ratio` 属性，直接设置 width 和 height
- **移除多余的缩放逻辑**：简化容器尺寸设置
- **确保尺寸一致性**：CSS 显示尺寸和实际绘制尺寸保持一致

**关键变更：**

```javascript
// 旧代码：使用 aspect-ratio 和固定宽度
style={{
  aspectRatio: aspectRatio === '9:16' ? '9 / 16' : ...,
  width: `${getCanvasSize().width}px`,
  // height 由 aspect-ratio 自动计算
}}

// 新代码：直接使用精确计算的尺寸
style={{
  width: `${getCanvasSize().width}px`,
  height: `${getCanvasSize().height}px`,
}}
```

## 技术细节

### 可用空间预留值说明

| 设备类型 | 水平边距 | 顶部预留 | 底部预留 | 说明 |
|---------|---------|---------|---------|------|
| 移动端   | 32px    | 80px    | 180px   | 移动端工具栏在底部，需要更多空间 |
| 桌面端   | 64px    | 100px   | 140px   | 桌面端布局更宽松 |

### 比例精确性验证

代码中包含了比例精确性验证：

```javascript
const actualRatio = canvasWidth / canvasHeight
const expectedRatio = ratioW / ratioH
const ratioDiff = Math.abs(actualRatio - expectedRatio)

if (ratioDiff > 0.01) {
  // 如果比例偏差过大，重新调整
  canvasHeight = Math.floor((canvasWidth * ratioH) / ratioW)
}
```

这确保了最终显示的画布比例与用户选择的比例几乎完全一致（误差小于1%）。

## 效果验证

### 预期效果

1. **真实比例显示**：选择 16:9 时，画布确实是 16:9 的比例
2. **充分利用空间**：画布尽可能大，但不会超出可用空间
3. **不会出现滚动条**：画布完美适配视口
4. **响应式适配**：窗口大小变化时，画布自动调整但保持比例

### 验证方法

1. 选择不同的画布比例（1:1, 16:9, 9:16, 4:3）
2. 调整浏览器窗口大小
3. 在移动端和桌面端分别测试
4. 检查控制台输出的调试信息（如果启用）

## 文件清单

修改的文件：

1. `/app/hooks/useCanvasSize.js` - 画布尺寸计算
2. `/app/hooks/useAutoScale.js` - 自动缩放（现已简化）
3. `/app/routes/PuzzleCanvas.jsx` - 画布组件

## 兼容性说明

- 所有更改都是内部实现优化
- 对外接口保持不变
- 现有功能（拖拽、缩放、旋转等）不受影响
- 构建测试通过，无编译错误

## 总结

通过这次重构，画布比例计算从"近似值 + 二次缩放"的方式改为"精确计算 + 直接应用"，确保了：

✅ 真实的比例显示  
✅ 精确的空间利用  
✅ 更好的响应式体验  
✅ 更简洁的代码逻辑

