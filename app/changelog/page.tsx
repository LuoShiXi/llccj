'use client'

import { Calendar, Sparkles, BookOpen, ImageIcon, Scissors, Grid3x3, Download, Palette, Zap, Layers, Shield } from "lucide-react";
const logo = '/img/LOGO.png';
import { lightTheme } from "~/theme/homeTheme";
import Footer from "~/components/Footer";
import GlobalHeader from "~/components/GlobalHeader";

interface ChangelogItem {
  version: string;
  date: string;
  features: string[];
  improvements?: string[];
  icon: any;
  highlight?: boolean;
}

const changelog: ChangelogItem[] = [
  {
    version: "2.0.0",
    date: "2025-12-09",
    icon: Sparkles,
    highlight: true,
    features: [
      "新增照片滤镜功能：提供12种专业滤镜效果，包括复古暖色、柔和蓝调、高对比度、清新绿色、黑白、复古怀旧、柔和灰调、温暖复古、温暖增强、清凉青绿、强烈对比、柔和温暖等，一键应用，让照片更具艺术感",
      "新增使用教程模块：添加图片裁剪教程和多图拼接教程，包含详细步骤说明、操作技巧、常见问题解答，帮助用户快速掌握工具使用方法",
      "优化滤镜处理性能：采用智能缓存机制，相同图片和滤镜组合直接使用缓存结果，大幅提升处理速度",
      "改进用户体验：滤镜面板支持实时预览，操作更直观流畅"
    ],
    improvements: [
      "优化移动端滤镜操作体验，支持触摸手势",
      "改进教程页面SEO优化，提升搜索引擎收录效果"
    ]
  },
  {
    version: "1.9.0",
    date: "2025-11-20",
    icon: Download,
    features: [
      "增强高清导出功能：支持1x、2x、4x、6x、8x多倍清晰度导出，满足不同场景需求",
      "优化导出性能：针对大尺寸图片进行智能压缩处理，在保证画质的同时提升导出速度",
      "新增导出选项：支持按画布尺寸导出（含背景边框）或按图片区域导出（仅图片内容）",
      "改进PNG格式支持：完美保留透明背景，适合专业设计需求"
    ],
    improvements: [
      "优化导出进度提示，用户体验更友好",
      "修复部分浏览器导出兼容性问题"
    ]
  },
  {
    version: "1.8.0",
    date: "2025-11-15",
    icon: Palette,
    features: [
      "新增背景自定义功能：支持纯色背景、背景图片上传，可调整背景透明度和缩放比例",
      "新增边框设置功能：支持单张或多张图片统一设置边框，自由调整边框宽度和颜色",
      "优化背景图片处理：支持背景图片缩放、透明度调整，打造专属视觉风格",
      "改进画布比例选择：新增16:9、16:10、3:2、4:3、1:1、9:16等多种常用比例，支持不限制比例模式"
    ],
    improvements: [
      "优化背景和边框设置的交互体验",
      "改进移动端背景图片上传流程"
    ]
  },
  {
    version: "1.7.0",
    date: "2025-11-10",
    icon: Scissors,
    features: [
      "新增图片裁剪功能：支持任意比例自由裁剪，无固定比例限制",
      "优化裁剪操作：提供8个控制点（四角+四边中点）和网格辅助线，精准定位裁剪区域",
      "改进裁剪体验：支持拖动裁剪框移动、拖动图片位置调整、放大缩小查看细节",
      "保持原图清晰度：裁剪操作基于原始图片尺寸，确保高清无损输出"
    ],
    improvements: [
      "优化移动端裁剪操作，支持触摸手势",
      "改进裁剪界面响应速度"
    ]
  },
  {
    version: "1.6.0",
    date: "2025-11-05",
    icon: Grid3x3,
    features: [
      "新增多图拼接功能：支持最多36张图片同时上传和处理",
      "新增自动排列功能：支持1-10列自定义布局（PC端），1-6列（移动端），快速生成整齐拼接",
      "新增图片间距设置：支持0-20px自由调整，让拼接更整齐美观",
      "新增磁性吸附对齐：自动对齐图片边缘和中心，让拼接更精确",
      "优化图片管理：图片库支持缩略图预览、拖拽排序、一键删除等完整管理功能"
    ],
    improvements: [
      "优化大数量图片处理性能",
      "改进移动端拼接操作体验"
    ]
  },
  {
    version: "1.5.0",
    date: "2025-11-03",
    icon: Zap,
    features: [
      "新增图片旋转功能：支持自由旋转任意角度，精确控制图片方向",
      "新增图片缩放功能：支持拖拽缩放调整图片大小，操作流畅自然",
      "新增拖拽移动功能：支持自由拖拽图片位置，灵活调整布局",
      "优化画布操作：支持画布缩放、平移，方便查看和编辑大尺寸作品"
    ],
    improvements: [
      "优化触摸操作响应速度",
      "改进画布渲染性能"
    ]
  },
  {
    version: "1.0.0",
    date: "2025-11-01",
    icon: ImageIcon,
    features: [
      "初始版本发布：提供基础的图片上传和管理功能",
      "支持JPG、PNG等常见图片格式",
      "响应式设计：完美适配桌面端和移动端",
      "主题切换：支持深色/浅色主题，护眼舒适",
      "隐私保护：100%本地处理，图片不上传服务器，完全保护隐私"
    ],
    improvements: [
      "建立核心架构和基础功能",
      "优化首次加载性能"
    ]
  }
];

