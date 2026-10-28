'use client'

import { Calendar, Sparkles, BookOpen, ImageIcon, Scissors, Grid3x3, Download, Palette, Zap, Layers, Shield, Type, Upload, QrCode } from "lucide-react";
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
    version: "2.5.1",
    date: "2026-10-28",
    icon: Upload,
    highlight: true,
    features: [
      "图片自由编辑空状态卡片支持直接点击上传，无需再移动到右侧面板点击“选择图片”",
      "空状态卡片支持键盘操作，按 Enter 或空格即可打开图片选择器"
    ],
    improvements: [
      "空状态卡片增加 hover / focus 状态和更明确的上传文案",
      "空状态上传入口与右侧面板解耦，右侧面板收起时也能直接上传",
      "文案统一为“点击这里上传，或直接拖拽图片到此页面”",
      "首页与关于页版本号同步更新为 2.5.1"
    ]
  },
  {
    version: "2.5.0",
    date: "2026-10-26",
    icon: Upload,
    highlight: false,
    features: [
      "所有图片上传页面支持拖拽上传：图片自由编辑、长图拼接、图片裁剪、图片马赛克均可直接把图片拖拽到当前页面",
      "新增全屏拖拽提示层：拖入图片时显示即将添加的文件数量，松开即可导入",
      "统一上传校验：单文件最大 30MB，单边最大 16384px，总像素不超过 1 亿；HEIC/HEIF 会提示先转换格式",
      "新增 Toast 消息反馈：上传成功、格式不支持、数量达到上限、像素内存偏大都会给出明确提示"
    ],
    improvements: [
      "修正拖拽上传提示文案，统一为“拖拽图片到此页面”",
      "图片库、裁剪/马赛克上传区和长图拼接空状态补充拖拽提示，提升功能可发现性",
      "上传校验逻辑抽离为共享模块，多图与单图上传行为保持一致",
      "保留图片数量限制：图片自由编辑 36 张、长图拼接 50 张",
      "替换或清除图片时释放对象 URL，减少内存占用"
    ]
  },
  {
    version: "2.4.0",
    date: "2026-01-20",
    icon: Scissors,
    highlight: false,
    features: [
      "上线'不规则形状'裁剪模式：内置心形、圆形、五角星、云朵、钻石、六/八边形等 9 种不规则蒙版",
      "支持 PNG 透明导出：不规则裁剪模式自动适配透明背景，一键制作个性头像、贴图与海报素材",
      "实时高亮预览：优化蒙版层级逻辑，裁剪区域实时高亮聚焦，背景覆盖半透明遮罩，操作更直观",
      "4K 高清原质裁剪：裁剪算法全面升级，基于原始像素处理，导出画质细腻无损"
    ],
    improvements: [
      "全站 SEO 深度优化：首页与裁剪页植入'不规则裁剪'、'透明背景制作'等高价值长尾词，提升搜索曝光",
      "移动端交互增强：底部功能栏同步支持常规/不规则模式切换，操作体验更加丝滑",
      "页脚导航更新：全局页脚增加'在线图片裁剪'快速直达入口"
    ]
  },
  {
    version: "2.3.0",
    date: "2026-01-16",
    icon: Layers,
    highlight: false,
    features: [
      "新增'长图拼接'高级排版模式：支持'边缘对齐'（自适应高度）、'裁剪填满'（固定宫格）与'比例缩放'（保留全貌）三种核心算法",
      "优化'边缘对齐'算法：采用流式布局逻辑，自动对齐每行高度与总宽度，完美适配不同比例图片，实现无损且视觉均衡的拼接效果",
      "教程中心重大更新：新增《长图拼接教程》，配以实拍截图，手把手指导线性模式与网格矩阵的专业使用技巧",
      "全站 SEO 与文案精修：针对电影截图、社交媒体长图等核心场景进行了表述准确性重构与搜索关键词优化"
    ],
    improvements: [
      "修正导出分辨率标签：由 4x 修正为符合实际 UI 的高清 2.0x 导出描述",
      "优化图片库选择体验：修复了部分情况下图片选择/取消选中的延迟问题",
      "完善移动端交互：优化了网格设置面板在小屏设备下的显示逻辑"
    ]
  },
  {
    version: "2.2.0",
    date: "2026-01-12",
    icon: QrCode,
    highlight: false,
    features: [
      "新增独立'图片马赛克'工具：支持 7 种艺术风格（方块、模糊、六边形、圆点、菱形、三角形、散点），提供专业的隐私脱敏解决方案",
      "马赛克工具深度集成：现已集成至'图片自由编辑'工具。在自由拼图中选择任意图片，一键开启马赛克编辑，闭环修图更高效",
      "首页 UI 重大升级：Hero 区域新增功能直达入口，各核心工具一键开启",
      "新增多风格交互：马赛克工具支持实时预览、画笔粗细调节、强度调节及智能橡皮擦修改"
    ],
    improvements: [
      "优化导航体验：GlobalHeader 增加马赛克图标入口，全站图标风格统一化",
      "移动端适配优化：马赛克编辑支持移动端侧边抽屉式交互，优化小屏操作精度",
      "SEO 与 TDK 优化：首页及核心页面更新马赛克相关长尾词，提升搜索曝光量"
    ]
  },
  {
    version: "2.1.0",
    date: "2025-12-31",
    icon: Layers,
    highlight: false,
    features: [
      "新增'长图拼接'功能：支持多张图片纵向(垂直)或横向(水平)一键拼接，适合电影对白、网页截图或长文拼接",
      "支持自定义图片间距：0-100px 自由调节，让拼接更有呼吸感",
      "支持底色透明：拼接缝隙可设为透明，方便在各种设计场景中使用",
      "新增 JPG/PNG 导出切换：支持导出 JPG 格式并可调节压缩质量（10%-100%），显著减小文件体积",
      "优化倍率导出：提供 0.5x、1.0x、2.0x 三档导出倍率，平衡清晰度与体积",
      "全面适配移动端：移动端采用底部操作栏和沉浸式图片库设计，操作体验更流畅",
      "SEO 强化：为新页面增加 JSON-LD 结构化数据、语义化 HTML 标题及元数据，提升搜索曝光率"
    ],
    improvements: [
      "重构 Canvas 自动缩放逻辑，避免工具栏遮挡内容",
      "优化图片库管理：移动端增加'打开图片库'引导，提示更直观",
      "优化导出流程：JPG 格式导出时自动处理背景填充，避免透明区域变黑",
      "修复多倍率导出时的精度对齐问题"
    ]
  },
  {
    version: "2.0.3",
    date: "2025-12-30",
    icon: Type,
    highlight: false,
    features: [
      "新增文字添加与编辑功能：支持在画布上添加文字，自由编辑内容，为作品添加标题、说明或水印",
      "提供8种预设颜色 + 自定义颜色选择器，满足各种配色需求",
      "文字大小可调节（10-200px），适应不同场景",
      "支持删除文字对象，随时调整作品",
      "文字移动时自动限制在画布边界内，避免超出范围",
      "高清导出时文字保持清晰，正确缩放和定位",
      "导出'图片区域'模式时，文字自动裁剪到图片范围"
    ],
    improvements: [
      "优化文字对象在高分辨率导出时的坐标变换算法",
      "改进文字边界约束逻辑，使用 getBoundingRect() 精确计算",
      "修复文字在'图片区域'导出模式下缺失的问题",
      "修复文字无法靠近画布右边界的问题"
    ]
  },
  {
    version: "2.0.2",
    date: "2025-12-12",
    icon: Scissors,
    highlight: false,
    features: [],
    improvements: [
      "修复裁剪弹窗中图片像素失真问题：通过高 DPI（设备像素比）支持，大幅提升裁剪时图片显示清晰度，特别是在高分辨率屏幕上",
      "修复裁剪时缩放和拖动导致图片不可见的问题：优化 canvas 绘制逻辑，确保图片位置和缩放状态正确显示",
      "修复移动端底部工作栏被遮挡问题：优化弹窗底部安全区域适配，确保在 iOS Safari 等移动浏览器中底部操作栏完全可见",
      "优化裁剪器渲染性能：采用高质量图像平滑算法，在保持清晰度的同时确保操作流畅"
    ]
  },
  {
    version: "2.0.1",
    date: "2025-12-11",
    icon: Zap,
    highlight: false,
    features: [
      "支持原图直出：优化导出流程，支持直接导出原始清晰度图片"
    ],
    improvements: [
      "修复图片导出模糊的问题，确保导出图片清晰度",
      "修复边框设置后拖动卡顿和不准确的问题，提升操作流畅度",
      "修复移动端交互问题，优化触摸操作体验",
      "优化性能问题，提升整体运行效率"
    ]
  },
  {
    version: "2.0.0",
    date: "2025-12-09",
    icon: Sparkles,
    highlight: false,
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
      "新增图片在线裁剪功能：支持自由调整裁剪区域，无固定比例限制",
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
    "name": "更新日志 - 图片自由编辑工具版本更新记录",
    "description": "图片自由编辑工具更新日志，记录所有版本更新内容。包含图片裁剪、照片滤镜、多图拼接、高清导出等功能更新历史。",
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
                    className={`p-6 sm:p-8 rounded-2xl backdrop-blur-sm transition-all ${item.highlight ? 'ring-2' : ''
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

