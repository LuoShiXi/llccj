'use client'

import { Shield } from 'lucide-react'
import { lightTheme } from '~/theme/homeTheme'
import Footer from '~/components/Footer'
import GlobalHeader from '~/components/GlobalHeader'

const LAST_UPDATED = '2026-12-21'
const CONTACT_URL = 'https://github.com/LuoShiXi/llccj_issues'

export default function Privacy() {
  const theme = lightTheme

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: '隐私政策 - 在线图片编辑工具',
    description: 'llccj.cn 隐私政策，说明本站收集的信息、广告与 Cookie、第三方服务以及你的选择。',
    url: 'https://llccj.cn/privacy',
    dateModified: LAST_UPDATED,
  }

  return (
    <main className="min-h-screen relative" style={{ background: theme.background.gradient }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <GlobalHeader />

      <div className="relative z-10 min-h-screen">
        <section className="pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-screen">
          <div className="container mx-auto max-w-4xl space-y-8 sm:space-y-10">
            {/* 页面标题 */}
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Shield size={32} style={{ color: theme.gradient.to }} />
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold" style={{ color: theme.text.primary }}>
                  隐私政策
                </h1>
              </div>
              <p className="text-sm sm:text-base" style={{ color: theme.text.tertiary }}>
                最后更新：{LAST_UPDATED}
              </p>
              <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto" style={{ color: theme.text.secondary }}>
                llccj.cn（以下简称“本站”）提供免费在线图片工具。本页说明本站收集哪些信息、如何使用，以及你有哪些选择。
              </p>
            </div>

            {/* 正文 */}
            <div className="p-6 sm:p-8 rounded-2xl backdrop-blur-sm space-y-8" style={{
              backgroundColor: theme.background.card,
              borderColor: theme.border.default,
              borderWidth: '1px',
              borderStyle: 'solid',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
            }}>
              <section>
                <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                  我们收集的信息
                </h2>
                <ul className="space-y-3 text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>
                      <strong style={{ color: theme.text.primary }}>访问统计</strong>：本站使用 Google Analytics 统计访问量，了解哪些工具页面被使用。Google Analytics 会通过 cookie 收集匿名的访问数据（如访问的页面、停留时间、设备和浏览器类型、大致地区），不用于识别你的个人身份。
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>
                      <strong style={{ color: theme.text.primary }}>Cloudflare Web Analytics</strong>：本站同时使用 Cloudflare Web Analytics 统计访问量（页面浏览、来源、设备类型等聚合数据）。它不使用 cookie，只收集匿名的聚合数据，不用于识别你的个人身份。
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>
                      <strong style={{ color: theme.text.primary }}>服务器日志</strong>：服务器会自动记录访问日志（IP 地址、访问时间、请求的页面），用于排查故障和防止滥用，定期清理。
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>
                      <strong style={{ color: theme.text.primary }}>图片文件</strong>：你上传的图片全部在浏览器本地处理，不会上传到本站服务器，也不会经过任何第三方图片处理服务。本站不保存、不读取你的图片内容。
                    </span>
                  </li>
                </ul>
                <p className="text-sm sm:text-base leading-relaxed mt-4" style={{ color: theme.text.secondary }}>
                  本站不要求注册账号，不收集姓名、电话等个人身份信息。
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                  广告与 Cookie
                </h2>
                <p className="text-sm sm:text-base leading-relaxed mb-3" style={{ color: theme.text.secondary }}>
                  本站使用 Google AdSense 展示广告。Google 及其合作伙伴会使用 cookie（包括 DoubleClick cookie），根据你访问本站和互联网上其他网站的记录，向你投放相关广告。
                </p>
                <ul className="space-y-3 text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>你可以在 <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.gradient.to }}>Google 广告设置</a> 中关闭个性化广告。</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>你也可以通过浏览器设置拒绝或删除 cookie；拒绝 cookie 不影响本站工具的基本使用，但广告可能变得不那么相关。</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>Google 如何使用其合作伙伴网站的数据，见 <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.gradient.to }}>Google 隐私与条款</a>。</span>
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                  第三方服务
                </h2>
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                  本站使用的第三方服务包括 Google Analytics 和 Google AdSense，它们按各自的隐私政策处理数据（见上文链接）。图片处理本身不使用任何第三方服务。
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                  你的选择
                </h2>
                <ul className="space-y-3 text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>通过浏览器设置管理或删除 cookie。</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>通过 Google 广告设置关闭个性化广告。</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.gradient.to }} />
                    <span>如需提出隐私相关问题或请求，可通过下方联系方式联系我们。</span>
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                  联系我们
                </h2>
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                  对本政策有任何疑问或建议，请通过 GitHub 问题反馈渠道联系我们：{' '}
                  <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="underline break-all" style={{ color: theme.gradient.to }}>
                    {CONTACT_URL}
                  </a>
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight" style={{ color: theme.text.primary }}>
                  政策更新
                </h2>
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.secondary }}>
                  本政策如有更新，会在本页公布并修改“最后更新”日期。
                </p>
              </section>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  )
}
