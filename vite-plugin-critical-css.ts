/**
 * Vite 插件：关键CSS内联 + 异步加载完整CSS
 * 用于优化LCP性能，消除渲染阻塞
 */
import type { Plugin } from 'vite'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join, resolve } from 'path'

interface CriticalCSSOptions {
  /**
   * 关键CSS内容（可以直接提供，或从文件读取）
   */
  criticalCSS?: string
  /**
   * 关键CSS文件路径（相对于项目根目录）
   */
  criticalCSSPath?: string
  /**
   * 是否自动提取关键CSS（需要安装额外依赖）
   */
  autoExtract?: boolean
}

export function criticalCSS(options: CriticalCSSOptions = {}): Plugin {
  return {
    name: 'vite-plugin-critical-css',
    enforce: 'post',
    
    // 在构建完成后处理HTML文件
    closeBundle() {
      // React Router 构建输出目录
      const distDirs = [
        resolve(process.cwd(), 'dist/client'),
        resolve(process.cwd(), 'build/client'),
        resolve(process.cwd(), 'dist'),
      ]
      
      let htmlPath: string | null = null
      for (const dir of distDirs) {
        const candidate = join(dir, 'index.html')
        if (existsSync(candidate)) {
          htmlPath = candidate
          break
        }
      }
      
      if (!htmlPath) {
        console.warn('[critical-css] ⚠️  未找到 index.html 文件，跳过优化')
        return
      }

      try {
        let html = readFileSync(htmlPath, 'utf-8')
        
        // 获取关键CSS
        let criticalCSSContent = ''
        if (options.criticalCSS) {
          criticalCSSContent = options.criticalCSS
        } else if (options.criticalCSSPath) {
          const criticalPath = resolve(process.cwd(), options.criticalCSSPath)
          try {
            criticalCSSContent = readFileSync(criticalPath, 'utf-8')
          } catch (e) {
            console.warn(`[critical-css] ⚠️  无法读取关键CSS文件: ${options.criticalCSSPath}`)
          }
        }

        let modified = false

        // 如果有关键CSS，内联到head中（在theme script之后）
        if (criticalCSSContent) {
          // 清理关键CSS（移除注释和多余空白）
          criticalCSSContent = criticalCSSContent
            .replace(/\/\*[\s\S]*?\*\//g, '') // 移除注释
            .replace(/\s+/g, ' ') // 压缩空白
            .trim()
          
          const criticalStyleTag = `<style id="critical-css">${criticalCSSContent}</style>`
          
          // 在</head>之前插入关键CSS（如果还没有）
          if (!html.includes('id="critical-css"')) {
            html = html.replace('</head>', `${criticalStyleTag}\n</head>`)
            modified = true
          }
        }

        // 将同步的CSS链接改为异步加载
        // 查找 <link rel="stylesheet" href="/assets/root-*.css"/>
        const cssLinkRegex = /<link\s+rel=["']stylesheet["']\s+href=["']([^"']*root[^"']*\.css)["'][^>]*>/g
        const originalHtml = html
        html = html.replace(cssLinkRegex, (match, href) => {
          // 如果已经是异步加载，跳过
          if (originalHtml.includes(`href="${href}"`) && originalHtml.includes('rel="preload"')) {
            return match
          }
          // 使用 preload + onload 方式异步加载
          // 添加 loadCSS polyfill 以确保兼容性
          return `<link rel="preload" href="${href}" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`
        })
        
        if (html !== originalHtml) {
          modified = true
        }

        // 添加 loadCSS polyfill（如果还没有）
        if (modified && !html.includes('loadCSS')) {
          const loadCSSPolyfill = `<script>!function(e){"use strict";var t=function(t,n,r){var o,i=e.document,a=i.createElement("link");if(n)o=n;else{var l=(i.body||i.getElementsByTagName("head")[0]).childNodes;o=l[l.length-1]}var d=i.styleSheets;a.rel="stylesheet",a.href=t,a.media="only x",function e(t){if(i.body)return t();setTimeout(function(){e(t)})}(function(){o.parentNode.insertBefore(a,n?o:o.nextSibling)});var f=function(e){for(var t=a.href,n=d.length;n--;)if(d[n].href===t)return e();setTimeout(function(){f(e)})};return a.addEventListener&&a.addEventListener("load",function(){this.media=r||"all"}),a.onloadcssdefined=f,f(function(){a.media!==r&&(a.media=r||"all")}),a};"undefined"!=typeof exports?exports.loadCSS=t:e.loadCSS=t}("undefined"!=typeof global?global:this);</script>`
          html = html.replace('</head>', `${loadCSSPolyfill}\n</head>`)
        }

        if (modified) {
          writeFileSync(htmlPath, html, 'utf-8')
          console.log(`[critical-css] ✅ 已优化 HTML: ${htmlPath}`)
        }
      } catch (error) {
        console.error('[critical-css] ❌ 处理HTML时出错:', error)
      }
    },
  }
}

/**
 * 从完整CSS中提取关键部分
 * 优先提取：:root变量、body、html、基础样式等
 */
function extractCriticalCSS(fullCSS: string, maxSize: number = 20000): string {
  // 提取关键CSS规则（按优先级）
  const criticalPatterns = [
    // CSS变量定义（:root）
    /:root\s*\{[^}]*\}/g,
    // body和html样式
    /(?:^|\n)(?:html|body)\s*\{[^}]*\}/gm,
    // .dark类样式
    /\.dark\s*\{[^}]*\}/g,
    // @theme规则
    /@theme[^}]*\{[^}]*\}/g,
    // @layer base
    /@layer\s+base\s*\{[^}]*\}/g,
    // 基础工具类（前1000个字符）
    /@utility[^}]*\{[^}]*\}/g,
  ]

  let criticalCSS = ''
  
  for (const pattern of criticalPatterns) {
    const matches = fullCSS.match(pattern)
    if (matches) {
      criticalCSS += matches.join('\n') + '\n'
    }
  }

  // 如果提取的内容太大，截取前maxSize个字符
  if (criticalCSS.length > maxSize) {
    // 尝试在最后一个完整的规则处截断
    const truncated = criticalCSS.substring(0, maxSize)
    const lastBrace = truncated.lastIndexOf('}')
    if (lastBrace > maxSize * 0.8) {
      criticalCSS = truncated.substring(0, lastBrace + 1)
    } else {
      criticalCSS = truncated
    }
  }

  return criticalCSS.trim()
}

