'use client'

import { useMemo } from "react";
import { Mail, Github, Home, ImageIcon } from "lucide-react";
const logo = '/img/LOGO.png';
import { getTheme } from "~/theme/homeTheme";
import Footer from "~/components/Footer";
import { useTheme } from "~/contexts/ThemeContext";
import ThemeToggle from "~/components/ThemeToggle";

export default function About() {
  const { themeMode } = useTheme();
  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  return (
    <main className="min-h-screen relative" style={{ background: theme.background.gradient }}>
      <div className="relative z-10 min-h-screen">
        <ThemeToggle />

        <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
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
              <img src={logo} alt="在线拼图工具 Logo" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
                在线拼图工具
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
                  boxShadow: themeMode === 'dark'
                    ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                    : '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.cardHover;
                  e.currentTarget.style.color = theme.gradient.to;
                  e.currentTarget.style.transform = 'scale(1.05)'
                  e.currentTarget.style.boxShadow = themeMode === 'dark'
                    ? '0 4px 8px -2px rgba(0, 0, 0, 0.3)'
                    : '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                  e.currentTarget.style.boxShadow = themeMode === 'dark'
                    ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                    : '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
                }}
                aria-label="首页"
              >
                <Home size={16} className="sm:w-4 sm:h-4" />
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
                  boxShadow: themeMode === 'dark'
                    ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                    : '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.cardHover;
                  e.currentTarget.style.color = theme.gradient.to;
                  e.currentTarget.style.transform = 'scale(1.05)'
                  e.currentTarget.style.boxShadow = themeMode === 'dark'
                    ? '0 4px 8px -2px rgba(0, 0, 0, 0.3)'
                    : '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                  e.currentTarget.style.boxShadow = themeMode === 'dark'
                    ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                    : '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
                }}
                aria-label="立即拼图"
              >
                <ImageIcon size={16} className="sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">立即拼图</span>
              </a>
            </div>
          </div>
        </header>

        <section className="pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-screen flex items-center justify-center">
          <div className="container mx-auto max-w-2xl text-center space-y-5 sm:space-y-6">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold" style={{ color: theme.text.primary }}>
              关于我
            </h1>
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br rounded-full flex items-center justify-center text-2xl sm:text-3xl font-bold mx-auto border backdrop-blur-sm"
              style={{
                backgroundImage: `linear-gradient(to bottom right, ${theme.background.iconNumber}, ${theme.background.iconNumberTo})`,
                borderColor: theme.border.strong,
                color: theme.text.primary,
              }}
            >
              IMeL
            </div>
            <div className="max-w-2xl mx-auto px-4 mt-8">
              <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm space-y-5" style={{
                backgroundColor: theme.background.card,
                borderColor: theme.border.default,
                borderWidth: '1px',
                borderStyle: 'solid',
                boxShadow: themeMode === 'dark'
                  ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                  : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
              }}>
                <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                  一个热爱创意设计的开发者，致力于打造简单易用的在线工具，让每个人都能轻松表达自己的创意。
                </p>
                <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                  这款免费在线拼图工具是我精心开发的作品，旨在为用户提供专业、安全、易用的图片拼接服务。作为一款纯前端 HTML5 Canvas 应用，所有图片处理都在您的浏览器本地完成，不会上传到任何服务器，完全保护您的隐私和数据安全。
                </p>
                <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                  在线拼图工具支持多种图片格式，包括 JPG、PNG 等常见格式。您可以自由拖拽图片、调整大小、旋转角度、裁剪图片，还可以设置自定义背景和边框，制作出独一无二的拼图作品。无论是制作长图、九宫格拼图，还是创意图片合成，都能轻松完成。
                </p>
                <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                  我们的拼图工具完全免费，无需注册即可使用，支持手机和电脑访问。如果您在使用过程中有任何问题或建议，欢迎通过以下方式联系我。我会持续优化这款在线拼图工具，为您提供更好的使用体验。
                </p>
              </div>
            </div>
            
            <div className="space-y-4 pt-6">
              <h2 className="text-base sm:text-lg font-semibold" style={{ color: theme.text.primary }}>联系我</h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="mailto:95xiluo@gmail.com"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all backdrop-blur-sm"
                  style={{
                    backgroundColor: theme.background.card,
                    borderColor: theme.border.default,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    color: theme.text.primary,
                    boxShadow: themeMode === 'dark'
                      ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                      : '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    e.currentTarget.style.color = theme.gradient.to;
                    e.currentTarget.style.transform = 'scale(1.05)'
                    e.currentTarget.style.boxShadow = themeMode === 'dark'
                      ? '0 4px 8px -2px rgba(0, 0, 0, 0.3)'
                      : '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.card;
                    e.currentTarget.style.color = theme.text.primary;
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.boxShadow = themeMode === 'dark'
                      ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                      : '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  <Mail size={18} />
                  <span className="text-sm sm:text-base">95xiluo@gmail.com</span>
                </a>
                <a
                  href="https://github.com/LuoShiXi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all backdrop-blur-sm"
                  style={{
                    backgroundColor: theme.background.card,
                    borderColor: theme.border.default,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    color: theme.text.primary,
                    boxShadow: themeMode === 'dark'
                      ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                      : '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    e.currentTarget.style.color = theme.gradient.to;
                    e.currentTarget.style.transform = 'scale(1.05)'
                    e.currentTarget.style.boxShadow = themeMode === 'dark'
                      ? '0 4px 8px -2px rgba(0, 0, 0, 0.3)'
                      : '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.card;
                    e.currentTarget.style.color = theme.text.primary;
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.boxShadow = themeMode === 'dark'
                      ? '0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                      : '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
                  }}
                >
                  <Github size={18} />
                  <span className="text-sm sm:text-base">GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}

