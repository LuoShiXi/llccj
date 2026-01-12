"use client"

import React from "react"
import GlobalHeader from "../components/GlobalHeader"
import MosaicEditor from "../components/Mosaic/MosaicEditor"
import { SEO_CONFIG } from "./seo"

const { TITLE_CN, DESCRIPTION_CN, PAGE_URL, IMAGE_URL } = SEO_CONFIG

export default function MosaicPage() {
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
      <main className="flex-1 overflow-hidden relative flex flex-col">
        <MosaicEditor />
      </main>
    </div>
  )
}

