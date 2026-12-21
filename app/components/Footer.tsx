// app/components/Footer.tsx
import { lightTheme } from "~/theme/homeTheme";

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const theme = lightTheme;

  return (
    <footer className="w-full mt-auto bg-gray-50 border-t" style={{ borderColor: theme.border.default }}>
      <div className="flex flex-col">
        {/* 顶部：分块内容，网格布局 */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-20">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
            {/* 品牌信息块 */}
            <div className="flex flex-col max-w-sm">
              <div className="mb-6">
                <img
                  src="/img/LOGO-big.png"
                  alt="在线图片编辑工具"
                  className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl object-cover shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold mb-3" style={{ color: theme.text.primary }}>在线图片编辑工具</h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: theme.text.tertiary }}>
                专业、安全、高效的在线图片处理工具。所有操作均在浏览器本地完成，保障您的隐私安全。
              </p>
            </div>

            <div className="flex-1 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">
              {/* 导航链接块 */}
              <div className="flex flex-col">
                <h3
                  className="text-base sm:text-base lg:text-lg font-bold mb-4 sm:mb-5 pb-2 border-b"
                  style={{
                    color: theme.text.primary,
                    borderColor: theme.border.default
                  }}
                >
                  导航
                </h3>
                <nav className="flex flex-col gap-3 sm:gap-3.5">
                  <a
                    href="/"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    首页
                  </a>
                  <a
                    href="/crop"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    在线图片裁剪
                  </a>
                  <a
                    href="/img_collage"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    开始编辑
                  </a>
                  <a
                    href="/changelog"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    更新日志
                  </a>
                </nav>
              </div>

              {/* 关于我们块 */}
              <div className="flex flex-col">
                <h3
                  className="text-base sm:text-base lg:text-lg font-bold mb-4 sm:mb-5 pb-2 border-b"
                  style={{
                    color: theme.text.primary,
                    borderColor: theme.border.default
                  }}
                >
                  关于
                </h3>
                <div className="flex flex-col gap-3 sm:gap-3.5">
                  <a
                    href="/about"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    关于我们
                  </a>
                  <a
                    href="/disclaimer"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    免责声明
                  </a>
                  <a
                    href="/privacy"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    隐私政策
                  </a>
                </div>
              </div>

              {/* 友情链接块 */}
              <div className="flex flex-col">
                <h3
                  className="text-base sm:text-base lg:text-lg font-bold mb-4 sm:mb-5 pb-2 border-b"
                  style={{
                    color: theme.text.primary,
                    borderColor: theme.border.default
                  }}
                >
                  友情链接
                </h3>
                <nav className="flex flex-col gap-3 sm:gap-3.5" aria-label="友情链接">
                  <a
                    href="https://tinypng.com/"
                    target="_blank"
                    rel="nofollow noopener noreferrer"
                    title="TinyPNG - 智能图片压缩工具"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    TinyPNG
                  </a>
                  <a
                    href="https://www.iloveimg.com/"
                    target="_blank"
                    rel="nofollow noopener noreferrer"
                    title="iLoveIMG - 在线图片编辑工具"
                    className="text-sm sm:text-base transition-colors duration-200 touch-manipulation"
                    style={{ color: theme.text.tertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.gradient.from;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.text.tertiary;
                    }}
                  >
                    iLoveIMG
                  </a>
                </nav>
              </div>

              {/* 关注我们块 - 新增微信二维码 */}
              <div className="flex flex-col">
                <h3
                  className="text-base sm:text-base lg:text-lg font-bold mb-4 sm:mb-5 pb-2 border-b"
                  style={{
                    color: theme.text.primary,
                    borderColor: theme.border.default
                  }}
                >
                  关注我们
                </h3>
                <div className="flex flex-col gap-3">
                  <div className="bg-white p-2 rounded-xl border border-gray-100 shadow-sm inline-block w-fit">
                    <img
                      src="/img/wechat.jpg"
                      alt="微信 gzh"
                      className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-lg"
                    />
                  </div>
                  <p className="text-sm text-gray-500 max-w-[140px]">
                    扫码关注 gzh<br />教你使用 AI 工具
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 分隔线 */}
        <div className="border-t" style={{ borderColor: theme.border.default }}></div>

        {/* 底部：备案和声明 */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col items-center gap-3 sm:gap-4">
            <div className="flex flex-row flex-wrap items-center justify-center gap-2 text-sm sm:text-base" style={{ color: theme.text.tertiary }}>
              <span>Copyright ©&nbsp;{currentYear}&nbsp;</span>
              <a
                href="#"
                className="transition-colors duration-200 font-medium"
                style={{ color: theme.text.tertiary }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = theme.gradient.from;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = theme.text.tertiary;
                }}
              >
                IMeL
              </a>
              <span className="max-sm:hidden">版权所有</span>
            </div>
            <span className="text-sm sm:text-base" style={{ color: theme.text.muted }}>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://beian.miit.gov.cn/"
                className="transition-colors duration-200 hover:underline"
                style={{ color: theme.text.muted }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = theme.text.secondary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = theme.text.muted;
                }}
              >
                粤ICP备2025381904号-1
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

