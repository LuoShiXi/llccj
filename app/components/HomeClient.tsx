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
  BookOpen,
  Smartphone,
  Hand,
  CheckCircle2,
  Type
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
    title: "图片在线裁剪",
    desc: "专业的在线图片裁剪工具，双击图片即可进入裁剪模式。支持自由调整裁剪区域，通过8个控制点精确控制裁剪范围。裁剪后图片保持原清晰度，不会损失画质。",
    details: [
      "双击图片即可进入裁剪模式，操作简单",
      "支持自由调整裁剪区域，或使用预设比例（1:1、16:9、4:3、3:4、9:16等）",
      "8个控制点（四角+四边中点）精确调整裁剪区域",
      "裁剪后保持原图清晰度，支持原始分辨率裁剪",
      "实时预览裁剪效果，所见即所得"
    ],
    imagePosition: 'right'
  },
  {
    icon: ZoomIn,
    title: "图片缩放与旋转",
    desc: "灵活的图片变换工具，支持自由缩放和旋转操作。选中图片后可通过拖拽控制点调整大小，支持任意角度旋转，精确控制图片的方向和尺寸。操作流畅自然，满足各种拼图需求。",
    details: [
      "支持拖拽缩放：选中图片后拖拽四角控制点即可调整大小，操作直观流畅",
      "自由旋转功能：支持任意角度旋转，精确控制图片方向，满足多角度拼图需要",
      "保持图片比例：缩放时自动保持原图宽高比，避免图片变形",
      "实时预览效果：缩放和旋转操作实时显示，所见即所得",
      "支持多图操作：可同时选中多张图片进行统一的缩放和旋转操作"
    ],
    imagePosition: 'left'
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
    icon: Type,
    title: "文字添加与编辑",
    desc: "为您的作品添加文字说明、标题或水印。支持自由编辑文字内容，提供丰富的样式自定义选项。文字可在画布上自由拖动定位，支持颜色和大小调节。导出时文字保持高清晰度，完美融入您的作品。",
    details: [
      "一键添加文字，双击即可编辑内容",
      "提供8种预设颜色 + 自定义颜色选择器，满足各种配色需求",
      "文字大小可调节（10-200px），适应不同场景",
      "支持删除文字对象，随时调整作品",
      "文字移动时自动限制在画布边界内，避免超出范围",
      "高清导出时文字保持清晰，正确缩放和定位",
      "导出'图片区域'模式时，文字自动裁剪到图片范围"
    ],
    imagePosition: 'right'
  },
  {
    icon: Download,
    title: "高清无水印导出",
    desc: "支持1x、2x、3x、4x多倍清晰度导出，针对 RAW 格式等高质量照片，可导出超高清图片。PNG 格式保留透明背景，支持按画布大小或图片区域下载。所有导出完全免费，无水印，满足社交分享和专业用途。",
    details: [
      "支持1x、2x、3x、4x多倍清晰度导出，最高可导出4x超高清作品",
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
    { iconColor: '#f59e0b', iconBg: 'rgba(245, 158, 11, 0.1)', textColor: '#92400e' },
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

  // 结构化数据 (JSON-LD Schema) - 用于SEO优化，完整的站点信息
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "免费在线图片编辑器 - 裁剪拼接滤镜高清导出",
    "alternateName": ["在线图片编辑工具", "llccj.cn", "免费图片编辑工具"],
    "description": "免费在线图片编辑工具，支持多图拼接、图片在线裁剪、12种照片滤镜、磁性吸附对齐、自动网格排列、自定义背景、边框设置、多倍清晰度导出等功能。所有处理在浏览器本地完成，100%保护隐私，无需注册即可使用。",
    "url": "https://llccj.cn",
    "image": {
      "@type": "ImageObject",
      "url": "https://llccj.cn/img/LOGO-big.png",
      "width": 512,
      "height": 512
    },
    "inLanguage": "zh-CN",
    "datePublished": "2024-01-01",
    "dateModified": "2025-12-11",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "CNY",
      "availability": "https://schema.org/InStock"
    },
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web浏览器（无需安装）",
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
      "name": "在线图片编辑工具",
      "url": "https://llccj.cn",
      "logo": {
        "@type": "ImageObject",
        "url": "https://llccj.cn/img/LOGO-big.png",
        "width": 512,
        "height": 512
      }
    },
    "sameAs": [
      "https://llccj.cn"
    ],
    "keywords": "在线图片编辑,图片裁剪,图片拼接,照片滤镜,免费图片编辑,图片边框,自动排列,磁性吸附"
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
        {/* 移动端头部已统一使用GlobalHeader */}

        {/* Hero 区域 */}
        <section className="pt-32 sm:pt-40 pb-20 sm:pb-32 px-4 min-h-[85vh] flex items-center justify-center bg-white">
          <div className="container mx-auto max-w-6xl text-center space-y-8 sm:space-y-12">
            <div className="space-y-6 sm:space-y-8">
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                <span
                  className="text-transparent bg-clip-text bg-gradient-to-r"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${theme.gradient.from}, ${theme.gradient.to})`
                  }}
                >
                  免费在线图片编辑工具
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
                className="w-full sm:w-auto px-10 sm:px-12 py-5 sm:py-6 text-lg sm:text-xl rounded-lg transition-all font-bold shadow-lg hover:shadow-xl touch-manipulation text-center transform hover:scale-105 dark:bg-blue-600 dark:hover:bg-blue-700"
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
            <div className="space-y-6 sm:space-y-8 lg:space-y-16">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                const colorScheme = getFeatureColors[i % getFeatureColors.length];

                return (
                  <div
                    key={i}
                    className="w-full"
                  >
                    {/* 移动端：卡片样式 */}
                    <div
                      className="lg:hidden p-6 sm:p-8 rounded-2xl border transition-all hover:shadow-lg"
                      style={{
                        backgroundColor: theme.background.card,
                        borderColor: theme.border.default,
                        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = colorScheme.iconColor;
                        e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = theme.border.default;
                        e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)';
                      }}
                    >
                      <div className="space-y-5 sm:space-y-6">
                        <div className="flex items-center gap-3 sm:gap-4">
                          <div
                            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0 transition-transform hover:scale-110"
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
                          <h3 className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight" style={{ color: theme.text.primary }}>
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
                                className="w-1.5 h-1.5 rounded-full mt-2.5 shrink-0"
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

                    {/* PC端：左右布局，更宽 */}
                    <div
                      className="hidden lg:flex items-start gap-8 xl:gap-12 p-8 xl:p-12 rounded-3xl border transition-all hover:shadow-xl"
                      style={{
                        backgroundColor: theme.background.card,
                        borderColor: theme.border.default,
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                        flexDirection: feature.imagePosition === 'right' ? 'row-reverse' : 'row',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = colorScheme.iconColor;
                        e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = theme.border.default;
                        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      {/* 左侧：图标和标题区域 */}
                      <div className="flex-shrink-0">
                        <div
                          className="w-20 h-20 xl:w-24 xl:h-24 rounded-2xl flex items-center justify-center transition-transform hover:scale-110"
                          style={{
                            backgroundColor: colorScheme.iconBg,
                          }}
                        >
                          <Icon
                            size={48}
                            className="xl:w-14 xl:h-14"
                            style={{ color: colorScheme.iconColor }}
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      {/* 右侧：内容区域 */}
                      <div className="flex-1 space-y-6">
                        <h3 className="text-3xl xl:text-4xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                          {feature.title}
                        </h3>

                        <p className="text-lg xl:text-xl leading-relaxed" style={{ color: theme.text.secondary }}>
                          {feature.desc}
                        </p>

                        <ul className="space-y-4">
                          {feature.details.map((detail, idx) => (
                            <li key={idx} className="flex items-start gap-4">
                              <div
                                className="w-2 h-2 rounded-full mt-2.5 shrink-0"
                                style={{ backgroundColor: colorScheme.iconColor }}
                              />
                              <span className="text-base xl:text-lg leading-relaxed" style={{ color: theme.text.tertiary }}>
                                {detail}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 移动端支持说明 */}
        <section className="py-20 sm:py-32 px-4 bg-white">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12 sm:mb-16">
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl mb-6" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                <Smartphone size={40} className="sm:w-12 sm:h-12" style={{ color: '#3b82f6' }} aria-hidden="true" />
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style={{ color: theme.text.primary }}>
                完美支持移动端
              </h2>
              <p className="text-lg sm:text-xl max-w-2xl mx-auto" style={{ color: theme.text.secondary }}>
                专为移动设备优化，在手机和平板上也能享受完整的编辑体验
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-12">
              {/* 触摸操作优化 */}
              <div className="p-6 sm:p-8 rounded-2xl border" style={{ backgroundColor: theme.background.card, borderColor: theme.border.default }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                    <Hand size={24} style={{ color: '#10b981' }} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold" style={{ color: theme.text.primary }}>触摸操作优化</h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#10b981' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      支持触摸拖拽、缩放、旋转，操作流畅自然，响应速度快
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#10b981' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      裁剪功能支持触摸手势，8个控制点适配移动端触摸区域
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#10b981' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      图片上传支持多选，从相册批量选择图片，操作便捷
                    </span>
                  </li>
                </ul>
              </div>

              {/* 界面适配 */}
              <div className="p-6 sm:p-8 rounded-2xl border" style={{ backgroundColor: theme.background.card, borderColor: theme.border.default }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}>
                    <Maximize2 size={24} style={{ color: '#8b5cf6' }} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold" style={{ color: theme.text.primary }}>界面完美适配</h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#8b5cf6' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      响应式设计，自动适配不同屏幕尺寸（手机、平板、桌面）
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#8b5cf6' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      移动端底部操作栏优化，支持安全区域适配，不被系统UI遮挡
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#8b5cf6' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      工具栏和面板针对移动端优化，按钮大小和间距更适合触摸操作
                    </span>
                  </li>
                </ul>
              </div>

              {/* 性能优化 */}
              <div className="p-6 sm:p-8 rounded-2xl border" style={{ backgroundColor: theme.background.card, borderColor: theme.border.default }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                    <Zap size={24} style={{ color: '#f59e0b' }} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold" style={{ color: theme.text.primary }}>性能优化</h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      智能性能检测，根据设备性能自动调整渲染效果
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      高 DPI 屏幕支持，在 Retina 等高分辨率屏幕上显示清晰锐利
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      图片处理在本地完成，不占用服务器资源，移动端也能快速响应
                    </span>
                  </li>
                </ul>
              </div>

              {/* 功能完整支持 */}
              <div className="p-6 sm:p-8 rounded-2xl border" style={{ backgroundColor: theme.background.card, borderColor: theme.border.default }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(236, 72, 153, 0.1)' }}>
                    <Layers size={24} style={{ color: '#ec4899' }} aria-hidden="true" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold" style={{ color: theme.text.primary }}>功能完整支持</h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#ec4899' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      移动端支持1-6列自动排列（PC端1-10列），满足不同布局需求
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#ec4899' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      所有功能在移动端完整可用：裁剪、滤镜、拼接、导出等
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" style={{ color: '#ec4899' }} aria-hidden="true" />
                    <span className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                      移动端界面针对小屏幕优化，操作按钮和面板布局更紧凑合理
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* 浏览器兼容性说明 */}
            <div className="mt-12 p-6 sm:p-8 rounded-2xl border" style={{ backgroundColor: theme.background.card, borderColor: theme.border.default }}>
              <h3 className="text-xl sm:text-2xl font-bold mb-4" style={{ color: theme.text.primary }}>浏览器兼容性</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm sm:text-base font-medium mb-2" style={{ color: theme.text.secondary }}>移动端浏览器：</p>
                  <ul className="space-y-1.5">
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>iOS Safari（iOS 12+）</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>Chrome（Android）</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>微信内置浏览器</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>其他现代移动浏览器</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <p className="text-sm sm:text-base font-medium mb-2" style={{ color: theme.text.secondary }}>桌面端浏览器：</p>
                  <ul className="space-y-1.5">
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>Chrome / Edge（推荐）</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>Firefox</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>Safari（macOS）</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm" style={{ color: theme.text.tertiary }}>
                      <CheckCircle2 size={16} style={{ color: '#10b981' }} aria-hidden="true" />
                      <span>Opera</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 使用提示 */}
            <div className="mt-8 p-6 sm:p-8 rounded-2xl" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                  <Zap size={20} style={{ color: '#3b82f6' }} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-semibold mb-2" style={{ color: theme.text.primary }}>移动端使用提示</h4>
                  <ul className="space-y-2 text-sm sm:text-base" style={{ color: theme.text.secondary }}>
                    <li>• 建议使用最新版本的浏览器以获得最佳体验</li>
                    <li>• 首次使用建议允许浏览器访问相册权限，方便上传图片</li>
                    <li>• 处理大尺寸图片时，建议在WiFi环境下使用，避免消耗过多流量</li>
                    <li>• 所有图片处理都在本地完成，不会上传到服务器，保护您的隐私安全</li>
                  </ul>
                </div>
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
            <ArrowUp size={20} className="sm:w-6 sm:h-6" aria-hidden="true" />
          </button>
        )}

        <Footer />
      </div>
    </main>
  );
}

