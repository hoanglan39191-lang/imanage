#!/bin/bash
# iManage Chat v2.0 - 一键启动脚本
# 双击此文件即可启动应用

clear

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                                                               ║"
echo "║          🚀 iManage Chat v2.0 启动中...                       ║"
echo "║                                                               ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# 进入项目目录
cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0"

echo "📁 项目目录: $(pwd)"
echo ""

# 清理旧进程
echo "🧹 清理旧进程..."
pkill -9 -f "vite|electron.*iManage|concurrently|wait-on" 2>/dev/null
sleep 2

# 清理端口
echo "🧹 清理端口..."
lsof -ti:5173 | xargs kill -9 2>/dev/null
sleep 1

echo "✅ 准备完成"
echo ""
echo "🚀 正在启动应用..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 启动应用
npm run dev

# 保持终端打开
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "按 Ctrl+C 停止应用"
echo "或直接关闭此窗口"

