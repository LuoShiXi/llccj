// app/components/Footer.tsx
import { useState, useEffect } from "react"
import { type ThemeMode } from "~/theme/homeTheme"

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const [themeMode, setThemeMode] = useState<ThemeMode>('light')

  // 从 localStorage 读取主题设置，并监听主题变化
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // 初始化主题
      const updateTheme = () => {
        const savedTheme = localStorage.getItem('themeMode')
        const mode = (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light'
        setThemeMode(mode)
      }

      updateTheme()

      // 监听自定义事件（同页面内主题切换）
      const handleThemeChange = (e: CustomEvent) => {
        if (e.detail?.themeMode) {
          setThemeMode(e.detail.themeMode)
        } else {
          updateTheme()
        }
      }
      window.addEventListener('themeChange', handleThemeChange as EventListener)

      // 监听 storage 事件（跨标签页主题切换）
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'themeMode' && e.newValue) {
          setThemeMode(e.newValue as ThemeMode)
        }
      }
      window.addEventListener('storage', handleStorageChange)

      return () => {
        window.removeEventListener('themeChange', handleThemeChange as EventListener)
        window.removeEventListener('storage', handleStorageChange)
      }
    }
  }, [])

  return (
    <footer className="w-full mt-auto transition-colors">
      <div className="flex flex-col items-center py-4 sm:py-6 gap-4">
        {/* 内链导航 */}
        <nav className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm">
          <a
            href="/"
            className="hover:underline transition-colors"
            style={{ color: themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? 'rgba(253, 230, 138, 1)' : 'rgba(194, 65, 12, 1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)'
            }}
          >
            首页
          </a>
          <a
            href="/img_collage"
            className="hover:underline transition-colors"
            style={{ color: themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? 'rgba(253, 230, 138, 1)' : 'rgba(194, 65, 12, 1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)'
            }}
          >
            开始编辑
          </a>
          <a
            href="/about"
            className="hover:underline transition-colors"
            style={{ color: themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? 'rgba(253, 230, 138, 1)' : 'rgba(194, 65, 12, 1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)'
            }}
          >
            关于我们
          </a>
        </nav>

        <div className="flex flex-col items-center gap-2">
          <div
            className="flex flex-row flex-nowrap gap-2 text-sm/6"
            style={{ color: themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)' }}
          >
            <span>Copyright ©&nbsp;{currentYear}&nbsp;</span>
            <a
              className="hover:underline hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
              style={{ color: 'inherit' }}
            >
              IMeL
            </a>
            <span className="max-sm:hidden">版权所有</span>
          </div>
          <span
            className="text-sm"
            style={{ color: themeMode === 'dark' ? 'rgba(253, 230, 138, 0.80)' : 'rgba(194, 65, 12, 0.75)' }}
          >
            {' '}
            <a target="_blank" rel="noopener noreferrer" href="https://beian.miit.gov.cn/">粤ICP备2025381904号-1</a>
          </span>
          <div
            className="text-xs text-center max-w-2xl px-4 mt-2"
            style={{ color: themeMode === 'dark' ? 'rgba(253, 230, 138, 0.60)' : 'rgba(194, 65, 12, 0.60)' }}
          >
            <p>
              免责声明：本网站提供的照片滤镜功能使用通用的图像处理算法实现，所有滤镜算法均为独立开发，不涉及任何第三方知识产权。滤镜名称均为通用描述性名称，与任何第三方品牌、商标或服务无关。
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

