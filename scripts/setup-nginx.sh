#!/bin/bash

# Nginx 配置自动设置脚本
# 自动替换配置文件中的路径占位符

set -e

# 默认部署路径
DEFAULT_DEPLOY_PATH="/home/ubuntu/llccj"

# 颜色输出
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Nginx 配置自动设置脚本${NC}"
echo ""

# 获取部署路径
if [ -z "$1" ]; then
    read -p "请输入部署路径 [默认: $DEFAULT_DEPLOY_PATH]: " DEPLOY_PATH
    DEPLOY_PATH=${DEPLOY_PATH:-$DEFAULT_DEPLOY_PATH}
else
    DEPLOY_PATH="$1"
fi

# 验证路径格式
if [[ ! "$DEPLOY_PATH" =~ ^/ ]]; then
    echo -e "${RED}❌ 错误：路径必须是绝对路径（以 / 开头）${NC}"
    exit 1
fi

# 检查配置文件是否存在
CONFIG_FILE="frontend.conf.nextjs"
if [ ! -f "$CONFIG_FILE" ]; then
    echo -e "${RED}❌ 错误：未找到配置文件 $CONFIG_FILE${NC}"
    exit 1
fi

# 备份原配置
BACKUP_FILE="${CONFIG_FILE}.backup.$(date +%Y%m%d_%H%M%S)"
cp "$CONFIG_FILE" "$BACKUP_FILE"
echo -e "${GREEN}✅ 已备份原配置到: $BACKUP_FILE${NC}"

# 替换路径
echo -e "${YELLOW}📝 替换配置路径...${NC}"
sed -i.tmp "s|/path/to|$DEPLOY_PATH|g" "$CONFIG_FILE"
rm -f "${CONFIG_FILE}.tmp"

echo -e "${GREEN}✅ 配置已更新！${NC}"
echo ""
echo -e "${YELLOW}📋 更新的路径：${NC}"
echo "   Next.js 静态资源: $DEPLOY_PATH/.next/standalone/.next/static/"
echo "   公共图片资源:     $DEPLOY_PATH/.next/standalone/public/img/"
echo "   公共文件目录:     $DEPLOY_PATH/.next/standalone/public"
echo ""
echo -e "${GREEN}📝 下一步操作：${NC}"
echo "   1. 检查配置文件: cat $CONFIG_FILE | grep -A 2 'alias\|root'"
echo "   2. 复制到服务器: sudo cp $CONFIG_FILE /etc/nginx/sites-available/frontend.conf"
echo "   3. 测试配置: sudo nginx -t"
echo "   4. 重载配置: sudo nginx -s reload"

