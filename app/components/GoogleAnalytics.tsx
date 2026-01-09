'use client'

/**
 * Google Analytics (gtag.js) 组件
 * 仅在客户端执行
 * 本地开发环境不加载
 */
import { useEffect } from "react"

export default function GoogleAnalytics() {
  useEffect(() => {
    // 仅在客户端执行
    if (typeof window === "undefined") return

    // 本地开发环境不加载统计
    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '[::1]' ||
      window.location.hostname.startsWith('192.168.') ||
      window.location.hostname.startsWith('10.') ||
      window.location.hostname.startsWith('172.')

    if (isLocal) {
      console.log('[GoogleAnalytics] 本地环境，已禁用 Google Analytics')
      return
    }

    // 检查是否已经加载过 Google Analytics
    if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
      return
    }

    // 排除携带 _rsc 参数的请求（Next.js 内部数据请求）
    if (window.location.search.includes('_rsc')) {
      return
    }

    // 1. 加载 gtag.js 脚本
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-Z6YF8TB1E7'
    document.head.appendChild(script)

    // 2. 初始化 gtag
    const inlineScript = document.createElement('script')
    inlineScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-Z6YF8TB1E7');
    `
    document.head.appendChild(inlineScript)
  }, [])

  return null
}
