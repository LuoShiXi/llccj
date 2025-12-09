'use client'

import { Home, ImageIcon } from "lucide-react";
const logo = '/img/LOGO.png';
import { lightTheme } from "~/theme/homeTheme";

export default function TutorialHeader() {
  const theme = lightTheme;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4" style={{ backgroundColor: theme.background.gradient }}>
      <div className="container mx-auto flex items-center justify-between gap-4">
        <a
          href="/"
          className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 backdrop-blur-md rounded-full transition-all cursor-pointer"
          style={{ willChange: 'background-color' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = theme.background.cardHover;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'unset';
          }}
        >
          <img src={logo} alt="在线图片编辑工具 Logo" className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
          <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
            在线图片编辑工具
          </span>
        </a>

        <div className="flex items-center gap-2">
          <a
            href="/"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all touch-manipulation backdrop-blur-md cursor-pointer"
            style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              color: theme.text.primary,
              boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.background.cardHover;
              e.currentTarget.style.color = theme.gradient.to;
              e.currentTarget.style.transform = 'scale(1.05)'
              e.currentTarget.style.boxShadow = '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.background.card;
              e.currentTarget.style.color = theme.text.primary;
              e.currentTarget.style.transform = 'scale(1)'
              e.currentTarget.style.boxShadow = '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
            }}
            aria-label="首页"
          >
            <Home size={16} className="sm:w-4 sm:h-4" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">首页</span>
          </a>

          <a
            href="/img_collage"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all touch-manipulation backdrop-blur-md cursor-pointer"
            style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              color: theme.text.primary,
              boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.background.cardHover;
              e.currentTarget.style.color = theme.gradient.to;
              e.currentTarget.style.transform = 'scale(1.05)'
              e.currentTarget.style.boxShadow = '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.background.card;
              e.currentTarget.style.color = theme.text.primary;
              e.currentTarget.style.transform = 'scale(1)'
              e.currentTarget.style.boxShadow = '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
            }}
            aria-label="立即编辑"
          >
            <ImageIcon size={16} className="sm:w-4 sm:h-4" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">立即编辑</span>
          </a>
        </div>
      </div>
    </header>
  );
}

