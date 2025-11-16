// app/components/Footer.tsx
import { useState, useEffect } from "react"
import { getTheme, type ThemeMode } from "~/theme/homeTheme"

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
  
  const theme = getTheme(themeMode)
  
  return (
    <footer 
      className="w-full mt-auto transition-colors"
      style={{
        backgroundColor: 'transparent',
      }}
    >
      <div className="flex flex-col items-center py-2">
        <div 
          className="flex flex-col gap-4 text-sm/6 sm:flex-row sm:gap-2"
          style={{ color: themeMode === 'dark' ? 'rgba(156, 163, 175, 1)' : 'rgba(107, 114, 128, 1)' }}
        >
          <span>Copyright ©&nbsp;{currentYear}&nbsp;</span>
          <a 
            className="hover:underline"
            style={{ color: 'inherit' }}
          >
            IMeL
          </a>
          <span className="max-sm:hidden">版权所有</span>
        </div>
        <span 
          className="text-sm"
          style={{ color: themeMode === 'dark' ? 'rgba(107, 114, 128, 1)' : 'rgba(107, 114, 128, 1)' }}
        >
          {' '}ICP备案/许可证号：<a 
            href="https://beian.miit.gov.cn/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:underline"
            style={{ color: 'inherit' }}
          >
            粤ICP备2025381904号
          </a>
        </span>
      </div>
    </footer>
  )
}

