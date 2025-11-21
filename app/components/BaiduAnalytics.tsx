/**
 * 百度统计组件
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
    const isLocal = 
      import.meta.env.DEV || 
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

    // 延迟加载，避免阻塞页面渲染
    const loadScript = () => {
      // 初始化 _hmt 数组
      window._hmt = window._hmt || []

      // 创建并执行统计脚本
      const script = document.createElement("script")
      script.src = `https://hm.baidu.com/hm.js?${BAIDU_ANALYTICS_ID}`
      script.async = true
      script.defer = true
      
      const s = document.getElementsByTagName("script")[0]
      if (s && s.parentNode) {
        s.parentNode.insertBefore(script, s)
      }
    }

    // 页面加载完成后再加载统计脚本
    if (document.readyState === 'complete') {
      // 使用 requestIdleCallback 在浏览器空闲时加载
      if ('requestIdleCallback' in window) {
        requestIdleCallback(loadScript, { timeout: 2000 })
      } else {
        setTimeout(loadScript, 1000)
      }
    } else {
      window.addEventListener('load', () => {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(loadScript, { timeout: 2000 })
        } else {
          setTimeout(loadScript, 1000)
        }
      }, { once: true })
    }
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

