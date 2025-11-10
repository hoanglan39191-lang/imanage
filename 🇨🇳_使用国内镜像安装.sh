#!/bin/bash

# 🇨🇳 使用国内镜像安装 - iManage Chat v2.0
# 解决网络连接问题

clear

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🇨🇳 iManage Chat v2.0 - 使用淘宝镜像安装"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0" || exit 1

echo "📁 当前目录: $(pwd)"
echo ""

# 步骤1: 清理
echo "🧹 步骤 1/4: 清理旧文件..."
rm -rf node_modules
rm -f package-lock.json
npm cache clean --force 2>/dev/null
echo "✅ 清理完成"
echo ""

# 步骤2: 配置淘宝镜像
echo "🇨🇳 步骤 2/4: 配置淘宝镜像..."
npm config set registry https://registry.npmmirror.com
echo "✅ 镜像配置完成"
echo ""

# 步骤3: 安装依赖
echo "📦 步骤 3/4: 安装依赖 (使用国内镜像)..."
echo "   预计需要 2-3 分钟..."
echo ""
npm install --legacy-peer-deps --loglevel=error
INSTALL_STATUS=$?
echo ""

# 步骤4: 验证
echo "🔍 步骤 4/4: 验证安装..."
if [ $INSTALL_STATUS -eq 0 ] && [ -d "node_modules" ]; then
    echo "✅ 安装成功！"
    echo ""
    
    # 统计依赖数量
    DEP_COUNT=$(ls node_modules | wc -l | tr -d ' ')
    echo "📊 已安装 $DEP_COUNT 个依赖包"
    echo ""
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🎉 准备就绪！现在可以启动应用了"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "🚀 启动命令:"
    echo "   npm run dev"
    echo ""
    echo "💡 或者按 Ctrl+C 退出，然后运行:"
    echo "   ./⚡_一键启动.sh"
    echo ""
    
    # 询问是否立即启动
    read -p "是否立即启动应用？(y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🚀 正在启动..."
        npm run dev
    fi
else
    echo "❌ 安装失败！"
    echo ""
    echo "🔍 可能的原因："
    echo "   1. 网络连接问题"
    echo "   2. npm 版本过旧"
    echo "   3. 磁盘空间不足"
    echo ""
    echo "💡 建议："
    echo "   1. 检查网络连接"
    echo "   2. 更新 npm: npm install -g npm@latest"
    echo "   3. 查看详细日志: cat ~/.npm/_logs/*.log"
    echo ""
    exit 1
fi

