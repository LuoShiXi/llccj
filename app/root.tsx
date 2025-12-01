import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router"

import type { Route } from "./+types/root"
import "~/static/css/app.css"
import BaiduAutoPush from "~/components/BaiduAutoPush"
import { ThemeProvider } from "~/contexts/ThemeContext"
import logo from "~/static/img/LOGO.png"
import type { ReactNode } from "react"

export const links: Route.LinksFunction = () => [
  {
    rel: "icon",
    type: "image/png",
    href: logo,
  },
]

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <meta name="baidu-site-verification" content="codeva-KvTPGPM6Gy" />
        <meta name="baidu-site-verification" content="codeva-vWO9f5OdHi" />
        <meta name="google-site-verification" content="HNcrKYpwX0PxOAhc7uTNZcD63cDn2XVC7RzHu66zqPM" />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=yes, viewport-fit=cover" />
        {/* 首页静态 SEO meta 标签 - 确保搜索引擎爬虫能直接抓取到（SPA 模式下的后备方案） */}
        <meta name="keywords" content="拼图工具,图片拼接功能,在线拼图说明,产品介绍,功能特性,拼图教程,长图拼接,拼长图,九宫格,在线拼图,在线拼接,图片裁剪,在线图片裁剪,图片在线裁剪,图片裁剪工具,在线裁剪,裁剪图片,图片编辑裁剪,高分辨率,在线图片编辑,图片合成,图片合成工具,拼图制作,图片排版,图片设计" />
        <meta name="description" content="免费在线拼图工具，图片拼接裁剪一键搞定！支持多图自由拼接、拖拽调整、旋转裁剪、磁性对齐，自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，手机电脑都能用，完全免费！" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  // 只在客户端执行，避免 SSR 错误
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
        <Meta />
        <Links />
        {/* 百度统计代码 - 按照官方推荐方式直接放在 </head> 标签前 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // 本地开发环境不加载统计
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
                
                // 百度统计官方推荐代码
                var _hmt = _hmt || [];
                (function() {
                  var hm = document.createElement("script");
                  hm.src = "https://hm.baidu.com/hm.js?b9d4737f2a36ae19629211465ce7f596";
                  var s = document.getElementsByTagName("script")[0];
                  s.parentNode.insertBefore(hm, s);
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
        <BaiduAutoPush />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const isProductPage = location.pathname === '/img_collage'
  const isAboutPage = location.pathname === '/about'

  // 首页、产品介绍页和关于页使用自然滚动布局，其他页面使用固定高度布局
  if (isHomePage || isProductPage || isAboutPage) {
    return <Outlet />
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'hidden',
      width: '100%',
      maxWidth: '100vw'
    }}>
      <Outlet />
    </div>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!"
  let details = "An unexpected error occurred."
  let stack: string | undefined

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error"
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message
    stack = error.stack
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  )
}
