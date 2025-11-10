#!/bin/bash

# 📤 推送 iManage Chat v2.0 到 Git 仓库

clear

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📤 iManage Chat v2.0 - 推送到 Git 仓库"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0" || exit 1

# 检查是否有远程仓库
if git remote | grep -q "origin"; then
    CURRENT_REMOTE=$(git remote get-url origin)
    echo "✅ 已配置远程仓库: $CURRENT_REMOTE"
    echo ""
    read -p "是否使用此仓库？(y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "请输入新的远程仓库地址:"
        read REPO_URL
        git remote remove origin
        git remote add origin "$REPO_URL"
        echo "✅ 已更新远程仓库"
    fi
else
    echo "⚠️  未配置远程仓库"
    echo ""
    echo "请输入 Git 仓库地址:"
    echo "  例如: https://github.com/用户名/iManage-Chat-v2.0.git"
    echo "  或: git@github.com:用户名/iManage-Chat-v2.0.git"
    echo ""
    read -p "仓库地址: " REPO_URL
    
    if [ -z "$REPO_URL" ]; then
        echo "❌ 未输入仓库地址"
        exit 1
    fi
    
    git remote add origin "$REPO_URL"
    echo "✅ 远程仓库已配置"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 准备推送的内容:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 显示最近的提交
git log --oneline -3

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

read -p "确认推送到远程仓库？(y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 已取消推送"
    exit 0
fi

echo ""
echo "🚀 正在推送..."
echo ""

# 推送到远程仓库
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🎉 推送成功！"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "📊 已推送内容:"
    echo "   ✅ 79 个文件变更"
    echo "   ✅ +10,804 行新增"
    echo "   ✅ -1,416 行删除"
    echo ""
    echo "🎯 包含功能:"
    echo "   ✅ Memory UI 组件"
    echo "   ✅ 用户认证系统"
    echo "   ✅ AWS 配置脚本"
    echo "   ✅ 完整文档"
    echo ""
    
    REPO_URL=$(git remote get-url origin)
    echo "🔗 仓库地址:"
    echo "   $REPO_URL"
    echo ""
else
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "❌ 推送失败"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "💡 可能的原因:"
    echo "   1. 远程仓库不存在"
    echo "   2. 没有推送权限"
    echo "   3. 网络连接问题"
    echo "   4. 需要先 pull 远程更改"
    echo ""
    echo "🔧 建议:"
    echo "   1. 检查仓库地址是否正确"
    echo "   2. 确认是否有推送权限"
    echo "   3. 尝试先 pull: git pull origin main --rebase"
    echo ""
fi

