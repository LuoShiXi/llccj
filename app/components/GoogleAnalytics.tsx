'use client'

/**
 * Google Analytics (gtag.js) 组件
 * 仅在客户端执行
 * 本地开发环境不加载
 */
import { useEffect } from "react"

export default function GoogleAnalytics() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    const hostname = window.location.hostname

    const isLocal =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]' ||
      /^192\.168\./.test(hostname) ||
      /^10\./.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(hostname)

    if (isLocal) {
      console.log('[GoogleAnalytics] 本地环境，已禁用 Google Analytics')
      return
    }

    if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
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
