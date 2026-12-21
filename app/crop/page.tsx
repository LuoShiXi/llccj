"use client"

import React from "react"
import GlobalHeader from "../components/GlobalHeader"
import Footer from "../components/Footer"
import CropClient from "./components/CropClient"
import ToolGuide, { type ToolGuideData } from "../components/ToolGuide"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

// 本页正文：图片裁剪工具专属内容（与其余工具页不重复）
const cropGuide: ToolGuideData = {
  lead: '从一张照片里，精准取出你真正需要的那一块。',
  problem: '头像要裁成圆形、证件照要 1 寸或 2 寸、封面要 16:9、社媒配图要 3:4——随手拖动裁剪很容易裁歪、比例不对，甚至因为反复保存而变糊。这个工具把常用比例、证件照规格和社交平台尺寸都做成了预设，配合 8 个控制点的精准裁剪框和多种形状蒙版，一次就能裁出想要的效果，并且全程在浏览器本地处理，不上传图片。',
  steps: [
    {
      title: '上传要裁剪的图片',
      content: '进入裁剪工具后上传 JPG、PNG 等常见格式的图片。图片加载完成后会显示在画布上，等待裁剪。',
    },
    {
      title: '选择裁剪比例',
      content: '在比例面板中选择：常用比例有自由、1:1、4:3、3:4、16:9、9:16；证件照比例有 1 寸、2 寸、大 1 寸；社交比例则内置公众号封面、小红书、B 站封面、微博配图、知乎插图、推特头图等常用尺寸。选好预设后裁剪框会自动锁定对应比例。',
    },
    {
      title: '调整裁剪区域',
      content: '拖动裁剪框的 8 个控制点改变大小，拖动框内区域移动裁剪位置，拖动图片空白处可移动图片本身。需要看细节时用放大/缩小按钮调整缩放，最小裁剪尺寸为 50×50 像素。',
    },
    {
      title: '选择形状蒙版',
      content: '除了标准矩形，工具还提供圆形、六边形、五角星、心形、云朵等 9 种以上的不规则形状蒙版。做社交头像或创意贴图时选一个形状，裁剪结果会按该形状呈现。',
    },
    {
      title: '确认并导出',
      content: '点击「确认裁剪」，裁好的图片会立即应用到画布，保持原图清晰度。选择透明背景蒙版并导出 PNG，即可得到透明底的图片，适合做贴纸或设计素材。',
    },
  ],
  params: [
    {
      name: '证件照比例',
      desc: '1 寸对应 25×35mm，2 寸对应 35×53mm，大 1 寸对应 33×48mm。选择对应预设即可按标准证件照比例裁剪，无需自己换算尺寸。',
    },
    {
      name: '常用比例',
      desc: '自由、1:1、4:3、3:4、16:9、9:16 覆盖绝大多数场景；社交比例则预置了公众号 2.35:1、小红书 3:4、B 站封面 4:3、微博 16:9、知乎 2:1、推特 3:1。',
    },
    {
      name: '形状蒙版',
      desc: '矩形、圆形、六边形、五角星、心形、云朵等 9 种以上形状，决定裁剪结果的外轮廓；配合 PNG 导出可获得透明背景。',
    },
    {
      name: '8 点裁剪框',
      desc: '四角与四边中点共 8 个控制点，可自由缩放裁剪区域；框内拖动移动选区，画布空白处拖动移动图片，操作精确到像素。',
    },
    {
      name: '高清导出',
      desc: '裁剪本身不损失画质，导出时建议选择 2x 及以上清晰度；需要透明背景时选 PNG 格式。',
    },
  ],
  faqs: [
    {
      q: '1 寸、2 寸证件照是多大？',
      a: '1 寸为 25×35mm，2 寸为 35×53mm，大 1 寸为 33×48mm。在「证件照比例」中选择对应预设，裁剪框就会自动锁定该比例，无需手动计算。',
    },
    {
      q: '裁剪后图片变模糊是怎么回事？',
      a: '裁剪操作本身不会损失画质，模糊通常是因为导出清晰度设置过低。把导出清晰度调到 2x 以上即可改善；原图本身分辨率太低也会限制最终清晰度。',
    },
    {
      q: '可以制作透明背景图片吗？',
      a: '可以。选择圆形、心形等形状蒙版，再以 PNG 格式导出，形状之外的区域就是透明的，可直接用作头像或设计素材。',
    },
    {
      q: '支持哪些裁剪比例？',
      a: '既可以选择自由比例完全手动调整，也可以使用 1:1、4:3、16:9、9:16 等常用预设，以及证件照和社交平台专用比例。',
    },
    {
      q: '图片会上传到服务器吗？',
      a: '不会。裁剪全过程都在浏览器本地完成，图片不会离开你的设备，也不需要注册账号。',
    },
  ],
}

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
    <>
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

    <ToolGuide data={cropGuide} />
    <Footer />
    </>
  )
}
