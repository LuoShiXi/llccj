import type { Metadata } from 'next'
import { ThemeProvider } from '~/contexts/ThemeContext'
import BaiduAutoPush from '~/components/BaiduAutoPush'
import BaiduPageView from '~/components/BaiduPageView'
import './globals.css'
const logo = '/img/LOGO.png'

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
    default: "免费在线拼图工具 - 自由拼接裁剪 | 背景加边框 | 高清无水印导出",
    template: "%s | 在线拼图工具"
  },
  description: "免费在线拼图工具，图片拼接裁剪一键搞定！支持多图自由拼接、拖拽调整、旋转裁剪、磁性对齐，自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，手机电脑都能用，完全免费！",
  keywords: "拼图工具,在线拼图,图片拼接,长图拼接,拼长图,九宫格,图片裁剪,在线裁剪,图片合成,拼图制作,图片排版,图片设计,高清导出,免费拼图",
  authors: [{ name: "IMeL" }],
  robots: "index, follow",
  openGraph: {
    type: "website",
    url: "https://llccj.cn/",
    title: "免费在线拼图工具 - 自由拼接裁剪 | 背景加边框 | 高清无水印导出",
    description: "免费在线拼图工具，图片拼接裁剪一键搞定！支持多图自由拼接、拖拽调整、旋转裁剪、磁性对齐，自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，手机电脑都能用，完全免费！",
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
    title: "免费在线拼图工具 - 自由拼接裁剪 | 背景加边框 | 高清无水印导出",
    description: "免费在线拼图工具，图片拼接裁剪一键搞定！支持多图自由拼接、拖拽调整、旋转裁剪、磁性对齐，自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，手机电脑都能用，完全免费！",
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

