#!/bin/bash

# ⚡ iManage Chat v2.0 - 一键启动脚本
# 自动进入目录并启动应用

clear

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚡ iManage Chat v2.0 - 一键启动"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 进入项目目录
cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0" || exit 1

echo "📁 当前目录: $(pwd)"
echo ""

# 检查依赖
if [ ! -d "node_modules" ]; then
    echo "⚠️  检测到依赖未安装，正在安装..."
    echo "   这可能需要几分钟..."
    npm install || exit 1
    echo "✅ 依赖安装完成！"
    echo ""
fi

echo "🚀 启动应用..."
echo ""
echo "💡 启动后："
echo "   - Vite 将在 http://localhost:5173 运行"
echo "   - Electron 窗口将自动打开"
echo "   - 等待约 30 秒完成初始化"
echo ""
echo "🎯 测试要点："
echo "   1. 点击顶部 '🧠 记忆' → 查看新的 Memory UI"
echo "   2. 点击顶部 '👥 团队' → 测试 Teams 功能"
echo "   3. 点击顶部 '📁 项目' → 测试 Projects 功能"
echo "   4. 按 Cmd+Shift+I 打开 DevTools 查看控制台"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 启动应用
npm run dev

