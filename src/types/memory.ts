/**
 * 统一的 Memory 类型定义
 * 所有模块共享使用，避免类型冲突
 * 
 * @module types/memory
 */

// ==================== 基础类型 ====================

export type MemoryLayer = 'working' | 'semantic' | 'relational' | 'temporal';

// ==================== Memory 实体 ====================

/**
 * 记忆实体 (统一定义)
 */
export interface Memory {
  /** 唯一标识 */
  id: string;
  /** 用户 ID */
  userId: string;
  /** 对话 ID */
  conversationId?: string;
  /** 项目 ID */
  projectId?: string;
  /** 记忆层级 */
  layer: MemoryLayer;
  /** 记忆内容 */
  content: string;
  /** 向量嵌入 (用于语义检索) */
  embeddingVector?: number[];
  /** 实体列表 (用于关系层) */
  entities?: string[];
  /** 时间戳 (毫秒) */
  timestamp: number;
  /** 重要性评分 0-1 */
  importanceScore: number;
  /** 元数据 */
  metadata?: Record<string, any>;
  /** 生存时间 (毫秒，用于工作记忆) */
  ttl?: number;
}

// ==================== 输入输出类型 ====================

/**
 * 创建记忆的输入
 */
export interface CreateMemoryInput {
  userId: string;
  conversationId?: string;
  projectId?: string;
  layer: MemoryLayer;
  content: string;
  embeddingVector?: number[];
  entities?: string[];
  importanceScore?: number;
  metadata?: Record<string, any>;
  ttl?: number;
}

/**
 * 记忆检索上下文
 */
export interface MemoryRetrievalContext {
  /** 查询内容 */
  query: string;
  /** 用户 ID */
  userId: string;
  /** 对话 ID */
  conversationId?: string;
  /** 项目 ID */
  projectId?: string;
  /** 返回数量 */
  topK?: number;
  /** 记忆层级过滤 */
  layers?: MemoryLayer[];
  /** 时间范围 (毫秒) */
  timeRange?: {
    start: number;
    end: number;
  };
  /** 是否提升最近的记忆 */
  boostRecent?: boolean;
  /** 最小重要性阈值 */
  importanceThreshold?: number;
}

/**
 * 记忆检索结果
 */
export interface MemoryRetrievalResult {
  memory: Memory;
  /** 相似度得分 */
  score: number;
  /** 来源 */
  source: string;
  /** 推荐理由 */
  reason?: string;
}

// ==================== 操作结果类型 ====================

/**
 * 通用操作结果
 */
export interface OperationResult<T = any> {
  /** 是否成功 */
  success: boolean;
  /** 返回数据 */
  data?: T;
  /** 错误信息 */
  error?: string;
  /** 错误代码 */
  errorCode?: string;
}

/**
 * Memory 上下文
 */
export interface MemoryContext {
  userId: string;
  conversationId?: string;
  projectId?: string;
  metadata?: Record<string, any>;
}

// ==================== 导出所有类型 ====================

export type {
  Memory as default,
};

