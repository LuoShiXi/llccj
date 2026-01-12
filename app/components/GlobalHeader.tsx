'use client'

import { usePathname } from 'next/navigation'
import { Home, ImageIcon, Info, BookOpen, FileText, Layers, MessageSquareText, QrCode } from "lucide-react"
import { useState } from 'react'
import FeedbackModal from './FeedbackModal'

const logo = '/img/LOGO.png'

/**
 * PC端统一的顶部导航栏
 * 只在PC端（lg及以上）显示
 */
export default function GlobalHeader() {
  const pathname = usePathname()
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)

  // 根据当前路径动态决定显示"图片编辑"还是"更新日志"
  // 只在 img_collage 页面显示"更新日志"，其他所有页面都显示"图片编辑"
  const isImgCollagePage = pathname?.startsWith('/img_collage')

  // 导航链接配置
  const navLinks = [
    { href: '/', label: '首页', icon: Home, ariaLabel: '返回首页' },
    isImgCollagePage
      ? { href: '/changelog', label: '更新日志', icon: FileText, ariaLabel: '更新日志' }
      : { href: '/img_collage', label: '图片自由编辑', icon: ImageIcon, ariaLabel: '图片自由编辑工具' },
    { href: '/stitch', label: '长图拼接', icon: Layers, ariaLabel: '长图拼接工具' },
    { href: '/mosaic', label: '图片马赛克', icon: QrCode, ariaLabel: '图片马赛克工具' },
    { href: '/tutorial', label: '教程', icon: BookOpen, ariaLabel: '使用教程' },
    { href: '/about', label: '关于', icon: Info, ariaLabel: '关于我们' },
  ]

  // 判断是否为当前页面
  const isCurrentPage = (href: string) => {
    if (href === '/') {
      return pathname === '/'
    }
    return pathname?.startsWith(href)
  }

  // 处理链接点击
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isCurrentPage(href)) {
      e.preventDefault()
      // 不做任何操作，保持在当前页面
    }
  }

  return (
    <>
      <header className="w-full h-14 flex-shrink-0 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border-b border-gray-200/80 dark:border-gray-700/80 shadow-sm transition-colors z-50">
        <div className="h-full w-full px-4 sm:px-6 flex items-center justify-between">
          {/* 左侧：Logo和品牌 */}
          <div className="flex items-center gap-2 sm:gap-4">
            <a
              href="/"
              onClick={(e) => handleClick(e, '/')}
              className={`flex items-center gap-1.5 sm:gap-2.5 transition-opacity ${isCurrentPage('/') ? 'cursor-default' : 'hover:opacity-80 cursor-pointer'
                }`}
            >
              <img
                src={logo}
                alt="在线图片编辑工具 Logo"
                className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0"
              />
              <div className="flex items-center gap-1 sm:gap-2">
                <span className="text-sm sm:text-base font-bold text-gray-800 dark:text-gray-200 whitespace-nowrap">在线图片编辑工具</span>
                <span className="hidden lg:inline text-xs px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full font-medium whitespace-nowrap">
                  免费
                </span>
              </div>
            </a>
          </div>

          {/* 右侧：导航链接 - 移动端只显示图标，PC端显示图标+文字 */}
          <nav className="flex items-center gap-0.5 sm:gap-1">
            {navLinks.map(({ href, label, icon: Icon, ariaLabel }) => {
              const isCurrent = isCurrentPage(href)
              const isChangelogLink = href === '/changelog'
              const isImgCollageLink = href === '/img_collage'
              // 图片编辑或更新日志链接使用橙色样式
              const isSpecialLink = isChangelogLink || isImgCollageLink

              return (
                <a
                  key={href}
                  href={href}
                  onClick={(e) => handleClick(e, href)}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-sm font-medium rounded-lg transition-all ${isCurrent
                    ? isSpecialLink
                      ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 cursor-default'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 cursor-default'
                    : isSpecialLink
                      ? 'text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 cursor-pointer'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer'
                    }`}
                  aria-label={ariaLabel}
                  aria-current={isCurrent ? 'page' : undefined}
                  title={label}
                >
                  <Icon size={18} className="sm:w-4 sm:h-4 shrink-0" />
                  <span className="hidden lg:inline whitespace-nowrap">{label}</span>
                </a>
              )
            })}

            {/* 反馈建议链接 */}
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden sm:block"></div>
            <button
              onClick={() => setIsFeedbackOpen(true)}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-sm font-medium rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
              title="建议反馈"
            >
              <MessageSquareText size={18} className="sm:w-4 sm:h-4 shrink-0" />
              <span className="hidden lg:inline whitespace-nowrap">反馈</span>
            </button>
          </nav>
        </div>
      </header>

      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </>
  );
}
