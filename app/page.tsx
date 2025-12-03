// 服务器组件：导出路由段配置（dynamic、revalidate 等）
// 这些配置只能在服务器组件中使用
export const dynamic = 'force-static'
export const revalidate = false

// 导入客户端组件
import HomeClient from '~/components/HomeClient'

// 服务器组件包装器
export default function Home() {
  return <HomeClient />
}
