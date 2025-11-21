# ImageCropper 使用指南

## 📖 组件介绍

`ImageCropper` 是一个基于 HTML5 Canvas 的图片裁剪组件，支持 8 个控制点精确调整裁剪区域，提供丰富的交互功能和高质量输出。

### 主要特性

- ✅ **8 个控制点**：四个角和四条边的中点，支持精确调整
- ✅ **多种操作**：拖拽移动、缩放、旋转、重置
- ✅ **移动端支持**：完美适配触摸操作
- ✅ **高质量输出**：支持原始分辨率裁剪，保持图片清晰度
- ✅ **独立组件**：仅依赖 React，易于集成

## 📦 安装与导入

### 方式一：直接使用组件文件

将 `ImageCropper.jsx` 文件复制到你的项目中：

```javascript
import ImageCropper from './components/ImageCropper'
```

### 方式二：作为 npm 包（需要发布）

```bash
npm install image-cropper
```

```javascript
import ImageCropper from 'image-cropper'
```

## 🔧 Props 接口

| 属性名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `imageSrc` | `string` | ✅ | 图片源，支持 URL 或 DataURL |
| `isOpen` | `boolean` | ✅ | 控制裁剪弹窗的显示/隐藏 |
| `onClose` | `function` | ✅ | 关闭裁剪弹窗的回调函数 |
| `onCropComplete` | `function` | ✅ | 裁剪完成回调，接收裁剪后的图片 DataURL |

### Props 详细说明

#### `imageSrc: string`
- **说明**：要裁剪的图片源
- **支持格式**：
  - 网络图片 URL：`"https://example.com/image.jpg"`
  - Base64 DataURL：`"data:image/png;base64,..."`
  - Blob URL：`URL.createObjectURL(file)`

#### `isOpen: boolean`
- **说明**：控制裁剪弹窗的显示状态
- **示例**：`true` 显示弹窗，`false` 隐藏弹窗

#### `onClose: () => void`
- **说明**：关闭裁剪弹窗时触发的回调
- **使用场景**：清理状态、取消操作

#### `onCropComplete: (croppedImageUrl: string, cropInfo?: object) => void`
- **说明**：裁剪完成时触发的回调
- **参数**：
  - `croppedImageUrl`：裁剪后的图片 DataURL（PNG 格式）
  - `cropInfo`（可选）：裁剪信息对象
    ```javascript
    {
      displayWidth: number,    // 显示时的宽度
      displayHeight: number,  // 显示时的高度
      originalWidth: number,  // 原始像素宽度
      originalHeight: number  // 原始像素高度
    }
    ```

## 🚀 基本使用

### 最简单的示例

```javascript
import React, { useState } from 'react'
import ImageCropper from './components/ImageCropper'

function App() {
  const [isOpen, setIsOpen] = useState(false)
  const [imageSrc, setImageSrc] = useState('')

  // 打开裁剪器
  const handleOpen = () => {
    setImageSrc('https://example.com/image.jpg')
    setIsOpen(true)
  }

  // 关闭裁剪器
  const handleClose = () => {
    setIsOpen(false)
  }

  // 处理裁剪完成
  const handleCropComplete = (croppedImageUrl) => {
    console.log('裁剪完成，图片 DataURL:', croppedImageUrl)
    // 可以在这里保存图片或更新状态
    setIsOpen(false)
  }

  return (
    <div>
      <button onClick={handleOpen}>打开裁剪器</button>
      
      <ImageCropper
        imageSrc={imageSrc}
        isOpen={isOpen}
        onClose={handleClose}
        onCropComplete={handleCropComplete}
      />
    </div>
  )
}
```

## 📝 完整示例

### 示例 1：图片列表裁剪

