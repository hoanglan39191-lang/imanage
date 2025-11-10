#!/bin/bash

# iManage Chat 项目整理脚本
# 将所有文档整理到对应的文件夹中

echo "🔄 开始整理 iManage Chat 项目..."

cd "/Users/yalinwang/Desktop/claude新工作盤/Claude_Code客戶端/独立LibreChat客户端"

# 创建文件夹结构
mkdir -p _文档/{01_规划文档,02_开发指南,03_状态报告,04_历史记录}
mkdir -p _参考资料

echo "📁 整理开发文档..."

# 移动规划文档
mv SIMPLIFIED_DEVELOPMENT_PLAN.md _文档/01_规划文档/ 2>/dev/null
mv COMPLETE_ROADMAP.md _文档/01_规划文档/ 2>/dev/null
mv PARALLEL_DEVELOPMENT_PLAN.md _文档/01_规划文档/ 2>/dev/null

# 移动开发指南
mv IMPLEMENTATION_GUIDE.md _文档/02_开发指南/ 2>/dev/null
mv QUICK_START.md _文档/02_开发指南/ 2>/dev/null

# 移动状态报告
mv CURRENT_STATUS_AND_NEXT_STEPS.md _文档/03_状态报告/ 2>/dev/null
mv PROJECT_STATUS.md _文档/03_状态报告/ 2>/dev/null
mv COMPLETION_REPORT.md _文档/03_状态报告/ 2>/dev/null

# 移动历史记录
mv ENHANCEMENT_LOG.md _文档/04_历史记录/ 2>/dev/null
mv CLAUDE_DESKTOP_FEATURES.md _文档/04_历史记录/ 2>/dev/null

echo "✅ 文档整理完成！"

echo ""
echo "📂 新的项目结构:"
echo ""
echo "iManage Chat/"
echo "├── 00_项目导航_README.md          ← 主导航文件"
echo "├── README.md                       ← 项目说明"
echo "├── package.json                    ← 依赖配置"
echo "│"
echo "├── src/                            ← React 源码"
echo "├── electron/                       ← Electron 主进程"
echo "├── public/                         ← 静态资源"
echo "│"
echo "├── modules/                        ← 并行开发模块 ⭐⭐⭐"
echo "│   ├── START_HERE.md              ← 从这里开始"
echo "│   ├── QUICK_START_GUIDE.md       ← 快速启动"
echo "│   ├── INTEGRATION_GUIDE.md       ← 集成指南"
echo "│   ├── 01-projects-memory/        ← Module 1"
echo "│   ├── 02-teams/                  ← Module 2"
echo "│   └── 03-ui-enhancement/         ← Module 3"
echo "│"
echo "├── _文档/                          ← 开发文档"
echo "│   ├── 01_规划文档/"
echo "│   ├── 02_开发指南/"
echo "│   ├── 03_状态报告/"
echo "│   └── 04_历史记录/"
echo "│"
echo "└── _参考资料/                      ← 外部参考"
echo ""

echo "🎯 下一步行动:"
echo "1. 阅读 00_项目导航_README.md"
echo "2. 阅读 modules/START_HERE.md"
echo "3. 打开3个 Cursor 开始开发"
echo ""
echo "🚀 准备就绪！"

