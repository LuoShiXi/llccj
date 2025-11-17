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
import GlobalHeader from "~/components/GlobalHeader"
import BaiduAutoPush from "~/components/BaiduAutoPush"
import BaiduAnalytics from "~/components/BaiduAnalytics"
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
    <html lang="zh-CN">
      <head>
        <meta name="baidu-site-verification" content="codeva-KvTPGPM6Gy" />
        <meta name="baidu-site-verification" content="codeva-vWO9f5OdHi" />
        <meta name="google-site-verification" content="HNcrKYpwX0PxOAhc7uTNZcD63cDn2XVC7RzHu66zqPM" />
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=yes, viewport-fit=cover" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <BaiduAnalytics />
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

  // 首页使用自然滚动布局，其他页面使用固定高度布局
  if (isHomePage) {
    return <Outlet />
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'hidden'
    }}>
      <GlobalHeader />
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        overflow: 'auto',
        minHeight: 0,
        width: '100%'
      }}>
        <Outlet />
      </div>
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