```javascript
import React, { useState } from 'react'
import ImageCropper from './components/ImageCropper'

function ImageList() {
  const [images, setImages] = useState([
    'https://picsum.photos/400/300?random=1',
    'https://picsum.photos/500/400?random=2',
  ])

  // 裁剪器状态
  const [cropperState, setCropperState] = useState({
    isOpen: false,
    imageSrc: null,
    imageIndex: null,
  })

  // 双击图片打开裁剪器
  const handleImageDoubleClick = (imageSrc, index) => {
    setCropperState({
      isOpen: true,
      imageSrc: imageSrc,
      imageIndex: index,
    })
  }

  // 处理裁剪完成
  const handleCropComplete = (croppedImageUrl) => {
    if (cropperState.imageIndex !== null) {
      // 替换原图片为裁剪后的图片
      const newImages = [...images]
      newImages[cropperState.imageIndex] = croppedImageUrl
      setImages(newImages)
    }
    // 关闭裁剪器
    setCropperState({
      isOpen: false,
      imageSrc: null,
      imageIndex: null,
    })
  }

  // 关闭裁剪器
  const handleClose = () => {
    setCropperState({
      isOpen: false,
      imageSrc: null,
      imageIndex: null,
    })
  }

  return (
    <div>
      {/* 图片列表 */}
      <div className="grid grid-cols-3 gap-4">
        {images.map((src, index) => (
          <img
            key={index}
            src={src}
            alt={`图片 ${index + 1}`}
            onDoubleClick={() => handleImageDoubleClick(src, index)}
            className="cursor-pointer"
          />
        ))}
      </div>

      {/* 裁剪组件 */}
      <ImageCropper
        imageSrc={cropperState.imageSrc}
        isOpen={cropperState.isOpen}
        onClose={handleClose}
        onCropComplete={handleCropComplete}
      />
    </div>
  )
}
```

### 示例 2：文件上传裁剪

```javascript
import React, { useState } from 'react'
import ImageCropper from './components/ImageCropper'

function ImageUpload() {
  const [uploadedImage, setUploadedImage] = useState(null)
  const [isOpen, setIsOpen] = useState(false)
  const [croppedImage, setCroppedImage] = useState(null)

  // 处理文件选择
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const imageUrl = event.target.result
        setUploadedImage(imageUrl)
        setIsOpen(true) // 自动打开裁剪器
      }
      reader.readAsDataURL(file)
    }
  }

  // 处理裁剪完成
  const handleCropComplete = (croppedImageUrl, cropInfo) => {
    setCroppedImage(croppedImageUrl)
    setIsOpen(false)
    console.log('裁剪信息:', cropInfo)
  }

  // 下载裁剪后的图片
  const handleDownload = () => {
    if (croppedImage) {
      const link = document.createElement('a')
      link.download = 'cropped-image.png'
      link.href = croppedImage
      link.click()
    }
  }

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
      />

      {croppedImage && (
        <div>
          <h3>裁剪后的图片：</h3>
          <img src={croppedImage} alt="裁剪后" />
          <button onClick={handleDownload}>下载图片</button>
        </div>
      )}

      <ImageCropper
        imageSrc={uploadedImage}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onCropComplete={handleCropComplete}
      />
    </div>
  )
}
```

### 示例 3：获取裁剪信息

```javascript
const handleCropComplete = (croppedImageUrl, cropInfo) => {
  console.log('裁剪后的图片:', croppedImageUrl)
  
  if (cropInfo) {
    console.log('显示尺寸:', {
      width: cropInfo.displayWidth,
      height: cropInfo.displayHeight
    })
    console.log('原始像素尺寸:', {
      width: cropInfo.originalWidth,
      height: cropInfo.originalHeight
    })
  }

  // 可以用于上传到服务器
  // uploadToServer(croppedImageUrl, cropInfo)
}
```

## 🎨 操作说明

### 裁剪器操作

1. **调整裁剪区域**
   - 拖动 8 个控制点（四个角和四条边的中点）调整裁剪框大小
   - 拖动裁剪框内部可以移动裁剪框位置

2. **移动图片**
   - 拖动裁剪框外的空白区域可以移动图片位置

3. **缩放图片**
   - 点击工具栏的放大/缩小按钮
   - 缩放范围：0.1x - 3x

4. **重置**
   - 点击重置按钮恢复初始状态

5. **确认裁剪**
   - 点击"确认裁剪"按钮完成裁剪
   - 点击"取消"或点击背景关闭裁剪器

## ⚠️ 注意事项

### 1. 图片跨域问题

如果使用网络图片 URL，可能会遇到跨域问题。解决方案：

