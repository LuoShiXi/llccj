'use client'

import { useState, useEffect } from 'react';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Lightbulb, HelpCircle } from "lucide-react";
import { lightTheme } from "~/theme/homeTheme";
import Footer from "~/components/Footer";
import TutorialSidebar from "../components/TutorialSidebar";
import TutorialHeader from "../components/TutorialHeader";
import GlobalHeader from "~/components/GlobalHeader";
import { tutorials } from "../tutorialData";
import Link from "next/link";
import Image from "next/image";

// GIF预加载组件：先显示PNG，GIF加载完成后替换
function GifWithPreload({ gifSrc, pngSrc, alt, ...props }: { gifSrc: string; pngSrc: string; alt: string; [key: string]: any }) {
  const [currentSrc, setCurrentSrc] = useState(pngSrc);
  const [gifLoaded, setGifLoaded] = useState(false);

  useEffect(() => {
    // 预加载GIF - 使用 window.Image 避免与 Next.js Image 组件冲突
    if (typeof window === 'undefined') return;
    
    const img = new window.Image();
    img.onload = () => {
      setGifLoaded(true);
      setCurrentSrc(gifSrc);
    };
    img.onerror = () => {
      // GIF加载失败，保持显示PNG
      console.warn('GIF加载失败，保持显示PNG:', gifSrc);
    };
    img.src = gifSrc;
  }, [gifSrc]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      width={800}
      height={450}
      className="w-full h-auto"
      loading="lazy"
      decoding="async"
      style={{ aspectRatio: '16/9' }}
      {...props}
    />
  );
}

