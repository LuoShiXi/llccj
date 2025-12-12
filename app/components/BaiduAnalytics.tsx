'use client'

/**
 * 百度统计组件（使用官方最新代码，已修复 unload 事件废弃问题）
 * 仅在客户端执行，避免 SSR hydration 错误
 */
import { useEffect } from "react"

// 百度统计代码ID
const BAIDU_ANALYTICS_ID = 'b9d4737f2a36ae19629211465ce7f596'

export default function BaiduAnalytics() {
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
      console.log('[BaiduAnalytics] 本地环境，已禁用百度统计')
      return
    }

    // 检查是否已经加载过百度统计
    if (window._hmt) return

    // 使用百度统计官方推荐代码（完全按照官方文档格式）
    // 官方代码格式：https://tongji.baidu.com/web/help/article?id=236&type=0
    // 完全按照官方推荐格式实现，确保使用最新版本的 hm.js
    window._hmt = window._hmt || []

      ; (function () {
        const hm = document.createElement("script")
        // 使用代理路径，避免被广告拦截器拦截
        // 通过 next.config.js 的 rewrite 将 /baidu/* 代理到 https://hm.baidu.com/*
        hm.src = `/baidu/hm.js?${BAIDU_ANALYTICS_ID}`
        hm.async = true // 异步加载，不阻塞渲染

        const s = document.getElementsByTagName("script")[0]
        if (s && s.parentNode) {
          s.parentNode.insertBefore(hm, s)
        }
      })()
  }, [])

  // 不渲染任何内容
  return null
}

// 扩展 Window 接口以支持 _hmt
declare global {
  interface Window {
    _hmt?: any[]
  }
}