```javascript
// 方案 1：使用代理服务器
const imageSrc = 'https://your-proxy.com/image.jpg'

// 方案 2：使用 CORS 配置的图片服务器
// 确保图片服务器设置了正确的 CORS 头

// 方案 3：转换为 DataURL（推荐）
const reader = new FileReader()
reader.onload = (e) => {
  setImageSrc(e.target.result) // 使用 DataURL
}
reader.readAsDataURL(file)
```

### 2. 大图片处理

对于超大图片，组件会自动缩放以适应屏幕，但裁剪时会使用原始分辨率，确保输出质量。

### 3. 内存管理

裁剪后的图片是 DataURL 格式，可能占用较大内存。建议：

```javascript
// 使用完图片后释放内存
const handleCropComplete = (croppedImageUrl) => {
  // 处理图片...
  
  // 如果不再需要，可以转换为 Blob 减少内存占用
  const blob = dataURLtoBlob(croppedImageUrl)
  const blobUrl = URL.createObjectURL(blob)
  
  // 使用完后记得释放
  // URL.revokeObjectURL(blobUrl)
}

function dataURLtoBlob(dataurl) {
  const arr = dataurl.split(',')
  const mime = arr[0].match(/:(.*?);/)[1]
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new Blob([u8arr], { type: mime })
}
```

### 4. 样式依赖

组件使用了 Tailwind CSS 的 className。如果项目中没有 Tailwind，需要：

- 安装 Tailwind CSS
- 或者将 className 替换为内联样式

## 🔍 常见问题

### Q1: 裁剪后的图片质量下降？

**A**: 组件会保持原始分辨率裁剪，不会降低质量。如果遇到质量问题，检查：
- 原始图片分辨率
- 浏览器 Canvas 限制
- 导出格式（PNG 无损）

### Q2: 移动端触摸不灵敏？

**A**: 组件已针对移动端优化，控制点检测距离在移动端会自动增大。如果仍有问题，检查：
- 触摸事件是否被其他元素阻止
- 是否有 CSS `touch-action` 冲突

### Q3: 如何限制裁剪区域的最小/最大尺寸？

**A**: 当前版本最小尺寸固定为 50x50 像素。如需自定义，可以修改组件源码中的限制逻辑：

```javascript
// 在 handleMove 函数中
if (newCrop.width >= minWidth && newCrop.height >= minHeight) {
  // 允许调整
}
```

### Q4: 如何自定义裁剪框样式？

**A**: 需要修改组件源码中的绘制代码：

```javascript
// 修改裁剪框颜色
ctx.strokeStyle = "#your-color"

// 修改控制点样式
ctx.fillStyle = "#your-color"
ctx.strokeStyle = "#your-color"
```

## 📚 API 参考

### 回调函数签名

```typescript
// onClose
type OnClose = () => void

// onCropComplete
type OnCropComplete = (
  croppedImageUrl: string,
  cropInfo?: {
    displayWidth: number
    displayHeight: number
    originalWidth: number
    originalHeight: number
  }
) => void
```

## 🎯 最佳实践

1. **状态管理**
   ```javascript
   // 使用独立的状态管理裁剪器
   const [cropperState, setCropperState] = useState({
     isOpen: false,
     imageSrc: null,
     // 其他相关状态
   })
   ```

2. **错误处理**
   ```javascript
   const handleCropComplete = (croppedImageUrl) => {
     try {
       // 处理裁剪结果
     } catch (error) {
       console.error('裁剪处理失败:', error)
     }
   }
   ```

3. **性能优化**
   ```javascript
   // 使用 useCallback 优化回调函数
   const handleCropComplete = useCallback((croppedImageUrl) => {
     // 处理逻辑
   }, [dependencies])
   ```

## 🔗 相关资源

- [HTML5 Canvas API 文档](https://developer.mozilla.org/zh-CN/docs/Web/API/Canvas_API)
- [React Hooks 文档](https://react.dev/reference/react)
- [项目源码](https://github.com/your-repo)

## 📄 许可证

MIT License

---

**作者**: IMeL  
**版本**: 1.0.0  
**最后更新**: 2025-01-01

