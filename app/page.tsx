// ============================================
// 路由段配置（Route Segment Config）
// ============================================
// 这些配置只能在服务器组件中使用
// 
// dynamic = 'force-static'
//   - 强制静态生成，页面在构建时预渲染为静态 HTML
//   - 不会在运行时动态渲染
//   - 生成的 HTML 文件位于 .next/server/app/page.html
//
// revalidate = false
//   - 关闭 ISR (Incremental Static Regeneration)
//   - 页面完全静态，不会自动重新生成
//   - 如需更新内容，需要重新构建
// ============================================
export const dynamic = 'force-static'
export const revalidate = false

// 导入客户端组件
import HomeClient from '~/components/HomeClient'

// 服务器组件包装器
export default function Home() {
  return <HomeClient />
}
