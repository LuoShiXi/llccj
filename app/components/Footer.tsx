// app/components/Footer.tsx
export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full mt-auto bg-white border-t border-gray-200">
      <div className="flex flex-col items-center py-8 sm:py-12 gap-6">
        {/* 内链导航 */}
        <nav className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-sm">
          <a
            href="/"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            首页
          </a>
          <a
            href="/img_collage"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            开始编辑
          </a>
          <a
            href="/about"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            关于我们
          </a>
          <a
            href="/changelog"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            更新日志
          </a>
        </nav>

        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-row flex-nowrap gap-2 text-sm text-gray-600">
            <span>Copyright ©&nbsp;{currentYear}&nbsp;</span>
            <a
              href="#"
              className="hover:text-gray-900 transition-colors"
            >
              IMeL
            </a>
            <span className="max-sm:hidden">版权所有</span>
          </div>
          <span className="text-sm text-gray-500">
            <a target="_blank" rel="noopener noreferrer" href="https://beian.miit.gov.cn/" className="hover:text-gray-700 transition-colors">
              粤ICP备2025381904号-1
            </a>
          </span>
          <div className="text-xs text-center max-w-2xl px-4 mt-2 text-gray-500 leading-relaxed">
            <p>
              免责声明：本网站提供的照片滤镜功能使用通用的图像处理算法实现，所有滤镜算法均为独立开发，不涉及任何第三方知识产权。滤镜名称均为通用描述性名称，与任何第三方品牌、商标或服务无关。
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

