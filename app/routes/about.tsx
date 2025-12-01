import { useMemo } from "react";
import { useNavigate } from "react-router";
import { Mail, Github, Home, ImageIcon } from "lucide-react";
import logo from '~/static/img/LOGO.png';
import { getTheme } from "~/theme/homeTheme";
import Footer from "~/components/Footer";
import { useTheme } from "~/contexts/ThemeContext";
import ThemeToggle from "~/components/ThemeToggle";

// SEO 配置常量
const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/about`;
const TITLE = "关于我 - 在线拼图工具开发者";
const DESCRIPTION = "了解在线拼图工具的开发者 IMeL，一个热爱创意设计的开发者，致力于打造简单易用、完全免费的在线工具。专注于图片处理、拼图制作等实用工具开发。";
const KEYWORDS = "关于我,开发者,在线拼图工具,IMeL";
const IMAGE_URL = `${SITE_URL}/static/img/LOGO.png`;

// Meta 标签配置
export function meta() {
  return [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { name: "keywords", content: KEYWORDS },
    { property: "og:type", content: "website" },
    { property: "og:url", content: PAGE_URL },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:image", content: IMAGE_URL },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:locale", content: "zh_CN" },
    { property: "og:site_name", content: "在线拼图工具" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: TITLE },
    { name: "twitter:description", content: DESCRIPTION },
    { name: "twitter:image", content: IMAGE_URL },
    { name: "author", content: "IMeL" },
    { name: "robots", content: "index, follow" },
    { name: "language", content: "zh-CN" },
    // 移动端优化
    { name: "mobile-web-app-capable", content: "yes" },
    { name: "apple-mobile-web-app-capable", content: "yes" },
    // 结构化数据相关
    { name: "application-name", content: "在线拼图工具" },
    { name: "theme-color", content: "#3b82f6" },
  ];
}

// Links 配置
export function links() {
  return [
    { rel: "canonical", href: PAGE_URL },
  ];
}

export default function About() {
  const navigate = useNavigate();
  const { themeMode } = useTheme();
  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  return (
    <main className="min-h-screen relative" style={{ background: theme.background.gradient }}>
      {/* 内容层 */}
      <div className="relative z-10 min-h-screen">
        {/* 主题切换组件 */}
        <ThemeToggle />

        {/* 头部导航 */}
        <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
          <div className="container mx-auto flex items-center justify-between gap-4">
            {/* 左侧 Logo 和名称 */}
            <div
              className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 backdrop-blur-md rounded-full transition-all cursor-pointer"
              style={{ willChange: 'background-color' }}
              onClick={() => navigate("/")}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme.background.cardHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'unset';
              }}
            >
              <img src={logo} alt="logo" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
                在线拼图工具
              </span>
            </div>

            {/* 右侧导航按钮 */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/')}
                onTouchEnd={(e) => {
                  e.preventDefault()
                  navigate('/')
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all touch-manipulation backdrop-blur-md"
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
              </button>

              <button
                onClick={() => navigate('/img_collage')}
                onTouchEnd={(e) => {
                  e.preventDefault()
                  navigate('/img_collage')
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all touch-manipulation backdrop-blur-md"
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
              </button>
            </div>
          </div>
        </header>

        {/* 关于我 */}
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
            <p className="text-base sm:text-lg leading-relaxed max-w-xl mx-auto px-4" style={{ color: theme.text.secondary }}>
              一个热爱创意设计的开发者，致力于打造简单易用的在线工具，让每个人都能轻松表达自己的创意。
            </p>
            <div className="space-y-4 pt-4">
              <p className="text-base sm:text-lg font-semibold" style={{ color: theme.text.primary }}>联系我</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {/* 邮箱 */}
                <a
                  href="mailto:95xiluo@gmail.com"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all backdrop-blur-sm"
                  style={{
                    backgroundColor: theme.background.card,
                    borderColor: theme.border.default,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    color: theme.text.primary,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    e.currentTarget.style.color = theme.gradient.to;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.card;
                    e.currentTarget.style.color = theme.text.primary;
                  }}
                >
                  <Mail size={18} className="sm:w-5 sm:h-5" />
                  <span className="text-sm sm:text-base">95xiluo@gmail.com</span>
                </a>

                {/* GitHub */}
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
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    e.currentTarget.style.color = theme.gradient.to;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.card;
                    e.currentTarget.style.color = theme.text.primary;
                  }}
                >
                  <Github size={18} className="sm:w-5 sm:h-5" />
                  <span className="text-sm sm:text-base">GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 页脚 */}
        <Footer />
      </div>
    </main>
  );
}

