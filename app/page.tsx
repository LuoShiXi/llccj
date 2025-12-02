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
    desc: "支持多张图片同时上传，JPG、PNG 等格式全覆盖。图片库支持预览、排序与管理，让素材整理更轻松。",
    alt: "图片上传功能"
  },
  {
    icon: Maximize2,
    title: "比例调整",
    desc: "多种预设比例（1:1、16:9、9:16、4:3），或开启自由模式，画布自适应内容，满足各类创作需求。",
    alt: "比例调整功能"
  },
  {
    icon: Palette,
    title: "背景设置",
    desc: "自定义背景颜色或上传背景图，自由调节透明度与缩放，打造专属视觉风格。",
    alt: "背景设置功能"
  },
  {
    icon: Move,
    title: "拖拽移动",
    desc: "流畅的拖拽体验，实时预览效果。完美支持鼠标与触摸操作，移动端同样出色。",
    alt: "拖拽移动功能"
  },
  {
    icon: ZoomIn,
    title: "缩放调整",
    desc: "拖拽控制点自由缩放，支持等比与自由模式，精确控制每张图片的显示尺寸。",
    alt: "缩放调整功能"
  },
  {
    icon: RotateCw,
    title: "旋转角度",
    desc: "360° 自由旋转，通过控制点或设置面板精确调整，轻松找到最佳拼接角度。",
    alt: "旋转角度功能"
  },
  {
    icon: Scissors,
    title: "图片裁剪",
    desc: "双击进入裁剪模式，自由选择区域，自定义裁剪框大小与位置，精准裁剪所需部分。",
    alt: "图片裁剪功能"
  },
  {
    icon: Magnet,
    title: "磁性吸附",
    desc: "智能对齐系统，自动吸附边缘与中心。可自定义吸附距离，让拼接更整齐美观。",
    alt: "磁性吸附功能"
  },
  {
    icon: Grid3x3,
    title: "自由排列",
    desc: "自由拖拽打造个性化布局，或一键启用网格自动排列，支持 1-6 列自定义，快速生成整齐效果。",
    alt: "自由排列功能"
  },
  {
    icon: Layers,
    title: "图片间距",
    desc: "灵活设置图片间距（0-20px），创建留白或紧密拼接效果，与磁性吸附功能互斥使用。",
    alt: "图片间距功能"
  },
  {
    icon: Square,
    title: "边框设置",
    desc: "为作品添加精美边框，可调整大小（0-50px）与颜色，支持画布或内容区域边界，随作品导出。",
    alt: "边框设置功能"
  },
  {
    icon: Download,
    title: "高清导出",
    desc: "支持 1x-8x 多倍清晰度导出，最高超高清画质。PNG 格式保留透明背景，适合打印与分享。",
    alt: "下载选项功能"
  },
];


