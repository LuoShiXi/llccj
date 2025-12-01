'use client'

/**
 * 百度自动推送组件
 * 仅在客户端执行，避免 SSR hydration 错误
 */
import { useEffect } from "react";

export default function BaiduAutoPush() {
  useEffect(() => {
    // 仅在客户端执行
    if (typeof window === "undefined") return;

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
      console.log('[BaiduAutoPush] 本地环境，已禁用百度自动推送')
      return
    }

    // 延迟加载，避免阻塞页面渲染
    const loadScript = () => {
      const bp = document.createElement("script");
      const curProtocol = window.location.protocol.split(":")[0];
      
      if (curProtocol === "https") {
        bp.src = "https://zz.bdstatic.com/linksubmit/push.js";
      } else {
        bp.src = "http://push.zhanzhang.baidu.com/push.js";
      }
      bp.async = true
      bp.defer = true
      
      const s = document.getElementsByTagName("script")[0];
      if (s && s.parentNode) {
        s.parentNode.insertBefore(bp, s);
      }
    }

    // 页面加载完成后再加载推送脚本
    if (document.readyState === 'complete') {
      // 使用 requestIdleCallback 在浏览器空闲时加载
      if ('requestIdleCallback' in window) {
        requestIdleCallback(loadScript, { timeout: 2000 })
      } else {
        setTimeout(loadScript, 1500)
      }
    } else {
      window.addEventListener('load', () => {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(loadScript, { timeout: 2000 })
        } else {
          setTimeout(loadScript, 1500)
        }
      }, { once: true })
    }
  }, []);

  // 不渲染任何内容
  return null;
}

