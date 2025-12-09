'use client'

import { useState, useEffect, useMemo } from "react";
import {
  Upload,
  Download,
  ArrowUp,
  Scissors,
  RotateCw,
  Palette,
  Grid3x3,
  Sparkles,
  Lock,
  Zap,
  Move,
  ZoomIn,
  Magnet,
  Layers,
  Maximize2,
  Square,
  ImageIcon,
  BookOpen
} from "lucide-react";
import { Button } from "~/components/ui/Button";
const logo = '/img/LOGO.png';
import { lightTheme } from "~/theme/homeTheme";
import Galaxy from "~/components/bits/Galaxy";
import Footer from "~/components/Footer";
import GlobalHeader from "~/components/GlobalHeader";
import { detectPerformance } from "~/utils/performance";

// 核心功能 - 左右布局介绍
const features = [
  {
    icon: Upload,
    title: "多图上传与管理",
    desc: "支持同时上传最多36张图片，JPG、PNG 等格式全覆盖。图片库提供缩略图预览、拖拽排序、一键删除等完整管理功能。支持图片库折叠展开，让您的创作素材井然有序。",
    details: [
      "支持最多36张图片同时上传和处理",
      "图片库缩略图实时预览，快速找到需要的素材",
      "支持拖拽排序，自由调整图片在库中的顺序",
      "一键删除单张或批量删除，轻松管理图片资源",
      "图片库可折叠展开，节省界面空间"
    ],
    imagePosition: 'left'
  },
  {
    icon: Scissors,
    title: "任意比例裁剪",
    desc: "双击图片进入裁剪模式，可按照任意比例精准裁剪。完全自由裁剪，无固定比例限制，通过拖动8个控制点可裁剪成任何你需要的比例。裁剪后图片保持原清晰度，不会损失画质。",
    details: [
      "双击图片即可进入裁剪模式，操作简单",
      "完全自由裁剪，无固定比例限制，可裁剪成任意比例（如1:1、16:9、9:16、4:3、3:2等）",
      "8个控制点（四角+四边中点）精确调整裁剪区域",
      "裁剪后保持原图清晰度，支持原始分辨率裁剪",
      "实时预览裁剪效果，支持图片缩放和移动"
    ],
    imagePosition: 'right'
  },
  {
    icon: Sparkles,
    title: "12种专业滤镜",
    desc: "提供12种专业照片滤镜效果，包括复古暖色、柔和蓝调、高对比、清新绿调、黑白、复古低保真、柔和灰调、暖调复古、暖色增强、冷调青绿、强对比、柔和暖色等风格。一键应用，实时预览，可随时恢复原图。",
    details: [
      "12种精心调校的滤镜风格，覆盖多种艺术风格",
      "一键应用滤镜，实时预览效果，无需等待",
      "滤镜可单独应用到每张图片，互不影响",
      "支持滤镜恢复，可随时回到原图状态",
      "滤镜处理在本地完成，保护图片隐私"
    ],
    imagePosition: 'left'
  },
  {
    icon: Grid3x3,
    title: "自由排列与自动布局",
    desc: "多张图片可在画布上自由拖拽排列，支持鼠标和触摸操作。使用自动排列功能可快速生成九宫格、网格等布局。支持自定义行列数（PC端1-10列，移动端1-6列），可设置图片间距（0-20px），让拼接更整齐美观。支持多图拼接和长图制作，轻松将多张图片拼接成一张完整的长图或拼图。",
    details: [
      "支持自由拖拽排列，鼠标和触摸操作都流畅",
      "自动排列生成网格布局，PC端支持1-10列，移动端支持1-6列自定义",
      "可设置图片间距（0-20px），控制图片之间的空隙，让拼接更整齐",
      "支持画布比例选择：不限制、16:9、16:10、3:2、4:3、1:1、9:16等",
      "多图拼接功能：支持最多36张图片同时拼接，制作长图、九宫格拼图等",
      "长图制作：支持垂直排列多张图片，制作适合社交媒体分享的长图",
      "图片合成：将多张图片自由组合，创建个性化的图片作品"
    ],
    imagePosition: 'right'
  },
  {
    icon: Palette,
    title: "背景与边框设置",
    desc: "支持上传背景图片、设置背景颜色、透明背景等多种背景模式。背景图支持缩放（10%-300%）和透明度（0-100%）调整。为作品添加精美边框，自由设置边框宽度（0-50px）和颜色，支持按画布边界或图片区域边界添加。",
    details: [
      "支持背景图片上传、背景颜色选择、透明背景三种模式",
      "背景图可缩放（10%-300%）和调整透明度（0-100%）",
      "自定义边框宽度（0-50px）和颜色，打造个性化边框",
      "支持按画布边界或图片内容区域边界添加边框",
      "背景和边框设置实时预览，所见即所得"
    ],
    imagePosition: 'left'
  },
  {
    icon: Download,
    title: "高清无水印导出",
    desc: "支持1x、2x、4x、6x多倍清晰度导出，针对 RAW 格式等高质量照片，可导出超高清图片。PNG 格式保留透明背景，支持按画布大小或图片区域下载。所有导出完全免费，无水印，满足社交分享和专业用途。",
    details: [
      "支持1x、2x、4x、6x多倍清晰度导出，最高可导出6x超高清作品",
      "PNG格式保留透明背景，适合需要透明底的作品",
      "支持按画布大小下载（包含背景和边框）",
      "支持按图片内容区域下载（仅包含拼接的图片）",
      "完全免费，无水印，所有功能无限制使用"
    ],
    imagePosition: 'right'
  },
];

