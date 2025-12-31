import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/disclaimer`;
const TITLE = "免责声明 - 在线图片编辑工具 | IMeL";
const DESCRIPTION = "在线图片编辑工具的免责声明。本网站提供的照片滤镜功能使用通用的图像处理算法实现，所有滤镜算法均为独立开发，不涉及任何第三方知识产权。";
const KEYWORDS = "免责声明,法律声明,在线图片编辑工具";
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

export default function DisclaimerLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params?: Promise<Record<string, string | string[]>>
}) {
  // 静态路由，不需要使用 params
  return children
}

