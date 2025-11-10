/**
 * Vector Utils - 向量计算工具
 * 
 * 提供向量操作和相似度计算功能
 */

/**
 * 计算向量的模（长度）
 */
export function vectorMagnitude(vector: number[]): number {
  return Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
}

/**
 * 计算余弦相似度
 * 
 * 返回值范围：-1 到 1，越接近 1 越相似
 */
export function cosineSimilarity(vectorA: number[], vectorB: number[]): number {
  if (vectorA.length !== vectorB.length) {
    throw new Error('向量维度不匹配');
  }

  const dotProduct = vectorA.reduce((sum, val, i) => sum + val * vectorB[i], 0);
  const magnitudeA = vectorMagnitude(vectorA);
  const magnitudeB = vectorMagnitude(vectorB);

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * 计算欧氏距离
 * 
 * 返回值：越小越相似
 */
export function euclideanDistance(vectorA: number[], vectorB: number[]): number {
  if (vectorA.length !== vectorB.length) {
    throw new Error('向量维度不匹配');
  }

  const sumSquares = vectorA.reduce((sum, val, i) => {
    const diff = val - vectorB[i];
    return sum + diff * diff;
  }, 0);

  return Math.sqrt(sumSquares);
}

/**
 * 向量归一化（L2范数）
 */
export function normalizeVector(vector: number[]): number[] {
  const magnitude = vectorMagnitude(vector);
  
  if (magnitude === 0) {
    return vector;
  }

  return vector.map(val => val / magnitude);
}

/**
 * 批量计算相似度
 * 
 * 返回：按相似度降序排列的结果
 */
export function batchCosineSimilarity(
  queryVector: number[],
  vectors: Array<{ id: string; vector: number[]; metadata?: any }>
): Array<{ id: string; similarity: number; metadata?: any }> {
  const results = vectors.map(item => ({
    id: item.id,
    similarity: cosineSimilarity(queryVector, item.vector),
    metadata: item.metadata,
  }));

  // 按相似度降序排序
  return results.sort((a, b) => b.similarity - a.similarity);
}

/**
 * Top-K 检索
 * 
 * 返回最相似的 K 个结果
 */
export function topKSimilar(
  queryVector: number[],
  vectors: Array<{ id: string; vector: number[]; metadata?: any }>,
  k: number = 10,
  threshold: number = 0.5
): Array<{ id: string; similarity: number; metadata?: any }> {
  const results = batchCosineSimilarity(queryVector, vectors);
  
  // 过滤低于阈值的结果
  return results
    .filter(r => r.similarity >= threshold)
    .slice(0, k);
}

/**
 * 简单的 TF-IDF 向量化（备用方案，不依赖外部API）
 */
export function simpleTFIDF(text: string, vocabulary: string[]): number[] {
  const words = text.toLowerCase().split(/\s+/);
  const wordCount = words.length;
  
  return vocabulary.map(term => {
    const termCount = words.filter(w => w === term.toLowerCase()).length;
    return termCount / wordCount; // 简化的 TF
  });
}

/**
 * 构建词汇表
 */
export function buildVocabulary(texts: string[], maxWords: number = 1000): string[] {
  const wordFreq = new Map<string, number>();

  texts.forEach(text => {
    const words = text.toLowerCase().split(/\s+/);
    words.forEach(word => {
      // 过滤停用词和短词
      if (word.length > 2) {
        wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
      }
    });
  });

  // 按频率排序，取前 maxWords 个
  return Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxWords)
    .map(([word]) => word);
}

/**
 * 计算向量的点积
 */
export function dotProduct(vectorA: number[], vectorB: number[]): number {
  if (vectorA.length !== vectorB.length) {
    throw new Error('向量维度不匹配');
  }

  return vectorA.reduce((sum, val, i) => sum + val * vectorB[i], 0);
}

/**
 * 向量加法
 */
export function vectorAdd(vectorA: number[], vectorB: number[]): number[] {
  if (vectorA.length !== vectorB.length) {
    throw new Error('向量维度不匹配');
  }

  return vectorA.map((val, i) => val + vectorB[i]);
}

/**
 * 向量减法
 */
export function vectorSubtract(vectorA: number[], vectorB: number[]): number[] {
  if (vectorA.length !== vectorB.length) {
    throw new Error('向量维度不匹配');
  }

  return vectorA.map((val, i) => val - vectorB[i]);
}

/**
 * 向量标量乘法
 */
export function vectorScale(vector: number[], scalar: number): number[] {
  return vector.map(val => val * scalar);
}

