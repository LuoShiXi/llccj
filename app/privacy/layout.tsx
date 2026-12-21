import type { Metadata } from 'next'

const SITE_URL = 'https://llccj.cn'
const PAGE_URL = `${SITE_URL}/privacy`
const TITLE = '隐私政策 - 在线图片编辑工具 | IMeL'
const DESCRIPTION = 'llccj.cn 隐私政策：图片在浏览器本地处理不上传服务器；说明访问统计、广告与 Cookie、第三方服务以及你的选择。'
const IMAGE_URL = `${SITE_URL}/img/LOGO.png`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  authors: [{ name: 'IMeL' }],
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: IMAGE_URL, width: 1200, height: 630 }],
    locale: 'zh_CN',
    siteName: '在线图片编辑工具',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [IMAGE_URL],
  },
  alternates: {
    canonical: PAGE_URL,
  },
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children
}
