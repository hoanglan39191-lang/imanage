#!/bin/bash
# 代码冲突自动修复脚本
# 创建时间: 2025-11-10

set -e

PROJECT_ROOT="/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0"
cd "$PROJECT_ROOT"

echo "🔧 开始修复代码冲突..."
echo ""

# ============================================
# Phase 1: 解决 Memory 类型冲突
# ============================================
echo "📋 Phase 1: 解决 Memory 类型冲突"
echo "   - 重命名 projects 中的 Memory → ProjectMemory"

# 1.1 重命名 projects/types/index.ts 中的 Memory 接口
echo "   1.1 更新 src/features/projects/types/index.ts"
sed -i.bak '
s/export interface Memory {/export interface ProjectMemory {/g
s/memory: Memory/memory: ProjectMemory/g
s/Memory\[\]/ProjectMemory[]/g
s/<Memory>/<ProjectMemory>/g
' src/features/projects/types/index.ts && rm src/features/projects/types/index.ts.bak

# 1.2 更新 projects 模块中所有引用 Memory 的文件
echo "   1.2 更新 projects 组件中的引用"
for file in src/features/projects/**/*.tsx src/features/projects/**/*.ts; do
  if [ -f "$file" ]; then
    sed -i.bak '
s/import { Memory/import { ProjectMemory/g
s/import type { Memory/import type { ProjectMemory/g
s/: Memory\[/: ProjectMemory[/g
s/: Memory /: ProjectMemory /g
s/<Memory>/<ProjectMemory>/g
' "$file" && rm "${file}.bak" 2>/dev/null || true
  fi
done

echo "   ✅ Phase 1 完成"
echo ""

# ============================================
# Phase 2: 合并重复的工具函数
# ============================================
echo "📋 Phase 2: 合并重复的工具函数"

# 2.1 创建公共 utils 目录
echo "   2.1 创建公共 utils/memory 目录"
mkdir -p src/utils/memory

# 2.2 移动 memory 的工具函数到公共位置（作为主版本）
echo "   2.2 移动工具函数到公共目录"
cp src/features/memory/utils/rag-utils.ts src/utils/memory/rag-utils.ts
cp src/features/memory/utils/vector-utils.ts src/utils/memory/vector-utils.ts

# 2.3 更新工具函数中的导入路径
sed -i.bak '
s|from.*features/memory/types|from "@/features/memory/types"|g
s|from.*features/projects/types|from "@/features/projects/types"|g
' src/utils/memory/rag-utils.ts && rm src/utils/memory/rag-utils.ts.bak

sed -i.bak '
s|from.*features/memory/types|from "@/features/memory/types"|g
' src/utils/memory/vector-utils.ts && rm src/utils/memory/vector-utils.ts.bak

echo "   ✅ Phase 2 完成"
echo ""

# ============================================
# Phase 3: 更新所有导入引用
# ============================================
echo "📋 Phase 3: 更新导入引用"

# 3.1 更新 memory 模块的导入
echo "   3.1 更新 memory 模块"
for file in src/features/memory/**/*.ts; do
  if [ -f "$file" ] && [ "$(basename $file)" != "rag-utils.ts" ] && [ "$(basename $file)" != "vector-utils.ts" ]; then
    sed -i.bak '
s|from.*\.\.\/utils\/rag-utils|from "@/utils/memory/rag-utils"|g
s|from.*\.\.\/utils\/vector-utils|from "@/utils/memory/vector-utils"|g
s|from.*\./utils/rag-utils|from "@/utils/memory/rag-utils"|g
s|from.*\./utils/vector-utils|from "@/utils/memory/vector-utils"|g
' "$file" && rm "${file}.bak" 2>/dev/null || true
  fi
done

# 3.2 更新 projects 模块的导入
echo "   3.2 更新 projects 模块"
for file in src/features/projects/**/*.ts src/features/projects/**/*.tsx; do
  if [ -f "$file" ]; then
    sed -i.bak '
s|from.*\.\.\/utils\/rag-utils|from "@/utils/memory/rag-utils"|g
s|from.*\.\.\/utils\/vector-utils|from "@/utils/memory/vector-utils"|g
s|from.*\./utils/rag-utils|from "@/utils/memory/rag-utils"|g
s|from.*\./utils/vector-utils|from "@/utils/memory/vector-utils"|g
' "$file" && rm "${file}.bak" 2>/dev/null || true
  fi
done

echo "   ✅ Phase 3 完成"
echo ""

# ============================================
# Phase 4: 清理重复文件
# ============================================
echo "📋 Phase 4: 清理重复文件"

# 4.1 删除 projects 中的重复工具文件
echo "   4.1 删除 projects/utils 中的重复文件"
rm -f src/features/projects/utils/rag-utils.ts
rm -f src/features/projects/utils/vector-utils.ts

# 4.2 删除 memory/utils 中的重复文件
echo "   4.2 删除 memory/utils 中的重复文件"
rm -f src/features/memory/utils/rag-utils.ts
rm -f src/features/memory/utils/vector-utils.ts

echo "   ✅ Phase 4 完成"
echo ""

# ============================================
# Phase 5: 验证修复结果
# ============================================
echo "📋 Phase 5: 验证修复结果"

echo "   5.1 检查类型冲突..."
MEMORY_COUNT=$(grep -r "export interface Memory {" src/ 2>/dev/null | wc -l || echo "0")
echo "      Memory 接口定义数量: $MEMORY_COUNT (应该为 1)"

echo "   5.2 检查工具函数..."
RAG_COUNT=$(find src/features -name "rag-utils.ts" 2>/dev/null | wc -l || echo "0")
VECTOR_COUNT=$(find src/features -name "vector-utils.ts" 2>/dev/null | wc -l || echo "0")
echo "      features 中 rag-utils.ts: $RAG_COUNT (应该为 0)"
echo "      features 中 vector-utils.ts: $VECTOR_COUNT (应该为 0)"

echo "   5.3 检查公共工具..."
if [ -f "src/utils/memory/rag-utils.ts" ]; then
  echo "      ✅ src/utils/memory/rag-utils.ts 存在"
else
  echo "      ❌ src/utils/memory/rag-utils.ts 不存在"
fi

if [ -f "src/utils/memory/vector-utils.ts" ]; then
  echo "      ✅ src/utils/memory/vector-utils.ts 存在"
else
  echo "      ❌ src/utils/memory/vector-utils.ts 不存在"
fi

echo ""
echo "   ✅ Phase 5 完成"
echo ""

echo "🎉 所有冲突修复完成！"
echo ""
echo "📋 下一步:"
echo "   1. 运行 'npx tsc --noEmit' 检查类型错误"
echo "   2. 运行 'npm run dev' 测试应用"
echo "   3. 查看修复日志确认所有更改"
echo ""

