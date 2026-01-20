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
  Type,
  Shield,
  QrCode
} from "lucide-react";
import { Button } from "~/components/ui/Button";
const logo = '/img/LOGO.png';
import { lightTheme } from "~/theme/homeTheme";
import Galaxy from "~/components/bits/Galaxy";
import Footer from "~/components/Footer";
import GlobalHeader from "~/components/GlobalHeader";
import { detectPerformance } from "~/utils/performance";

// 功能分类
const featureCategories = [
  {
    title: "拼图与布局",
    icon: Grid3x3,
    features: [
      { id: "collage", title: "图片自由编辑", desc: "支持 1-36 张图片自由布局。您可以随心拖拽、缩放、旋转每一张图片，并配合磁性吸附实现像素级对齐，轻松创作专业海报或个性拼图。" },
      { id: "stitch", title: "长图拼接", desc: "专为高清长图制作设计。支持纵向/横向无缝拼接与灵活的网格布局。内置“边缘平齐”（自适应高度）、“中心裁剪”（固定宫格）与“等比完整”（保留全貌）三种排版模式，满足从电影台词到社交媒体配图的专业需求。" },
      { id: "grid", title: "自动网格", desc: "提供 1-10 列自定义网格布局，支持一键智能填充。您可以快速在多图布局与自由模式间切换，极大地提升了排版效率。" },
      { id: "align", title: "磁性吸附", desc: "内置智能对齐引擎，在拖动过程中自动捕捉图片边缘、中心线与画布辅助线，确保非对称布局下依然拥有完美的视觉秩序。" }
    ]
  },
  {
    title: "编辑与增强",
    icon: Sparkles,
    features: [
      { id: "crop", title: "在线图片裁剪", desc: "支持 1寸/2寸证件照裁剪与 9+ 种异形形状蒙版（心形、圆形、云朵等）。内置 PNG 透明导出，确保边缘平滑且保持 4K 超高清画质。" },
      { id: "filter", title: "胶片滤镜", desc: "内置 12 款精心调制的胶片级滤镜，涵盖复古怀旧、清冷蓝调、暖光橘调等多种风格。真实还原胶片质感，让照片瞬间出片。" },
      { id: "mosaic", title: "马赛克/模糊", desc: "提供方块、模糊、六边形、菱形、散点等多种风格的打码工具。支持智能取色与程度调节，轻松隐去图片中的人脸、车牌或证件等敏感隐私。" },
      { id: "text", title: "文字说明", desc: "自由添加多行文字内容，支持自定义字体大小、颜色与对齐方式。无论是为电影长图添加旁白，还是为海报添加标题，都能信手拈来。" },
      { id: "rotate", title: "灵活变换", desc: "支持 0-360 度任意角度旋转，并提供镜像水平翻转。配合智能画布缩放功能，在大尺寸编辑下依然能够保持高效的操作响应。" }
    ]
  },
  {
    title: "导出与安全",
    icon: Shield,
    features: [
      { id: "hd", title: "高清导出", desc: "最高支持 4x 缩放导出，将图片渲染至超高清分辨率。您可以自由选择导出倍率，无论是用于社交媒体还是印刷，都能保证细腻画质。" },
      { id: "privacy", title: "100% 隐私", desc: "纯本地 Canvas 算法处理，您的图片永远不会上传到服务器，整个编辑过程完全断网可用。隐私安全是我们设计的核心准则。" },
      { id: "format", title: "多格式支持", desc: "支持 JPG 与 PNG 格式一键切换。针对 JPG 提供 0-100% 质量压缩控制，在保持画面观感的同时，极致优化文件体积，方便分享。" },
      { id: "free", title: "永久免费", desc: "全站所有高级功能完全免费开放，无任何水印强制添加，无需注册登录即可直接下载。我们致力于为全球创作者提供纯净的编辑工具。" }
    ]
  }
];

