# Next.js 迁移状态

## ✅ 已完成

1. **Next.js 配置文件**
   - `next.config.js` - Next.js 配置
   - `package.next.json` - 新的依赖配置

2. **根布局**
   - `app/layout.tsx` - 根布局（对应原来的 `app/root.tsx`）
   - 已迁移主题脚本和百度统计

3. **首页**
   - `app/page.tsx` - 首页（对应 `app/routes/home.tsx`）
   - 已迁移所有 UI 组件和功能
   - ⚠️ 需要添加 metadata（SEO）

4. **关于页**
   - `app/about/page.tsx` - 关于页
   - `app/about/layout.tsx` - 关于页的 metadata
   - ✅ SEO 配置已完成

## ⚠️ 待完成

### 1. 首页 SEO Metadata

需要在 `app/layout.tsx` 或创建 `app/page.tsx` 的 metadata：

```typescript
// 在 app/layout.tsx 中添加或创建 app/metadata.ts
export const metadata: Metadata = {
  title: "免费在线拼图工具 - 图片拼接裁剪 & 自由拼图 & 高清导出",
  description: "免费在线拼图工具，图片拼接裁剪一键搞定！...",
  // ... 其他配置
}
```

### 2. 拼图页面迁移

`app/img_collage/page.tsx` - 需要迁移 `app/routes/ImageCollage.jsx`

这是一个复杂的组件（1000+ 行），包含：
- Canvas 画布功能
- 图片上传和处理
- 拖拽、缩放、旋转
- 裁剪功能
- 导出功能

**迁移步骤：**
1. 复制 `app/routes/ImageCollage.jsx` 到 `app/img_collage/page.tsx`
2. 将 `useNavigate()` 改为 `useRouter()` from `next/navigation`
3. 添加 `'use client'` 指令（因为使用了大量客户端功能）
4. 创建 `app/img_collage/layout.tsx` 添加 SEO metadata

### 3. 组件更新

需要更新所有使用 React Router 导航的组件：

**需要修改的组件：**
- `app/components/ThemeToggle.tsx` - 如果有导航
- `app/components/Footer.tsx` - 如果有链接
- 其他使用 `useNavigate()` 的组件

**修改方式：**
```typescript
// React Router
import { useNavigate } from "react-router"
const navigate = useNavigate()
navigate('/path')

// Next.js
import { useRouter } from "next/navigation"
const router = useRouter()
router.push('/path')
```

### 4. 静态资源

Next.js 使用 `public/` 目录存放静态资源：

```
public/
├── img/
│   └── LOGO.png
├── robots.txt
└── sitemap.xml
```

需要将 `app/static/` 移动到 `public/`：
```bash
mv app/static/img public/img
mv public/robots.txt public/robots.txt
mv public/sitemap.xml public/sitemap.xml
```

### 5. CSS 文件

Tailwind CSS 配置需要更新：

创建 `tailwind.config.js`：
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

CSS 文件位置：
- `app/static/css/app.css` → `app/globals.css` 或保持原位置

### 6. TypeScript 配置

更新 `tsconfig.json`：
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "~/*": ["./app/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### 7. 部署配置更新

**Nginx 配置：**
Next.js 使用不同的端口（默认 3000），但可以通过环境变量配置。

**PM2 配置：**
```javascript
module.exports = {
  apps: [{
    name: 'llccj-nextjs',
    script: 'npm',
    args: 'start',
    // ...
  }]
}
```

**Dockerfile：**
Next.js standalone 模式已经配置好，可以直接使用。

## 📝 迁移检查清单

- [ ] 安装 Next.js 依赖：`npm install`
- [ ] 更新首页 metadata
- [ ] 迁移拼图页面 (`app/img_collage/page.tsx`)
- [ ] 更新所有组件的导航逻辑
- [ ] 移动静态资源到 `public/`
- [ ] 配置 Tailwind CSS
- [ ] 更新 TypeScript 配置
- [ ] 测试所有页面功能
- [ ] 更新部署配置
- [ ] 测试 SEO meta 标签
- [ ] 测试客户端交互
- [ ] 测试 Canvas 功能

## 🚀 快速开始

1. **备份当前项目**
   ```bash
   git checkout -b backup-react-router
   git push origin backup-react-router
   ```

2. **安装 Next.js 依赖**
   ```bash
   cp package.next.json package.json
   npm install
   ```

3. **测试运行**
   ```bash
   npm run dev
   ```

4. **逐步迁移**
   - 先测试首页和关于页
   - 再迁移拼图页面
   - 最后测试所有功能

## ⚠️ 注意事项

1. **客户端组件**：使用 Canvas、localStorage、事件监听等的组件需要 `'use client'`
2. **服务端组件**：默认是服务端组件，适合 SEO、数据获取
3. **动态导入**：大型组件使用 `next/dynamic` 进行代码分割
4. **图片优化**：使用 `next/image` 替代 `<img>` 标签
5. **链接导航**：使用 `next/link` 替代 React Router 的 `Link`

## 📚 参考文档

- [Next.js 文档](https://nextjs.org/docs)
- [App Router](https://nextjs.org/docs/app)
- [Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [迁移指南](https://nextjs.org/docs/app/building-your-application/upgrading/app-router-migration)

