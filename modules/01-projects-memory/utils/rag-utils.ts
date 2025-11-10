/**
 * RAG Utils - RAG 增强生成工具
 * 
 * 提供 RAG 相关的工具函数
 */

import type { ProjectDocument, Memory, CustomInstructions } from '../types';

/**
 * RRF（Reciprocal Rank Fusion）融合排序
 * 
 * 用于合并多个检索结果
 */
export function reciprocalRankFusion(
  rankedLists: Array<Array<{ id: string; score: number; item: any }>>,
  k: number = 60
): Array<{ id: string; score: number; item: any }> {
  const scores = new Map<string, number>();
  const items = new Map<string, any>();

  rankedLists.forEach(list => {
    list.forEach((result, rank) => {
      const rrf = 1 / (k + rank + 1);
      scores.set(result.id, (scores.get(result.id) || 0) + rrf);
      items.set(result.id, result.item);
    });
  });

  const merged = Array.from(scores.entries())
    .map(([id, score]) => ({
      id,
      score,
      item: items.get(id),
    }))
    .sort((a, b) => b.score - a.score);

  return merged;
}

/**
 * 构建增强的提示词
 */
export function buildEnhancedPrompt(
  userQuery: string,
  relevantDocuments: ProjectDocument[],
  relevantMemories: Memory[],
  customInstructions?: CustomInstructions
): string {
  const parts: string[] = [];

  // 1. 自定义指令
  if (customInstructions) {
    if (customInstructions.systemPrompt) {
      parts.push(`# 系统指令\n${customInstructions.systemPrompt}`);
    }
    if (customInstructions.role) {
      parts.push(`# 角色\n${customInstructions.role}`);
    }
    if (customInstructions.background) {
      parts.push(`# 背景知识\n${customInstructions.background}`);
    }
  }

  // 2. 相关文档
  if (relevantDocuments.length > 0) {
    parts.push('# 相关文档');
    relevantDocuments.forEach((doc, index) => {
      parts.push(`\n## 文档 ${index + 1}: ${doc.name}`);
      parts.push(doc.content.substring(0, 1000)); // 限制长度
    });
  }

  // 3. 相关记忆
  if (relevantMemories.length > 0) {
    parts.push('\n# 相关记忆');
    relevantMemories.forEach((memory, index) => {
      parts.push(`${index + 1}. ${memory.content}`);
    });
  }

  // 4. 用户查询
  parts.push(`\n# 用户查询\n${userQuery}`);

  // 5. 输出格式（如果有）
  if (customInstructions?.outputFormat) {
    parts.push(`\n# 输出格式\n${customInstructions.outputFormat}`);
  }

  return parts.join('\n\n');
}

/**
 * 提取文档引用
 */
export function extractCitations(
  documents: ProjectDocument[]
): string {
  return documents
    .map((doc, index) => `[${index + 1}] ${doc.name}`)
    .join('\n');
}

/**
 * 计算上下文窗口使用率
 */
export function calculateContextUsage(
  prompt: string,
  maxTokens: number = 100000
): {
  tokens: number;
  usage: number;
  hasSpace: boolean;
} {
  // 简单估算：4 个字符 ≈ 1 个 token
  const estimatedTokens = Math.ceil(prompt.length / 4);
  const usage = estimatedTokens / maxTokens;

  return {
    tokens: estimatedTokens,
    usage,
    hasSpace: usage < 0.9,
  };
}

/**
 * 重新排序检索结果（基于多个因素）
 */
export function rerankResults<T extends { score: number; metadata?: any }>(
  results: T[],
  factors: {
    recency?: number;    // 时间权重
    importance?: number; // 重要性权重
    relevance?: number;  // 相关性权重
  } = {}
): T[] {
  const {
    recency = 0.2,
    importance = 0.3,
    relevance = 0.5,
  } = factors;

  const now = Date.now();

  return results
    .map(result => {
      let finalScore = result.score * relevance;

      // 时间衰减
      if (result.metadata?.timestamp) {
        const ageHours = (now - result.metadata.timestamp) / (1000 * 60 * 60);
        const recencyScore = Math.exp(-ageHours / 168); // 1周衰减期
        finalScore += recencyScore * recency;
      }

      // 重要性加成
      if (result.metadata?.importanceScore) {
        finalScore += result.metadata.importanceScore * importance;
      }

      return { ...result, score: finalScore };
    })
    .sort((a, b) => b.score - a.score);
}

/**
 * 过滤低质量结果
 */
export function filterLowQualityResults<T extends { score: number }>(
  results: T[],
  threshold: number = 0.5,
  minResults: number = 1
): T[] {
  const filtered = results.filter(r => r.score >= threshold);
  
  // 确保至少返回 minResults 个结果
  if (filtered.length < minResults && results.length > 0) {
    return results.slice(0, minResults);
  }

  return filtered;
}

/**
 * 对检索结果进行多样性优化
 */
export function diversifyResults<T extends { id: string; content?: string }>(
  results: T[],
  maxResults: number = 10,
  similarityThreshold: number = 0.9
): T[] {
  if (results.length <= maxResults) {
    return results;
  }

  const diverse: T[] = [results[0]]; // 总是包含第一个

  for (let i = 1; i < results.length && diverse.length < maxResults; i++) {
    const candidate = results[i];
    
    // 检查与已选结果的相似度
    let isDiverse = true;
    for (const selected of diverse) {
      if (candidate.content && selected.content) {
        const similarity = simpleSimilarity(candidate.content, selected.content);
        if (similarity > similarityThreshold) {
          isDiverse = false;
          break;
        }
      }
    }

    if (isDiverse) {
      diverse.push(candidate);
    }
  }

  return diverse;
}

/**
 * 简单的文本相似度（基于词重叠）
 */
function simpleSimilarity(text1: string, text2: string): number {
  const words1 = new Set(text1.toLowerCase().split(/\s+/));
  const words2 = new Set(text2.toLowerCase().split(/\s+/));

  const intersection = new Set([...words1].filter(w => words2.has(w)));
  const union = new Set([...words1, ...words2]);

  return intersection.size / union.size;
}

