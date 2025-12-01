# SSR 部署指南

本文档说明如何在 Nginx 服务器上部署启用 SSR 的 React Router 应用。

## 前置要求

- Node.js 20+ 
- Nginx
- PM2（推荐，用于进程管理）

## 构建步骤

### 1. 安装依赖

```bash
npm ci
```

### 2. 构建应用

```bash
npm run build
```

构建完成后，会生成以下目录结构：

```
dist/
├── client/          # 客户端静态资源
│   ├── assets/     # JS、CSS 等资源文件
│   ├── index.html  # HTML 模板（SSR 时会使用）
│   └── ...
└── server/          # 服务器端代码
    └── index.js    # 服务器入口文件
```

### 3. 启动 Node.js 服务器

#### 方式一：直接启动（开发/测试）

```bash
npm run start
```

服务器默认运行在 `http://localhost:3000`

#### 方式二：使用 PM2（生产环境推荐）

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start npm --name "llccj-app" -- start

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status

# 查看日志
pm2 logs llccj-app
```

#### PM2 配置文件（可选）

创建 `ecosystem.config.js`：

```javascript
module.exports = {
  apps: [{
    name: 'llccj-app',
    script: 'npm',
    args: 'start',
    cwd: '/path/to/your/project',
    instances: 2, // 根据 CPU 核心数设置
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    max_memory_restart: '500M'
  }]
};
```

然后使用：

```bash
pm2 start ecosystem.config.js
```

## Nginx 配置

### 1. 修改 nginx.conf

编辑 `nginx.conf` 文件，修改以下路径：

```nginx
# 修改静态资源路径
location /assets/ {
    alias /path/to/your/project/dist/client/assets/;
    # ...
}

# 修改其他静态文件路径
location ~* \.(ico|txt|xml|webmanifest)$ {
    root /path/to/your/project/dist/client;
    # ...
}
```

将 `/path/to/your/project` 替换为你的实际项目路径。

### 2. 部署 Nginx 配置

```bash
# 测试配置是否正确
sudo nginx -t

# 重新加载配置
sudo nginx -s reload

# 或者重启 Nginx
sudo systemctl restart nginx
```

### 3. 验证配置

访问你的网站，检查：
- 页面是否正常加载
- 查看页面源代码，确认 meta 标签是否正确渲染（SSR）
- 检查浏览器开发者工具的 Network 标签，确认静态资源是否正确缓存

## SSR 工作原理

启用 SSR 后：

1. **首次访问**：用户请求 → Nginx → Node.js 服务器 → 服务器端渲染 HTML（包含完整的 meta 标签）→ 返回给用户
2. **静态资源**：CSS、JS、图片等由 Nginx 直接提供，不经过 Node.js
3. **客户端 Hydration**：浏览器加载 JS 后，React 会"激活"页面，使其具有交互性

## 性能优化建议

### 1. 静态资源缓存

Nginx 配置中已设置静态资源长期缓存（1年），文件名包含 hash，更新时会自动失效。

### 2. 启用 HTTP/2

如果使用 HTTPS，建议启用 HTTP/2：

```nginx
listen 443 ssl http2;
```

### 3. 启用 Brotli 压缩

如果 Nginx 支持 Brotli，可以启用：

```nginx
brotli on;
brotli_comp_level 6;
brotli_types text/plain text/css application/javascript application/json;
```

### 4. CDN 加速

可以将静态资源（`/assets/`）部署到 CDN，修改 Nginx 配置：

```nginx
location /assets/ {
    # 重定向到 CDN
    return 301 https://cdn.yourdomain.com$request_uri;
}
```

## 故障排查

### 1. 服务器无法启动

检查：
- Node.js 版本是否正确（需要 20+）
- 端口 3000 是否被占用
- 查看 PM2 日志：`pm2 logs llccj-app`

### 2. Nginx 502 错误

检查：
- Node.js 服务器是否运行：`pm2 status` 或 `curl http://localhost:3000`
- Nginx 配置中的 upstream 地址是否正确
- 查看 Nginx 错误日志：`tail -f /var/log/nginx/llccj_error.log`

### 3. 静态资源 404

检查：
- Nginx 配置中的路径是否正确
- 文件权限是否正确
- 确认 `dist/client/assets/` 目录存在

### 4. SSR 不工作（meta 标签未渲染）

检查：
- `react-router.config.ts` 中 `ssr: true` 是否设置
- 重新构建：`npm run build`
- 查看服务器日志，确认是否有 SSR 错误

## 环境变量

如果需要设置环境变量，可以在启动时设置：

```bash
NODE_ENV=production PORT=3000 pm2 start npm --name "llccj-app" -- start
```

或使用 `.env` 文件（需要安装 `dotenv`）。

## 更新部署

当需要更新应用时：

```bash
# 1. 拉取最新代码
git pull

# 2. 安装依赖（如果有新依赖）
npm ci

# 3. 重新构建
npm run build

# 4. 重启应用
pm2 restart llccj-app

# 或如果使用直接启动
# 停止旧进程，然后 npm run start
```

## 监控

建议使用 PM2 的监控功能：

```bash
# 查看实时监控
pm2 monit

# 查看详细信息
pm2 show llccj-app
```

## 安全建议

1. **使用 HTTPS**：配置 SSL 证书
2. **防火墙**：只开放必要端口（80, 443）
3. **限制请求大小**：已在 Nginx 配置中设置 `client_max_body_size 50M`
4. **定期更新**：保持 Node.js 和 Nginx 版本更新

## 参考

- [React Router 文档](https://reactrouter.com/)
- [PM2 文档](https://pm2.keymetrics.io/)
- [Nginx 文档](https://nginx.org/en/docs/)

