/**
 * 生成 sitemap.xml 的工具函数
 * 可以根据路由配置自动生成 sitemap
 */

export interface SitemapUrl {
  loc: string
  lastmod?: string
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  priority?: number
}

/**
 * 生成 sitemap.xml 内容
 * @param baseUrl 网站基础URL，例如：https://yourdomain.com
 * @param urls URL列表
 * @returns sitemap.xml 的 XML 字符串
 */
export function generateSitemap(baseUrl: string, urls: SitemapUrl[]): string {
  const today = new Date().toISOString().split('T')[0]
  
  const urlEntries = urls.map(url => {
    const loc = url.loc.startsWith('http') ? url.loc : `${baseUrl}${url.loc}`
    const lastmod = url.lastmod || today
    const changefreq = url.changefreq || 'weekly'
    const priority = url.priority !== undefined ? url.priority : 0.8
    
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  }).join('\n\n')
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">

${urlEntries}

</urlset>`
}

/**
 * 获取默认的 sitemap URLs 配置
 * 根据项目的路由配置生成
 */
export function getDefaultSitemapUrls(): SitemapUrl[] {
  return [
    {
      loc: '/',
      changefreq: 'daily',
      priority: 1.0,
    },
    {
      loc: '/img_collage',
      changefreq: 'weekly',
      priority: 0.9,
    },
    // {
    //   loc: '/lvideo',
    //   changefreq: 'weekly',
    //   priority: 0.7,
    // }, // 暂时屏蔽
    {
      loc: '/crop-demo',
      changefreq: 'monthly',
      priority: 0.6,
    },
  ]
}