// 使用场景
const scenarios = [
  { title: "纵横网格拼接", desc: "不再局限于单向排列。支持 1-3 行 × 1-3 列的多种网格矩阵布局，通过“边缘对齐”算法确保每一行图片高度均衡，轻松制作专业摄影作品集或对比图。", icon: Grid3x3 },
  { title: "电影截图拼接", desc: "快速将电影各帧带有字幕的画面垂直拼接，生成完美的长图对白。支持“智能裁剪”与“无损对齐”，让故事叙述感更加流畅自然。", icon: Layers },
  { title: "社交媒体网格", desc: "针对小红书、朋友圈、Instagram 优化。一键生成 1:1 九宫格或 3:4 比例封面，配合滤镜效果，让您的动态瞬间吸引眼球。", icon: Grid3x3 },
  { title: "专业报告配图", desc: "将多张复杂的数据分析图或软件流程截图整合成一张逻辑清晰的长图或对比图。支持高清导出，即使在放大阅读时细节依然锐利。", icon: ImageIcon },
  { title: "创意海报设计", desc: "利用自由编辑模式，将人物、背景与文字完美融合。通过 4x 导出功能，您可以直接制作出可用于高清展示甚至大尺寸打印的专业画报。", icon: Maximize2 }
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
    "name": "免费在线图片编辑工具 - 图片自由编辑与长图拼接工具",
    "alternateName": ["在线图片编辑工具", "llccj.cn", "免费图片编辑工具"],
    "description": "免费在线图片编辑工具，提供强大的图片自由编辑、长图拼接、马赛克打码、图片裁剪、滤镜、文字添加等功能。所有处理在浏览器本地完成，100%保护隐私，支持高清无水印导出，适用于证件脱敏、社交媒体、电影长图等场景。",
    "url": "https://llccj.cn",
    "image": {
      "@type": "ImageObject",
      "url": "https://llccj.cn/img/LOGO-big.png",
      "width": 512,
      "height": 512
    },
    "inLanguage": "zh-CN",
    "datePublished": "2024-01-01",
    "dateModified": "2026-01-12",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "CNY",
      "availability": "https://schema.org/InStock"
    },
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web浏览器（无需安装）",
    "mainEntity": [
      {
        "@type": "SoftwareApplication",
        "name": "在线图片裁剪工具",
        "url": "https://llccj.cn/crop",
        "applicationCategory": "DesignApplication"
      },
      {
        "@type": "SoftwareApplication",
        "name": "图片自由编辑工具",
        "url": "https://llccj.cn/img_collage",
        "applicationCategory": "DesignApplication"
      },
      {
        "@type": "SoftwareApplication",
        "name": "长图拼接工具",
        "url": "https://llccj.cn/stitch",
        "applicationCategory": "DesignApplication"
      },
      {
        "@type": "SoftwareApplication",
        "name": "图片马赛克工具",
        "url": "https://llccj.cn/mosaic",
        "applicationCategory": "DesignApplication"
      }
    ],
    "publisher": {
      "@type": "Organization",
      "name": "免费在线图片编辑工具",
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
    "keywords": "在线图片编辑,不规则裁剪,图片裁剪,心形裁剪,证件照裁剪,透明背景制作,马赛克工具,图片打码,图片拼接,长图拼接,照片滤镜,图片脱敏工具,证件保护,高清晰度图片导出,图片处理,图片美化,图片合成"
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
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="pt-20 sm:pt-24 pb-12 px-4 flex items-center justify-center overflow-hidden">
          <div className="container mx-auto max-w-6xl text-center space-y-10 relative">
            {/* 背景装饰 */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-gradient-to-r from-blue-50/50 via-purple-50/50 to-orange-50/50 blur-3xl -z-10 rounded-full opacity-50 animate-pulse" />

            <div className="space-y-6">
              <nav className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm mb-2">
                <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Version 2.2.0 现已发布</span>
              </nav>
              <h1 className="text-5xl sm:text-7xl md:text-8xl font-black leading-[1.1] tracking-tight" style={{ color: theme.text.primary }}>
                {/* <span className="block italic">随心图片拼接</span> */}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500">
                  在线图片编辑工具
                </span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl max-w-2xl mx-auto font-medium leading-relaxed opacity-80" style={{ color: theme.text.secondary }}>
                专业的在线设计工具。所有处理在浏览器本地完成，100% 保护您的隐私，无需上传，高清导出。
              </p>

              {/* 核心双入口按钮 - 首屏可见 */}
              <div className="flex flex-col md:flex-row items-center justify-center gap-4 sm:gap-6 pt-4">
                <a href="/img_collage" className="w-full md:w-auto px-8 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xl shadow-xl shadow-blue-500/20 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2">
                  <Grid3x3 size={24} />
                  <span>图片自由编辑</span>
                </a>
                <a href="/stitch" className="w-full md:w-auto px-8 py-5 bg-white text-gray-900 border-2 border-orange-200 hover:border-orange-500 rounded-2xl font-black text-xl shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2">
                  <Layers size={24} className="text-orange-500" />
                  <span>长图无缝拼接</span>
                </a>
                {/* <a href="/mosaic" className="w-full md:w-auto px-8 py-5 bg-white text-gray-900 border-2 border-indigo-200 hover:border-indigo-500 rounded-2xl font-black text-xl shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2">
                  <QrCode size={24} className="text-indigo-500" />
                  <span>图片马赛克</span>
                </a> */}
              </div>
            </div>

            {/* 核心优势横条 - 紧凑型 */}
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 pt-8 opacity-60">
              {advantages.map((advantage, index) => {
                const Icon = advantage.icon;
                return (
                  <div key={index} className="flex items-center gap-2">
                    <Icon size={18} className="text-blue-500/70" />
                    <span className="text-xs sm:text-sm font-bold text-gray-600">{advantage.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-12 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-6">
              {/* 1. 在线图片不规则裁剪深度卡片 */}
              <div className="group bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-xl hover:shadow-2xl transition-all flex flex-col">
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Scissors size={32} />
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-black uppercase tracking-widest">精选</div>
                </div>
                <h2 className="text-3xl font-bold mb-4">不规则形状裁剪</h2>
                <div className="space-y-4 mb-8 flex-1">
                  <p className="text-gray-500 leading-relaxed text-base">
                    支持 1寸/2寸证件照一键裁剪与创意不规则蒙版。内置心形、圆形、五角星等 9+ 种形状，自动处理透明背景，导出 4K 高清画质。
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                      <CheckCircle2 size={16} className="text-green-500" />
                      <span>证件照/免冠照 比例自动适配</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                      <CheckCircle2 size={16} className="text-green-500" />
                      <span>不规则形状裁剪 & 透明 PNG 导出</span>
                    </li>
                  </ul>
                </div>
                <a href="/crop" className="inline-flex items-center gap-2 text-emerald-600 font-bold group-hover:gap-4 transition-all text-lg mt-auto">
                  <span>去裁剪图片</span>
                  <Zap size={20} />
                </a>
              </div>
              {/* 自由编辑深度卡片 */}
              <div className="group bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-xl hover:shadow-2xl transition-all flex flex-col">
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Grid3x3 size={32} />
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 text-xs font-black uppercase tracking-widest">多功能</div>
                </div>
                <h2 className="text-3xl font-bold mb-4">图片自由编辑</h2>
                <div className="space-y-4 mb-8 flex-1">
                  <p className="text-gray-500 leading-relaxed text-base">
                    不仅仅是拼图。支持拖拽排版、照片滤镜以及文字水印。配合磁性吸附功能，轻松实现像素级对齐编辑。
                  </p>
                  <ul className="space-y-3">
                    {featureCategories[0].features.concat(featureCategories[1].features).slice(0, 3).map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                        <CheckCircle2 size={16} className="text-green-500" />
                        <span>{f.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a href="/img_collage" className="inline-flex items-center gap-2 text-blue-600 font-bold group-hover:gap-4 transition-all text-lg mt-auto">
                  <span>进入实验室</span>
                  <Zap size={20} />
                </a>
              </div>

              {/* 长图拼接深度卡片 */}
              <div className="group bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-xl hover:shadow-2xl transition-all flex flex-col">
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
                    <Layers size={32} />
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-orange-50 text-orange-600 text-xs font-black uppercase tracking-widest">极速</div>
                </div>
                <h2 className="text-3xl font-bold mb-4">长图无缝拼接</h2>
                <div className="space-y-4 mb-8 flex-1">
                  <p className="text-gray-500 leading-relaxed text-base">
                    专业的纵横网格拼接工具。支持“边缘平齐”（高度自适应）算法，轻松制作电影台词长图与朋友圈九宫格。
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                      <CheckCircle2 size={16} className="text-green-500" />
                      <span>自适应高度无损对齐算法</span>
                    </li>
                  </ul>
                </div>
                <a href="/stitch" className="inline-flex items-center gap-2 text-orange-600 font-bold group-hover:gap-4 transition-all text-lg mt-auto">
                  <span>立即拼接</span>
                  <Zap size={20} />
                </a>
              </div>

              {/* 马赛克深度卡片 */}
              <div className="group bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-xl hover:shadow-2xl transition-all flex flex-col">
                <div className="flex items-start justify-between mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <QrCode size={32} />
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-black uppercase tracking-widest">隐私</div>
                </div>
                <h2 className="text-3xl font-bold mb-4">图片马赛克</h2>
                <div className="space-y-4 mb-8 flex-1">
                  <p className="text-gray-500 leading-relaxed text-base">
                    专业的脱敏工具。提供多种艺术马赛克风格，支持画笔涂抹，让隐私保护也能充满设计感。
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                      <CheckCircle2 size={16} className="text-green-500" />
                      <span>方块/模糊/六边形 多种样式可选</span>
                    </li>
                  </ul>
                </div>
                <a href="/mosaic" className="inline-flex items-center gap-2 text-indigo-600 font-bold group-hover:gap-4 transition-all text-lg mt-auto">
                  <span>去打码</span>
                  <Zap size={20} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 核心功能网格 */}
        <section className="py-24 px-4 bg-gray-50/50">
          <div className="container mx-auto max-w-6xl space-y-20">
            <div className="text-center space-y-4">
              <h2 className="text-4xl sm:text-5xl font-black">卓越功能，触手可及</h2>
              <p className="text-xl text-gray-500">我们将复杂的图像算法封装在极简的界面之后</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featureCategories.map((cat, idx) => {
                const CatIcon = cat.icon;
                return (
                  <div key={idx} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-blue-600">
                        <CatIcon size={24} />
                      </div>
                      <h3 className="text-2xl font-bold">{cat.title}</h3>
                    </div>
                    <div className="space-y-6">
                      {cat.features.map((feat, fidx) => (
                        <div key={fidx} className="space-y-1">
                          <h4 className="font-bold text-gray-800">{feat.title}</h4>
                          <p className="text-sm text-gray-500">{feat.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 使用场景 */}
        <section className="py-24 px-4 bg-white overflow-hidden">
          <div className="container mx-auto max-w-6xl flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 space-y-10">
              <div className="space-y-4">
                <h2 className="text-4xl sm:text-5xl font-black leading-tight">满足您的所有<br /><span className="text-blue-600">编辑与拼接</span>需求</h2>
                <p className="text-xl text-gray-500 leading-relaxed">无论是为了社交媒体展示，还是专业的工作报告，我们都为您提供了最佳的视觉工具。</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {scenarios.map((s, idx) => {
                  const SIcon = s.icon;
                  return (
                    <div key={idx} className="flex gap-4 p-4 rounded-3xl hover:bg-gray-50 transition-colors">
                      <div className="shrink-0 w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-600">
                        <SIcon size={24} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-gray-800">{s.title}</h4>
                        <p className="text-sm text-gray-500">{s.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 relative">
              <div className="relative z-10 w-full aspect-square bg-gradient-to-br from-blue-600 p-12 to-indigo-700 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col justify-end">
                <div className="absolute top-0 right-0 p-8">
                  <Sparkles size={120} className="text-white/10" />
                </div>
                <div className="space-y-4 text-white">
                  <h3 className="text-3xl font-black">本地处理，隐私至上</h3>
                  <p className="text-indigo-100 text-lg">我们的工具完全基于浏览器端的 Canvas API 开发，您的图片永远不会离开您的设备。</p>
                  <div className="flex items-center gap-4 pt-4">
                    <div className="flex -space-x-3">
                      {[1, 2, 3].map(i => <div key={i} className="w-10 h-10 rounded-full border-4 border-indigo-600 bg-indigo-400" />)}
                    </div>
                    <span className="text-sm font-bold opacity-75">已有数千位用户选择我们</span>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-orange-400 rounded-full blur-3xl opacity-30" />
              <div className="absolute -top-6 -right-6 w-48 h-48 bg-blue-400 rounded-full blur-3xl opacity-20" />
            </div>
          </div>
        </section>

        {/* 底部功能栏 */}
        <section className="py-20 px-4 bg-gray-900 text-white rounded-t-[4rem]">
          <div className="container mx-auto max-w-6xl text-center space-y-12">
            <div className="space-y-6">
              <h2 className="text-3xl sm:text-5xl font-black">准备好开始创作了吗？</h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto">无需注册，无需下载软件。只需轻点按钮，即刻释放您的创意。</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <a href="/img_collage" className="px-10 py-5 bg-blue-600 hover:bg-blue-700 rounded-2xl font-black text-xl shadow-xl shadow-blue-500/20 transition-all hover:scale-105 active:scale-95">图片自由编辑</a>
              <a href="/stitch" className="px-10 py-5 bg-orange-600 hover:bg-orange-700 rounded-2xl font-black text-xl shadow-xl shadow-orange-500/20 transition-all hover:scale-105 active:scale-95">长图无缝拼接</a>
              <a href="/mosaic" className="px-10 py-5 bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-black text-xl shadow-xl shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95">图片马赛克</a>
            </div>
          </div>
        </section>

        {/* 返回顶部 */}
        {showBackToTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-white text-gray-900 border border-gray-100 shadow-2xl flex items-center justify-center z-50 hover:scale-110 active:scale-95 transition-all"
            aria-label="返回顶部"
          >
            <ArrowUp size={24} />
          </button>
        )}

        <Footer />
      </div>
    </main>
  );
}

