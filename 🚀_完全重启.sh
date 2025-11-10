#!/bin/bash

# 🚀 iManage Chat v2.0 - 完全重启
# 彻底清理进程，确保干净启动

clear

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 iManage Chat v2.0 - 完全重启"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0" || exit 1

# 步骤1: 彻底停止所有进程
echo "🛑 步骤 1/3: 停止所有相关进程..."
pkill -9 -f "vite" 2>/dev/null || true
pkill -9 -f "electron.*iManage" 2>/dev/null || true
pkill -9 -f "node.*vite" 2>/dev/null || true
lsof -ti:5173 | xargs kill -9 2>/dev/null || true
sleep 2
echo "✅ 所有进程已停止"
echo ""

# 步骤2: 验证端口已释放
echo "🔍 步骤 2/3: 验证端口状态..."
if lsof -ti:5173 > /dev/null 2>&1; then
    echo "⚠️  端口 5173 仍被占用，再次尝试清理..."
    lsof -ti:5173 | xargs kill -9 2>/dev/null || true
    sleep 2
fi

if ! lsof -ti:5173 > /dev/null 2>&1; then
    echo "✅ 端口 5173 已释放"
else
    echo "❌ 端口清理失败"
    exit 1
fi
echo ""

# 步骤3: 重新启动应用
echo "🚀 步骤 3/3: 重新启动应用..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✨ 应用启动中..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 启动后:"
echo "   1. Vite 在 http://localhost:5173 运行"
echo "   2. 在浏览器刷新页面 (Cmd+R)"
echo "   3. AWS 凭证已配置，可以对话"
echo ""
echo "🎯 测试:"
echo "   - 点击 '+ 新对话'"
echo "   - 输入消息测试"
echo ""

# 启动应用
npm run dev

