'use client'

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Move,
  Download,
  ArrowUp,
  Scissors,
  ZoomIn,
  RotateCw,
  Magnet,
  Palette,
  Grid3x3,
  Layers,
  Maximize2,
  Square
} from "lucide-react";
import { Button } from "~/components/ui/Button";
const logo = '/img/LOGO.png';
import { getTheme } from "~/theme/homeTheme";
import Galaxy from "~/components/bits/Galaxy";
import Footer from "~/components/Footer";
import { detectPerformance } from "~/utils/performance";
import { useTheme } from "~/contexts/ThemeContext";
import ThemeToggle from "~/components/ThemeToggle";

// 数据定义
const features = [
  {
    icon: Upload,
    title: "图片上传",
    desc: "支持同时上传多张图片，支持JPG、PNG等常见格式。图片库中可预览、选择、删除和重新排序，轻松管理你的图片素材。",
    alt: "图片上传功能"
  },
  {
    icon: Maximize2,
    title: "比例调整",
    desc: "支持多种画布比例选择（1:1、16:9、9:16、4:3等），也可开启不限制比例模式，画布将铺满可见区域并支持滚动，自由切换适应不同需求。",
    alt: "比例调整功能"
  },
  {
    icon: Palette,
    title: "背景设置",
    desc: "支持自定义背景颜色，或上传背景图片。可调整背景图片的透明度和缩放比例，打造独特的拼接风格。",
    alt: "背景设置功能"
  },
  {
    icon: Move,
    title: "拖拽移动",
    desc: "自由拖拽图片到画布任意位置，实时预览拼接效果。支持鼠标和触摸操作，移动端也能流畅使用。",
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
    desc: "轻松旋转图片到任意角度，支持360度自由旋转。通过旋转控制点或设置面板精确调整，打造完美的拼接角度。",
    alt: "旋转角度功能"
  },
  {
    icon: Scissors,
    title: "图片裁剪",
    desc: "双击图片即可进入裁剪模式，自由选择裁剪区域。支持自定义裁剪框大小和位置，精确裁剪出你需要的部分。",
    alt: "图片裁剪功能"
  },
  {
    icon: Magnet,
    title: "磁性吸附",
    desc: "智能对齐功能，拖拽图片时自动吸附到其他图片的边缘或中心。可自定义吸附距离，让拼接更加整齐美观。",
    alt: "磁性吸附功能"
  },
  {
    icon: Grid3x3,
    title: "自由排列",
    desc: "支持自由拖拽排列图片，打造个性化拼接布局。也可一键启用自动排列功能，按照网格布局自动排列所有图片，支持自定义列数（1-6列），快速生成整齐的拼接效果。",
    alt: "自由排列功能"
  },
  {
    icon: Layers,
    title: "图片间距",
    desc: "可设置图片之间的间距（0-20像素），创建留白效果或紧密拼接。间距功能与磁性吸附互斥，根据需要灵活选择。",
    alt: "图片间距功能"
  },
  {
    icon: Square,
    title: "边框设置",
    desc: "支持为拼图作品添加边框装饰，可调整边框大小（0-50像素）和颜色。边框位置可选择画布边界或图片区域边界，当开启不限制比例模式时，边框自动绘制在图片区域边界。边框会随作品一起导出，适合制作相框效果或突出作品边界。",
    alt: "边框设置功能"
  },
  {
    icon: Download,
    title: "下载选项",
    desc: "支持1x到8x多倍清晰度导出，最高可导出超高清作品。可选择按画布尺寸或按内容区域导出，导出格式为PNG，保留透明背景，适合打印和分享。",
    alt: "下载选项功能"
  },
];

const tips = [
  "上传图片后，在图片库中选中图片添加到画布进行拼接",
  "根据需求选择合适的画布比例（1:1、16:9、9:16、4:3等），或开启不限制比例模式自由调整",
  "拖拽图片调整位置，使用缩放和旋转功能调整图片大小和角度",
  "双击图片可以裁剪，使用磁性吸附功能让图片自动对齐",
  "调整背景颜色或上传背景图片，设置透明度和缩放打造独特效果",
  "可自由拖拽排列图片，或启用自动排列功能按照网格布局快速生成整齐的拼接效果",
  "导出时选择合适的分辨率倍数和下载方式（按画布尺寸或按内容区域），获得最佳效果",
];

