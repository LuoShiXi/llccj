import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/img_collage`;
const TITLE_CN = "免费在线拼图工具 - 图片拼接裁剪、高清导出、多图排列";
const TITLE_EN = "Free Image Collage Tool";
const TITLE = `${TITLE_CN} | ${TITLE_EN}`;
const DESCRIPTION_CN = "免费在线拼图工具使用页面，专业的图片拼接裁剪功能。支持多图自由拼接、拖拽调整位置、旋转缩放、智能裁剪、磁性对齐，自定义背景颜色和背景图片，添加拼图边框，高清无水印导出。100%安全本地处理，所有图片不上传服务器，无需注册，手机电脑都能流畅使用，完全免费！";
const DESCRIPTION_EN = "Free online image collage tool, 100% secure with no server upload, pure frontend HTML5 Canvas processing. Upload multiple images for free collage editing with drag, scale, rotate, crop image, online image crop, magnetic snap alignment, custom background colors and images, multi-resolution HD export. Completely free, no registration required, works on mobile and desktop.";
// SEO优化：Meta Description 应控制在 25-160 字符之间
const DESCRIPTION = "免费在线拼图工具，支持多图拼接、拖拽调整、旋转裁剪、磁性对齐、自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，完全免费。Free image collage tool with drag, rotate, crop, HD export.";
const KEYWORDS = "在线拼图,图片拼接,合并长图,长图生成器,图片裁剪,在线裁剪,图片合成,拼图工具,拖拽调整,旋转裁剪,磁性对齐,自定义背景,自定义边框,高清导出,无水印,免费拼图,Image collage,Stitch images,Merge images,Combine images,Crop image";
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
    siteName: "在线拼图工具",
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
    "application-name": "在线拼图工具",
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

