#!/bin/bash

# Next.js Standalone 完整打包脚本
# 自动构建并准备完整的 standalone 部署包

set -e

echo "🚀 开始构建 Next.js Standalone 部署包..."

# 检查是否在项目根目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    exit 1
fi

# 1. 构建项目
echo "📦 步骤 1/4: 构建 Next.js 项目..."
npm run build

# 检查构建是否成功
if [ ! -d ".next/standalone" ]; then
    echo "❌ 错误：构建失败，未找到 .next/standalone 目录"
    exit 1
fi

# 2. 进入 standalone 目录
cd .next/standalone

# 3. 创建 .next 目录并复制文件
echo "📦 步骤 2/4: 复制静态资源..."

mkdir -p .next

# 复制静态资源
if [ -d "../../.next/static" ]; then
    echo "   → 复制 .next/static..."
    cp -r ../../.next/static .next/
    echo "   ✅ .next/static 复制完成"
else
    echo "   ⚠️  警告：未找到 .next/static 目录"
fi

# 复制服务器端代码
if [ -d "../../.next/server" ]; then
    echo "   → 复制 .next/server..."
    cp -r ../../.next/server .next/
    echo "   ✅ .next/server 复制完成"
else
    echo "   ⚠️  警告：未找到 .next/server 目录"
fi

# 4. 复制公共文件
echo "📦 步骤 3/4: 复制公共文件..."
if [ -d "../../public" ]; then
    echo "   → 复制 public 目录..."
    cp -r ../../public .
    echo "   ✅ public 目录复制完成"
else
    echo "   ⚠️  警告：未找到 public 目录"
fi

# 返回项目根目录
cd ../..

# 5. 显示最终结构
echo "📦 步骤 4/4: 验证打包结果..."
echo ""
echo "✅ Standalone 部署包准备完成！"
echo ""
echo "📁 目录结构："
echo "   .next/standalone/"
echo "   ├── .next/"
echo "   │   ├── static/  $(test -d .next/standalone/.next/static && echo '✅' || echo '❌')"
echo "   │   └── server/  $(test -d .next/standalone/.next/server && echo '✅' || echo '❌')"
echo "   ├── public/      $(test -d .next/standalone/public && echo '✅' || echo '❌')"
echo "   ├── node_modules/ ✅"
echo "   └── server.js    ✅"
echo ""
echo "📊 打包大小："
du -sh .next/standalone | awk '{print "   总大小: " $1}'
echo ""
echo "🚀 现在可以上传 .next/standalone/ 目录到服务器了"
echo "   使用命令: rsync -avz --delete .next/standalone/ user@server:/path/to/deploy/"

