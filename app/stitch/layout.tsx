import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/stitch`;
const TITLE_CN = "在线长图拼接工具 - 纵向横向网格布局一键拼接 | IMeL";
const TITLE_EN = "Online Long Image Stitcher - Vertical & Horizontal Multi-Image Joiner";
const TITLE = TITLE_CN;
const DESCRIPTION_CN = "免费在线长图拼接工具，支持多张图片纵向、横向和网格布局（1-3行×1-3列）自由拼接。可自定义间距、背景透明，支持 JPG/PNG 高清无损导出，纯本地 Canvas 处理，零上传更安全。";
// SEO优化：Meta Description 应控制在 25-160 字符之间
const DESCRIPTION = DESCRIPTION_CN;
const KEYWORDS = "长图拼接,图片拼接工具,纵向拼图,横向拼图,网格布局拼接,多行多列拼图,照片矩阵排列,图片宫格制作,无损拼接,在线图片合成,电影截图拼接,HTML5图片拼接,图片在线编辑,在线编辑图片,图片在线处理,长图制作,拼长图,照片拼接APP,截图拼接,台词拼接,微信聊天记录拼接,多图合并,无缝拼图,朋友圈九宫格,微信长图,在线拼图工具";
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

export default function StitchLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