export default function Home() {
  const router = useRouter();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { themeMode } = useTheme();
  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  // 根据主题模式选择功能卡片颜色 - 优雅的渐变色系
  const getFeatureColors = useMemo(() => {
    if (themeMode === 'dark') {
      return [
        { iconColor: '#60a5fa', iconBg: 'rgba(96, 165, 250, 0.12)', textColor: '#60a5fa' },
        { iconColor: '#34d399', iconBg: 'rgba(52, 211, 153, 0.12)', textColor: '#34d399' },
        { iconColor: '#a78bfa', iconBg: 'rgba(167, 139, 250, 0.12)', textColor: '#a78bfa' },
        { iconColor: '#f472b6', iconBg: 'rgba(244, 114, 182, 0.12)', textColor: '#f472b6' },
        { iconColor: '#22d3ee', iconBg: 'rgba(34, 211, 238, 0.12)', textColor: '#22d3ee' },
        { iconColor: '#fb7185', iconBg: 'rgba(251, 113, 133, 0.12)', textColor: '#fb7185' },
        { iconColor: '#818cf8', iconBg: 'rgba(129, 140, 248, 0.12)', textColor: '#818cf8' },
        { iconColor: '#fbbf24', iconBg: 'rgba(251, 191, 36, 0.12)', textColor: '#fbbf24' },
        { iconColor: '#60a5fa', iconBg: 'rgba(96, 165, 250, 0.12)', textColor: '#60a5fa' },
        { iconColor: '#34d399', iconBg: 'rgba(52, 211, 153, 0.12)', textColor: '#34d399' },
        { iconColor: '#a78bfa', iconBg: 'rgba(167, 139, 250, 0.12)', textColor: '#a78bfa' },
        { iconColor: '#f472b6', iconBg: 'rgba(244, 114, 182, 0.12)', textColor: '#f472b6' },
      ];
    } else {
      return [
        { iconColor: '#3b82f6', iconBg: 'rgba(59, 130, 246, 0.1)', textColor: '#1e40af' },
        { iconColor: '#10b981', iconBg: 'rgba(16, 185, 129, 0.1)', textColor: '#065f46' },
        { iconColor: '#8b5cf6', iconBg: 'rgba(139, 92, 246, 0.1)', textColor: '#5b21b6' },
        { iconColor: '#ec4899', iconBg: 'rgba(236, 72, 153, 0.1)', textColor: '#9f1239' },
        { iconColor: '#06b6d4', iconBg: 'rgba(6, 182, 212, 0.1)', textColor: '#164e63' },
        { iconColor: '#f43f5e', iconBg: 'rgba(244, 63, 94, 0.1)', textColor: '#9f1239' },
        { iconColor: '#6366f1', iconBg: 'rgba(99, 102, 241, 0.1)', textColor: '#3730a3' },
        { iconColor: '#f59e0b', iconBg: 'rgba(245, 158, 11, 0.1)', textColor: '#92400e' },
        { iconColor: '#3b82f6', iconBg: 'rgba(59, 130, 246, 0.1)', textColor: '#1e40af' },
        { iconColor: '#10b981', iconBg: 'rgba(16, 185, 129, 0.1)', textColor: '#065f46' },
        { iconColor: '#8b5cf6', iconBg: 'rgba(139, 92, 246, 0.1)', textColor: '#5b21b6' },
        { iconColor: '#ec4899', iconBg: 'rgba(236, 72, 153, 0.1)', textColor: '#9f1239' },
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
        <section className="py-16 sm:py-20 md:py-24 px-4">
          <div className="container mx-auto max-w-7xl">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style={{ color: theme.text.primary }}>
                核心功能
              </h2>
              <p className="text-base sm:text-lg max-w-2xl mx-auto" style={{ color: theme.text.secondary }}>
                专业工具，简单易用，让每一张拼图都成为艺术品
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                const colorScheme = getFeatureColors[i % getFeatureColors.length];
                return (
                  <div
                    key={i}
                    className="group relative p-6 sm:p-7 rounded-3xl transition-all duration-300 backdrop-blur-sm"
                    style={{
                      backgroundColor: theme.background.card,
                      borderColor: theme.border.default,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      willChange: 'transform, box-shadow, background-color',
                      boxShadow: themeMode === 'dark'
                        ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                        : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-6px) scale(1.02)';
                      e.currentTarget.style.boxShadow = themeMode === 'dark'
                        ? '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.05)'
                        : '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)';
                      e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0) scale(1)';
                      e.currentTarget.style.boxShadow = themeMode === 'dark'
                        ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                        : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)';
                      e.currentTarget.style.backgroundColor = theme.background.card;
                    }}
                  >
                    <div className="flex flex-col gap-4">
                      <div
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                        style={{
                          backgroundColor: colorScheme.iconBg,
                          borderColor: `${colorScheme.iconColor}30`,
                          borderWidth: '1px',
                          borderStyle: 'solid',
                          boxShadow: `0 4px 14px 0 ${colorScheme.iconColor}20`,
                        }}
                        role="img"
                        aria-label={feature.alt}
                      >
                        <Icon
                          size={28}
                          className="sm:w-8 sm:h-8 transition-transform duration-300"
                          style={{ color: colorScheme.iconColor }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold mb-2.5 transition-colors duration-300" style={{ color: colorScheme.textColor }}>
                          {feature.title}
                        </h3>
                        <p className="text-sm sm:text-base leading-relaxed transition-colors duration-300" style={{ color: theme.text.secondary }}>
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

