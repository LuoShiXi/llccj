import type { Metadata, Viewport } from 'next'
import BaiduAutoPush from '~/components/BaiduAutoPush'
import BaiduPageView from '~/components/BaiduPageView'
import './globals.css'
const logo = '/img/LOGO.png'

const title = "免费在线图片编辑器 - 裁剪拼接滤镜高清导出 | IMeL"
const desc = "免费在线图片编辑工具，支持多图拼接、图片在线裁剪、12种照片滤镜、磁性吸附对齐、自动网格排列、自定义背景、边框设置、多倍清晰度导出等功能。所有处理在浏览器本地完成，100%保护隐私，无需注册即可使用。"
const keywords = "在线图片编辑,图片裁剪,图片拼接,照片滤镜,免费图片编辑,图片边框,自动排列,磁性吸附"

export const metadata: Metadata = {
  metadataBase: new URL('https://llccj.cn'),
  icons: {
    icon: logo,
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
    <html lang="zh-CN">
      <head>
        {/* 百度验证码 */}
        <meta name="baidu-site-verification" content="codeva-KvTPGPM6Gy" />
        <meta name="baidu-site-verification" content="codeva-vWO9f5OdHi" />
        {/* 360站点验证 */}
        <meta name="360-site-verification" content="faf215d11319f6e76d6afa7bb9548a6d" />
        {/* 移动端优化：iOS Safari 配置 */}
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-touch-fullscreen" content="no" />
        {/* 百度统计脚本 - 使用内联script避免重复加载 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // 防止重复执行（React StrictMode 会双重渲染）
                if (window.__BAIDU_ANALYTICS_LOADED__) {
                  console.log('[BaiduAnalytics] 脚本已加载，跳过重复加载');
                  return;
                }
                
                var isLocal = 
                  window.location.hostname === 'localhost' || 
                  window.location.hostname === '127.0.0.1' ||
                  window.location.hostname === '[::1]' ||
                  window.location.hostname.startsWith('192.168.') ||
                  window.location.hostname.startsWith('10.') ||
                  window.location.hostname.startsWith('172.');
                
                if (isLocal) {
                  console.log('[BaiduAnalytics] 本地环境，已禁用百度统计');
                  return;
                }
                
                // 检查是否已经加载过 hm.js 脚本（支持代理路径和原始路径）
                var existingScript = document.querySelector('script[src*="hm.js?b9d4737f2a36ae19629211465ce7f596"]');
                if (existingScript) {
                  console.log('[BaiduAnalytics] hm.js 脚本已存在，跳过加载');
                  window.__BAIDU_ANALYTICS_LOADED__ = true;
                  return;
                }
                
                // 初始化 _hmt 数组（必须在脚本加载前初始化）
                window._hmt = window._hmt || [];
                console.log('[BaiduAnalytics] 初始化 _hmt 数组');
                
                (function() {
                  var hm = document.createElement("script");
                  // 使用代理路径，避免被广告拦截器拦截
                  // 通过 next.config.js 的 rewrite 将 /baidu/* 代理到 https://hm.baidu.com/*
                  hm.src = "/baidu/hm.js?b9d4737f2a36ae19629211465ce7f596";
                  hm.async = true;
                  
                  // 添加加载成功和失败的回调
                  hm.onload = function() {
                    window.__BAIDU_ANALYTICS_LOADED__ = true;
                    console.log('[BaiduAnalytics] ✅ hm.js 加载成功');
                    if (window._hmt && Array.isArray(window._hmt)) {
                      console.log('[BaiduAnalytics] _hmt 已就绪，可以发送统计');
                    }
                  };
                  
                  hm.onerror = function() {
                    console.error('[BaiduAnalytics] ❌ hm.js 加载失败，请检查网络或 CORS 设置');
                  };
                  
                  var s = document.getElementsByTagName("script")[0];
                  s.parentNode.insertBefore(hm, s);
                  console.log('[BaiduAnalytics] 开始加载 hm.js');
                })();
              })();
            `,
          }}
        />
      </head>
      <body>
        {children}
        <BaiduPageView />
        <BaiduAutoPush />
      </body>
    </html>
  )
}

