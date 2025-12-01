#!/usr/bin/env node

/**
 * Next.js Standalone 部署准备脚本
 * 自动将 .next/static、.next/server 和 public 复制到 standalone 目录
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkExists(dir) {
  return fs.existsSync(dir) && fs.statSync(dir).isDirectory();
}

function copyDir(src, dest) {
  if (!checkExists(src)) {
    log(`   ⚠️  警告：未找到 ${src} 目录`, 'yellow');
    return false;
  }

  // 使用系统命令复制（跨平台）
  try {
    if (process.platform === 'win32') {
      // Windows
      execSync(`xcopy /E /I /Y /Q "${src}" "${dest}"`, { stdio: 'inherit' });
    } else {
      // Linux/Mac
      execSync(`cp -r "${src}" "${dest}"`, { stdio: 'inherit' });
    }
    return true;
  } catch (error) {
    log(`   ❌ 复制失败: ${error.message}`, 'red');
    return false;
  }
}

function main() {
  log('🚀 开始准备 Next.js Standalone 部署文件...', 'blue');

  // 检查是否在项目根目录
  if (!fs.existsSync('package.json')) {
    log('❌ 错误：请在项目根目录运行此脚本', 'red');
    process.exit(1);
  }

  // 检查是否已构建
  const standaloneDir = path.join('.next', 'standalone');
  if (!checkExists(standaloneDir)) {
    log('❌ 错误：未找到 .next/standalone 目录，请先运行 npm run build', 'red');
    process.exit(1);
  }

  const projectRoot = process.cwd();
  const standalonePath = path.join(projectRoot, standaloneDir);
  const nextDir = path.join(standalonePath, '.next');

  // 创建 .next 目录
  if (!fs.existsSync(nextDir)) {
    fs.mkdirSync(nextDir, { recursive: true });
  }

  // 复制静态资源
  log('📦 复制静态资源...', 'blue');
  const staticSrc = path.join(projectRoot, '.next', 'static');
  const staticDest = path.join(nextDir, 'static');
  if (copyDir(staticSrc, staticDest)) {
    log('   ✅ .next/static 复制完成', 'green');
  }

  // 复制服务器端代码
  const serverSrc = path.join(projectRoot, '.next', 'server');
  const serverDest = path.join(nextDir, 'server');
  if (copyDir(serverSrc, serverDest)) {
    log('   ✅ .next/server 复制完成', 'green');
  }

  // 复制公共文件
  log('📦 复制公共文件...', 'blue');
  const publicSrc = path.join(projectRoot, 'public');
  const publicDest = path.join(standalonePath, 'public');
  if (copyDir(publicSrc, publicDest)) {
    log('   ✅ public 目录复制完成', 'green');
  }

  // 验证结果
  log('\n📦 验证打包结果...', 'blue');
  const hasStatic = checkExists(path.join(standalonePath, '.next', 'static'));
  const hasServer = checkExists(path.join(standalonePath, '.next', 'server'));
  const hasPublic = checkExists(path.join(standalonePath, 'public'));

  log('\n✅ Standalone 部署包准备完成！', 'green');
  log('\n📁 目录结构：', 'blue');
  log('   .next/standalone/');
  log('   ├── .next/');
  log(`   │   ├── static/  ${hasStatic ? '✅' : '❌'}`);
  log(`   │   └── server/  ${hasServer ? '✅' : '❌'}`);
  log(`   ├── public/      ${hasPublic ? '✅' : '❌'}`);
  log('   ├── node_modules/ ✅');
  log('   └── server.js    ✅');

  // 计算目录大小（如果可能）
  try {
    if (process.platform !== 'win32') {
      const size = execSync(`du -sh "${standalonePath}"`, { encoding: 'utf8' }).trim();
      log(`\n📊 打包大小: ${size.split('\t')[0]}`, 'blue');
    }
  } catch (e) {
    // 忽略大小计算错误
  }

  log('\n🚀 现在可以上传 .next/standalone/ 目录到服务器了', 'green');
  log('   使用命令: rsync -avz --delete .next/standalone/ user@server:/path/to/deploy/', 'blue');
}

main();

