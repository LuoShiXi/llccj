import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { fileURLToPath, URL } from "node:url";
import { criticalCSS } from "./vite-plugin-critical-css";
import { bundleAnalyzer } from "./vite-plugin-bundle-analyzer";

export default defineConfig({
  plugins: [
    tailwindcss(), 
    reactRouter(), 
    tsconfigPaths(),
    // 关键CSS内联 + 异步加载完整CSS
    criticalCSS({
      criticalCSSPath: "./app/static/css/critical.css",
    }),
    // 构建包大小分析
    bundleAnalyzer(),
  ],
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0', // 允许外部访问
    port: 5173, // 默认端口
    watch: {
      usePolling: true,
      interval: 2000,
    },
  },
  build: {
    sourcemap: false, // 生产构建时禁用 sourcemap，避免警告
    // 启用压缩大小报告，方便分析打包结果
    reportCompressedSize: true,
    // 设置 chunk 大小警告阈值（KB）
    chunkSizeWarningLimit: 500,
    // 优化依赖预构建，排除 fabric（让它按需加载）
    optimizeDeps: {
      exclude: ['fabric'], // 排除 fabric，让它按需加载
    },
    rollupOptions: {
      output: {
        // 手动代码分割，优化加载性能
        manualChunks(id) {
          // 将 node_modules 中的依赖单独打包
          if (id.includes('node_modules')) {
            // 将 React 相关库单独打包
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'react-vendor';
            }
            // 将 fabric.js 单独打包（体积较大）
            if (id.includes('fabric')) {
              return 'fabric-vendor';
            }
            // 将其他大型库单独打包
            if (id.includes('@webav') || id.includes('html-to-image') || id.includes('cropperjs')) {
              return 'media-vendor';
            }
            // 其他第三方库打包到一起
            return 'vendor';
          }
        },
        // 优化 chunk 文件命名
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
      onwarn(warning, warn) {
        // 忽略 sourcemap 相关的警告
        if (warning.message.includes('sourcemap') || warning.message.includes('original location')) {
          return;
        }
        warn(warning);
      },
    },
  },
});
