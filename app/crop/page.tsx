"use client"

import React from "react"
import GlobalHeader from "../components/GlobalHeader"
import CropClient from "./components/CropClient"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

export default function CropPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "在线图片裁剪工具",
    "description": "免费在线图片裁剪工具。支持 1寸/2寸证件照一键裁剪及心形、圆形、云朵等 9+ 种创意形状蒙版，支持一键制作并导出 PNG 透明背景图片。纯本地 Canvas 处理，保护隐私，高清无损导出。",
    "url": "https://llccj.cn/crop",
    "image": "https://llccj.cn/img/LOGO.png",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web浏览器（无需安装）",
    "browserRequirements": "Chrome、Edge、Firefox、Safari最新版",
    "featureList": [
      "8点位精准裁剪框",
      "预设常用比例 (1:1, 4:3, 16:9, 9:16)",
      "9+ 种不规则形状蒙版 (心形、云朵、菱形等)",
      "一键制作透明 PNG 背景",
      "旋转与缩放",
      "高清无损导出",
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData)
        }}
      />

      {/* SEO Content */}
      <h1 className="sr-only">在线图片裁剪工具 - 不规则形状裁剪/不规则蒙版/头像圆角/透明PNG制作</h1>
      <div className="sr-only">
        <p>
          免费在线图片裁剪工具，提供最便捷的照片裁剪体验。支持 1寸/2寸证件照自动比例裁剪，及心形、圆形、星形、云朵等 9+ 种不规则形状蒙版。
          无论您是需要制作社交媒体头像、艺术贴图，还是处理证件脱敏，都能一键生成并导出 PNG 透明背景图片。
          采用 HTML5 Canvas 技术，所有操作均在浏览器本地完成，图片无需上传到服务器，100% 保护您的隐私安全。
          支持 JPG、PNG 等多种格式输出，保证 4K 级别高清导出。
        </p>
      </div>

      <GlobalHeader />

      <main className="flex-1 overflow-hidden relative flex flex-col">
        <CropClient />
      </main>
    </div>
  )
}
