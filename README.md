# 在线拼图工具

免费在线拼图工具，支持多图自由拼接、拖拽调整、旋转裁剪、磁性对齐，自定义背景和边框，高清无水印导出。

## 技术栈

- **框架**: Next.js 15 (App Router)
- **UI**: React 19 + Tailwind CSS 4
- **Canvas**: Fabric.js
- **语言**: TypeScript

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 `http://localhost:3000`

### 构建

```bash
npm run build
```

### 生产模式

```bash
npm run start
```

## 项目结构

```
app/
├── layout.tsx              # 根布局
├── page.tsx                 # 首页
├── about/                   # 关于页
├── img_collage/            # 拼图功能页
├── components/              # 组件
├── contexts/                # 上下文
├── hooks/                   # Hooks
└── utils/                   # 工具函数

public/                      # 静态资源
md/                          # 文档
```

## 功能特性

- ✅ 多图上传和管理
- ✅ 拖拽移动和缩放
- ✅ 旋转和裁剪
- ✅ 磁性吸附对齐
- ✅ 自定义背景和边框
- ✅ 高清导出（1x-8x）
- ✅ 主题切换（亮色/暗色）
- ✅ 响应式设计

## 部署

详见 `md/DEPLOYMENT_LOCAL_BUILD.md`

## 文档

所有文档文件位于 `md/` 目录。

## License

MIT
