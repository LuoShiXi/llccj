"use client"

import React, { useState } from "react"
import ImageCropper from "../components/ImageCropper"

/**
 * 图片裁剪功能演示页面
 * 
 * 使用说明：
 * 1. 双击任意图片打开裁剪弹窗
 * 2. 在弹窗中使用8个控制点调整裁剪区域
 * 3. 确认裁剪后，图片会被替换为裁剪后的结果
 */
export default function CropDemo() {
  // 示例图片列表
  const [images, setImages] = useState([
    "https://picsum.photos/400/300?random=1",
    "https://picsum.photos/500/400?random=2",
    "https://picsum.photos/600/400?random=3",
    "https://picsum.photos/450/350?random=4",
  ])

  // 裁剪器状态
  const [cropperState, setCropperState] = useState({
    isOpen: false,
    imageSrc: null,
    imageIndex: null,
  })

  // 处理图片双击，打开裁剪器
  const handleImageDoubleClick = (imageSrc, index) => {
    console.log("双击图片:", index, imageSrc)
    setCropperState({
      isOpen: true,
      imageSrc: imageSrc,
      imageIndex: index,
    })
  }

  // 处理裁剪完成
  const handleCropComplete = (croppedImageUrl) => {
    console.log("裁剪完成")
    // 替换原图片为裁剪后的图片
    if (cropperState.imageIndex !== null) {
      const newImages = [...images]
      newImages[cropperState.imageIndex] = croppedImageUrl
      setImages(newImages)
    }
  }

  // 关闭裁剪器
  const handleCloseCropper = () => {
    setCropperState({
      isOpen: false,
      imageSrc: null,
      imageIndex: null,
    })
  }

  // 添加图片
  const handleAddImage = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setImages([...images, event.target.result])
      }
      reader.readAsDataURL(file)
    }
  }

  // 删除图片
  const handleDeleteImage = (index) => {
    const newImages = images.filter((_, i) => i !== index)
    setImages(newImages)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            图片裁剪组件演示
          </h1>
          <p className="text-lg text-gray-600">
            双击任意图片即可打开裁剪弹窗进行编辑
          </p>
        </div>

        {/* 功能说明卡片 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            功能特点
          </h2>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>8个控制点：</strong>上、下、左、右四边中点 + 四个角点，精确调整裁剪区域</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>双击触发：</strong>双击图片即可打开裁剪弹窗</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>丰富操作：</strong>支持缩放、旋转、翻转、重置等功能</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>原地替换：</strong>裁剪完成后自动替换原图片</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              <span><strong>高质量输出：</strong>支持最高4096x4096分辨率输出</span>
            </li>
          </ul>
        </div>

        {/* 添加图片按钮 */}
        <div className="mb-8 flex justify-center">
          <label className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium cursor-pointer hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-lg hover:shadow-xl flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            上传本地图片
            <input
              type="file"
              accept="image/*"
              onChange={handleAddImage}
              className="hidden"
            />
          </label>
        </div>

        {/* 图片网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {images.map((imageSrc, index) => (
            <div
              key={index}
              className="relative group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              {/* 图片容器 */}
              <div
                className="aspect-video w-full overflow-hidden bg-gray-100 cursor-pointer"
                onDoubleClick={(e) => {
                  console.log("双击事件触发", index)
                  handleImageDoubleClick(imageSrc, index)
                }}
              >
                <img
                  src={imageSrc}
                  alt={`图片 ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                />
              </div>

              {/* 悬浮操作层 */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                <div className="flex flex-col items-center gap-2 text-white">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span className="text-sm font-medium">双击编辑</span>
                </div>
              </div>

              {/* 删除按钮 */}
              <button
                onClick={() => handleDeleteImage(index)}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-red-600 active:bg-red-700 shadow-lg z-10 pointer-events-auto"
                title="删除图片"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>

              {/* 图片编号 */}
              <div className="p-3 border-t border-gray-100">
                <p className="text-sm text-gray-600 text-center font-medium">
                  图片 #{index + 1}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 空状态提示 */}
        {images.length === 0 && (
          <div className="text-center py-20">
            <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-xl text-gray-500">暂无图片</p>
            <p className="text-sm text-gray-400 mt-2">点击上方按钮上传图片</p>
          </div>
        )}
      </div>

      {/* 裁剪组件 */}
      <ImageCropper
        imageSrc={cropperState.imageSrc}
        isOpen={cropperState.isOpen}
        onClose={handleCloseCropper}
        onCropComplete={handleCropComplete}
      />
    </div>
  )
}

