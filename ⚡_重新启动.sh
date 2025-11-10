#!/bin/bash

# ⚡ iManage Chat v2.0 - 重新启动
# 自动清理端口并启动

clear

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚡ iManage Chat v2.0 - 重新启动"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0" || exit 1

# 清理占用的端口
echo "🧹 清理端口..."
lsof -ti:5173 | xargs kill -9 2>/dev/null
sleep 1
echo "✅ 端口已清理"
echo ""

# 启动应用
echo "🚀 启动应用..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💡 启动后将看到："
echo "   ✓ Vite server at http://localhost:5173"
echo "   ✓ Electron window opens"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🎯 测试新功能："
echo "   1. 点击 '🧠 记忆' → Memory UI (新增)"
echo "   2. 点击 '👥 团队' → Teams 功能"
echo "   3. 点击 '📁 项目' → Projects 功能"
echo "   4. Cmd+Shift+I → 查看控制台"
echo ""

npm run dev

