// SEO 配置常量
const SITE_URL = "https://llccj.cn";
const PAGE_URL = `${SITE_URL}/img_collage`;
const TITLE_CN = "免费在线拼图工具 - 图片拼接裁剪 & 自由拼图 & 高清导出|安全-无水印";
const TITLE_EN = "Combine images Online with HTML5 canvas, Stitch, Merge";
const TITLE = `${TITLE_CN} - ${TITLE_EN}`;
const DESCRIPTION_CN = "免费在线拼图工具，图片拼接裁剪一键搞定！支持多图自由拼接、拖拽调整、旋转裁剪、磁性对齐，自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，手机电脑都能用，完全免费！";
const DESCRIPTION_EN = "Free online image collage tool, 100% secure with no server upload, pure frontend HTML5 Canvas processing. Upload multiple images for free collage editing with drag, scale, rotate, crop image, online image crop, magnetic snap alignment, custom background colors and images, multi-resolution HD export. Completely free, no registration required, works on mobile and desktop.";
const DESCRIPTION = `${DESCRIPTION_CN} ${DESCRIPTION_EN}`;
const KEYWORDS = "在线拼图,图片拼接,合并长图,长图生成器,图片裁剪,在线裁剪,图片合成,拼图工具,拖拽调整,旋转裁剪,磁性对齐,自定义背景,自定义边框,高清导出,无水印,免费拼图,Image collage,Stitch images,Merge images,Combine images,Crop image";
const IMAGE_URL = `${SITE_URL}/static/img/LOGO.png`;

// SEO meta标签
export function meta() {
  return [
    { 
      title: TITLE
    },
    {
      name: "description",
      content: DESCRIPTION
    },
    {
      name: "keywords",
      content: KEYWORDS
    },
    // Open Graph 标签 - 用于社交媒体分享（Facebook, LinkedIn, 微信等）
    { property: "og:type", content: "website" },
    { property: "og:url", content: PAGE_URL },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION_CN },
    { property: "og:image", content: IMAGE_URL },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:locale", content: "zh_CN" },
    { property: "og:site_name", content: "在线拼图工具" },
    // Twitter Card 标签 - 用于 Twitter 分享
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: TITLE },
    { name: "twitter:description", content: DESCRIPTION_CN },
    { name: "twitter:image", content: IMAGE_URL },
    // 其他 SEO 标签
    { name: "author", content: "IMeL" },
    { name: "robots", content: "index, follow" },
    { name: "language", content: "zh-CN" },
    // 移动端优化
    { name: "mobile-web-app-capable", content: "yes" },
    { name: "apple-mobile-web-app-capable", content: "yes" },
    // 结构化数据相关
    { name: "application-name", content: "在线拼图工具" },
    { name: "theme-color", content: "#3b82f6" },
  ];
}

// Links 配置 - 用于 canonical URL 等链接标签
export function links() {
  return [
    { rel: "canonical", href: PAGE_URL },
  ];
}

// 导出常量供组件使用
export const SEO_CONFIG = {
  SITE_URL,
  PAGE_URL,
  TITLE_CN,
  TITLE_EN,
  TITLE,
  DESCRIPTION_CN,
  DESCRIPTION_EN,
  DESCRIPTION,
  KEYWORDS,
  IMAGE_URL,
}

