import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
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
    rollupOptions: {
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
