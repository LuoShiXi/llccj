import type { Metadata } from 'next'

const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/mosaic`;
const TITLE_CN = "在线图片马赛克工具 - 图片部分模糊打码保护隐私 | llccj.cn";
const TITLE = TITLE_CN;
const DESCRIPTION_CN = "免费在线图片马赛克工具，支持图片局部打码、像素化和高斯模糊处理。画笔粗细可调，支持马赛克和毛玻璃两种样式，保护您的隐私信息。纯本地 Canvas 处理，零上传更安全。";
const DESCRIPTION = DESCRIPTION_CN;
const KEYWORDS = "图片马赛克,在线马赛克,图片打码,局部模糊,隐私保护,像素化,毛玻璃效果,在线图片处理,HTML5图片处理,图片在线编辑,在线编辑图片,图片在线处理,身份证打码,车牌打码,人脸打码,照片模糊处理,隐私遮挡,敏感信息消除,图片去敏,在线打码工具,照片打马赛克";;
const IMAGE_URL = `${SITE_URL}/img/LOGO.png`;

export const metadata: Metadata = {
  title: {
    absolute: TITLE,
  },
  description: DESCRIPTION,
  keywords: KEYWORDS,
  authors: [{ name: "llccj" }],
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

export default function MosaicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
