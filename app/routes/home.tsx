import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Upload, Move, Download, ArrowUp, Sun, Moon } from "lucide-react";
import { Button } from "~/components/ui/Button";
import logo from '~/static/img/LOGO.png';
import { getTheme, type ThemeMode } from "~/theme/homeTheme";
import Galaxy from "~/components/bits/Galaxy";
import Footer from "~/components/Footer";
import { detectPerformance } from "~/utils/performance";

// SEO 配置常量
const SITE_URL = "https://llccj.cn";
const TITLE = "在线拼图-拼接图片-免费在线拼图 & 超高清导出";
const DESCRIPTION = "免费在线图片拼贴工具，支持上传多张图片进行自由拼贴。提供拖拽移动、缩放调整、旋转角度、双击裁剪等编辑功能，支持磁性吸附对齐、自定义背景颜色和背景图片，可导出高清作品。完全免费，无需注册，支持手机和电脑使用。";
// 关键词：确保在页面文本中出现，使用英文逗号分隔，包含2-3个字的关键词
const KEYWORDS = "拼图,图片拼贴,在线拼图,图片编辑,图片拼接,免费拼图,拼图高清导出,合并图片,拼接长图,长图,拼接图片,长图生成器";
const IMAGE_URL = `${SITE_URL}/static/img/LOGO.png`; // 建议替换为专门的分享图片（1200x630px）

// Meta 标签配置 - 用于 SEO 和社交媒体分享
export function meta() {
  return [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { name: "keywords", content: KEYWORDS },
    // Open Graph 标签 - 用于社交媒体分享（Facebook, LinkedIn, 微信等）
    { property: "og:type", content: "website" },
    { property: "og:url", content: SITE_URL },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:image", content: IMAGE_URL },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:locale", content: "zh_CN" },
    { property: "og:site_name", content: "拼图" },
    // Twitter Card 标签 - 用于 Twitter 分享
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: TITLE },
    { name: "twitter:description", content: DESCRIPTION },
    { name: "twitter:image", content: IMAGE_URL },
    // 其他 SEO 标签
    { name: "author", content: "IMeL" },
    { name: "robots", content: "index, follow" },
    { name: "language", content: "zh-CN" },
  ];
}

// Links 配置 - 用于 canonical URL 等链接标签
export function links() {
  return [
    { rel: "canonical", href: SITE_URL },
  ];
}

// 数据定义
const features = [
  { icon: Upload, title: "上传图片", desc: "支持多张图片上传，选中你想要的图片进行拼贴" },
  { icon: Move, title: "拼接图片", desc: "拖拽、拼接、吸附、背景、缩放、裁剪、旋转等丰富功能" },
  { icon: Download, title: "拼图下载", desc: "一键导出高清图片，保存你的创意作品" },
];

const tips = [
  "上传图片后，在图片库中选中图片添加到画布进行拼贴",
  "拖拽图片调整位置，使用缩放和旋转功能调整图片大小和角度",
  "双击图片可以裁剪，使用磁性吸附功能让图片自动对齐",
  "调整背景颜色或上传背景图片，设置透明度和缩放打造独特效果",
];

