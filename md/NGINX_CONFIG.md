# Nginx 配置指南

本文档说明如何配置 Nginx 来运行 Next.js standalone 模式的服务。

## 配置文件说明

项目提供了两个 Nginx 配置文件：

1. **`nginx.conf`** - 所有请求都代理到 Next.js（推荐，简单）
2. **`nginx-standalone-static.conf`** - 静态资源由 Nginx 提供（性能更好，但需要额外配置）

## 方式一：所有请求代理到 Next.js（推荐）

### 1. 复制配置文件

```bash
# 复制到 Nginx 配置目录
sudo cp nginx.conf /etc/nginx/sites-available/llccj
sudo ln -s /etc/nginx/sites-available/llccj /etc/nginx/sites-enabled/
```

### 2. 修改配置

编辑 `/etc/nginx/sites-available/llccj`：

```nginx
server_name llccj.cn www.llccj.cn;  # 修改为你的域名
```

### 3. 测试并重载配置

```bash
# 测试配置
sudo nginx -t

# 重载配置
sudo nginx -s reload

# 或重启 Nginx
sudo systemctl restart nginx
```

## 方式二：静态资源由 Nginx 提供（性能优化）

### 1. 准备静态资源

```bash
# 将静态资源复制到服务器
scp -r .next/standalone/.next/static user@server:/path/to/static/
scp -r .next/standalone/public user@server:/path/to/public/
```

### 2. 修改配置

编辑 `nginx-standalone-static.conf`，修改路径：

```nginx
location /_next/static {
    alias /path/to/.next/standalone/.next/static;  # 修改为实际路径
    ...
}

location /img/ {
    alias /path/to/.next/standalone/public/img/;  # 修改为实际路径
    ...
}
```

### 3. 应用配置

```bash
sudo cp nginx-standalone-static.conf /etc/nginx/sites-available/llccj
sudo ln -s /etc/nginx/sites-available/llccj /etc/nginx/sites-enabled/
sudo nginx -t
sudo nginx -s reload
```

## HTTPS 配置

如果需要使用 HTTPS：

### 1. 获取 SSL 证书

使用 Let's Encrypt：

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d llccj.cn -d www.llccj.cn
```

### 2. 取消注释 HTTPS 配置

在配置文件中取消注释 HTTPS server 块：

```nginx
server {
    listen 443 ssl http2;
    server_name llccj.cn www.llccj.cn;
    
    ssl_certificate /etc/letsencrypt/live/llccj.cn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/llccj.cn/privkey.pem;
    # ... 其他配置
}
```

## 启动 Next.js 服务器

### 使用 PM2（推荐）

```bash
cd /path/to/.next/standalone
npm install --production  # 如果需要
pm2 start server.js --name "llccj-app"
pm2 save
```

### 直接运行

```bash
cd /path/to/.next/standalone
node server.js
```

## 验证配置

1. **检查 Nginx 状态**：
   ```bash
   sudo systemctl status nginx
   ```

2. **检查 Next.js 服务器**：
   ```bash
   curl http://localhost:3000
   ```

3. **检查 Nginx 代理**：
   ```bash
   curl http://localhost
   ```

## 常见问题

### 1. 502 Bad Gateway

- 检查 Next.js 服务器是否运行：`pm2 status` 或 `curl http://localhost:3000`
- 检查端口是否正确：确保 Next.js 运行在 3000 端口
- 检查防火墙：确保端口 3000 没有被阻止

### 2. 静态资源 404

- 如果使用方式一：确保 Next.js 服务器正常运行
- 如果使用方式二：检查文件路径是否正确，文件权限是否正确

### 3. 上传文件大小限制

如果上传大文件失败，增加 `client_max_body_size`：

```nginx
client_max_body_size 100M;  # 根据需要调整
```

## 性能优化

### 1. 启用 Gzip 压缩

在 `http` 块中添加：

```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript 
           application/x-javascript application/xml+rss 
           application/javascript application/json;
```

### 2. 启用 HTTP/2

在 HTTPS server 块中：

```nginx
listen 443 ssl http2;
```

### 3. 静态资源缓存

已在配置中设置：
- `/_next/static/` - 1年缓存
- `/img/` - 30天缓存
- 其他静态文件 - 7天缓存

## 监控和日志

查看访问日志：
```bash
sudo tail -f /var/log/nginx/llccj_access.log
```

查看错误日志：
```bash
sudo tail -f /var/log/nginx/llccj_error.log
```

