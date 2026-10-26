"use client"

import React, { useEffect, useRef, useState } from "react"
import GlobalHeader from "../components/GlobalHeader"
import MosaicEditor from "../components/Mosaic/MosaicEditor"
import FileDropOverlay from "../components/FileDropOverlay"
import ToastViewport from "../components/ui/ToastViewport"
import { useFileDrop } from "../hooks/useFileDrop"
import { useToast } from "../hooks/useToast"
import {
  validateImageFile,
  getImageRejectMessage,
} from "../lib/imageFileValidation"
import { SEO_CONFIG } from "./seo"

const { TITLE_CN, DESCRIPTION_CN, PAGE_URL, IMAGE_URL } = SEO_CONFIG

export default function MosaicPage() {
  const [droppedImage, setDroppedImage] = useState<string | null>(null)
  const droppedUrlRef = useRef<string | null>(null)

  // 全局消息提示
  const { toasts, show: showToast, dismiss: dismissToast } = useToast()

  // 整页拖拽添加图片
  const { isDragging: isFileDragging, fileCount: draggedFileCount } = useFileDrop({
    enabled: true,
    onFiles: async (files) => {
      if (files.length > 1) {
        showToast("一次只能添加 1 张图片，已使用第 1 张", "info")
      }

      const file = files[0]
      if (!file) return

      const result = await validateImageFile(file)
      if (!result.ok) {
        showToast(getImageRejectMessage(result.reason), "error")
        return
      }

      if (droppedUrlRef.current) {
        URL.revokeObjectURL(droppedUrlRef.current)
      }

      droppedUrlRef.current = result.url
      setDroppedImage(result.url)
      showToast("图片已添加，开始涂抹马赛克", "success")
    },
  })

  useEffect(() => {
    return () => {
      if (droppedUrlRef.current) {
        URL.revokeObjectURL(droppedUrlRef.current)
        droppedUrlRef.current = null
      }
    }
  }, [])

  // 结构化数据 (JSON-LD Schema)
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": TITLE_CN,
    "description": DESCRIPTION_CN,
    "url": PAGE_URL,
    "image": IMAGE_URL,
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web浏览器（无需安装）",
    "browserRequirements": "Chrome、Edge、Firefox、Safari最新版",
    "featureList": [
      "图片局部马赛克",
      "图片高斯模糊",
      "自定义画笔尺寸",
      "支持马赛克和毛玻璃两种效果",
      "橡皮擦工具精确修改",
      "高清图片导出",
      "纯前端处理，不上传图片到服务器"
    ],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "CNY"
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      {/* 结构化数据 (JSON-LD Schema) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData)
        }}
      />

      {/* SEO: H1 标题 - 对屏幕阅读器可见，视觉上隐藏 */}
      <h1 className="sr-only">{TITLE_CN}</h1>

      {/* SEO: 页面说明文字 - 对搜索引擎可见，视觉上隐藏 */}
      <div className="sr-only">
        <p>
          免费在线图片马赛克工具，专业的图片马赛克软件。支持对图片进行局部马赛克（像素化）和高斯模糊（毛玻璃效果）处理。
          无论您是想隐藏人脸、车牌号，还是证件上的敏感信息，这款工具都能满足您的需求。
        </p>
        <p>
          核心功能包括：自定义画笔尺寸、多种打码样式选择。支持一键导出 PNG 图片。
          采用纯前端 HTML5 Canvas 技术，所有操作在您的浏览器本地完成，100% 保护隐私安全，不上传任何内容到服务器。
        </p>
      </div>

      <GlobalHeader />

      {/* 文件拖拽提示层 */}
      <FileDropOverlay
        visible={isFileDragging}
        count={draggedFileCount}
        maxImages={1}
      />

      {/* 全局消息提示 */}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />

      <main className="flex-1 overflow-hidden relative flex flex-col">
        <MosaicEditor
          initialImage={droppedImage}
          onNotify={showToast}
          showDragHint
        />
      </main>
    </div>
  )
}

