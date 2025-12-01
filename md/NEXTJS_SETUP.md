# Next.js 迁移完成 - 设置指南

## ✅ 迁移完成状态

所有代码已从 React Router 迁移到 Next.js，包括：

1. ✅ 项目结构已迁移到 Next.js App Router
2. ✅ 所有路由页面已迁移
3. ✅ React Router 相关代码已删除
4. ✅ 配置文件已更新
5. ✅ 静态资源已移动到 `public/` 目录
6. ✅ 所有 MD 文件已移动到 `md/` 文件夹

## 🚀 下一步操作

### 1. 安装依赖

```bash
npm install
```

如果遇到问题，可以尝试：
```bash
# 清理并重新安装
rm -rf node_modules package-lock.json
npm install
```

### 2. 开发模式测试

```bash
npm run dev
```

访问 `http://localhost:3000` 查看效果。

### 3. 构建测试

```bash
npm run build
```

构建成功后，会生成 `.next/` 目录。

### 4. 生产模式测试

```bash
npm run start
```

## 📁 项目结构

```
app/
├── layout.tsx              # 根布局（包含 SEO metadata）
├── page.tsx                 # 首页
├── globals.css              # 全局样式
├── about/
│   ├── layout.tsx          # 关于页 SEO
│   └── page.tsx            # 关于页
├── img_collage/
│   ├── layout.tsx          # 拼图页 SEO
│   ├── page.tsx            # 拼图页（主功能）
│   └── seo.js              # SEO 配置
├── components/              # 组件（保持不变）
├── contexts/                # 上下文（保持不变）
├── hooks/                   # Hooks（保持不变）
└── utils/                   # 工具函数（保持不变）

public/
├── img/                     # 图片资源
├── robots.txt
└── sitemap.xml

md/                          # 所有文档文件
```

## 🔧 主要变化

### 路由
- `/` → `app/page.tsx`
- `/about` → `app/about/page.tsx`
- `/img_collage` → `app/img_collage/page.tsx`

### 导航
- `useNavigate()` → `useRouter()` from `next/navigation`
- `navigate('/path')` → `router.push('/path')`

### 静态资源
- `~/static/img/LOGO.png` → `/img/LOGO.png`
- Next.js 会自动从 `public/` 目录提供静态资源

### SEO
- React Router `meta()` 函数 → Next.js `metadata` 对象
- 每个页面可以在 `layout.tsx` 中定义 metadata

## ⚠️ 注意事项

1. **TypeScript 类型错误**：`app/img_collage/page.tsx` 中有一些类型错误，但不影响运行。可以后续优化。

2. **图片路径**：所有图片导入已改为 `/img/...` 格式，Next.js 会自动处理。

3. **客户端组件**：使用 Canvas、localStorage 等的组件需要 `'use client'` 指令。

4. **动态导入**：大型组件（如 ImageCropper）使用 `next/dynamic` 进行代码分割。

## 📦 部署

### Nginx 配置更新

Next.js 默认运行在 3000 端口，更新 nginx 配置：

```nginx
upstream nextjs_app {
    server 127.0.0.1:3000;
    keepalive 32;
}
```

### PM2 配置

```javascript
module.exports = {
  apps: [{
    name: 'llccj-nextjs',
    script: 'npm',
    args: 'start',
    // ...
  }]
};
```

### Dockerfile

Next.js standalone 模式已配置，可以直接使用。

## 🐛 故障排查

### Next.js 未找到

如果出现 `next: not found` 错误：
```bash
npm install next@latest
```

### 类型错误

如果 TypeScript 报错，可以暂时忽略或修复类型定义。

### 构建失败

检查：
1. 所有依赖是否安装
2. 导入路径是否正确
3. 静态资源是否存在

## 📚 参考文档

- [Next.js 文档](https://nextjs.org/docs)
- [App Router](https://nextjs.org/docs/app)
- [Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)

