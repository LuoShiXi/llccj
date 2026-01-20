import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/crop`;
const TITLE_CN = "在线图片裁剪工具 - 不规则形状裁剪/不规则蒙版/头像圆角/透明PNG制作 | llccj.cn";
const TITLE = TITLE_CN;
const DESCRIPTION_CN = "免费在线图片裁剪工具。支持 1寸/2寸证件照裁剪及心形、圆形、云朵等 9+ 种创意形状蒙版，一键制作 PNG 透明背景图片。纯本地 Canvas 处理，保护隐私，高清无损导出。";
const DESCRIPTION = DESCRIPTION_CN;
const KEYWORDS = "在线图片裁剪,不规则裁剪,不规则形状裁剪,心形图片处理,头像圆角制作,PNG透明背景,图片裁剪工具,在线裁剪图片,图片尺寸修改,照片裁剪,微信头像裁剪,朋友圈封面裁剪,证件照裁剪,图片在线编辑,图片在线处理";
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

export default function CropLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
