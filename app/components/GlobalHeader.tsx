'use client'

import { usePathname } from 'next/navigation'
import {
  Home,
  ImageIcon,
  Info,
  BookOpen,
  FileText,
  Layers,
  MessageSquareText,
  QrCode,
  Crop,
  Menu,
  X,
  ChevronDown
} from "lucide-react"
import { useState, useEffect, useRef } from 'react'
import FeedbackModal from './FeedbackModal'

const logo = '/img/LOGO.png'

/**
 * 全局统一导航栏
 * 包含响应式设计：桌面端下拉菜单，移动端抽屉菜单
 */
export default function GlobalHeader() {
  const pathname = usePathname()
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isToolsDropdownOpen, setIsToolsDropdownOpen] = useState(false)
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // 为了防止移动端滚动穿透
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  // 路由变化时关闭菜单
  useEffect(() => {
    setIsMobileMenuOpen(false)
    setIsToolsDropdownOpen(false)
  }, [pathname])

  const tools = [
    {
      href: '/img_collage',
      label: '图片自由编辑',
      desc: '拼图、滤镜、文字水印',
      icon: ImageIcon,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      href: '/stitch',
      label: '长图拼接',
      desc: '纵横拼接、电影字幕',
      icon: Layers,
      color: 'text-orange-500',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    },
    {
      href: '/crop',
      label: '图片裁剪',
      desc: '精准裁剪、固定比例',
      icon: Crop,
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      href: '/mosaic',
      label: '图片马赛克',
      desc: '隐私打码、脱敏处理',
      icon: QrCode,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20'
    },
  ]

  const commonLinks = [
    { href: '/tutorial', label: '教程', icon: BookOpen },
    { href: '/about', label: '关于', icon: Info },
    // 只有在 collage 页面才显示 changelog
    ...(pathname?.startsWith('/img_collage') ? [{ href: '/changelog', label: '更新日志', icon: FileText }] : [])
  ]

  const isCurrentPage = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname?.startsWith(href)
  }

  const handleMouseEnter = () => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current)
    setIsToolsDropdownOpen(true)
  }

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setIsToolsDropdownOpen(false)
    }, 150)
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[100] bg-white/90 dark:bg-[#111111]/90 backdrop-blur-md border-b border-gray-200/80 dark:border-gray-800 transition-all duration-300">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <a href="/" className="flex items-center gap-2.5 group">
              <img src={logo} alt="Logo" className="w-8 h-8 transition-transform group-hover:scale-105" />
              <div className="flex flex-col">
                <span className="font-bold text-gray-800 dark:text-gray-100 text-lg leading-tight">在线图片编辑</span>
                <span className="text-[10px] text-gray-500 font-medium tracking-wider uppercase">Online Image Tools</span>
              </div>
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <a
                href="/"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isCurrentPage('/')
                  ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
                  }`}
              >
                首页
              </a>

              {/* Desktop Tools - Expanded on lg screens */}
              <div className="hidden lg:flex items-center gap-1">
                {tools.map((tool) => (
                  <a
                    key={tool.href}
                    href={tool.href}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isCurrentPage(tool.href)
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
                      }`}
                  >
                    {tool.label}
                  </a>
                ))}
              </div>

              {/* Tools Dropdown - Visible on md, hidden on lg+ */}
              <div
                className="relative lg:hidden"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${tools.some(t => isCurrentPage(t.href))
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                  功能工具
                  <ChevronDown size={14} className={`transition-transform duration-200 ${isToolsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isToolsDropdownOpen && (
                  <div className="absolute top-full left-0 pt-2 w-72">
                    <div className="bg-white dark:bg-[#1a1a1a] rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden p-2">
                      {tools.map((tool) => {
                        const Icon = tool.icon
                        return (
                          <a
                            key={tool.href}
                            href={tool.href}
                            className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                          >
                            <div className={`p-2 rounded-lg ${tool.bgColor} ${tool.color} group-hover:scale-110 transition-transform`}>
                              <Icon size={20} />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-gray-100 text-sm">{tool.label}</div>
                              <div className="text-xs text-gray-500 mt-0.5">{tool.desc}</div>
                            </div>
                          </a>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {commonLinks.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isCurrentPage(link.href)
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden lg:inline-flex items-center px-2.5 py-1 rounded-full bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30 text-orange-700 dark:text-orange-300 text-xs font-semibold">
              永久免费
            </span>
            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block"></div>
            <button
              onClick={() => setIsFeedbackOpen(true)}
              className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <MessageSquareText size={18} />
              <span>反馈建议</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="打开菜单"
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Spacer to prevent content overlap */}
      <div className="h-16" />

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[200] md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="absolute right-0 top-0 bottom-0 w-3/4 max-w-sm bg-white dark:bg-[#1a1a1a] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
              <span className="font-bold text-lg">菜单导航</span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2">功能工具</div>
                <div className="grid grid-cols-1 gap-2">
                  {tools.map(tool => {
                    const Icon = tool.icon
                    const isActive = isCurrentPage(tool.href)
                    return (
                      <a
                        key={tool.href}
                        href={tool.href}
                        className={`flex items-center gap-4 p-3 rounded-xl transition-all ${isActive
                          ? 'bg-gray-100 dark:bg-gray-800 shadow-sm'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-900'
                          }`}
                      >
                        <div className={`p-2.5 rounded-lg ${tool.bgColor} ${tool.color}`}>
                          <Icon size={20} />
                        </div>
                        <div>
                          <div className={`font-medium ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'}`}>
                            {tool.label}
                          </div>
                          <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{tool.desc}</div>
                        </div>
                      </a>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2">更多</div>
                {commonLinks.map(link => {
                  const Icon = link.icon
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      className="flex items-center gap-3 p-3 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <Icon size={18} />
                      <span className="font-medium">{link.label}</span>
                    </a>
                  )
                })}
              </div>
            </div>

            <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-[#151515]">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  setIsFeedbackOpen(true)
                }}
                className="flex items-center justify-center gap-2 w-full py-3 bg-white dark:bg-[#252525] border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium shadow-sm active:scale-95 transition-transform"
              >
                <MessageSquareText size={18} className="text-blue-500" />
                <span>反馈建议</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </>
  );
}
