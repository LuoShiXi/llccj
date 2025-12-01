# 本地打包 + 服务器部署指南

本文档说明如何在本地打包，然后将 `dist` 目录部署到服务器的流程。

## 部署流程

### 1. 本地构建

在你的开发机器上：

```bash
# 安装依赖（如果还没有）
npm ci

# 构建应用
npm run build
```

构建完成后，会生成 `dist/` 目录：

```
dist/
├── client/          # 客户端静态资源
│   ├── assets/     # JS、CSS 等资源文件
│   ├── index.html  # HTML 模板
│   └── ...
└── server/          # 服务器端代码
    └── index.js    # 服务器入口文件
```

### 2. 准备服务器文件

需要上传到服务器的文件：

```
服务器目录结构：
/your/server/path/
├── dist/              # 整个 dist 目录
│   ├── client/
│   └── server/
├── package.json        # 只需要生产依赖
├── package-lock.json  # 锁定版本
└── node_modules/      # 生产依赖（在服务器上安装）
```

**重要**：不需要上传：
- `app/` 目录（源代码）
- `node_modules/` 开发依赖
- `.git/` 目录
- 其他开发文件

### 3. 上传到服务器

#### 方式一：使用 scp

```bash
# 上传 dist 目录
scp -r dist/ user@your-server:/path/to/your/app/

# 上传 package.json 和 package-lock.json
scp package.json package-lock.json user@your-server:/path/to/your/app/
```

#### 方式二：使用 rsync（推荐，支持增量同步）

```bash
# 同步 dist 目录
rsync -avz --delete dist/ user@your-server:/path/to/your/app/dist/

# 同步配置文件
rsync -avz package.json package-lock.json user@your-server:/path/to/your/app/
```

#### 方式三：使用 Git（如果服务器有 Git）

```bash
# 在服务器上
cd /path/to/your/app
git pull origin main
npm ci --omit=dev  # 只安装生产依赖
npm run build      # 或者直接使用已构建的 dist
```

### 4. 在服务器上安装依赖

SSH 登录到服务器：

```bash
ssh user@your-server
cd /path/to/your/app

# 只安装生产依赖
npm ci --omit=dev
```

或者如果你已经上传了完整的 `node_modules`，可以跳过这一步。

### 5. 启动 Node.js 服务器

#### 方式一：直接启动（测试用）

```bash
npm run start
```

#### 方式二：使用 PM2（生产环境推荐）

```bash
# 安装 PM2（如果还没有）
npm install -g pm2

# 启动应用
pm2 start npm --name "llccj-app" -- start

# 或者使用配置文件
pm2 start ecosystem.config.js

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status
pm2 logs llccj-app
```

#### PM2 配置文件

在服务器上创建 `ecosystem.config.js`：

```javascript
module.exports = {
  apps: [{
    name: 'llccj-app',
    script: 'npm',
    args: 'start',
    cwd: '/path/to/your/app',  // 修改为实际路径
    instances: 2,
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

### 6. 配置 Nginx

编辑 Nginx 配置文件（通常是 `/etc/nginx/sites-available/your-site` 或 `/etc/nginx/nginx.conf`）：

```nginx
upstream react_router_app {
    server 127.0.0.1:3000;
    keepalive 32;
}

