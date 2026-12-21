"use client"

import React, { useEffect, useRef, useState } from "react"
import GlobalHeader from "../components/GlobalHeader"
import Footer from "../components/Footer"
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
import ToolGuide, { type ToolGuideData } from "../components/ToolGuide"

const { TITLE_CN, DESCRIPTION_CN, PAGE_URL, IMAGE_URL } = SEO_CONFIG

// 本页正文：图片马赛克工具专属内容（与其余工具页不重复）
const mosaicGuide: ToolGuideData = {
  lead: '只遮该遮的地方，其余画面保持原样。',
  problem: '分享照片前，经常需要给人脸、车牌号、证件号码或聊天截图里的隐私信息打码。整张图片模糊会毁掉画面，手动涂黑又显得粗糙。这个工具让你像用画笔一样，只在需要的地方涂抹，其余区域完全不动。它提供方块、模糊、六边形等多种打码样式，画错了还能用橡皮擦擦掉重来，全程在浏览器本地完成，图片不会上传到任何服务器。尤其适合要把照片发到社交平台、放进公开文档或转发到群聊的场景——既保护了该保护的隐私，又不会让整张图片失去可读性和观感。对于需要长期留存的截图，打码后再导出也能减少敏感信息被二次传播的风险。',
  steps: [
    {
      title: '上传一张图片',
      content: '点击上传按钮选择图片，或直接把图片拖进页面。工具一次处理一张图片，支持常见的 JPG、PNG 等格式。上传成功后就可以开始涂抹。',
    },
    {
      title: '选择打码样式',
      content: '在工具栏中选择样式：方块是最常用的像素化打码，把区域重采样成大色块，遮盖文字最彻底；模糊是柔和的高斯毛玻璃效果，适合人脸与背景；六边形、圆形、菱形、三角形属于几何色块，兼顾遮挡与趣味；散点则是颗粒化的点缀效果，适合面积较大的背景区域。根据画面风格和敏感信息类型选择即可，涂抹过程中也可以随时更换样式重涂。',
    },
    {
      title: '调整画笔尺寸与强度',
      content: '拖动「画笔尺寸」滑块控制一次涂抹覆盖的范围，默认值为 20，画小区域时调小、画大区域时调大。再用「马赛克强度」调节遮盖程度，强度越高越难辨认原内容。',
    },
    {
      title: '涂抹敏感区域并擦除修正',
      content: '选中「画笔」工具，在人脸、车牌、证件号等区域上按住拖动涂抹。涂错了或涂出边界，切换到「橡皮擦」工具擦掉多余部分，再重新涂抹，直到满意为止。',
    },
    {
      title: '导出打码后的图片',
      content: '确认无误后导出 PNG 图片。导出结果只改变你涂抹过的区域，其余画面与画质保持原样，可直接用于社交分享或公开发布。',
    },
  ],
  params: [
    {
      name: '方块（像素化）',
      desc: '把涂抹区域重采样成大色块，是最常见、最稳妥的打码方式，适合证件号、手机号等文字信息。',
    },
    {
      name: '模糊（毛玻璃）',
      desc: '对区域做高斯模糊，画面更柔和自然，适合人脸、背景等需要保留轮廓但不想被辨认的场景。',
    },
    {
      name: '几何色块',
      desc: '六边形、圆形、菱形、三角形用规则几何形状遮盖，既有辨识度又能有效遮挡，适合希望画面更有趣的场合。',
    },
    {
      name: '散点',
      desc: '用大小不一的颗粒点缀覆盖区域，装饰性较强，适合背景或面积较大的非关键区域。',
    },
    {
      name: '画笔 / 橡皮擦 / 强度',
      desc: '画笔尺寸决定涂抹范围，橡皮擦用于精确修正，马赛克强度决定遮盖程度；三者配合可以只处理该处理的局部。',
    },
  ],
  faqs: [
    {
      q: '打码之后还能还原出原内容吗？',
      a: '不能。方块与几何色块样式是直接替换像素信息的，模糊样式也是对像素做混合处理，原始细节不会被保留在导出的图片里。',
    },
    {
      q: '涂错了怎么办？',
      a: '切换到「橡皮擦」工具，在涂错的地方擦一下即可恢复原样，然后重新选样式和画笔尺寸涂抹。',
    },
    {
      q: '一次可以给几张图片打码？',
      a: '一次处理一张。完成并导出后，再添加下一张继续处理即可。',
    },
    {
      q: '图片会上传到服务器吗？',
      a: '不会。所有涂抹与导出都在你的浏览器本地完成，图片不会离开设备，也不会经过任何第三方处理服务。',
    },
    {
      q: '支持哪些图片格式？',
      a: '支持 JPG、PNG 等常见格式，导出为 PNG。原图其他区域不受影响，画质保持不变。',
    },
  ],
}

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
    <>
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

    <ToolGuide data={mosaicGuide} />
    <Footer />
    </>
  )
}

