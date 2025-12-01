'use client'

/**
 * 百度统计页面浏览跟踪组件
 * 用于 Next.js App Router 的客户端路由跟踪
 * 在路由变化时自动发送页面浏览统计
 */
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export default function BaiduPageView() {
  const pathname = usePathname()
  const prevPathnameRef = useRef<string>('')

  // 组件挂载时输出日志
  useEffect(() => {
    console.log('[BaiduPageView] 🚀 组件已挂载，当前路径:', pathname)
  }, [])

  useEffect(() => {
    // 仅在客户端执行
    if (typeof window === 'undefined') {
      console.log('[BaiduPageView] SSR 环境，跳过')
      return
    }

    // 如果路径没有变化，跳过（首次加载除外）
    if (prevPathnameRef.current === pathname && prevPathnameRef.current !== '') {
      return
    }

    prevPathnameRef.current = pathname
    console.log('[BaiduPageView] 📍 路径变化，新路径:', pathname)

    // 本地开发环境也输出日志（但可能不发送统计）
    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '[::1]' ||
      window.location.hostname.startsWith('192.168.') ||
      window.location.hostname.startsWith('10.') ||
      window.location.hostname.startsWith('172.')

    // 构建完整的页面路径（包含查询参数）
    const fullPath = window.location.pathname + window.location.search

    if (isLocal) {
      console.log('[BaiduPageView] 本地环境，已禁用页面跟踪，路径:', fullPath)
      // 本地环境也检查 _hmt 是否存在
      if (window._hmt && Array.isArray(window._hmt)) {
        console.log('[BaiduPageView] 本地环境：_hmt 已加载，但不会发送统计')
      } else {
        console.log('[BaiduPageView] 本地环境：_hmt 未加载')
      }
      return
    }

    // 等待百度统计脚本加载完成
    let retryCount = 0
    const maxRetries = 50 // 最多重试 5 秒

    const trackPageView = () => {
      // 检查 _hmt 是否存在
      if (!window._hmt) {
        retryCount++
        if (retryCount < maxRetries) {
          console.log(`[BaiduPageView] ⏳ 等待 _hmt 初始化... (${retryCount}/${maxRetries})`)
          setTimeout(trackPageView, 100)
        } else {
          console.warn('[BaiduPageView] ⚠️ _hmt 未初始化，请检查 hm.js 是否加载成功')
          console.warn('[BaiduPageView] 请在 Network 标签中查看 hm.baidu.com/hm.js 的加载状态')
        }
        return
      }

      // 尝试发送页面浏览统计
      try {
        if (typeof window._hmt.push === 'function') {
          window._hmt.push(['_trackPageview', fullPath])
          console.log('[BaiduPageView] ✅ 页面跟踪已发送:', fullPath)
        } else {
          retryCount++
          if (retryCount < maxRetries) {
            console.log(`[BaiduPageView] ⏳ 等待百度统计脚本加载... (${retryCount}/${maxRetries})`)
            console.log('[BaiduPageView] 当前 _hmt 类型:', typeof window._hmt, 'push 方法:', typeof window._hmt.push)
            setTimeout(trackPageView, 100)
          } else {
            console.warn('[BaiduPageView] ⚠️ 百度统计脚本加载超时')
            console.warn('[BaiduPageView] 请检查 Network 标签中 hm.js 是否加载成功')
          }
        }
      } catch (error) {
        console.error('[BaiduPageView] ❌ 发送页面跟踪时出错:', error)
      }
    }

    // 延迟一点时间确保路由完全切换完成
    const timer = setTimeout(trackPageView, 100)

    return () => clearTimeout(timer)
  }, [pathname])

  // 不渲染任何内容
  return null
}

// 扩展 Window 接口以支持 _hmt
declare global {
  interface Window {
    _hmt?: any[]
  }
}

