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

    // 检查是否已经加载过百度统计
    if (window._hmt) return

    // 初始化 _hmt 数组
    window._hmt = window._hmt || []

    // 创建并执行统计脚本
    const script = document.createElement("script")
    script.src = `https://hm.baidu.com/hm.js?${BAIDU_ANALYTICS_ID}`
    script.async = true
    
    const s = document.getElementsByTagName("script")[0]
    if (s && s.parentNode) {
      s.parentNode.insertBefore(script, s)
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

