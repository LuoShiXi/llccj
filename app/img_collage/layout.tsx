import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/img_collage`;
const TITLE_CN = "在线图片编辑器 - 拼接裁剪 & 滤镜背景 & 长图高清导出 | IMeL";
const TITLE_EN = "Free Online Image Editor - Crop, Filter, Collage, HD Export";
const TITLE = TITLE_CN;
const DESCRIPTION_CN = "免费在线图片编辑工具使用页面，专业的图片裁剪、滤镜、拼接功能。支持多图自由拼接、拖拽调整位置、旋转缩放、智能裁剪、照片滤镜（12种风格）、磁性对齐，自定义背景颜色和背景图片，添加边框，高清无水印导出。100%安全本地处理，所有图片不上传服务器，无需注册，手机电脑都能流畅使用，完全免费！";
const DESCRIPTION_EN = "Free online image editor, 100% secure with no server upload, pure frontend HTML5 Canvas processing. Upload multiple images for free image editing with drag, scale, rotate, crop image, photo filters (12 styles), magnetic snap alignment, custom background colors and images, multi-resolution HD export. Completely free, no registration required, works on mobile and desktop.";
// SEO优化：Meta Description 应控制在 25-160 字符之间
const DESCRIPTION = "免费在线图片编辑工具，支持多图拼接、拖拽调整、旋转裁剪、照片滤镜、磁性对齐、自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，完全免费。Free image editor with crop, filter, collage, HD export.";
const KEYWORDS = "在线图片编辑,图片编辑工具,照片编辑,图片裁剪,在线裁剪,照片滤镜,图片滤镜,图片拼接,合并长图,长图生成器,图片合成,拖拽调整,旋转裁剪,磁性对齐,自定义背景,自定义边框,高清导出,无水印,免费图片编辑,Image editor,Photo editor,Crop image,Image filter,Photo filter,Image collage,Stitch images";
const IMAGE_URL = `${SITE_URL}/img/LOGO.png`;

export const metadata: Metadata = {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  keywords: KEYWORDS,
  authors: [{ name: "IMeL" }],
  robots: "index, follow",
  openGraph: {
    type: "website",
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION_CN,
    images: [
      {
        url: IMAGE_URL,
        width: 1200,
        height: 630,
      },
    ],
    locale: "zh_CN",
    siteName: "在线图片编辑工具",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION_CN,
    images: [IMAGE_URL],
  },
  alternates: {
    canonical: PAGE_URL,
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "application-name": "在线图片编辑工具",
    "theme-color": "#3b82f6",
  },
}

export default function ImageCollageLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

