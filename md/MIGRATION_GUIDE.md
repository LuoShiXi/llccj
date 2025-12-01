# React Router → Next.js 迁移指南

本文档说明如何将项目从 React Router 迁移到 Next.js。

## 迁移步骤

### 1. 备份当前项目

```bash
# 创建备份分支
git checkout -b backup-react-router
git push origin backup-react-router

# 回到主分支
git checkout main
```

### 2. 安装 Next.js 依赖

```bash
# 备份当前 package.json
cp package.json package.json.backup

# 使用新的 package.json
cp package.next.json package.json

# 安装依赖
npm install
```

### 3. 项目结构变化

#### React Router 结构：
```
app/
├── routes/
│   ├── home.tsx
│   ├── about.tsx
│   └── ImageCollage.jsx
├── components/
├── contexts/
└── root.tsx
```

#### Next.js 结构：
```
app/
├── page.tsx              # 首页 (对应 routes/home.tsx)
├── about/
│   └── page.tsx          # 关于页
├── img_collage/
│   └── page.tsx          # 拼图页
├── layout.tsx            # 根布局 (对应 root.tsx)
├── components/           # 组件保持不变
├── contexts/             # 上下文保持不变
└── ...
```

### 4. 主要变化

#### 路由系统
- **React Router**: 使用 `routes.ts` 配置路由
- **Next.js**: 使用文件系统路由（App Router）

#### 数据获取
- **React Router**: `loader` 函数
- **Next.js**: `async` 组件或 Server Components

#### Meta 标签
- **React Router**: `meta()` 函数返回数组
- **Next.js**: `generateMetadata()` 函数返回对象

#### 导航
- **React Router**: `useNavigate()` hook
- **Next.js**: `useRouter()` from `next/navigation`

### 5. 迁移清单

- [x] 创建 Next.js 配置文件
- [ ] 迁移根布局 (root.tsx → app/layout.tsx)
- [ ] 迁移首页 (routes/home.tsx → app/page.tsx)
- [ ] 迁移关于页 (routes/about.tsx → app/about/page.tsx)
- [ ] 迁移拼图页 (routes/ImageCollage.jsx → app/img_collage/page.tsx)
- [ ] 更新组件中的导航逻辑
- [ ] 更新 SEO meta 标签配置
- [ ] 迁移静态资源
- [ ] 更新 Tailwind CSS 配置
- [ ] 测试所有页面功能
- [ ] 更新部署配置

## 注意事项

1. **客户端组件**: 使用 `'use client'` 指令标记需要客户端交互的组件
2. **服务端组件**: 默认是服务端组件，无需特殊标记
3. **动态导入**: 使用 `next/dynamic` 进行代码分割
4. **图片优化**: 使用 `next/image` 组件替代 `<img>`
5. **链接**: 使用 `next/link` 替代 React Router 的 `Link`

## 测试

迁移完成后，需要测试：
- [ ] 所有路由正常工作
- [ ] SEO meta 标签正确渲染
- [ ] 客户端交互正常
- [ ] 主题切换功能
- [ ] 图片上传和处理
- [ ] Canvas 功能

## 回滚

如果迁移遇到问题，可以回滚：

```bash
git checkout backup-react-router
cp package.json.backup package.json
npm install
```

