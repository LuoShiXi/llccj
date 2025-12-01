# Next.js 构建输出说明

## 为什么会有这么多文件？

Next.js 构建会生成多个目录，每个都有其用途：

### 1. `.next/server/` - 服务器端代码（必需）
- 包含所有服务器端渲染的代码
- 每个页面都有对应的 `.js` 文件
- 包含 RSC (React Server Components) 文件
- **部署时需要**

### 2. `.next/static/` - 客户端静态资源（必需）
- 包含所有客户端 JavaScript 和 CSS
- 代码分割后的 chunks
- 浏览器缓存优化（文件名包含 hash）
- **部署时需要**

### 3. `.next/standalone/` - 独立部署包（如果启用）
- 包含 `server.js` 和所有生产依赖
- `node_modules/` 文件夹（只包含生产依赖）
- **这是部署到服务器的主要文件夹**

### 4. `.next/cache/` - 构建缓存（可删除）
- Webpack 缓存
- SWC 编译缓存
- ESLint 缓存
- **可以删除，不影响运行，但会减慢下次构建**

### 5. `.next/types/` - TypeScript 类型（开发用）
- 自动生成的类型定义
- 用于开发时的类型检查
- **部署时不需要**

### 6. Manifest 文件 - 构建元数据
- `build-manifest.json` - 构建信息
- `routes-manifest.json` - 路由信息
- `prerender-manifest.json` - 预渲染信息
- 等等...
- **部署时需要**

## 文件大小分析

最大的通常是：
1. **`.next/standalone/node_modules/`** - 所有生产依赖（可能几十到几百 MB）
2. **`.next/static/`** - 客户端 JS/CSS（通常几 MB 到几十 MB）
3. **`.next/server/`** - 服务器端代码（通常几 MB）

## 如何减少构建输出？

### 1. 清理缓存（不影响功能）
```bash
rm -rf .next/cache
```

### 2. 只部署必需的文件
如果使用 standalone 模式，只需要：
- `.next/standalone/` 文件夹
- `.next/static/` 文件夹（复制到 standalone 内）
- `public/` 文件夹（复制到 standalone 内）

### 3. 优化依赖
- 检查 `package.json` 中的依赖
- 移除未使用的依赖
- 使用 `npm prune --production` 清理开发依赖

### 4. 代码分割优化
Next.js 已经自动进行代码分割，但可以：
- 使用动态导入 (`import()`) 延迟加载组件
- 使用 `next/dynamic` 进行组件级别的代码分割

## 部署时只需要什么？

### Standalone 模式（推荐）
只需要 `.next/standalone/` 文件夹，但需要：
1. 复制 `.next/static/` 到 `standalone/.next/static/`
2. 复制 `.next/server/` 到 `standalone/.next/server/`
3. 复制 `public/` 到 `standalone/public/`

### 传统模式
需要：
- `.next/server/`
- `.next/static/`
- `public/`
- `node_modules/`（生产依赖）

## 总结

**这是正常的！** Next.js 需要这些文件来：
- 支持服务器端渲染（SSR）
- 优化客户端加载（代码分割、缓存）
- 提供完整的运行时环境

如果觉得文件太多，可以：
1. 确保 `.next/` 在 `.gitignore` 中（不要提交到 Git）
2. 部署时只上传必需的文件
3. 使用 standalone 模式简化部署