server {
    listen 80;
    server_name llccj.cn www.llccj.cn;
    
    # 静态资源路径 - 修改为你的实际路径
    location /assets/ {
        alias /path/to/your/app/dist/client/assets/;
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
        access_log off;
        gzip on;
        gzip_types text/css application/javascript image/svg+xml;
    }
    
    # 其他静态文件
    location ~* \.(ico|txt|xml|webmanifest)$ {
        root /path/to/your/app/dist/client;
        expires 1d;
        add_header Cache-Control "public, max-age=86400";
    }
    
    # 图片文件
    location ~* \.(png|jpg|jpeg|gif|svg|webp|ico)$ {
        root /path/to/your/app/dist/client;
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    
    # 所有请求转发到 Node.js
    location / {
        proxy_pass http://react_router_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
}
```

**重要**：将 `/path/to/your/app` 替换为你的实际服务器路径。

测试并重载配置：

```bash
sudo nginx -t
sudo nginx -s reload
```

## 更新部署流程

当需要更新应用时：

### 1. 本地重新构建

```bash
# 在本地
npm run build
```

### 2. 上传新的 dist 目录

```bash
# 使用 rsync（推荐）
rsync -avz --delete dist/ user@your-server:/path/to/your/app/dist/

# 或使用 scp
scp -r dist/ user@your-server:/path/to/your/app/
```

### 3. 重启应用

```bash
# SSH 到服务器
ssh user@your-server

# 如果使用 PM2
pm2 restart llccj-app

# 或直接启动
cd /path/to/your/app
npm run start
```

## 自动化部署脚本

### 本地脚本（deploy-to-server.sh）

在本地创建 `deploy-to-server.sh`：

```bash
#!/bin/bash
# 本地部署脚本 - 构建并上传到服务器

set -e

SERVER_USER="your-username"
SERVER_HOST="your-server.com"
SERVER_PATH="/path/to/your/app"
LOCAL_DIST="./dist"

echo "🔨 构建应用..."
npm run build

echo "📦 上传文件到服务器..."
rsync -avz --delete \
  --exclude 'node_modules' \
  $LOCAL_DIST/ $SERVER_USER@$SERVER_HOST:$SERVER_PATH/dist/

echo "📄 上传配置文件..."
rsync -avz package.json package-lock.json \
  $SERVER_USER@$SERVER_HOST:$SERVER_PATH/

echo "🔄 在服务器上安装依赖并重启..."
ssh $SERVER_USER@$SERVER_HOST << 'ENDSSH'
cd /path/to/your/app
npm ci --omit=dev
pm2 restart llccj-app || pm2 start ecosystem.config.js
ENDSSH

echo "✅ 部署完成！"
```

使用方法：

```bash
chmod +x deploy-to-server.sh
./deploy-to-server.sh
```

### 服务器端脚本（server-restart.sh）

在服务器上创建 `/path/to/your/app/server-restart.sh`：

```bash
#!/bin/bash
# 服务器端重启脚本

cd /path/to/your/app

# 安装依赖（如果有新的）
npm ci --omit=dev

# 重启 PM2
pm2 restart llccj-app

# 查看日志
pm2 logs llccj-app --lines 50
```

## 目录权限

确保服务器上的目录权限正确：

```bash
# 设置目录所有者
sudo chown -R $USER:$USER /path/to/your/app

# 设置执行权限
chmod +x /path/to/your/app/server-restart.sh
```

## 验证部署

1. **检查 Node.js 服务器**：
   ```bash
   curl http://localhost:3000
   ```

2. **检查 Nginx**：
   ```bash
   curl http://your-domain.com
   ```

3. **检查 SSR**：
   - 访问网站
   - 右键 → 查看页面源代码
   - 确认 `<head>` 中有完整的 meta 标签

4. **检查静态资源**：
   - 打开浏览器开发者工具
   - Network 标签
   - 确认 CSS、JS 文件正常加载

## 常见问题

### 1. 端口被占用

```bash
# 检查端口占用
sudo lsof -i :3000

# 或使用 netstat
sudo netstat -tulpn | grep 3000
```

### 2. 权限问题

```bash
# 确保用户有权限
sudo chown -R $USER:$USER /path/to/your/app
```

### 3. PM2 无法启动

```bash
# 查看详细错误
pm2 logs llccj-app --err

# 检查 Node.js 版本
node -v  # 需要 20+

# 检查文件是否存在
ls -la /path/to/your/app/dist/server/index.js
```

### 4. Nginx 502 错误

- 检查 Node.js 服务器是否运行：`pm2 status`
- 检查 Nginx 错误日志：`tail -f /var/log/nginx/error.log`
- 检查端口是否正确：`curl http://localhost:3000`

## 文件清单

需要上传到服务器的文件：

```
必需文件：
├── dist/                    # 构建输出（必需）
│   ├── client/
│   └── server/
├── package.json             # 依赖配置（必需）
└── package-lock.json        # 版本锁定（必需）

可选文件：
├── ecosystem.config.js      # PM2 配置（推荐）
├── server-restart.sh        # 重启脚本（可选）
└── logs/                    # 日志目录（PM2 会自动创建）
```

不需要上传：
- `app/` - 源代码
- `node_modules/` - 在服务器上安装
- `.git/` - Git 仓库
- `vite.config.ts`、`tsconfig.json` 等开发配置文件

## 性能优化建议

1. **使用 CDN**：将静态资源部署到 CDN
2. **启用 HTTP/2**：在 Nginx 中启用 HTTP/2
3. **启用 Brotli 压缩**：如果 Nginx 支持
4. **使用 PM2 集群模式**：充分利用多核 CPU

## 安全建议

1. **使用 HTTPS**：配置 SSL 证书
2. **防火墙**：只开放必要端口
3. **定期更新**：保持 Node.js 和 Nginx 更新
4. **日志监控**：定期检查 PM2 和 Nginx 日志

