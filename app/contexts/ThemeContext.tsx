import { createContext, useContext, useState, useEffect, useLayoutEffect, type ReactNode } from "react"

type ThemeMode = 'light' | 'dark'

interface ThemeContextType {
  themeMode: ThemeMode
  setThemeMode: (mode: ThemeMode) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | null>(null)

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('themeMode')
      const mode = (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light'
      // 立即设置 HTML 的 dark 类（在渲染前）
      if (mode === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
      return mode
    }
    return 'light'
  })

  // 使用 useLayoutEffect 确保在渲染前设置 dark 类
  useLayoutEffect(() => {
    if (typeof window !== 'undefined') {
      if (themeMode === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }, [themeMode])
  
  // 组件挂载后再次确认（双重保险）
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('themeMode')
      const mode = (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light'
      if (mode !== themeMode) {
        setThemeMode(mode)
      }
      // 确保 HTML 元素有正确的 dark 类
      if (mode === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }, [])

  // 监听 localStorage 变化（跨标签页）和 themeChange 事件（同页面内切换）
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'themeMode' && e.newValue) {
          const mode = (e.newValue === 'dark' || e.newValue === 'light') ? e.newValue : 'light'
          setThemeMode(mode)
        }
      }
      
      const handleThemeChange = (e: Event) => {
        const customEvent = e as CustomEvent<{ themeMode?: ThemeMode }>
        if (customEvent.detail?.themeMode) {
          setThemeMode(customEvent.detail.themeMode)
        } else {
          // 如果没有 detail，重新读取 localStorage
          const savedTheme = localStorage.getItem('themeMode')
          const mode = (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light'
          setThemeMode(mode)
        }
      }
      
      window.addEventListener('storage', handleStorageChange)
      window.addEventListener('themeChange', handleThemeChange)
      
      return () => {
        window.removeEventListener('storage', handleStorageChange)
        window.removeEventListener('themeChange', handleThemeChange)
      }
    }
  }, [])

  const toggleTheme = () => {
    const newMode = themeMode === 'dark' ? 'light' : 'dark'
    setThemeMode(newMode)
    localStorage.setItem('themeMode', newMode)
    // 触发自定义事件，通知其他组件
    window.dispatchEvent(new CustomEvent('themeChange', {
      detail: { themeMode: newMode }
    }))
  }

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

