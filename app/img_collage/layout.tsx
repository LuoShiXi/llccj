import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/img_collage`;
const TITLE_CN = "免费在线图片编辑器 - 裁剪拼接滤镜高清导出 | IMeL";
const TITLE_EN = "Free Online Image Editor - Crop, Filter, Collage, HD Export";
const TITLE = TITLE_CN;
const DESCRIPTION_CN = "免费在线图片编辑工具，支持图片裁剪、滤镜处理、多图拼接等功能。所有处理在浏览器本地完成，100%保护隐私，无需注册即可使用。";
const DESCRIPTION_EN = "Free online image editor with crop, filter, and collage features. All processing is done locally in your browser, 100% secure, no registration required.";
// SEO优化：Meta Description 应控制在 25-160 字符之间
const DESCRIPTION = DESCRIPTION_CN;
const KEYWORDS = "在线图片编辑,图片裁剪,图片拼接,照片滤镜,免费图片编辑";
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

