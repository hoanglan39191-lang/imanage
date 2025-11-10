#!/bin/bash
# iManage Chat v2.0 - 启动脚本
# 确保在正确的目录启动应用

echo "🚀 启动 iManage Chat v2.0..."
echo ""

# 进入项目目录
cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0"

echo "📁 当前目录: $(pwd)"
echo ""

# 检查依赖
if [ ! -d "node_modules" ]; then
  echo "⚠️  node_modules 不存在，正在安装依赖..."
  npm install
  echo ""
fi

# 检查 package.json
if [ ! -f "package.json" ]; then
  echo "❌ 错误: package.json 不存在"
  exit 1
fi

echo "✅ 准备启动应用..."
echo ""

# 启动应用
npm run dev

# 如果失败，尝试单独启动
if [ $? -ne 0 ]; then
  echo ""
  echo "⚠️  并发启动失败，尝试单独启动 Vite..."
  npm run dev:vite
fi