export default function Changelog() {
  const theme = lightTheme;

  // 结构化数据 (JSON-LD Schema) - 用于SEO优化
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "更新日志 - 在线图片编辑工具版本更新记录",
    "description": "在线图片编辑工具更新日志，记录所有版本更新内容。包含图片裁剪、照片滤镜、多图拼接、高清导出等功能更新历史。",
    "url": "https://llccj.cn/changelog",
    "mainEntity": {
      "@type": "ItemList",
      "itemListElement": changelog.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": `版本 ${item.version}`,
        "description": item.features.join("；"),
        "datePublished": item.date
      }))
    }
  };

  return (
    <main className="min-h-screen relative" style={{ background: theme.background.gradient }}>
      {/* 结构化数据 (JSON-LD Schema) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData)
        }}
      />
      {/* PC端：统一的顶部导航栏 */}
      <GlobalHeader />
      
      <div className="relative z-10 min-h-screen">
        {/* 头部导航 - 仅移动端显示 */}
        <header className="lg:hidden fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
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
              <img src={logo} alt="在线图片编辑工具 Logo" className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
              <span className="text-xs sm:text-sm font-medium whitespace-nowrap" style={{ color: theme.text.primary }}>
                在线图片编辑工具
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
                  boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.cardHover;
                  e.currentTarget.style.color = theme.gradient.to;
                  e.currentTarget.style.transform = 'scale(1.05)'
                  e.currentTarget.style.boxShadow = '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.background.card;
                  e.currentTarget.style.color = theme.text.primary;
                  e.currentTarget.style.transform = 'scale(1)'
                  e.currentTarget.style.boxShadow = '0 2px 4px -1px rgba(0, 0, 0, 0.1)'
                }}
                aria-label="首页"
              >
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">首页</span>
              </a>
            </div>
          </div>
        </header>

        <section className="pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-screen">
          <div className="container mx-auto max-w-4xl space-y-8 sm:space-y-12">
            {/* 页面标题 */}
            <div className="text-center space-y-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold" style={{ color: theme.text.primary }}>
                更新日志
              </h1>
              <p className="text-lg sm:text-xl max-w-2xl mx-auto" style={{ color: theme.text.secondary }}>
                记录每一次功能更新和体验优化，见证产品的成长历程
              </p>
            </div>

            {/* 更新日志列表 */}
            <div className="space-y-6">
              {changelog.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.version}
                    className={`p-6 sm:p-8 rounded-2xl backdrop-blur-sm transition-all ${
                      item.highlight ? 'ring-2' : ''
                    }`}
                    style={{
                      backgroundColor: item.highlight 
                        ? 'rgba(147, 51, 234, 0.05)' 
                        : theme.background.card,
                      borderColor: item.highlight 
                        ? theme.gradient.to 
                        : theme.border.default,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      boxShadow: item.highlight
                        ? '0 8px 16px -4px rgba(147, 51, 234, 0.2), 0 4px 6px -1px rgba(0, 0, 0, 0.05)'
                        : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                    }}
                  >
                    {/* 版本头部 */}
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor: item.highlight
                            ? 'rgba(147, 51, 234, 0.1)'
                            : 'rgba(59, 130, 246, 0.1)',
                          color: item.highlight
                            ? theme.gradient.to
                            : theme.gradient.to,
                        }}
                      >
                        <Icon size={24} aria-hidden="true" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: theme.text.primary }}>
                            版本 {item.version}
                            {item.highlight && (
                              <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full" style={{
                                backgroundColor: theme.gradient.to,
                                color: 'white',
                              }}>
                                最新
                              </span>
                            )}
                          </h2>
                        </div>
                        <div className="flex items-center gap-2 text-sm" style={{ color: theme.text.secondary }}>
                          <Calendar size={16} aria-hidden="true" />
                          <time dateTime={item.date}>{item.date}</time>
                        </div>
                      </div>
                    </div>

                    {/* 新功能 */}
                    {item.features && item.features.length > 0 && (
                      <div className="mb-4">
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: theme.text.primary }}>
                          <Sparkles size={18} aria-hidden="true" />
                          新功能
                        </h3>
                        <ul className="space-y-2">
                          {item.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm sm:text-base" style={{ color: theme.text.secondary }}>
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }}></span>
                              <span className="leading-relaxed">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 改进优化 */}
                    {item.improvements && item.improvements.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: theme.text.primary }}>
                          <Zap size={18} aria-hidden="true" />
                          改进优化
                        </h3>
                        <ul className="space-y-2">
                          {item.improvements.map((improvement, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm sm:text-base" style={{ color: theme.text.secondary }}>
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }}></span>
                              <span className="leading-relaxed">{improvement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 底部提示 */}
            <div className="text-center pt-8">
              <p className="text-sm sm:text-base" style={{ color: theme.text.secondary }}>
                更多功能正在开发中，敬请期待
              </p>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}

