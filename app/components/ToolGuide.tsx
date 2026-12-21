'use client'

// 工具页正文区块：问题说明 / 使用步骤 / 关键参数 / 常见问题。
// 仅负责展示与样式，具体内容由各工具页单独传入，避免四个页面文案雷同。

import { useState } from 'react'
import { HelpCircle, ChevronDown, ChevronUp, Target, ListOrdered, SlidersHorizontal } from 'lucide-react'
import { lightTheme } from '~/theme/homeTheme'

export interface GuideStep {
  title: string
  content: string
}

export interface GuideParam {
  name: string
  desc: string
}

export interface GuideFaq {
  q: string
  a: string
}

export interface ToolGuideData {
  lead: string
  problem: string
  steps: GuideStep[]
  params: GuideParam[]
  faqs: GuideFaq[]
}

export default function ToolGuide({ data }: { data: ToolGuideData }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const theme = lightTheme

  const cardStyle = {
    backgroundColor: theme.background.card,
    borderColor: theme.border.default,
    borderWidth: '1px',
    borderStyle: 'solid' as const,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
  }

  return (
    <section className="w-full bg-gray-50 dark:bg-[#141414] border-t border-gray-200 dark:border-gray-800">
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8 sm:space-y-10">
        {/* 引导语 */}
        <div className="text-center space-y-3">
          <p className="text-lg sm:text-2xl font-bold leading-relaxed" style={{ color: theme.text.primary }}>
            {data.lead}
          </p>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.tertiary }}>
            所有操作均在浏览器本地完成，图片不上传服务器。
          </p>
        </div>

        {/* 解决什么问题 */}
        <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={cardStyle}>
          <div className="flex items-center gap-2 mb-4">
            <Target size={22} style={{ color: theme.gradient.to }} />
            <h2 className="text-xl sm:text-2xl font-bold leading-tight" style={{ color: theme.text.primary }}>
              这个工具解决什么问题
            </h2>
          </div>
          <p className="text-base leading-loose" style={{ color: theme.text.secondary }}>
            {data.problem}
          </p>
        </div>

        {/* 使用步骤 */}
        <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={cardStyle}>
          <div className="flex items-center gap-2 mb-6">
            <ListOrdered size={22} style={{ color: theme.gradient.to }} />
            <h2 className="text-xl sm:text-2xl font-bold leading-tight" style={{ color: theme.text.primary }}>
              使用方法
            </h2>
          </div>
          <div className="space-y-5">
            {data.steps.map((step, index) => (
              <div key={index} className="flex items-start gap-4">
                <span
                  className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ backgroundColor: theme.gradient.to, color: '#fff' }}
                >
                  {index + 1}
                </span>
                <div className="flex-1">
                  <h3 className="text-base font-bold mb-1" style={{ color: theme.text.primary }}>
                    {step.title}
                  </h3>
                  <p className="text-sm leading-loose" style={{ color: theme.text.secondary }}>
                    {step.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 关键参数 */}
        <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={cardStyle}>
          <div className="flex items-center gap-2 mb-6">
            <SlidersHorizontal size={22} style={{ color: theme.gradient.to }} />
            <h2 className="text-xl sm:text-2xl font-bold leading-tight" style={{ color: theme.text.primary }}>
              关键参数说明
            </h2>
          </div>
          <div className="space-y-4">
            {data.params.map((param, index) => (
              <div key={index} className="flex flex-col sm:flex-row sm:gap-4">
                <span className="shrink-0 text-sm font-bold sm:w-32" style={{ color: theme.gradient.to }}>
                  {param.name}
                </span>
                <p className="text-sm leading-loose flex-1" style={{ color: theme.text.secondary }}>
                  {param.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 常见问题 */}
        <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm" style={cardStyle}>
          <div className="flex items-center gap-2 mb-5">
            <HelpCircle size={22} style={{ color: theme.gradient.to }} />
            <h2 className="text-xl sm:text-2xl font-bold leading-tight" style={{ color: theme.text.primary }}>
              常见问题
            </h2>
          </div>
          <div className="space-y-3">
            {data.faqs.map((faq, index) => (
              <div
                key={index}
                className="rounded-lg border overflow-hidden"
                style={{
                  borderColor: theme.border.default,
                  backgroundColor: openFaq === index ? theme.background.cardHover : 'transparent',
                }}
              >
                <button
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  style={{ color: theme.text.primary }}
                  aria-expanded={openFaq === index}
                >
                  <span className="font-semibold text-sm sm:text-base">{faq.q}</span>
                  {openFaq === index ? (
                    <ChevronUp size={18} className="shrink-0" style={{ color: theme.gradient.to }} />
                  ) : (
                    <ChevronDown size={18} className="shrink-0" style={{ color: theme.gradient.to }} />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-4 pb-4 text-sm leading-loose" style={{ color: theme.text.secondary }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
