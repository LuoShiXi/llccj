'use client'

/**
 * Google AdSense 脚本加载组件
 * - 仅在客户端执行，本地开发环境不加载
 * - 延迟加载：等页面 load 完成且浏览器空闲后再插入脚本，
 *   访客网络连不上 Google 时不会拖慢页面显示和工具使用
 * - 这里只加载脚本，不放广告位；广告位通过审核后再单独添加
 */
import { useEffect } from "react"

const ADSENSE_CLIENT = 'ca-pub-5810376141023926'

export default function GoogleAdSense() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    const hostname = window.location.hostname

    const isLocal =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]' ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('172.')

    if (isLocal) {
      console.log('[GoogleAdSense] 本地环境，已禁用 Google AdSense')
      return
    }

    let cancelled = false
    let timer: number | undefined

    const inject = () => {
      if (cancelled) return
      if (document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
        return
      }
      const script = document.createElement('script')
      script.async = true
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`
      script.crossOrigin = 'anonymous'
      document.head.appendChild(script)
    }

    const schedule = () => {
      if (cancelled) return
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(inject, { timeout: 4000 })
      } else {
        timer = window.setTimeout(inject, 2000)
      }
    }

    if (document.readyState === 'complete') {
      schedule()
    } else {
      window.addEventListener('load', schedule, { once: true })
    }

    return () => {
      cancelled = true
      window.removeEventListener('load', schedule)
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [])

  return null
}
