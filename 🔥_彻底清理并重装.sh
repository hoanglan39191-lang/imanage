#!/bin/bash

# 🔥 彻底清理并重新安装 - iManage Chat v2.0

clear

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔥 iManage Chat v2.0 - 彻底清理并重装"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0" || exit 1

echo "📁 当前目录: $(pwd)"
echo ""

# 步骤1: 清理旧的依赖
echo "🧹 步骤 1/4: 清理旧依赖..."
rm -rf node_modules
rm -f package-lock.json
echo "✅ 清理完成"
echo ""

# 步骤2: 清理 npm 缓存
echo "🧹 步骤 2/4: 清理 npm 缓存..."
npm cache clean --force
echo "✅ 缓存清理完成"
echo ""

# 步骤3: 重新安装依赖
echo "📦 步骤 3/4: 重新安装依赖..."
echo "   (这可能需要 3-5 分钟，请耐心等待)"
echo ""
npm install --legacy-peer-deps
echo ""
echo "✅ 依赖安装完成"
echo ""

# 步骤4: 验证安装
echo "🔍 步骤 4/4: 验证安装..."
if [ -d "node_modules" ]; then
    echo "✅ node_modules 目录已创建"
    
    # 检查关键依赖
    if [ -f "node_modules/concurrently/package.json" ]; then
        echo "✅ concurrently 已安装"
    else
        echo "⚠️  concurrently 缺失"
    fi
    
    if [ -f "node_modules/electron/package.json" ]; then
        echo "✅ electron 已安装"
    else
        echo "⚠️  electron 缺失"
    fi
    
    if [ -f "node_modules/vite/package.json" ]; then
        echo "✅ vite 已安装"
    else
        echo "⚠️  vite 缺失"
    fi
else
    echo "❌ 安装失败！"
    exit 1
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 安装完成！现在可以启动应用了"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🚀 立即启动应用："
echo "   npm run dev"
echo ""
echo "或者运行："
echo "   ./⚡_一键启动.sh"
echo ""

