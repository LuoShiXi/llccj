'use client'

import { useMemo } from "react";
import { Mail, Github, Home, ImageIcon, Shield, Zap, Globe, Lock, Code, Palette, Camera, Sparkles } from "lucide-react";
const logo = '/img/LOGO.png';
import { getTheme } from "~/theme/homeTheme";
import Footer from "~/components/Footer";
import { useTheme } from "~/contexts/ThemeContext";
import ThemeToggle from "~/components/ThemeToggle";

export default function About() {
  const { themeMode } = useTheme();
  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  return (
    <main className="min-h-screen relative" style={{ background: theme.background.gradient }}>
      <div className="relative z-10 min-h-screen">
        <ThemeToggle />

        <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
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
              <img src={logo} alt="在线图片编辑工具 Logo" className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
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
                <Home size={16} className="sm:w-4 sm:h-4" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">首页</span>
              </a>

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
                aria-label="立即编辑"
              >
                <ImageIcon size={16} className="sm:w-4 sm:h-4" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">立即编辑</span>
              </a>
            </div>
          </div>
        </header>

        <section className="pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-screen">
          <div className="container mx-auto max-w-4xl space-y-8 sm:space-y-12">
            {/* 页面标题 */}
            <div className="text-center space-y-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold" style={{ color: theme.text.primary }}>
                关于我们
              </h1>
              <p className="text-lg sm:text-xl max-w-2xl mx-auto" style={{ color: theme.text.secondary }}>
                专业的免费在线图片编辑工具，让创意触手可及
              </p>
            </div>

            {/* 产品介绍 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            }}>
              <h2 className="text-2xl font-bold mb-4" style={{ color: theme.text.primary }}>产品简介</h2>
              <p className="text-base sm:text-lg leading-relaxed mb-4" style={{ color: theme.text.secondary }}>
                在线图片编辑工具是一款专业的免费在线图片编辑应用，基于现代 Web 技术构建。无需下载安装，打开浏览器即可使用，支持手机和电脑端访问，让每个人都能轻松进行图片编辑和创意设计。
              </p>
              <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                我们致力于为用户提供安全、易用、功能丰富的图片编辑服务。所有图片处理均在您的浏览器本地完成，不会上传到任何服务器，完全保护您的隐私和数据安全。
              </p>
            </div>

            {/* 核心功能 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            }}>
              <h2 className="text-2xl font-bold mb-6" style={{ color: theme.text.primary }}>核心功能</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: ImageIcon, title: '图片上传与管理', desc: '支持多张图片同时上传，JPG、PNG 等格式全覆盖' },
                  { icon: Camera, title: '图片裁剪', desc: '任意比例裁剪，保持原清晰度，精准裁剪所需部分' },
                  { icon: Sparkles, title: '照片滤镜', desc: '12种专业滤镜效果，一键应用，让照片更具艺术感' },
                  { icon: Palette, title: '背景与边框', desc: '自定义背景颜色、背景图片、边框样式，打造专属视觉' },
                  { icon: Zap, title: '旋转与缩放', desc: '自由旋转、缩放调整，精确控制每张图片的显示效果' },
                  { icon: Globe, title: '自由排列', desc: '自动排列、磁性对齐，支持九宫格等多种布局方式' },
                  { icon: Code, title: '高清导出', desc: '多倍清晰度导出，PNG 格式保留透明背景' },
                  { icon: Shield, title: '隐私保护', desc: '100% 本地处理，图片不上传服务器，完全保护隐私' },
                ].map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg" style={{
                      backgroundColor: themeMode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                    }}>
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center" style={{
                        backgroundColor: themeMode === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
                        color: theme.gradient.to,
                      }}>
                        <Icon size={20} aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1" style={{ color: theme.text.primary }}>{feature.title}</h3>
                        <p className="text-sm" style={{ color: theme.text.secondary }}>{feature.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 技术说明 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            }}>
              <h2 className="text-2xl font-bold mb-4" style={{ color: theme.text.primary }}>技术架构</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: theme.text.primary }}>前端框架：</span>
                  <span className="text-sm" style={{ color: theme.text.secondary }}>Next.js 15 (App Router) + React 19</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: theme.text.primary }}>样式方案：</span>
                  <span className="text-sm" style={{ color: theme.text.secondary }}>Tailwind CSS 4</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: theme.text.primary }}>Canvas 处理：</span>
                  <span className="text-sm" style={{ color: theme.text.secondary }}>Fabric.js + HTML5 Canvas API</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: theme.text.primary }}>开发语言：</span>
                  <span className="text-sm" style={{ color: theme.text.secondary }}>TypeScript + JavaScript</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: theme.text.primary }}>处理方式：</span>
                  <span className="text-sm" style={{ color: theme.text.secondary }}>纯前端处理，所有操作在浏览器本地完成</span>
                </div>
              </div>
            </div>

            {/* 隐私与安全 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            }}>
              <div className="flex items-start gap-3 mb-4">
                <Lock size={24} style={{ color: theme.gradient.to }} />
                <div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: theme.text.primary }}>隐私与安全</h2>
                  <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                    我们非常重视您的隐私和数据安全。本工具采用纯前端处理架构，所有图片处理操作均在您的浏览器本地完成，图片数据不会上传到任何服务器，不会经过任何第三方服务，完全保护您的隐私和数据安全。
                  </p>
                  <ul className="mt-4 space-y-2 text-sm sm:text-base" style={{ color: theme.text.secondary }}>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                      <span>100% 本地处理，图片不上传服务器</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                      <span>无需注册登录，即开即用</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                      <span>不收集任何用户数据或个人信息</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                      <span>支持 HTTPS 加密传输</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 使用场景 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              boxShadow: themeMode === 'dark'
                ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            }}>
              <h2 className="text-2xl font-bold mb-4" style={{ color: theme.text.primary }}>适用场景</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  '照片拼接与合成',
                  '社交媒体配图制作',
                  '产品展示图设计',
                  '九宫格拼图制作',
                  '创意图片排版',
                  '长图制作',
                ].map((scene, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm sm:text-base" style={{ color: theme.text.secondary }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                    <span>{scene}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 免责声明 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm border-2" style={{
              backgroundColor: themeMode === 'dark' ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.6)',
              borderColor: theme.border.strong,
            }}>
              <h2 className="text-xl font-bold mb-3" style={{ color: theme.text.primary }}>免责声明</h2>
              <p className="text-sm sm:text-base leading-relaxed mb-3" style={{ color: theme.text.secondary }}>
                本网站提供的照片滤镜功能使用通用的图像处理算法实现，所有滤镜算法均为独立开发，不涉及任何第三方知识产权。滤镜名称均为通用描述性名称（如"复古暖色"、"柔和蓝调"等），与任何第三方品牌、商标或服务无关。
              </p>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                本工具仅提供技术功能，不构成对任何第三方产品或服务的模仿或关联。用户使用本工具产生的任何内容，均由用户自行承担责任。
              </p>
            </div>

            {/* 联系方式 */}
            <div className="text-center space-y-6">
              <h2 className="text-2xl font-bold" style={{ color: theme.text.primary }}>联系我们</h2>
              <p className="text-base" style={{ color: theme.text.secondary }}>
                如果您在使用过程中有任何问题、建议或反馈，欢迎通过以下方式联系我们
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="mailto:95xiluo@gmail.com"
                  className="flex items-center gap-2 px-6 py-3 rounded-lg transition-all backdrop-blur-sm"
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
                >
                  <Mail size={20} aria-hidden="true" />
                  <span className="text-sm sm:text-base">95xiluo@gmail.com</span>
                </a>
                <a
                  href="https://github.com/LuoShiXi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3 rounded-lg transition-all backdrop-blur-sm"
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
                >
                  <Github size={20} aria-hidden="true" />
                  <span className="text-sm sm:text-base">GitHub</span>
                </a>
              </div>
            </div>

            {/* 版本信息 */}
            <div className="text-center pt-4">
              <p className="text-xs sm:text-sm" style={{ color: theme.text.tertiary }}>
                版本 1.0.0 | 最后更新：{new Date().getFullYear()}年
              </p>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}

