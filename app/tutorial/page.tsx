'use client'

import { BookOpen, ArrowRight } from "lucide-react";
import { lightTheme } from "~/theme/homeTheme";
import Footer from "~/components/Footer";
import TutorialSidebar from "./components/TutorialSidebar";
import TutorialHeader from "./components/TutorialHeader";
import GlobalHeader from "~/components/GlobalHeader";
import { tutorials } from "./tutorialData";
import Link from "next/link";

export default function Tutorial() {
  const theme = lightTheme;

  // 结构化数据 (JSON-LD Schema) - 用于SEO优化
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "在线图片编辑工具使用教程",
    "description": "免费在线图片编辑工具详细使用教程，包含图片裁剪教程、多图拼接教程、长图制作教程等。手把手教你如何使用在线图片编辑器。",
    "url": "https://llccj.cn/tutorial",
    "mainEntity": {
      "@type": "ItemList",
      "itemListElement": tutorials.map((tutorial, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": tutorial.title,
        "url": `https://llccj.cn/tutorial/${tutorial.id}`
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
        <div className="lg:hidden">
        <TutorialHeader />
        </div>

        {/* SEO: H1 标题 - 对屏幕阅读器可见，视觉上隐藏 */}
        <h1 className="sr-only">在线图片编辑工具使用教程 - 图片裁剪、多图拼接、长图制作完整指南</h1>
        {/* SEO: 页面说明文字 - 对搜索引擎可见，视觉上隐藏 */}
        <div className="sr-only">
          <p>
            本页面提供免费在线图片编辑工具的详细使用教程，包括图片裁剪教程、多图拼接教程、长图制作教程等实用指南。
            无论您是新手还是进阶用户，都能在这里找到详细的操作步骤和技巧说明。
          </p>
          <p>
            图片裁剪教程：详细讲解如何使用在线图片编辑器进行图片裁剪，包括自由裁剪、裁剪区域调整等操作。
            完全自由裁剪，无固定比例限制，可裁剪成任意比例（如1:1、16:9、9:16、4:3、3:2等），满足不同场景需求。
          </p>
          <p>
            多图拼接教程：手把手教你如何将多张图片拼接成一张完整的长图或拼图。
            包括图片上传、选择图片、自由排列、自动排列、长图制作、导出拼接结果等完整流程。
            支持最多36张图片同时拼接，适合制作九宫格拼图、长图、横向拼图等多种布局。
          </p>
          <p>
            所有教程配有详细步骤说明和操作技巧，帮助您快速掌握在线图片编辑工具的使用方法。
            所有操作均在浏览器本地完成，100%保护您的隐私和数据安全。
          </p>
        </div>

        {/* 页面内容 - 左右布局 */}
        <div className="flex pt-20 min-h-screen">
          {/* 左侧菜单 */}
          <TutorialSidebar />

          {/* 右侧内容 */}
          <div className="flex-1 p-4 sm:p-6 md:p-8 md:ml-0">
            <div className="max-w-4xl mx-auto space-y-8 sm:space-y-12">
              {/* 页面标题 */}
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <BookOpen size={48} style={{ color: theme.gradient.to }} />
                </div>
                <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                  使用教程
                </h2>
                <p className="text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: theme.text.secondary }}>
                  详细的使用指南，手把手教你使用在线图片编辑工具
                </p>
              </div>

              {/* 教程列表 */}
              <div className="grid sm:grid-cols-2 gap-6">
                {tutorials.map((tutorial) => {
                  const Icon = tutorial.icon;
                  return (
                    <Link
                      key={tutorial.id}
                      href={`/tutorial/${tutorial.id}`}
                      className="p-6 rounded-2xl backdrop-blur-sm transition-all block"
                      style={{
                        backgroundColor: theme.background.card,
                        borderColor: theme.border.default,
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-4px)';
                        e.currentTarget.style.boxShadow = '0 8px 12px -2px rgba(0, 0, 0, 0.1), 0 4px 6px -1px rgba(0, 0, 0, 0.05)';
                        e.currentTarget.style.borderColor = theme.gradient.to;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)';
                        e.currentTarget.style.borderColor = theme.border.default;
                      }}
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            color: theme.gradient.to,
                          }}
                        >
                          <Icon size={28} aria-hidden="true" />
                        </div>
                      <div className="flex-1">
                        <h3 className="text-xl sm:text-2xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                          {tutorial.title}
                        </h3>
                        <p className="text-sm sm:text-base leading-relaxed mb-2" style={{ color: theme.text.secondary }}>
                          {tutorial.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {tutorial.keywords.slice(0, 3).map((keyword, idx) => (
                            <span
                              key={idx}
                              className="text-xs px-2 py-0.5 rounded"
                              style={{
                                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                color: theme.gradient.to,
                              }}
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm" style={{ color: theme.gradient.to }}>
                        <span>查看详细教程</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* 快速开始 */}
              <div className="text-center pt-8">
                <Link
                  href="/img_collage"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-lg transition-all font-medium"
                  style={{
                    backgroundColor: theme.button.primary,
                    color: theme.button.primaryText,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)'
                    e.currentTarget.style.boxShadow = '0 4px 8px -2px rgba(0, 0, 0, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <span>立即开始使用</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
}
