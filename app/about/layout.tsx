import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/about`;
const TITLE = "关于我们 - 在线图片编辑工具介绍 | IMeL";
const DESCRIPTION = "了解免费在线图片编辑工具的开发者 IMeL。一个热爱创意设计的开发者，致力于打造简单易用、完全免费的在线图片编辑工具。专注于图片处理、图片编辑、图片裁剪、照片滤镜等实用工具开发，所有工具100%安全本地处理，保护用户隐私。";
const KEYWORDS = "关于我,开发者,在线图片编辑工具,IMeL";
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

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

