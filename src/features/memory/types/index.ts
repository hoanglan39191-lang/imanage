/**
 * Memory Module Types
 * 🔧 修复: 使用统一的 Memory 类型定义，避免冲突
 */

// 导入统一的核心类型
export type {
  Memory,
  MemoryLayer,
  CreateMemoryInput,
  MemoryRetrievalContext,
  MemoryRetrievalResult,
  MemoryContext,
  OperationResult,
} from '@/types/memory';

// Memory 配置相关 (模块特有)
export interface MemoryConfig {
  dbPath: string;
  awsRegion?: string;
  [key: string]: any;
}

// 检索上下文 (兼容旧接口)
export interface RetrievalContext {
  query: string;
  userId: string;
  conversationId?: string;
  projectId?: string;
  topK?: number;
  timeRange?: {
    start: Date;
    end: Date;
  };
}

// RAG 增强相关
export interface RAGEnhancementInput {
  query: string;
  projectId?: string;
  customInstructions?: any;
  topK?: number;
}

export interface RAGEnhancementOutput {
  enhancedPrompt: string;
  relevantMemories: Memory[];
  relevantDocuments: any[];
  sources: string[];
}

// 关系记忆相关
export interface EntityRelation {
  id: string;
  fromEntity: string;
  toEntity: string;
  relationType: string;
  strength: number;
  metadata?: Record<string, any>;
}

export interface CreateEntityRelationInput {
  fromEntity: string;
  toEntity: string;
  relationType: string;
  strength?: number;
  metadata?: Record<string, any>;
}

export interface KnowledgeGraph {
  entities: string[];
  relations: EntityRelation[];
  metadata?: Record<string, any>;
}

// 时序记忆相关
export interface TimeTravelQueryInput {
  entity: string;
  timestamp: number;
  daysAgo?: number;
}

export interface TimeTravelQueryResult {
  snapshots: Memory[];
  timeline: Array<{
    timestamp: number;
    content: string;
    importance: number;
  }>;
}

// 导出 Projects 相关类型（供 Memory 模块使用）
export type { ProjectDocument, DocumentSearchResult, CustomInstructions } from '@/features/projects/types';