// 核心优势
const advantages = [
  { icon: Lock, text: "100% 本地处理，隐私安全" },
  { icon: Zap, text: "无需注册，即开即用" },
  { icon: Upload, text: "完全免费，无任何限制" },
];

export default function HomeClient() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const theme = lightTheme;

  // 功能卡片颜色配置
  const getFeatureColors = [
    { iconColor: '#3b82f6', iconBg: 'rgba(59, 130, 246, 0.1)', textColor: '#1e40af' },
    { iconColor: '#10b981', iconBg: 'rgba(16, 185, 129, 0.1)', textColor: '#065f46' },
    { iconColor: '#8b5cf6', iconBg: 'rgba(139, 92, 246, 0.1)', textColor: '#5b21b6' },
    { iconColor: '#ec4899', iconBg: 'rgba(236, 72, 153, 0.1)', textColor: '#9f1239' },
    { iconColor: '#06b6d4', iconBg: 'rgba(6, 182, 212, 0.1)', textColor: '#164e63' },
    { iconColor: '#f43f5e', iconBg: 'rgba(244, 63, 94, 0.1)', textColor: '#9f1239' },
  ];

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

  // 结构化数据 (JSON-LD Schema) - 用于SEO优化
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "免费在线图片编辑器 - 裁剪拼接滤镜高清导出",
    "alternateName": "在线图片编辑工具",
    "description": "免费在线图片编辑工具，支持图片裁剪、滤镜处理、多图拼接等功能。所有处理在浏览器本地完成，100%保护隐私，无需注册即可使用。",
    "url": "https://llccj.cn",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://llccj.cn/?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    },
    "publisher": {
      "@type": "Organization",
      "name": "IMeL",
      "url": "https://llccj.cn"
    }
  };

  return (
    <main className="min-h-screen relative bg-white">
      {/* 结构化数据 (JSON-LD Schema) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData)
        }}
      />
      {/* PC端：统一的顶部导航栏 */}
      <GlobalHeader />
      
      {/* 内容层 */}
      <div className="relative z-10 min-h-screen">

        {/* 头部导航 - 仅移动端显示 */}
        <header className="lg:hidden fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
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
              <img src={logo} alt="在线图片编辑工具 Logo" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
                在线图片编辑工具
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
                  boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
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
                aria-label="开始编辑"
              >
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">开始编辑</span>
              </a>
              <a
                href="/tutorial"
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
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                }}
                aria-label="使用教程"
              >
                <BookOpen size={16} className="sm:w-4 sm:h-4" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">教程</span>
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
                  boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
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
        <section className="pt-32 sm:pt-40 pb-20 sm:pb-32 px-4 min-h-[85vh] flex items-center justify-center bg-white">
          <div className="container mx-auto max-w-6xl text-center space-y-8 sm:space-y-12">
            <div className="space-y-6 sm:space-y-8">
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                <span
                  className="text-transparent bg-clip-text bg-gradient-to-r"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${theme.gradient.from}, ${theme.gradient.to})`
                  }}
                >
                  免费在线图片编辑
                </span>
              </h1>
              <p className="text-2xl sm:text-3xl md:text-4xl max-w-3xl mx-auto font-medium leading-relaxed" style={{ color: theme.text.secondary }}>
                裁剪 · 滤镜 · 拼接 · 导出
              </p>
              <p className="text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: theme.text.tertiary }}>
                专业图片编辑工具，所有处理在浏览器本地完成，100% 保护您的隐私
              </p>
              
              {/* 核心优势 */}
              <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 pt-6">
                {advantages.map((advantage, index) => {
                  const Icon = advantage.icon;
                  return (
                    <div key={index} className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50" style={{ color: theme.text.secondary }}>
                      <Icon size={18} style={{ color: theme.gradient.from }} aria-hidden="true" />
                      <span className="text-sm sm:text-base font-medium">{advantage.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* CTA 按钮 */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <a
                href="/img_collage"
                className="w-full sm:w-auto px-10 sm:px-12 py-5 sm:py-6 text-lg sm:text-xl rounded-lg transition-all font-bold shadow-lg hover:shadow-xl touch-manipulation text-center transform hover:scale-105"
                style={{
                  backgroundColor: theme.button.primary,
                  color: theme.button.primaryText,
                }}
              >
                立即开始编辑
              </a>
              <a
                href="/tutorial"
                className="w-full sm:w-auto px-10 sm:px-12 py-5 sm:py-6 text-lg sm:text-xl rounded-lg transition-all font-semibold touch-manipulation text-center border-2"
                style={{
                  backgroundColor: 'transparent',
                  borderColor: theme.border.default,
                  color: theme.text.primary,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.cardHover;
                  e.currentTarget.style.borderColor = theme.gradient.from;
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = theme.border.default;
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                查看教程
              </a>
              <a
                href="/about"
                className="w-full sm:w-auto px-10 sm:px-12 py-5 sm:py-6 text-lg sm:text-xl rounded-lg transition-all font-semibold touch-manipulation text-center border-2"
                style={{
                  backgroundColor: 'transparent',
                  borderColor: theme.border.default,
                  color: theme.text.primary,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.cardHover;
                  e.currentTarget.style.borderColor = theme.gradient.from;
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = theme.border.default;
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                了解更多
              </a>
            </div>
          </div>
        </section>

        {/* 核心功能 - 左右布局 */}
        <section className="py-20 sm:py-32 px-4 bg-gray-50">
          <div className="container mx-auto max-w-7xl">
            <div className="text-center mb-16 sm:mb-24">
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6" style={{ color: theme.text.primary }}>
                核心功能
              </h2>
              <p className="text-xl sm:text-2xl max-w-2xl mx-auto" style={{ color: theme.text.secondary }}>
                专业工具，简单易用，让每一张图片都成为艺术品
              </p>
            </div>
            <div className="space-y-16 sm:space-y-20">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                const colorScheme = getFeatureColors[i % getFeatureColors.length];
                
                return (
                  <div
                    key={i}
                    className="max-w-4xl mx-auto"
                  >
                    {/* 文字内容区域 */}
                    <div className="space-y-5 sm:space-y-6">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: colorScheme.iconBg,
                          }}
                        >
                          <Icon
                            size={28}
                            className="sm:w-8 sm:h-8"
                            style={{ color: colorScheme.iconColor }}
                            aria-hidden="true"
                          />
                        </div>
                        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                          {feature.title}
                        </h3>
                      </div>
                      
                      <p className="text-base sm:text-lg leading-relaxed mb-2" style={{ color: theme.text.secondary }}>
                        {feature.desc}
                      </p>

                      <ul className="space-y-3 sm:space-y-4">
                        {feature.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <div
                              className="w-1.5 h-1.5 rounded-full mt-2.5 flex-shrink-0"
                              style={{ backgroundColor: colorScheme.iconColor }}
                            />
                            <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.tertiary }}>
                              {detail}
                            </span>
                          </li>
                        ))}
                      </ul>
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
            <ArrowUp size={20} className="sm:w-6 sm:h-6" aria-hidden="true" />
          </button>
        )}

        <Footer />
      </div>
    </main>
  );
}