export default function Home() {
  const navigate = useNavigate();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    // 从 localStorage 读取主题设置，如果没有则默认为 'light'
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('themeMode');
      return (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : 'light';
    }
    return 'light';
  });
  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  // 性能检测：默认不加载，异步检测后如果支持再启用
  const [enableGalaxy, setEnableGalaxy] = useState(false);

  // 异步检测性能，不阻塞页面渲染
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 检查用户是否手动禁用了 Galaxy
    const userPreference = localStorage.getItem('enableGalaxy');
    if (userPreference === 'false') {
      return; // 用户明确禁用，不检测
    }

    // 延迟检测，避免阻塞首屏渲染
    const checkPerformance = async () => {
      try {
        const perf = await detectPerformance();
        if (perf.shouldEnableGalaxy) {
          setEnableGalaxy(true);
        }
      } catch (error) {
        // 检测失败时保持禁用状态
        console.warn('Performance detection failed:', error);
      }
    };

    // 使用 requestIdleCallback 在浏览器空闲时检测
    if ('requestIdleCallback' in window) {
      requestIdleCallback(checkPerformance, { timeout: 2000 });
    } else {
      // 降级方案：延迟 1 秒后检测
      setTimeout(checkPerformance, 1000);
    }
  }, []);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setShowBackToTop(window.scrollY > 300);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 当主题模式改变时，保存到 localStorage 并触发自定义事件
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // 使用 requestIdleCallback 延迟写入 localStorage，避免阻塞渲染
      const saveTheme = () => {
        try {
          localStorage.setItem('themeMode', themeMode)
        } catch {
          // localStorage 可能已满或不可用，忽略错误
        }
      }

      if ('requestIdleCallback' in window) {
        requestIdleCallback(saveTheme, { timeout: 100 })
      } else {
        setTimeout(saveTheme, 0)
      }

      // 触发自定义事件，通知其他组件（如 Footer）主题已改变
      window.dispatchEvent(new CustomEvent('themeChange', {
        detail: { themeMode }
      }))
    }
  }, [themeMode])

  const toggleTheme = () => {
    setThemeMode(prev => prev === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="min-h-screen relative" style={{ background: theme.background.gradient }}>
      {/* 光线背景效果 - 仅在设备性能足够时启用 */}
      {enableGalaxy && (
        <div
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            width: '100vw',
            height: '100vh',
            opacity: themeMode === 'light' ? 0 : 1
          }}
        >
          <Galaxy
            mouseRepulsion={true}
            mouseInteraction={true}
            density={1.5}
            glowIntensity={0.1}
            saturation={0.8}
            hueShift={240}
          />
        </div>
      )}

      {/* 内容层 */}
      <div className="relative z-10 min-h-screen">

        {/* 头部导航 */}
        <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
          <div className="container mx-auto flex items-center justify-between gap-4">
            {/* 左侧 Logo 和名称 */}
            <div
              className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 backdrop-blur-md rounded-full transition-all"
              style={{ willChange: 'background-color' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme.background.cardHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'unset';
              }}
            >
              <img src={logo} alt="logo" className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer flex-shrink-0" onClick={() => navigate("/")} />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
                图片拼贴工具
              </span>
            </div>
            {/* 右侧导航 */}
            <nav
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 backdrop-blur-md rounded-full border"
              style={{
                backgroundColor: theme.background.card,
                borderColor: theme.border.default,
                willChange: 'background-color, border-color',
              }}
            >
              <button
                onClick={() => navigate("/img_collage")}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  navigate("/img_collage");
                }}
                className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-all touch-manipulation"
                style={{
                  color: theme.text.primary,
                  position: 'relative',
                  zIndex: 20,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.cardHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                开始拼图
              </button>
              <button
                onClick={toggleTheme}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  toggleTheme();
                }}
                className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-all flex items-center gap-1 touch-manipulation"
                style={{
                  color: theme.text.primary,
                  position: 'relative',
                  zIndex: 20,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.cardHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                aria-label="切换主题"
              >
                {themeMode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </nav>
          </div>
        </header>

        {/* Hero 区域 */}
        <section className="pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-[70vh] flex items-center justify-center">
          <div className="container mx-auto max-w-4xl text-center space-y-5 sm:space-y-7">
            <div className="space-y-5 sm:space-y-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                <span
                  className="text-transparent bg-clip-text bg-gradient-to-r"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${theme.gradient.from}, ${theme.gradient.to})`
                  }}
                >
                  免费在线拼图
                </span>
              </h1>
              <p className="text-xl sm:text-2xl md:text-3xl max-w-3xl mx-auto leading-relaxed" style={{ color: theme.text.secondary }}>
                专业图片拼贴工具，拖拽拼接，一键导出高清作品
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-sm sm:text-base" style={{ color: theme.text.tertiary }}>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.status.green }}></span>
                  <span>完全免费</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.status.blue }}></span>
                  <span>无需注册</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.status.purple }}></span>
                  <span>即开即用</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.status.pink }}></span>
                  <span>高清导出</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-1">
              <Button
                onClick={() => navigate('/img_collage')}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  navigate('/img_collage');
                }}
                className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg rounded-full transition-all font-semibold shadow-lg hover:shadow-xl touch-manipulation"
                style={{
                  backgroundColor: theme.button.primary,
                  color: theme.button.primaryText,
                  position: 'relative',
                  zIndex: 20,
                }}
              >
                立即开始拼图
              </Button>
            </div>
          </div>
        </section>

        {/* 核心功能 */}
        <section className="py-12 sm:py-16 md:py-20 px-4">
          <div className="container mx-auto max-w-6xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-14" style={{ color: theme.text.primary }}>核心功能</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={i}
                    className="p-5 sm:p-6 rounded-2xl border transition-all text-center backdrop-blur-sm"
                    style={{
                      backgroundColor: theme.background.card,
                      borderColor: theme.border.default,
                      willChange: 'background-color, border-color',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = theme.border.hover;
                      e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = theme.border.default;
                      e.currentTarget.style.backgroundColor = theme.background.card;
                    }}
                  >
                    <div
                      className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br rounded-xl flex items-center justify-center mx-auto mb-4 sm:mb-5 border"
                      style={{
                        backgroundImage: `linear-gradient(to bottom right, ${theme.background.icon}, ${theme.background.iconTo})`,
                        borderColor: theme.border.default,
                      }}
                    >
                      <Icon size={28} className="sm:w-8 sm:h-8" style={{ color: theme.text.primary }} />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3" style={{ color: theme.text.primary }}>{feature.title}</h3>
                    <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.tertiary }}>{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 拼图技巧 */}
        <section className="py-12 sm:py-16 md:py-20 px-4">
          <div className="container mx-auto max-w-4xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-14" style={{ color: theme.text.primary }}>拼图小技巧</h2>
            <div className="space-y-4 sm:space-y-5">
              {tips.map((tip, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 sm:gap-5 p-5 sm:p-6 backdrop-blur-sm rounded-xl border transition-all"
                  style={{
                    backgroundColor: theme.background.card,
                    borderColor: theme.border.default,
                    willChange: 'background-color',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.cardHover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.card;
                  }}
                >
                  <div
                    className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br rounded-full flex items-center justify-center font-bold flex-shrink-0 border text-sm sm:text-base"
                    style={{
                      backgroundImage: `linear-gradient(to bottom right, ${theme.background.iconNumber}, ${theme.background.iconNumberTo})`,
                      borderColor: theme.border.strong,
                      color: theme.text.primary,
                    }}
                  >
                    {i + 1}
                  </div>
                  <p className="flex-1 text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 关于我 */}
        <section className="py-12 sm:py-16 md:py-20 px-4">
          <div className="container mx-auto max-w-2xl text-center space-y-5 sm:space-y-6">
            <h4 className="text-2xl sm:text-3xl font-bold" style={{ color: theme.text.primary }}>关于我</h4>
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
          </div>
        </section>

        {/* 返回顶部 */}
        {showBackToTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-12 h-12 rounded-full border backdrop-blur-sm transition-all flex items-center justify-center z-50 shadow-lg hover:shadow-xl"
            style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.strong,
              color: theme.text.primary,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.background.cardHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.background.card;
            }}
            aria-label="返回顶部"
          >
            <ArrowUp size={20} className="sm:w-6 sm:h-6" />
          </button>
        )}

        {/* 页脚 */}
        <Footer />
      </div>
    </div>
  );
}
