# 快速部署指南

## 🚀 一键部署流程

### 1. 本地打包

```bash
# 自动构建并准备完整的 standalone 包
npm run build:standalone
```

### 2. 配置 Nginx（可选，自动替换路径）

```bash
# 自动替换配置文件中的路径
./scripts/setup-nginx.sh /home/ubuntu/llccj
```

### 3. 上传到服务器

```bash
# 使用 rsync 上传（推荐）
rsync -avz --delete .next/standalone/ user@server:/home/ubuntu/llccj/.next/standalone/

# 或使用 scp
scp -r .next/standalone user@server:/home/ubuntu/llccj/
```

### 4. 服务器端操作

```bash
# SSH 登录服务器
ssh user@server

# 1. 复制 Nginx 配置
sudo cp frontend.conf.nextjs /etc/nginx/sites-available/frontend.conf
sudo ln -sf /etc/nginx/sites-available/frontend.conf /etc/nginx/sites-enabled/

# 2. 修改配置中的路径（如果还没修改）
sudo sed -i 's|/path/to|/home/ubuntu/llccj|g' /etc/nginx/sites-available/frontend.conf

# 3. 设置文件权限
sudo chown -R $USER:www-data /home/ubuntu/llccj/.next/standalone
sudo chmod -R 755 /home/ubuntu/llccj/.next/standalone

# 4. 启动 Next.js（使用 PM2）
cd /home/ubuntu/llccj/.next/standalone
pm2 start server.js --name "llccj-app"
pm2 save

# 5. 测试并重载 Nginx
sudo nginx -t
sudo nginx -s reload
```

## 📋 命令速查

### 本地开发

```bash
npm run dev          # 开发模式
npm run build        # 仅构建（不打包）
npm run build:standalone  # 构建并打包 standalone
```

### 服务器管理

```bash
# PM2 管理
pm2 status           # 查看状态
pm2 restart llccj-app # 重启应用
pm2 logs llccj-app   # 查看日志
pm2 stop llccj-app   # 停止应用

# Nginx 管理
sudo nginx -t        # 测试配置
sudo nginx -s reload # 重载配置
sudo systemctl restart nginx  # 重启 Nginx
```

## 🔍 验证部署

```bash
# 检查 Next.js 是否运行
curl http://localhost:3000

# 检查静态资源（应该由 Nginx 提供）
curl -I https://llccj.cn/_next/static/chunks/main.js

# 检查网站
curl -I https://llccj.cn
```

## ⚠️ 常见问题

### 静态资源 404

检查路径是否正确：
```bash
ls -la /home/ubuntu/llccj/.next/standalone/.next/static/
ls -la /home/ubuntu/llccj/.next/standalone/public/
```

### 502 Bad Gateway

检查 Next.js 是否运行：
```bash
pm2 status
curl http://localhost:3000
```

### 权限错误

```bash
sudo chown -R $USER:www-data /home/ubuntu/llccj/.next/standalone
sudo chmod -R 755 /home/ubuntu/llccj/.next/standalone
```

