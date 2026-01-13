/**
 * Google Analytics 事件埋点工具
 * 用于追踪用户交互行为
 */

// 扩展 Window 接口以支持 gtag
declare global {
  interface Window {
    gtag?: (
      command: 'event' | 'js' | 'config',
      actionOrConfig: string | Date,
      params?: Record<string, any>
    ) => void
  }
}

/**
 * 发送事件埋点
 * @param action 事件动作名称，如 'click_download'
 * @param params 事件参数，如 { label: 'download_modal', value: 1 }
 */
export function trackEvent(
  action: string,
  params?: Record<string, any>
) {
  console.log('trackEvent', action, params)
  // 服务端渲染时不执行
  if (typeof window === 'undefined') return
  
  // 检查 gtag 是否可用
  if (!window.gtag) {
    console.warn('[Analytics] gtag is not available')
    return
  }

  // 发送事件到 Google Analytics
  window.gtag('event', action, {
    event_category: 'interaction',
    ...params,
  })
}
