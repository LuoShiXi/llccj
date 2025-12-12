/** @type {import('next').NextConfig} */
const nextConfig = {
  // 输出模式：standalone 用于独立部署
  output: 'standalone',
  
  // 关闭 React 严格模式（避免 useEffect 和 setState 回调被执行两次）
  reactStrictMode: false,
  
  // 图片优化配置
  images: {
    formats: ['image/avif', 'image/webp'],
    // 允许的图片域名
    remotePatterns: [],
  },
  
  // Turbopack 配置（Next.js 16 默认使用 Turbopack）
  // 由于项目需要特定的 webpack 配置（canvas fallback、WSL2 watchOptions），
  // 添加空配置以静默错误，实际构建时使用 --webpack 标志
  turbopack: {},
  
  // Webpack 配置（用于 canvas 库和 WSL2 环境）
  webpack: (config, { isServer }) => {
    // 处理 canvas 相关库（fabric.js 等）
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        canvas: false,
        fs: false,
      };
    }
    
    // WSL2 环境下启用 polling 以支持 HMR
    // 在 WSL2 中，文件系统事件监听可能不可靠，使用轮询方式检测文件变化
    config.watchOptions = {
      poll: 1000, // 每秒轮询一次
      aggregateTimeout: 300, // 延迟 300ms 后重新构建
      ignored: /node_modules/, // 忽略 node_modules 目录
    };
    
    return config;
  },
  
  // 重定向配置（如果需要）
  async redirects() {
    return [];
  },
  
  // 代理配置：将百度统计请求代理到自己的域名，避免被广告拦截器拦截
  async rewrites() {
    return [
      {
        source: '/baidu/:path*',
        destination: 'https://hm.baidu.com/:path*', // 转发到百度统计
      },
    ];
  },
  
  // 自定义 headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

