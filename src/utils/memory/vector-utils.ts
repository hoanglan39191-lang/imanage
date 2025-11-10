/**
 * 向量工具函数
 */

/**
 * 计算余弦相似度
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  const dotProduct = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * 归一化向量
 */
export function normalizeVector(vector: number[]): number[] {
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  
  if (magnitude === 0) {
    return vector;
  }

  return vector.map(v => v / magnitude);
}

/**
 * 向量加法
 */
export function addVectors(a: number[], b: number[]): number[] {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  return a.map((ai, i) => ai + b[i]);
}

/**
 * 向量减法
 */
export function subtractVectors(a: number[], b: number[]): number[] {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  return a.map((ai, i) => ai - b[i]);
}

/**
 * 简单的 TF-IDF 向量化
 */
export function simpleTFIDF(text: string, vocabulary?: string[]): number[] {
  const words = text.toLowerCase().split(/\s+/);
  const vocab = vocabulary || Array.from(new Set(words));
  return vocab.map(term => words.filter(w => w === term).length);
}

/**
 * 构建词汇表
 */
export function buildVocabulary(texts: string[]): string[] {
  const allWords = new Set<string>();
  texts.forEach(text => {
    text.toLowerCase().split(/\s+/).forEach(word => allWords.add(word));
  });
  return Array.from(allWords);
}

/**
 * 获取 Top K 最相似的项目
 */
export function topKSimilar<T extends { embedding?: number[] }>(
  query: number[],
  items: T[],
  k: number = 10
): Array<T & { similarity: number }> {
  const withScores = items
    .map(item => ({
      ...item,
      similarity: item.embedding ? cosineSimilarity(query, item.embedding) : 0,
    }))
    .filter(item => item.similarity > 0);

  return withScores.sort((a, b) => b.similarity - a.similarity).slice(0, k);
}

