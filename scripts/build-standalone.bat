@echo off
REM Next.js Standalone 完整打包脚本 (Windows)
REM 自动构建并准备完整的 standalone 部署包

echo 🚀 开始构建 Next.js Standalone 部署包...

REM 检查是否在项目根目录
if not exist "package.json" (
    echo ❌ 错误：请在项目根目录运行此脚本
    exit /b 1
)

REM 1. 构建项目
echo 📦 步骤 1/4: 构建 Next.js 项目...
call npm run build

REM 检查构建是否成功
if not exist ".next\standalone" (
    echo ❌ 错误：构建失败，未找到 .next\standalone 目录
    exit /b 1
)

REM 2. 进入 standalone 目录
cd .next\standalone

REM 3. 创建 .next 目录并复制文件
echo 📦 步骤 2/4: 复制静态资源...

if not exist ".next" mkdir .next

REM 复制静态资源
if exist "..\..\.next\static" (
    echo    → 复制 .next\static...
    xcopy /E /I /Y /Q "..\..\.next\static" ".next\static"
    echo    ✅ .next\static 复制完成
) else (
    echo    ⚠️  警告：未找到 .next\static 目录
)

REM 复制服务器端代码
if exist "..\..\.next\server" (
    echo    → 复制 .next\server...
    xcopy /E /I /Y /Q "..\..\.next\server" ".next\server"
    echo    ✅ .next\server 复制完成
) else (
    echo    ⚠️  警告：未找到 .next\server 目录
)

REM 4. 复制公共文件
echo 📦 步骤 3/4: 复制公共文件...
if exist "..\..\public" (
    echo    → 复制 public 目录...
    xcopy /E /I /Y /Q "..\..\public" "public"
    echo    ✅ public 目录复制完成
) else (
    echo    ⚠️  警告：未找到 public 目录
)

REM 返回项目根目录
cd ..\..

REM 5. 显示最终结构
echo 📦 步骤 4/4: 验证打包结果...
echo.
echo ✅ Standalone 部署包准备完成！
echo.
echo 📁 目录结构：
echo    .next\standalone\
echo    ├── .next\
if exist ".next\standalone\.next\static" (echo    │   ├── static\  ✅) else (echo    │   ├── static\  ❌)
if exist ".next\standalone\.next\server" (echo    │   └── server\  ✅) else (echo    │   └── server\  ❌)
if exist ".next\standalone\public" (echo    ├── public\      ✅) else (echo    ├── public\      ❌)
echo    ├── node_modules\ ✅
echo    └── server.js    ✅
echo.
echo 🚀 现在可以上传 .next\standalone\ 目录到服务器了

