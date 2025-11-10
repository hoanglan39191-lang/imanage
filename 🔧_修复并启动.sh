#!/bin/bash

# 🔧 修复权限问题并启动 iManage Chat v2.0

clear

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔧 iManage Chat v2.0 - 修复并启动"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 进入项目目录
cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0" || exit 1

echo "📁 当前目录: $(pwd)"
echo ""

# 步骤1: 修复 npm 缓存权限
echo "🔧 步骤 1/3: 修复 npm 缓存权限..."
sudo chown -R $(whoami) "/Users/yalinwang/.npm" 2>/dev/null
echo "✅ 权限已修复"
echo ""

# 步骤2: 安装依赖
echo "🔧 步骤 2/3: 安装依赖 (可能需要几分钟)..."
npm install --loglevel=error
if [ $? -eq 0 ]; then
    echo "✅ 依赖安装完成"
else
    echo "❌ 依赖安装失败，请查看错误信息"
    exit 1
fi
echo ""

# 步骤3: 启动应用
echo "🔧 步骤 3/3: 启动应用..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ 准备就绪！正在启动..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 启动后："
echo "   1. Vite 在 http://localhost:5173 运行"
echo "   2. Electron 窗口自动打开"
echo "   3. 等待约 30 秒初始化"
echo ""
echo "🎯 测试新功能："
echo "   🧠 记忆 → 查看 Memory UI (新增)"
echo "   👥 团队 → 测试 Teams 功能"
echo "   📁 项目 → 测试 Projects 功能"
echo ""

npm run dev

