# 在线拼图工具

大家好，我开发了一个在线自由拼图的工具站，让你在canvas画布上自由实现图片的拼接裁剪等效果

在线自由拼图 👉 https://llccj.cn

目前支持多种拼图场景和功能：

- 画布比例：不限制比例、16:9 16:10 3:2 4:3 1:1 9:16等多种
- 旋转缩放：在画布上选中任意一个多个图片，可以实现旋转缩放，满足多角度拼图需要；
- 拼图后背景：上传背景图片、独立背景色、透明背景; 背景图支持缩放和透明度调整
- 拼图边框：单张、多张图片拼接后设置边框，自由设置边框宽度
- 自由排列：多张图片自动排列，支持 n\*n的多种排列组合，比如常见的九宫格；设置任意图片排列间距
- 图片裁剪：进入裁剪模式可以对图片按照任意比例裁剪，裁剪后图片保持原清晰度
- 高清导出：针对上传的照片，如RAW格式等相机拍摄的照片，支持多倍清晰度导出，放大也能保持清晰度
- 下载选项：支持按照画布大小下载，也支持按照照片拼接区域下载

欢迎使用并反馈建议。😄希望我的工具对你有帮助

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

[PolyForm Noncommercial License 1.0.0](LICENSE)

- 个人学习、研究及其他非商业用途：可以自由使用、修改和分享，但需保留许可文件和版权声明。
- 商业使用：需事先获得作者书面授权，请到 [llccj_issues](https://github.com/LuoShiXi/llccj_issues) 提 issue 联系。

Commercial use requires prior written permission from the author.

Copyright (c) 2025-2026 LuoShiXi
