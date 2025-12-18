'use client'

import { Shield } from "lucide-react";
import { lightTheme } from "~/theme/homeTheme";
import Footer from "~/components/Footer";
import GlobalHeader from "~/components/GlobalHeader";

export default function Disclaimer() {
  const theme = lightTheme;

  // 结构化数据 (JSON-LD Schema) - 用于SEO优化
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "免责声明 - 在线图片编辑器",
    "description": "在线图片编辑工具的免责声明和法律声明",
    "url": "https://llccj.cn/disclaimer",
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
        <section className="pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-screen">
          <div className="container mx-auto max-w-4xl space-y-8 sm:space-y-12">
            {/* 页面标题 */}
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Shield size={32} style={{ color: theme.gradient.to }} />
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold" style={{ color: theme.text.primary }}>
                  免责声明
                </h1>
              </div>
              <p className="text-lg sm:text-xl max-w-2xl mx-auto" style={{ color: theme.text.secondary }}>
                使用本服务前，请仔细阅读以下免责声明
              </p>
            </div>

            {/* 免责声明内容 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm border-2" style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.strong,
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            }}>
              <h2 className="text-2xl font-bold mb-5 leading-tight" style={{ color: theme.text.primary }}>
                关于照片滤镜功能
              </h2>
              <p className="text-base sm:text-lg leading-relaxed mb-4" style={{ color: theme.text.secondary }}>
                本网站提供的照片滤镜功能使用通用的图像处理算法实现，所有滤镜算法均为独立开发，不涉及任何第三方知识产权。滤镜名称均为通用描述性名称（如"复古暖色"、"柔和蓝调"等），与任何第三方品牌、商标或服务无关。
              </p>
              <p className="text-base sm:text-lg leading-relaxed mb-4" style={{ color: theme.text.secondary }}>
                本工具仅提供技术功能，不构成对任何第三方产品或服务的模仿或关联。用户使用本工具产生的任何内容，均由用户自行承担责任。
              </p>

              <h2 className="text-2xl font-bold mb-5 mt-8 leading-tight" style={{ color: theme.text.primary }}>
                服务使用说明
              </h2>
              <ul className="space-y-3 text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                  <span>本工具提供的所有功能均为免费使用，不收取任何费用</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                  <span>所有图片处理均在您的浏览器本地完成，不会上传到任何服务器</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                  <span>用户使用本工具处理的内容，由用户自行承担相关法律责任</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.gradient.to }}></span>
                  <span>本工具不对用户使用本服务产生的任何后果承担责任</span>
                </li>
              </ul>

              <h2 className="text-2xl font-bold mb-5 mt-8 leading-tight" style={{ color: theme.text.primary }}>
                知识产权声明
              </h2>
              <p className="text-base sm:text-lg leading-relaxed mb-4" style={{ color: theme.text.secondary }}>
                本网站的所有代码、算法、设计等知识产权均归开发者所有。未经许可，不得复制、修改、传播或用于商业目的。
              </p>
              <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                用户上传的图片内容的知识产权归用户所有，本工具不会对用户内容主张任何权利。
              </p>

              <h2 className="text-2xl font-bold mb-5 mt-8 leading-tight" style={{ color: theme.text.primary }}>
                免责条款
              </h2>
              <p className="text-base sm:text-lg leading-relaxed mb-4" style={{ color: theme.text.secondary }}>
                本工具按"现状"提供，不提供任何明示或暗示的保证。对于因使用或无法使用本工具而造成的任何直接、间接、偶然、特殊或后果性损害，本工具不承担任何责任。
              </p>
              <p className="text-base sm:text-lg leading-relaxed" style={{ color: theme.text.secondary }}>
                本工具可能因技术维护、系统升级等原因暂停服务，不承担因此造成的任何损失。
              </p>
            </div>

            {/* 最后更新时间 */}
            <div className="text-center pt-4">
              <p className="text-xs sm:text-sm" style={{ color: theme.text.tertiary }}>
                最后更新：{new Date().getFullYear()}年{new Date().getMonth() + 1}月
              </p>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}

