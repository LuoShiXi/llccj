# Nginx 静态资源部署指南

本文档说明如何配置 Nginx 来直接提供 Next.js 的静态资源，以提升性能。

## 📋 配置说明

当前配置 (`frontend.conf.nextjs`) 已经设置为：

- ✅ 静态资源由 Nginx 直接提供（`/_next/static/`, `/img/`, `robots.txt` 等）
- ✅ 其他请求代理到 Next.js 服务器（运行在 localhost:3000）
- ✅ 保留所有 HTTPS 和安全配置

## 🚀 部署步骤

### 1. 构建并打包 Next.js 应用

**方式一：使用 npm 脚本（推荐）**

```bash
# 自动构建并准备完整的 standalone 包
npm run build:standalone
```

**方式二：使用脚本**

```bash
# Linux/Mac
./scripts/build-standalone.sh

# Windows
scripts\build-standalone.bat
```

这个命令会：
1. 运行 `npm run build` 构建项目
2. 自动复制 `.next/static/` 到 `standalone/.next/static/`
3. 自动复制 `.next/server/` 到 `standalone/.next/server/`
4. 自动复制 `public/` 到 `standalone/public/`

构建完成后，`.next/standalone/` 目录包含所有必需的文件。

### 2. 准备部署文件

确保 standalone 目录包含以下内容：

```
.next/standalone/
├── .next/
│   ├── static/          # Next.js 静态资源（必需）
│   └── server/          # 服务器端代码（必需）
├── public/              # 公共文件目录（必需）
│   ├── img/             # 图片资源
│   ├── robots.txt
│   └── sitemap.xml
├── node_modules/        # 生产依赖（必需）
└── server.js            # Next.js 服务器入口（必需）
```

### 3. 上传文件到服务器

```bash
# 方式一：使用 scp
scp -r .next/standalone user@server:/home/ubuntu/llccj/

# 方式二：使用 rsync（推荐，支持增量同步）
rsync -avz --delete .next/standalone/ user@server:/home/ubuntu/llccj/.next/standalone/
```

### 4. 修改 Nginx 配置

**方式一：使用自动脚本（推荐）**

```bash
# 在项目根目录运行
./scripts/setup-nginx.sh /home/ubuntu/llccj

# 或直接指定路径
./scripts/setup-nginx.sh /var/www/llccj
```

脚本会自动替换配置文件中的 `/path/to/` 为实际路径。

**方式二：手动修改**

编辑 `frontend.conf.nextjs`，将所有的 `/path/to/` 替换为实际部署路径：

```bash
# 使用 sed 命令（Linux/Mac）
sed -i 's|/path/to|/home/ubuntu/llccj|g' frontend.conf.nextjs

# 或手动编辑文件，搜索 /path/to 并替换
```

然后复制到服务器：

```bash
sudo cp frontend.conf.nextjs /etc/nginx/sites-available/frontend.conf
sudo ln -sf /etc/nginx/sites-available/frontend.conf /etc/nginx/sites-enabled/
```

### 5. 设置文件权限

```bash
# 确保 nginx 用户可以读取文件
sudo chown -R $USER:www-data /home/ubuntu/llccj/.next/standalone
sudo chmod -R 755 /home/ubuntu/llccj/.next/standalone
```

### 6. 启动 Next.js 服务器

```bash
# 使用 PM2（推荐）
cd /home/ubuntu/llccj/.next/standalone
pm2 start server.js --name "llccj-app"
pm2 save
pm2 startup  # 设置开机自启

# 或者直接运行（不推荐生产环境）
node server.js
```

### 7. 测试并重载 Nginx

```bash
# 测试配置语法
sudo nginx -t

# 如果测试通过，重载配置
sudo nginx -s reload

# 或重启 Nginx
sudo systemctl restart nginx
```

## ✅ 验证部署

### 1. 检查 Next.js 服务器

```bash
# 检查进程
pm2 status

# 测试本地访问
curl http://localhost:3000
```

### 2. 检查静态资源

```bash
# 测试静态资源（应该由 Nginx 直接提供）
curl -I https://llccj.cn/_next/static/chunks/main.js
# 应该看到 nginx 响应，而不是代理

# 测试图片资源
curl -I https://llccj.cn/img/your-image.jpg
```

### 3. 检查网站访问

```bash
# 测试主页
curl -I https://llccj.cn
# 应该正常返回 200
```

## 🔍 故障排查

### 问题 1: 静态资源 404

**原因**：路径配置错误或文件不存在

**解决**：

```bash
# 检查文件是否存在
ls -la /home/ubuntu/llccj/.next/standalone/.next/static/

# 检查 nginx 配置路径
sudo nginx -t

# 查看 nginx 错误日志
sudo tail -f /var/log/nginx/error.log
```

### 问题 2: 502 Bad Gateway

**原因**：Next.js 服务器未运行或端口错误

**解决**：

```bash
# 检查 Next.js 是否运行
pm2 status
# 或
curl http://localhost:3000

# 检查端口占用
sudo netstat -tlnp | grep 3000
```

### 问题 3: 权限错误

**原因**：nginx 用户无法读取文件

**解决**：

```bash
# 检查文件权限
ls -la /home/ubuntu/llccj/.next/standalone/

# 修改权限
sudo chown -R $USER:www-data /home/ubuntu/llccj/.next/standalone
sudo chmod -R 755 /home/ubuntu/llccj/.next/standalone
```

## 📊 性能优势

使用 Nginx 直接提供静态资源的优势：

1. **减少服务器负载**：静态资源不经过 Node.js 处理
2. **更快的响应速度**：Nginx 直接读取文件系统
3. **更好的并发处理**：Nginx 擅长处理大量静态文件请求
4. **降低内存使用**：减少 Node.js 进程的内存占用

## 🔄 更新部署

当需要更新应用时：

```bash
# 1. 构建新版本
npm run build

# 2. 上传新文件（使用 rsync 增量同步）
rsync -avz --delete .next/standalone/ user@server:/home/ubuntu/llccj/.next/standalone/

# 3. 重启 Next.js（PM2 会自动重启）
pm2 restart llccj-app

# 4. 验证更新
curl https://llccj.cn
```

## 📝 注意事项

1. **路径一致性**：确保 Nginx 配置中的路径与实际部署路径一致
2. **文件完整性**：确保 standalone 目录包含所有必需的文件
3. **权限设置**：确保 nginx 用户有读取权限
4. **缓存策略**：静态资源设置了长期缓存，更新后可能需要清除浏览器缓存
5. **监控日志**：定期检查 nginx 和 pm2 日志，及时发现问题

## 🔗 相关文档

- [Next.js 构建输出说明](./BUILD_OUTPUT_EXPLANATION.md)
- [Nginx 配置指南](./NGINX_CONFIG.md)
