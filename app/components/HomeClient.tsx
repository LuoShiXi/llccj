'use client'

import { useState, useEffect, useMemo } from "react";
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
    title: "画布比例",
    desc: "支持不限制比例、16:9、16:10、3:2、4:3、1:1、9:16 等多种画布比例，满足各类创作场景需求。",
    alt: "画布比例功能"
  },
  {
    icon: RotateCw,
    title: "旋转缩放",
    desc: "在画布上选中任意一个或多个图片，可以实现旋转缩放，满足多角度拼图需要，精确控制每张图片的显示效果。",
    alt: "旋转缩放功能"
  },
  {
    icon: Palette,
    title: "拼图背景",
    desc: "支持上传背景图片、独立背景色、透明背景。背景图支持缩放和透明度调整，打造专属视觉风格。",
    alt: "拼图背景功能"
  },
  {
    icon: Square,
    title: "拼图边框",
    desc: "单张、多张图片拼接后设置边框，自由设置边框宽度，为作品添加精美边框效果，随作品导出。",
    alt: "拼图边框功能"
  },
  {
    icon: Grid3x3,
    title: "自由排列",
    desc: "多张图片自动排列，支持 n×n 的多种排列组合，比如常见的九宫格。可设置任意图片排列间距，快速生成整齐效果。",
    alt: "自由排列功能"
  },
  {
    icon: Scissors,
    title: "图片裁剪",
    desc: "进入裁剪模式可以对图片按照任意比例裁剪，裁剪后图片保持原清晰度，精准裁剪所需部分。",
    alt: "图片裁剪功能"
  },
  {
    icon: Download,
    title: "高清导出",
    desc: "针对上传的照片，如 RAW 格式等相机拍摄的照片，支持多倍清晰度导出，放大也能保持清晰度。PNG 格式保留透明背景。",
    alt: "高清导出功能"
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
    icon: Magnet,
    title: "磁性吸附",
    desc: "智能对齐系统，自动吸附边缘与中心。可自定义吸附距离，让拼接更整齐美观。",
    alt: "磁性吸附功能"
  },
  {
    icon: Layers,
    title: "下载选项",
    desc: "支持按照画布大小下载，也支持按照照片拼接区域下载，灵活满足不同导出需求。",
    alt: "下载选项功能"
  },
];

export default function HomeClient() {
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
            <a
              href="/"
              className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 backdrop-blur-md rounded-full transition-all"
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
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                }}
                aria-label="开始拼图"
              >
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">开始拼图</span>
              </a>
              <a
                href="/about"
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
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                }}
                aria-label="关于"
              >
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">关于</span>
              </a>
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
                  免费在线拼图工具
                </span>
              </h1>
              <p className="text-xl sm:text-2xl md:text-3xl max-w-3xl mx-auto leading-relaxed" style={{ color: theme.text.secondary }}>
                专业图片拼接工具，拖拽拼接，一键导出高清作品
              </p>
              <div className="max-w-3xl mx-auto mt-8 sm:mt-10">
                <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm space-y-4" style={{
                  backgroundColor: theme.background.card,
                  borderColor: theme.border.default,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  boxShadow: themeMode === 'dark'
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                }}>
                  <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                    欢迎使用免费在线拼图工具！这是一款专业的图片拼接软件，支持多张图片自由拼接、拖拽调整位置、旋转缩放、智能裁剪等功能。无论您是想制作长图、九宫格拼图，还是创意图片合成，这款在线拼图工具都能满足您的需求。
                  </p>
                  <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                    我们的拼图工具采用纯前端 HTML5 Canvas 技术，所有图片处理都在本地完成，100% 安全不上传服务器，保护您的隐私。支持 JPG、PNG 等多种图片格式，无需注册即可使用，手机和电脑都能流畅操作。拼图完成后，可导出高清无水印图片，满足各种使用场景。
                  </p>
                </div>
              </div>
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
              <a
                href="/img_collage"
                className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg rounded-full transition-all font-semibold shadow-lg hover:shadow-xl touch-manipulation text-center"
                style={{
                  backgroundColor: theme.button.primary,
                  color: theme.button.primaryText,
                }}
              >
                立即开始拼图
              </a>
            </div>
            <div className="pt-4 text-center">
              <p className="text-sm sm:text-base mb-2" style={{ color: theme.text.tertiary }}>
                或
                <a
                  href="/about"
                  className="ml-1 underline hover:no-underline transition-all"
                  style={{ color: theme.gradient.to }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = theme.gradient.from;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = theme.gradient.to;
                  }}
                >
                  了解更多关于我们
                </a>
              </p>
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
              <div className="max-w-3xl mx-auto">
                <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm space-y-4" style={{
                  backgroundColor: theme.background.card,
                  borderColor: theme.border.default,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  boxShadow: themeMode === 'dark'
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                }}>
                  <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                    专业工具，简单易用，让每一张拼图都成为艺术品。我们的在线拼图工具提供了丰富的功能，包括图片上传、画布比例调整、旋转缩放、拼图背景设置、拼图边框添加、自由排列、图片裁剪、高清导出等核心功能。
                  </p>
                  <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                    无论是制作社交媒体配图、产品展示图，还是个人创意作品，这款免费拼图工具都能帮您快速完成。支持拖拽移动、磁性吸附对齐，让图片拼接更加精准。自定义背景颜色和背景图片，为您的拼图作品增添个性化元素。
                  </p>
                  <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                    <a
                      href="/img_collage"
                      className="underline hover:no-underline transition-all font-medium"
                      style={{ color: theme.gradient.to }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = theme.gradient.from;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = theme.gradient.to;
                      }}
                    >
                      立即体验拼图工具
                    </a>
                    ，开始您的创意拼图之旅！
                  </p>
                </div>
              </div>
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
            {/* 内链导航区域 */}
            <div className="text-center mt-12 sm:mt-16 space-y-4">
              <p className="text-base sm:text-lg" style={{ color: theme.text.secondary }}>
                想要体验这些功能？立即开始使用我们的拼图工具
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="/img_collage"
                  className="px-6 py-3 rounded-full transition-all font-semibold shadow-lg hover:shadow-xl touch-manipulation"
                  style={{
                    backgroundColor: theme.button.primary,
                    color: theme.button.primaryText,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  立即开始拼图
                </a>
                <a
                  href="/about"
                  className="px-6 py-3 rounded-full transition-all font-medium backdrop-blur-sm"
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
                    e.currentTarget.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.background.card;
                    e.currentTarget.style.color = theme.text.primary;
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  了解更多关于我们
                </a>
              </div>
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

