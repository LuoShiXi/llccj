import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { 
  Upload, 
  Move, 
  Download, 
  ArrowUp, 
  Sun, 
  Moon,
  Scissors,
  ZoomIn,
  RotateCw,
  Magnet,
  Palette,
  Grid3x3,
  Layers
} from "lucide-react";
import { Button } from "~/components/ui/Button";
import logo from '~/static/img/LOGO.png';
import { getTheme, type ThemeMode } from "~/theme/homeTheme";
import Galaxy from "~/components/bits/Galaxy";
import Footer from "~/components/Footer";
import { detectPerformance } from "~/utils/performance";
import { useTheme } from "~/contexts/ThemeContext";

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

// 柔和的渐变色配置（每个功能点一个颜色，确保对比度）
const featureColors = [
  { gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', iconBg: 'rgba(99, 102, 241, 0.25)', textColor: '#ffffff' }, // 柔和紫色
  { gradient: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)', iconBg: 'rgba(236, 72, 153, 0.25)', textColor: '#ffffff' }, // 柔和粉红
  { gradient: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)', iconBg: 'rgba(59, 130, 246, 0.25)', textColor: '#ffffff' }, // 柔和蓝色
  { gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', iconBg: 'rgba(16, 185, 129, 0.25)', textColor: '#ffffff' }, // 柔和绿色
  { gradient: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', iconBg: 'rgba(245, 158, 11, 0.25)', textColor: '#ffffff' }, // 柔和橙色
  { gradient: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)', iconBg: 'rgba(6, 182, 212, 0.25)', textColor: '#ffffff' }, // 柔和青色
  { gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)', iconBg: 'rgba(139, 92, 246, 0.25)', textColor: '#ffffff' }, // 柔和紫蓝
  { gradient: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)', iconBg: 'rgba(239, 68, 68, 0.25)', textColor: '#ffffff' }, // 柔和红色
  { gradient: 'linear-gradient(135deg, #14b8a6 0%, #2dd4bf 100%)', iconBg: 'rgba(20, 184, 166, 0.25)', textColor: '#ffffff' }, // 柔和青绿
  { gradient: 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)', iconBg: 'rgba(99, 102, 241, 0.25)', textColor: '#ffffff' }, // 柔和靛蓝
];

// 数据定义
const features = [
  { 
    icon: Upload, 
    title: "上传图片", 
    desc: "支持同时上传多张图片（最多10张），支持JPG、PNG等常见格式。图片库中可预览、选择、删除和重新排序，轻松管理你的图片素材。",
    alt: "上传图片功能"
  },
  { 
    icon: Move, 
    title: "拖拽移动", 
    desc: "自由拖拽图片到画布任意位置，实时预览拼贴效果。支持鼠标和触摸操作，移动端也能流畅使用。",
    alt: "拖拽移动功能"
  },
  { 
    icon: ZoomIn, 
    title: "缩放调整", 
    desc: "通过拖拽边缘或角落控制点，自由调整图片大小。支持等比缩放和自由缩放，精确控制每张图片的显示尺寸。",
    alt: "缩放调整功能"
  },
  { 
    icon: RotateCw, 
    title: "旋转角度", 
    desc: "轻松旋转图片到任意角度，支持360度自由旋转。通过旋转控制点或设置面板精确调整，打造完美的拼贴角度。",
    alt: "旋转角度功能"
  },
  { 
    icon: Scissors, 
    title: "裁剪图片", 
    desc: "双击图片即可进入裁剪模式，自由选择裁剪区域。支持自定义裁剪框大小和位置，精确裁剪出你需要的部分。",
    alt: "裁剪图片功能"
  },
  { 
    icon: Magnet, 
    title: "磁性吸附", 
    desc: "智能对齐功能，拖拽图片时自动吸附到其他图片的边缘或中心。可自定义吸附距离，让拼贴更加整齐美观。",
    alt: "磁性吸附功能"
  },
  { 
    icon: Palette, 
    title: "背景设置", 
    desc: "支持自定义背景颜色，或上传背景图片。可调整背景图片的透明度和缩放比例，打造独特的拼贴风格。",
    alt: "背景设置功能"
  },
  { 
    icon: Grid3x3, 
    title: "自动排列", 
    desc: "一键启用自动排列功能，按照网格布局自动排列所有图片。支持自定义列数（1-6列），快速生成整齐的拼贴效果。",
    alt: "自动排列功能"
  },
  { 
    icon: Layers, 
    title: "图片间距", 
    desc: "可设置图片之间的间距（0-20像素），创建留白效果或紧密拼贴。间距功能与磁性吸附互斥，根据需要灵活选择。",
    alt: "图片间距功能"
  },
  { 
    icon: Download, 
    title: "高清导出", 
    desc: "支持1x到8x多倍分辨率导出，最高可导出超高清作品。导出格式为PNG，保留透明背景，适合打印和分享。",
    alt: "高清导出功能"
  },
];

const tips = [
  "上传图片后，在图片库中选中图片添加到画布进行拼贴",
  "拖拽图片调整位置，使用缩放和旋转功能调整图片大小和角度",
  "双击图片可以裁剪，使用磁性吸附功能让图片自动对齐",
  "调整背景颜色或上传背景图片，设置透明度和缩放打造独特效果",
  "设置图片间距参数，启用自动排列功能可按照网格布局自动排列图片，支持自定义列数",
];

export default function Home() {
  const navigate = useNavigate();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { themeMode, toggleTheme } = useTheme();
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
                }}
              >
                立即开始拼图
              </Button>
            </div>
          </div>
        </section>

        {/* 核心功能 */}
        <section className="py-12 sm:py-16 md:py-20 px-4">
          <div className="container mx-auto max-w-7xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-14" style={{ color: theme.text.primary }}>核心功能</h2>
            <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                const colorScheme = featureColors[i % featureColors.length];
                return (
                  <div
                    key={i}
                    className="p-6 sm:p-8 rounded-2xl transition-all backdrop-blur-sm shadow-lg hover:shadow-xl"
                    style={{
                      background: colorScheme.gradient,
                      willChange: 'transform, box-shadow',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '';
                    }}
                  >
                    <div className="flex items-start gap-5 sm:gap-6">
                      {/* 图标区域 */}
                      <div
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-white/40 shadow-md"
                        style={{
                          backgroundColor: colorScheme.iconBg,
                          backdropFilter: 'blur(10px)',
                        }}
                        role="img"
                        aria-label={feature.alt}
                      >
                        <Icon 
                          size={32} 
                          className="sm:w-10 sm:h-10" 
                          style={{ color: colorScheme.textColor }}
                          aria-hidden="true"
                        />
                      </div>
                      {/* 文字区域 */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3" style={{ color: colorScheme.textColor }}>
                          {feature.title}
                        </h3>
                        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'rgba(255, 255, 255, 0.92)' }}>
                          {feature.desc}
                        </p>
                      </div>
                    </div>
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
