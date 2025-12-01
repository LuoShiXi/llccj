import type { Metadata } from 'next'
import { ThemeProvider } from '~/contexts/ThemeContext'
import BaiduAutoPush from '~/components/BaiduAutoPush'
import BaiduPageView from '~/components/BaiduPageView'
import './globals.css'
const logo = '/img/LOGO.png'

const title = "免费在线拼图工具 - 自由排列 & 拼接裁剪 & 超高清导出"
const desc = "照片图片拼接，多图自由拖拽、支持网格、旋转缩放裁剪、加背景边框，一键高清无水印导出。在线网页版，手机电脑都能用，100%免费无需注册！"
const keywords = "免费在线拼图工具，支持多图上传、拖拽自由排列、自由裁剪、背景边框、九宫格、长图拼接，一键高清 PNG 导出无水印。无需下载，手机电脑即用，专业图片拼接教程与技巧。"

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
    template: "%s | 在线拼图工具"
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
    siteName: "在线拼图工具",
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
    "application-name": "在线拼图工具",
    "theme-color": "#3b82f6",
  },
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
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
                    const theme = localStorage.getItem('themeMode');
                    if (theme === 'dark') {
                      document.documentElement.classList.add('dark');
                    } else {
                      document.documentElement.classList.remove('dark');
                    }
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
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
                
                // 检查是否已经加载过 hm.js 脚本
                var existingScript = document.querySelector('script[src*="hm.baidu.com/hm.js"]');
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
                  hm.src = "https://hm.baidu.com/hm.js?b9d4737f2a36ae19629211465ce7f596";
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
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <BaiduPageView />
        <BaiduAutoPush />
      </body>
    </html>
  )
}

