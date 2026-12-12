import type { Metadata, Viewport } from 'next'
import BaiduAnalytics from '~/components/BaiduAnalytics'
import BaiduAutoPush from '~/components/BaiduAutoPush'
import CloudflareAnalytics from '~/components/CloudflareAnalytics'
import GoogleAdSense from '~/components/GoogleAdSense'
import GoogleAnalytics from '~/components/GoogleAnalytics'
import './globals.css'
const logo = '/img/LOGO.png'

const title = "免费在线图片编辑工具 - 裁剪拼接滤镜高清导出 | IMeL"
const desc = "免费在线图片编辑工具，提供强大的图片自由编辑、长图无缝拼接、图片马赛克打码、脱敏处理、12种胶片滤镜等功能。支持证件隐私遮盖、电影台词拼接、社交媒体九宫格制作。纯本地浏览器处理，100%保护隐私安全。"
const keywords = "在线图片编辑,图片马赛克,图片打码,图片脱敏,长图拼接,图片裁剪,照片滤镜,证件打码工具,隐私保护,高清晰度图片导出,图片在线编辑,在线编辑图片,图片在线处理,免费在线修图,网页版图片处理,在线P图,网页版PS,在线修图网站,图片美化,照片编辑软件,无损图片处理"

export const metadata: Metadata = {
  metadataBase: new URL('https://llccj.cn'),
  icons: {
    icon: logo,
    shortcut: '/img/LOGO-big.png',
    apple: '/img/LOGO-big.png',
  },
  verification: {
    google: 'HNcrKYpwX0PxOAhc7uTNZcD63cDn2XVC7RzHu66zqPM',
  },
  // 默认 metadata（首页）
  title: {
    default: title,
    template: "%s | 在线图片编辑工具"
  },
  description: desc,
  keywords: keywords,
  authors: [{ name: "IMeL" }],
  robots: "index, follow",
  openGraph: {
    type: "website",
    url: "https://llccj.cn/",
    title,
    description: desc,
    images: [
      {
        url: "https://llccj.cn/img/LOGO.png",
        width: 1200,
        height: 630,
      },
    ],
    locale: "zh_CN",
    siteName: "在线图片编辑工具",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: desc,
    images: ["https://llccj.cn/img/LOGO.png"],
  },
  alternates: {
    canonical: "https://llccj.cn/",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "application-name": "在线图片编辑工具",
    "theme-color": "#3b82f6",
    // 移动端格式检测：禁止自动识别电话号码和邮箱，提升用户体验
    "format-detection": "telephone=no,email=no",
    // Google AdSense 站点关联（审核用）
    "google-adsense-account": "ca-pub-5810376141023926",
  },
}

// 单独导出 viewport（Next.js 13+ 要求）
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        {/* 百度验证码 */}
        <meta name="baidu-site-verification" content="codeva-KvTPGPM6Gy" />
        <meta name="baidu-site-verification" content="codeva-vWO9f5OdHi" />
        {/* 360站点验证 */}
        <meta name="360-site-verification" content="faf215d11319f6e76d6afa7bb9548a6d" />
        {/* 移动端优化：iOS Safari 配置 */}
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-touch-fullscreen" content="no" />
      </head>
      <body>
        {children}
        <BaiduAnalytics />
        <BaiduAutoPush />
        <CloudflareAnalytics />
        <GoogleAnalytics />
        <GoogleAdSense />
      </body>
    </html>
  )
}

