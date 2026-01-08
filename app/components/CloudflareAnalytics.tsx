'use client'

/**
 * Cloudflare Web Analytics 组件
 * 仅在客户端执行，避免 SSR hydration 错误
 * 本地开发环境不加载
 */
import { useEffect } from "react"

export default function CloudflareAnalytics() {
  useEffect(() => {
    // 仅在客户端执行
    if (typeof window === "undefined") return

    // 本地开发环境不加载统计
    // Next.js 不使用 import.meta.env，通过 hostname 判断
    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '[::1]' ||
      window.location.hostname.startsWith('192.168.') ||
      window.location.hostname.startsWith('10.') ||
      window.location.hostname.startsWith('172.')

    if (isLocal) {
      console.log('[CloudflareAnalytics] 本地环境，已禁用 Cloudflare Web Analytics')
      return
    }

    // 检查是否已经加载过 Cloudflare Analytics
    if (document.querySelector('script[src*="cloudflareinsights.com"]')) {
      return
    }

    // 排除携带 _rsc 参数的请求（Next.js 内部数据请求），确保统计的是真实用户访问
    if (window.location.search.includes('_rsc')) {
      return
    }

    // 动态加载 Cloudflare Web Analytics 脚本
    const script = document.createElement('script')
    script.defer = true
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
    script.setAttribute('data-cf-beacon', '{"token": "8f137dce0a2e426ba6b824c8f60a3d2d"}')

    // 将脚本添加到 head
    const head = document.head || document.getElementsByTagName('head')[0]
    head.appendChild(script)
  }, [])

  // 不渲染任何内容
  return null
}

