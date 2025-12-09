import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/tutorial`;
const TITLE = "在线图片编辑工具使用教程 - 图片裁剪、多图拼接完整指南 | IMeL";
const DESCRIPTION = "免费在线图片编辑工具详细使用教程，包含图片裁剪教程、多图拼接教程、长图制作教程、照片滤镜使用教程等。手把手教你如何使用在线图片编辑器进行图片裁剪、图片拼接、长图生成、照片滤镜等操作。所有教程配有详细步骤说明和操作技巧，适合新手和进阶用户。";
const KEYWORDS = "图片编辑教程,图片裁剪教程,多图拼接教程,长图制作教程,照片滤镜教程";
const IMAGE_URL = `${SITE_URL}/img/LOGO.png`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: KEYWORDS,
  authors: [{ name: "IMeL" }],
  robots: "index, follow",
  openGraph: {
    type: "website",
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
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
    description: DESCRIPTION,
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

export default function TutorialLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