export default function Home() {
  const router = useRouter();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { themeMode } = useTheme();
  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  // 根据主题模式选择功能卡片颜色
  const getFeatureColors = useMemo(() => {
    if (themeMode === 'dark') {
      return [
        { iconColor: '#60a5fa', iconBg: 'rgba(96, 165, 250, 0.15)', textColor: theme.text.primary },
        { iconColor: '#22d3ee', iconBg: 'rgba(34, 211, 238, 0.15)', textColor: theme.text.primary },
        { iconColor: '#818cf8', iconBg: 'rgba(129, 140, 248, 0.15)', textColor: theme.text.primary },
        { iconColor: '#a78bfa', iconBg: 'rgba(167, 139, 250, 0.15)', textColor: theme.text.primary },
        { iconColor: '#60a5fa', iconBg: 'rgba(96, 165, 250, 0.15)', textColor: theme.text.primary },
        { iconColor: '#22d3ee', iconBg: 'rgba(34, 211, 238, 0.15)', textColor: theme.text.primary },
        { iconColor: '#818cf8', iconBg: 'rgba(129, 140, 248, 0.15)', textColor: theme.text.primary },
        { iconColor: '#a78bfa', iconBg: 'rgba(167, 139, 250, 0.15)', textColor: theme.text.primary },
        { iconColor: '#60a5fa', iconBg: 'rgba(96, 165, 250, 0.15)', textColor: theme.text.primary },
        { iconColor: '#22d3ee', iconBg: 'rgba(34, 211, 238, 0.15)', textColor: theme.text.primary },
        { iconColor: '#818cf8', iconBg: 'rgba(129, 140, 248, 0.15)', textColor: theme.text.primary },
      ];
    } else {
      return [
        { iconColor: '#f97316', iconBg: 'rgba(249, 115, 22, 0.15)', textColor: theme.text.primary },
        { iconColor: '#f59e0b', iconBg: 'rgba(245, 158, 11, 0.15)', textColor: theme.text.primary },
        { iconColor: '#fb7185', iconBg: 'rgba(251, 113, 133, 0.15)', textColor: theme.text.primary },
        { iconColor: '#f97316', iconBg: 'rgba(249, 115, 22, 0.15)', textColor: theme.text.primary },
        { iconColor: '#f59e0b', iconBg: 'rgba(245, 158, 11, 0.15)', textColor: theme.text.primary },
        { iconColor: '#fb7185', iconBg: 'rgba(251, 113, 133, 0.15)', textColor: theme.text.primary },
        { iconColor: '#f97316', iconBg: 'rgba(249, 115, 22, 0.15)', textColor: theme.text.primary },
        { iconColor: '#f59e0b', iconBg: 'rgba(245, 158, 11, 0.15)', textColor: theme.text.primary },
        { iconColor: '#fb7185', iconBg: 'rgba(251, 113, 133, 0.15)', textColor: theme.text.primary },
        { iconColor: '#f97316', iconBg: 'rgba(249, 115, 22, 0.15)', textColor: theme.text.primary },
        { iconColor: '#f59e0b', iconBg: 'rgba(245, 158, 11, 0.15)', textColor: theme.text.primary },
      ];
    }
  }, [themeMode, theme]);

  // 性能检测
  const [enableGalaxy, setEnableGalaxy] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || typeof window === 'undefined') return;

    const userPreference = localStorage.getItem('enableGalaxy');
    if (userPreference === 'false') {
      return;
    }

    const checkPerformance = async () => {
      try {
        const perf = await detectPerformance();
        if (perf.shouldEnableGalaxy) {
          setEnableGalaxy(true);
        }
      } catch (error) {
        console.warn('Performance detection failed:', error);
      }
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(checkPerformance, { timeout: 2000 });
    } else {
      setTimeout(checkPerformance, 1000);
    }
  }, [isClient]);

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
    <main className="min-h-screen relative" style={{ background: theme.background.gradient }}>
      {/* 光线背景效果 */}
      {isClient && enableGalaxy && (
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
            glowIntensity={0.12}
            saturation={0.0}
            hueShift={0}
          />
        </div>
      )}

      {/* 内容层 */}
      <div className="relative z-10 min-h-screen">
        <ThemeToggle />

        {/* 头部导航 */}
        <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
          <div className="container mx-auto flex items-center justify-between gap-4">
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
              <img src={logo} alt="logo" className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer flex-shrink-0" onClick={() => router.push("/")} />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
                在线拼图工具
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push('/img_collage')}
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
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                }}
                aria-label="开始拼图"
              >
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">开始拼图</span>
              </button>
              <button
                onClick={() => router.push('/about')}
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
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                }}
                aria-label="关于"
              >
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">关于</span>
              </button>
            </div>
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
                专业图片拼接工具，拖拽拼接，一键导出高清作品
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
                onClick={() => router.push('/img_collage')}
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
                const colorScheme = getFeatureColors[i % getFeatureColors.length];
                return (
                  <div
                    key={i}
                    className="p-6 sm:p-8 rounded-2xl transition-all backdrop-blur-sm shadow-lg hover:shadow-xl"
                    style={{
                      backgroundColor: theme.background.card,
                      borderColor: theme.border.default,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      willChange: 'transform, box-shadow, background-color',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                      e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '';
                      e.currentTarget.style.backgroundColor = theme.background.card;
                    }}
                  >
                    <div className="flex items-start gap-5 sm:gap-6">
                      <div
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center flex-shrink-0 border shadow-md"
                        style={{
                          backgroundColor: colorScheme.iconBg,
                          borderColor: `${colorScheme.iconColor}40`,
                          backdropFilter: 'blur(10px)',
                        }}
                        role="img"
                        aria-label={feature.alt}
                      >
                        <Icon
                          size={32}
                          className="sm:w-10 sm:h-10"
                          style={{ color: colorScheme.iconColor }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3" style={{ color: colorScheme.textColor }}>
                          {feature.title}
                        </h3>
                        <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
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

        <Footer />
      </div>
    </main>
  );
}

