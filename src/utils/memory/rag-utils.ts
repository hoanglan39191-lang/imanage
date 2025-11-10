/**
 * RAG (Retrieval-Augmented Generation) 工具函数
 */

import type { Memory } from '@/features/memory/types';

interface MemoryWithScore extends Memory {
  score?: number;
}

/**
 * Reciprocal Rank Fusion (RRF) 算法
 * 用于融合多个检索结果
 */
export function reciprocalRankFusion(
  results: MemoryWithScore[][],
  k: number = 60,
  weights?: number[]
): MemoryWithScore[] {
  const scoreMap = new Map<string, { memory: Memory; score: number }>();
  
  // 默认权重（如果未提供）
  const defaultWeights = results.map(() => 1 / results.length);
  const actualWeights = weights || defaultWeights;

  results.forEach((resultSet, sourceIndex) => {
    resultSet.forEach((memory, rank) => {
      const rrfScore = 1 / (k + rank + 1);
      const weight = actualWeights[sourceIndex];

      const existing = scoreMap.get(memory.id);
      const newScore = (existing?.score || 0) + rrfScore * weight;

      scoreMap.set(memory.id, { memory, score: newScore });
    });
  });

  // 按分数排序
  return Array.from(scoreMap.values())
    .sort((a, b) => b.score - a.score)
    .map(item => ({ ...item.memory, score: item.score }));
}

/**
 * 文档分块
 */
export function chunkDocument(content: string, chunkSize: number = 500): string[] {
  // 按段落分块
  const paragraphs = content.split(/\n\n+/);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const para of paragraphs) {
    if ((currentChunk + para).length > chunkSize) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = para;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + para;
    }
  }

  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks.filter(c => c.length > 0);
}

/**
 * 提取关键词（简单版）
 */
export function extractKeywords(text: string, limit: number = 10): string[] {
  // 停用词
  const stopWords = new Set(['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']);
  
  const words = text
    .toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fa5]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 1 && !stopWords.has(word));

  // 统计词频
  const freq = new Map<string, number>();
  words.forEach(word => {
    freq.set(word, (freq.get(word) || 0) + 1);
  });

  // 按频率排序
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

/**
 * 重排序结果
 */
export function rerankResults<T extends { score?: number }>(
  results: T[],
  boostRecent: boolean = true
): T[] {
  return results.sort((a, b) => (b.score || 0) - (a.score || 0));
}

/**
 * 过滤低质量结果
 */
export function filterLowQualityResults<T extends { score?: number }>(
  results: T[],
  threshold: number = 0.3
): T[] {
  return results.filter(r => (r.score || 0) >= threshold);
}

/**
 * 构建增强的提示词
 */
export function buildEnhancedPrompt(
  query: string,
  context: string[],
  instructions?: string
): string {
  const contextSection = context.length > 0 
    ? `\n\n相关上下文：\n${context.join('\n\n')}\n\n` 
    : '';
  const instructionsSection = instructions ? `${instructions}\n\n` : '';
  return `${instructionsSection}${contextSection}用户问题：${query}`;
}

/**
 * 提取引用
 */
export function extractCitations(text: string): string[] {
  const citations: string[] = [];
  const regex = /\[([^\]]+)\]/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    citations.push(match[1]);
  }
  return citations;
}

/**
 * 多样化结果
 */
export function diversifyResults<T extends { content?: string }>(
  results: T[],
  maxSimilarity: number = 0.8
): T[] {
  if (results.length === 0) return [];
  
  const diversified = [results[0]];
  for (let i = 1; i < results.length; i++) {
    const candidate = results[i];
    let tooSimilar = false;
    
    for (const selected of diversified) {
      // 简单的相似度检查（基于内容）
      if (candidate.content && selected.content) {
        const overlap = candidate.content === selected.content;
        if (overlap) {
          tooSimilar = true;
          break;
        }
      }
    }
    
    if (!tooSimilar) {
      diversified.push(candidate);
    }
  }
  
  return diversified;
}

