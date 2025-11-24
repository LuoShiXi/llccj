/**
 * Vite 插件：构建后分析包大小
 * 用于识别大型依赖和优化机会
 */
import type { Plugin } from 'vite'
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'fs'
import { join, resolve } from 'path'

export function bundleAnalyzer(): Plugin {
  return {
    name: 'vite-plugin-bundle-analyzer',
    enforce: 'post',
    
    // 在构建完成后分析包大小
    closeBundle() {
      const distDirs = [
        resolve(process.cwd(), 'dist/client'),
        resolve(process.cwd(), 'build/client'),
        resolve(process.cwd(), 'dist'),
      ]
      
      let distDir: string | null = null
      for (const dir of distDirs) {
        if (existsSync(dir)) {
          distDir = dir
          break
        }
      }
      
      if (!distDir) {
        console.warn('[bundle-analyzer] ⚠️  未找到构建输出目录')
        return
      }

      try {
        const assetsDir = join(distDir, 'assets')
        if (!existsSync(assetsDir)) {
          return
        }

        const files = readdirSync(assetsDir)
        
        const fileSizes: Array<{ name: string; size: number; sizeKB: number; sizeMB: number }> = []
        
        for (const file of files) {
          const filePath = join(assetsDir, file)
          const stats = statSync(filePath)
          const sizeKB = stats.size / 1024
          const sizeMB = sizeKB / 1024
          
          fileSizes.push({
            name: file,
            size: stats.size,
            sizeKB: Math.round(sizeKB * 100) / 100,
            sizeMB: Math.round(sizeMB * 100) / 100,
          })
        }
        
        // 按大小排序
        fileSizes.sort((a, b) => b.size - a.size)
        
        // 生成报告
        let report = '# 构建包大小分析报告\n\n'
        report += `生成时间: ${new Date().toLocaleString('zh-CN')}\n\n`
        report += '## 文件大小排序（从大到小）\n\n'
        report += '| 文件名 | 大小 (KB) | 大小 (MB) |\n'
        report += '|--------|-----------|----------|\n'
        
        let totalSize = 0
        for (const file of fileSizes) {
          report += `| ${file.name} | ${file.sizeKB} KB | ${file.sizeMB} MB |\n`
          totalSize += file.size
        }
        
        report += `\n## 总计\n\n`
        report += `- 总文件数: ${fileSizes.length}\n`
        report += `- 总大小: ${Math.round(totalSize / 1024)} KB (${Math.round(totalSize / 1024 / 1024 * 100) / 100} MB)\n\n`
        
        // 识别大型文件（> 100KB）
        const largeFiles = fileSizes.filter(f => f.sizeKB > 100)
        if (largeFiles.length > 0) {
          report += '## ⚠️ 大型文件警告（> 100KB）\n\n'
          report += '| 文件名 | 大小 (KB) | 建议 |\n'
          report += '|--------|-----------|------|\n'
          for (const file of largeFiles) {
            let suggestion = '考虑代码分割或懒加载'
            if (file.name.includes('vendor')) {
              suggestion = '已分离为 vendor chunk，正常'
            } else if (file.name.includes('fabric')) {
              suggestion = 'fabric.js 库，已单独打包'
            } else if (file.name.includes('react')) {
              suggestion = 'React 相关库，已单独打包'
            }
            report += `| ${file.name} | ${file.sizeKB} KB | ${suggestion} |\n`
          }
          report += '\n'
        }
        
        // 保存报告
        const reportPath = join(process.cwd(), 'bundle-analysis.md')
        writeFileSync(reportPath, report, 'utf-8')
        console.log(`[bundle-analyzer] ✅ 分析报告已生成: ${reportPath}`)
        console.log(`[bundle-analyzer] 📊 总文件数: ${fileSizes.length}, 总大小: ${Math.round(totalSize / 1024)} KB`)
        
        if (largeFiles.length > 0) {
          console.log(`[bundle-analyzer] ⚠️  发现 ${largeFiles.length} 个大型文件（> 100KB）`)
        }
      } catch (error) {
        console.error('[bundle-analyzer] ❌ 分析时出错:', error)
      }
    },
  }
}

