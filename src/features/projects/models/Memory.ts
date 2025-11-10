/**
 * Memory Model
 * 
 * 记忆模型，支持四层记忆架构
 */

import type { ProjectMemory, CreateMemoryInput, MemoryLayer } from '../types';

/**
 * 生成记忆 ID
 */
export function generateMemoryId(): string {
  return `mem_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * 工作记忆默认 TTL(毫秒)
 * 默认 1 小时
 */
export const WORKING_MEMORY_DEFAULT_TTL = 60 * 60 * 1000;

/**
 * 创建新记忆
 */
export function createMemory(input: CreateMemoryInput): ProjectMemory {
  const timestamp = Date.now();
  
  return {
    id: generateMemoryId(),
    userId: input.userId,
    conversationId: input.conversationId,
    projectId: input.projectId,
    layer: input.layer,
    content: input.content,
    embeddingVector: input.embeddingVector,
    entities: input.entities,
    timestamp,
    importanceScore: input.importanceScore ?? 0.5,
    metadata: input.metadata,
    ttl: input.ttl ?? (input.layer === 'working' ? WORKING_MEMORY_DEFAULT_TTL : undefined),
  };
}

/**
 * 序列化记忆为数据库存储格式
 */
export function serializeMemory(memory: Memory): Record<string, any> {
  return {
    id: memory.id,
    user_id: memory.userId,
    conversation_id: memory.conversationId || null,
    project_id: memory.projectId || null,
    layer: memory.layer,
    content: memory.content,
    embedding_vector: memory.embeddingVector ? JSON.stringify(memory.embeddingVector) : null,
    entities: memory.entities ? JSON.stringify(memory.entities) : null,
    timestamp: memory.timestamp,
    importance_score: memory.importanceScore,
    metadata: memory.metadata ? JSON.stringify(memory.metadata) : null,
    ttl: memory.ttl || null,
  };
}

/**
 * 从数据库行反序列化为记忆对象
 */
export function deserializeMemory(row: Record<string, any>): ProjectMemory {
  return {
    id: row.id,
    userId: row.user_id,
    conversationId: row.conversation_id,
    projectId: row.project_id,
    layer: row.layer as MemoryLayer,
    content: row.content,
    embeddingVector: row.embedding_vector ? JSON.parse(row.embedding_vector) : undefined,
    entities: row.entities ? JSON.parse(row.entities) : undefined,
    timestamp: row.timestamp,
    importanceScore: row.importance_score,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
    ttl: row.ttl,
  };
}

/**
 * 检查记忆是否过期
 */
export function isMemoryExpired(memory: Memory): boolean {
  if (!memory.ttl) return false;
  return Date.now() > memory.timestamp + memory.ttl;
}

/**
 * 检查记忆层级是否有效
 */
export function isValidMemoryLayer(layer: string): layer is MemoryLayer {
  return ['working', 'semantic', 'relational', 'temporal'].includes(layer);
}

/**
 * 计算记忆的年龄(毫秒)
 */
export function getMemoryAge(memory: Memory): number {
  return Date.now() - memory.timestamp;
}

/**
 * 计算记忆的相对重要性(考虑时间衰减)
 */
export function calculateRelativeImportance(
  memory: Memory,
  decayFactor: number = 0.0001
): number {
  const age = getMemoryAge(memory);
  const ageDays = age / (1000 * 60 * 60 * 24);
  
  // 时间衰减公式：importance * e^(-decay * days)
  const decayedImportance = memory.importanceScore * Math.exp(-decayFactor * ageDays);
  
  return Math.max(0, Math.min(1, decayedImportance));
}

/**
 * 根据内容长度和复杂度计算重要性评分
 */
export function estimateImportanceScore(content: string): number {
  let score = 0.5; // 基础分数
  
  // 长度因素(越长可能越重要，但有上限)
  const length = content.length;
  if (length > 100) score += 0.1;
  if (length > 500) score += 0.1;
  
  // 关键词因素
  const importantKeywords = [
    '重要', '关键', '核心', '必须', '注意', 'important', 'critical', 'key',
    '目标', '计划', 'goal', 'plan', 'objective',
  ];
  
  const lowerContent = content.toLowerCase();
  importantKeywords.forEach(keyword => {
    if (lowerContent.includes(keyword)) {
      score += 0.05;
    }
  });
  
  // 问号表示可能是重要问题
  const questionCount = (content.match(/[?？]/g) || []).length;
  if (questionCount > 0) score += 0.05;
  
  return Math.max(0, Math.min(1, score));
}

/**
 * 提取内容中的实体(简单版本)
 */
export function extractEntities(content: string): string[] {
  const entities: Set<string> = new Set();
  
  // 提取引号中的内容
  const quotedMatches = content.match(/"([^"]+)"|'([^']+)'|「([^」]+)」/g);
  if (quotedMatches) {
    quotedMatches.forEach(match => {
      const cleaned = match.replace(/["'「」]/g, '').trim();
      if (cleaned.length > 2 && cleaned.length < 50) {
        entities.add(cleaned);
      }
    });
  }
  
  // 提取大写开头的词组(可能是专有名词)
  const capitalizedMatches = content.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g);
  if (capitalizedMatches) {
    capitalizedMatches.forEach(match => {
      if (match.length > 2 && match.length < 50) {
        entities.add(match);
      }
    });
  }
  
  return Array.from(entities);
}

/**
 * 格式化记忆时间戳
 */
export function formatMemoryTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - timestamp;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins} 分钟前`;
  if (diffHours < 24) return `${diffHours} 小时前`;
  if (diffDays < 7) return `${diffDays} 天前`;
  
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * 根据层级获取记忆的颜色标识
 */
export function getMemoryLayerColor(layer: MemoryLayer): string {
  const colorMap: Record<MemoryLayer, string> = {
    working: '#4ECDC4',   // 青色 - 工作记忆
    semantic: '#45B7D1',  // 蓝色 - 语义记忆
    relational: '#96CEB4', // 绿色 - 关系记忆
    temporal: '#FFEAA7',  // 黄色 - 时序记忆
  };
  return colorMap[layer];
}

/**
 * 根据层级获取记忆的图标
 */
export function getMemoryLayerIcon(layer: MemoryLayer): string {
  const iconMap: Record<MemoryLayer, string> = {
    working: '💭',    // 工作记忆
    semantic: '🧠',   // 语义记忆
    relational: '🕸️', // 关系记忆
    temporal: '⏰',   // 时序记忆
  };
  return iconMap[layer];
}

/**
 * 获取层级的中文名称
 */
export function getMemoryLayerName(layer: MemoryLayer): string {
  const nameMap: Record<MemoryLayer, string> = {
    working: '工作记忆',
    semantic: '语义记忆',
    relational: '关系记忆',
    temporal: '时序记忆',
  };
  return nameMap[layer];
}