export default function TutorialDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const theme = lightTheme;
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  const tutorial = tutorials.find(t => t.id === id);
  
  if (!tutorial) {
    notFound();
  }

  const Icon = tutorial.icon;

  // 结构化数据 (JSON-LD Schema) - 用于SEO优化
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": tutorial.title,
    "description": tutorial.subtitle,
    "url": `https://llccj.cn/tutorial/${tutorial.id}`,
    "image": tutorial.steps.map(step => step.image).filter(Boolean),
    "step": tutorial.steps.map((step, index) => ({
      "@type": "HowToStep",
      "position": index + 1,
      "name": step.title,
      "text": step.content,
      "image": step.image || undefined,
      "url": step.image ? `https://llccj.cn${step.image}` : undefined
    }))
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

        {/* SEO: H1 标题 - 对屏幕阅读器可见，视觉上隐藏 */}
        <h1 className="sr-only">{tutorial.seoTitle}</h1>
        {/* SEO: 页面说明文字 - 对搜索引擎可见，视觉上隐藏 */}
        <div className="sr-only">
          <p>{tutorial.seoDescription}</p>
          <p>关键词：{tutorial.keywords.join('、')}</p>
        </div>

        {/* 页面内容 - 左右布局 */}
        <div className="flex pt-20 min-h-screen">
          {/* 左侧菜单 */}
          <TutorialSidebar />

          {/* 右侧内容 */}
          <div className="flex-1 p-4 sm:p-6 md:p-8 md:ml-0">
            <div className="max-w-4xl mx-auto space-y-8">
              {/* 顶部标题区 - H1标题 + 导读 */}
              <div className="space-y-4 text-center">
                <div className="flex items-center justify-center gap-3">
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center"
                    style={{
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      color: theme.gradient.to,
                    }}
                  >
                    <Icon size={32} aria-hidden="true" />
                  </div>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-3" style={{ color: theme.text.primary }}>
                  {tutorial.title}
                </h2>
                <p className="text-lg sm:text-xl max-w-3xl mx-auto leading-relaxed mb-4" style={{ color: theme.text.secondary }}>
                  {tutorial.subtitle}
                </p>
                {/* 关键词标签 */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {tutorial.keywords.map((keyword, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-3 py-1 rounded-full"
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

              {/* 步骤指南区 - 占50%空间，每步50-100字+图片 */}
              <div
                className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm space-y-8"
                style={{
                  backgroundColor: theme.background.card,
                  borderColor: theme.border.default,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                }}
              >
                <h3 className="text-2xl font-bold mb-6 leading-tight" style={{ color: theme.text.primary }}>
                  操作步骤
                </h3>
                {tutorial.steps.map((step, index) => (
                  <div key={index} className="space-y-5">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-lg"
                        style={{
                          backgroundColor: theme.gradient.to,
                          color: '#fff',
                        }}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                          {step.title}
                        </h4>
                        <p className="text-base leading-relaxed mb-4" style={{ color: theme.text.secondary }}>
                          {step.content}
                        </p>
                        {step.image && (
                          <div className="rounded-lg overflow-hidden border" style={{ borderColor: theme.border.default }}>
                            {step.image.endsWith('.gif') ? (
                              // 裁剪教程的GIF：先显示PNG，GIF加载完成后替换
                              <GifWithPreload
                                gifSrc={step.image}
                                pngSrc="/img/caijian1.png"
                                alt={step.imageAlt || `步骤${index + 1}: ${step.title}演示`}
                              />
                            ) : (
                              // 其他图片使用 Next.js Image 组件
                              <Image
                                src={step.image}
                                alt={step.imageAlt || `步骤${index + 1}: ${step.title}演示`}
                                width={800}
                                height={450}
                                className="w-full h-auto"
                                loading="lazy"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    {index < tutorial.steps.length - 1 && (
                      <div className="border-b" style={{ borderColor: theme.border.default }} />
                    )}
                  </div>
                ))}
              </div>

              {/* 痛点/技巧小贴士 - 侧边栏或折叠块 */}
              {tutorial.tips && tutorial.tips.length > 0 && (
                <div
                  className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm"
                  style={{
                    backgroundColor: theme.background.card,
                    borderColor: theme.border.default,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-5">
                    <Lightbulb size={24} style={{ color: theme.gradient.to }} />
                    <h3 className="text-2xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                      实用技巧
                    </h3>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-6">
                    {tutorial.tips.map((tip, index) => (
                      <div key={index} className="space-y-3">
                        <h4 className="font-semibold text-lg leading-tight mb-2" style={{ color: theme.text.primary }}>
                          {tip.title}
                        </h4>
                        <ul className="space-y-2">
                          {tip.content.map((item, itemIndex) => (
                            <li key={itemIndex} className="flex items-start gap-2">
                              <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                              <span className="text-sm leading-relaxed" style={{ color: theme.text.secondary }}>
                                {item}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FAQ小块 - 折叠式 */}
              {tutorial.faqs && tutorial.faqs.length > 0 && (
                <div
                  className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm"
                  style={{
                    backgroundColor: theme.background.card,
                    borderColor: theme.border.default,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-5">
                    <HelpCircle size={24} style={{ color: theme.gradient.to }} />
                    <h3 className="text-2xl font-bold leading-tight" style={{ color: theme.text.primary }}>
                      常见问题
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {tutorial.faqs.map((faq, index) => (
                      <div
                        key={index}
                        className="rounded-lg border"
                        style={{
                          borderColor: theme.border.default,
                          backgroundColor: expandedFAQ === index ? theme.background.cardHover : 'transparent',
                        }}
                      >
                        <button
                          className="w-full px-4 py-3 flex items-center justify-between text-left"
                          onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                          style={{ color: theme.text.primary }}
                        >
                          <span className="font-semibold">{faq.question}</span>
                          {expandedFAQ === index ? (
                            <ChevronUp size={20} style={{ color: theme.gradient.to }} />
                          ) : (
                            <ChevronDown size={20} style={{ color: theme.gradient.to }} />
                          )}
                        </button>
                        {expandedFAQ === index && (
                          <div className="px-4 pb-3" style={{ color: theme.text.secondary }}>
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 底部CTA & 内链 */}
              <div className="pt-6 border-t space-y-4" style={{ borderColor: theme.border.default }}>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <Link
                    href="/tutorial"
                    className="text-sm sm:text-base"
                    style={{ color: theme.text.secondary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.to;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.secondary;
                    }}
                  >
                    ← 返回教程列表
                  </Link>
                  <Link
                    href="/img_collage"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg transition-all font-medium dark:bg-blue-600 dark:hover:bg-blue-700"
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
                {/* 相关教程内链 */}
                {tutorial.relatedTutorials && tutorial.relatedTutorials.length > 0 && (
                  <div className="text-center pt-4">
                    <p className="text-sm mb-2" style={{ color: theme.text.secondary }}>
                      试试其他教程？
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {tutorial.relatedTutorials.map((relatedId) => {
                        const relatedTutorial = tutorials.find(t => t.id === relatedId);
                        if (!relatedTutorial) return null;
                        return (
                          <Link
                            key={relatedId}
                            href={`/tutorial/${relatedId}`}
                            className="text-sm px-4 py-2 rounded-lg transition-all"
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
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = theme.background.card;
                              e.currentTarget.style.color = theme.text.primary;
                            }}
                          >
                            {relatedTutorial.title}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
}
