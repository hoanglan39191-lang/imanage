/**
 * Module 1: Projects + Memory System - TypeScript Types
 * 
 * 定义所有核心数据结构的 TypeScript 类型
 */

// ==================== 基础类型 ====================

export type ProjectStatus = 'active' | 'completed' | 'archived';

export type DocumentType = 'markdown' | 'pdf' | 'text' | 'code' | 'json' | 'html';

export type MemoryLayer = 'working' | 'semantic' | 'relational' | 'temporal';

// ==================== Project 项目类型 ====================

/**
 * 自定义指令配置
 */
export interface CustomInstructions {
  /** 系统提示词 */
  systemPrompt?: string;
  /** AI 角色定义 */
  role?: string;
  /** 背景知识 */
  background?: string;
  /** 输出格式要求 */
  outputFormat?: string;
  /** 附加设置 */
  additionalSettings?: Record<string, any>;
}

/**
 * 项目实体
 */
export interface Project {
  /** 唯一标识 */
  id: string;
  /** 项目名称 */
  name: string;
  /** 项目描述 */
  description?: string;
  /** 图标 emoji */
  icon: string;
  /** 主题色 */
  color: string;
  /** 所有者 ID */
  ownerId: string;
  /** 自定义指令 */
  customInstructions?: CustomInstructions;
  /** 默认使用的模型 */
  defaultModel?: string;
  /** 项目状态 */
  status: ProjectStatus;
  /** 是否收藏 */
  isFavorite: boolean;
  /** 创建时间 */
  createdAt: string;
  /** 更新时间 */
  updatedAt: string;
}

/**
 * 创建项目的输入
 */
export interface CreateProjectInput {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  customInstructions?: CustomInstructions;
  defaultModel?: string;
}

/**
 * 更新项目的输入
 */
export interface UpdateProjectInput {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  customInstructions?: CustomInstructions;
  defaultModel?: string;
  status?: ProjectStatus;
  isFavorite?: boolean;
}

/**
 * 项目统计信息
 */
export interface ProjectStats {
  id: string;
  name: string;
  documentCount: number;
  memoryCount: number;
  lastUpdated: string;
}

// ==================== Document 文档类型 ====================

/**
 * 项目文档实体
 */
export interface ProjectDocument {
  /** 唯一标识 */
  id: string;
  /** 所属项目 ID */
  projectId: string;
  /** 文档名称 */
  name: string;
  /** 文档类型 */
  type: DocumentType;
  /** 文档内容 */
  content: string;
  /** 文件路径（如果是文件上传） */
  filePath?: string;
  /** 文件大小（字节） */
  fileSize: number;
  /** 向量嵌入（用于语义检索） */
  embeddingVector?: number[];
  /** 标签列表 */
  tags: string[];
  /** 创建时间 */
  createdAt: string;
  /** 更新时间 */
  updatedAt: string;
}

/**
 * 创建文档的输入
 */
export interface CreateDocumentInput {
  projectId: string;
  name: string;
  type: DocumentType;
  content: string;
  filePath?: string;
  fileSize?: number;
  tags?: string[];
}

/**
 * 文档搜索结果
 */
export interface DocumentSearchResult {
  document: ProjectDocument;
  /** 相似度得分 */
  score: number;
  /** 匹配的片段 */
  highlights?: string[];
}

// ==================== Memory 记忆类型 ====================

/**
 * 记忆实体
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
  /** 向量嵌入（用于语义层） */
  embeddingVector?: number[];
  /** 实体列表（用于关系层） */
  entities?: string[];
  /** 时间戳（毫秒） */
  timestamp: number;
  /** 重要性评分 0-1 */
  importanceScore: number;
  /** 元数据 */
  metadata?: Record<string, any>;
  /** 生存时间（毫秒，用于工作记忆） */
  ttl?: number;
}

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
  /** 项目 ID（可选） */
  projectId?: string;
  /** 返回数量 */
  topK?: number;
  /** 记忆层级过滤 */
  layers?: MemoryLayer[];
  /** 时间范围（毫秒） */
  timeRange?: {
    start: number;
    end: number;
  };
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

// ==================== Entity Relation 实体关系类型 ====================

/**
 * 实体关系
 */
export interface EntityRelation {
  /** 唯一标识 */
  id: string;
  /** 用户 ID */
  userId: string;
  /** 源实体 */
  sourceEntity: string;
  /** 目标实体 */
  targetEntity: string;
  /** 关系类型 */
  relationType: string;
  /** 关系强度 0-1 */
  strength: number;
  /** 来源对话 */
  sourceConversation?: string;
  /** 来源记忆 ID */
  sourceMemoryId?: string;
  /** 创建时间 */
  createdAt: string;
  /** 更新时间 */
  updatedAt: string;
  /** 元数据 */
  metadata?: Record<string, any>;
}

/**
 * 创建实体关系的输入
 */
export interface CreateEntityRelationInput {
  userId: string;
  sourceEntity: string;
  targetEntity: string;
  relationType: string;
  strength?: number;
  sourceConversation?: string;
  sourceMemoryId?: string;
  metadata?: Record<string, any>;
}

/**
 * 知识图谱节点
 */
export interface GraphNode {
  id: string;
  label: string;
  type: string;
  metadata?: Record<string, any>;
}

/**
 * 知识图谱边
 */
export interface GraphEdge {
  source: string;
  target: string;
  relationType: string;
  strength: number;
  metadata?: Record<string, any>;
}

/**
 * 知识图谱
 */
export interface KnowledgeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// ==================== RAG 增强生成类型 ====================

/**
 * RAG 增强输入
 */
export interface RAGEnhancementInput {
  /** 用户查询 */
  query: string;
  /** 项目 ID */
  projectId: string;
  /** 自定义指令 */
  customInstructions?: CustomInstructions;
  /** 返回文档数量 */
  topK?: number;
}

/**
 * RAG 增强输出
 */
export interface RAGEnhancementOutput {
  /** 增强后的提示词 */
  enhancedPrompt: string;
  /** 引用的源文档 */
  sourceDocuments: DocumentSearchResult[];
  /** 相关记忆 */
  relatedMemories: MemoryRetrievalResult[];
}

// ==================== 服务接口类型 ====================

/**
 * 分页查询参数
 */
export interface PaginationParams {
  /** 页码（从 1 开始） */
  page?: number;
  /** 每页数量 */
  pageSize?: number;
  /** 排序字段 */
  sortBy?: string;
  /** 排序方向 */
  sortOrder?: 'asc' | 'desc';
}

/**
 * 分页查询结果
 */
export interface PaginatedResult<T> {
  /** 数据列表 */
  items: T[];
  /** 总数 */
  total: number;
  /** 当前页 */
  page: number;
  /** 每页数量 */
  pageSize: number;
  /** 总页数 */
  totalPages: number;
}

/**
 * 操作结果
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

// ==================== 时间旅行查询类型 ====================

/**
 * 时间旅行查询输入
 */
export interface TimeTravelQueryInput {
  /** 实体名称 */
  entity: string;
  /** 查询时间点（毫秒时间戳） */
  timestamp: number;
  /** 用户 ID */
  userId: string;
}

/**
 * 时间旅行查询结果
 */
export interface TimeTravelQueryResult {
  /** 查询时间 */
  time: Date;
  /** 实体当时的状态描述 */
  state: string;
  /** 相关记忆快照 */
  memories: Memory[];
  /** 相关关系快照 */
  relations: EntityRelation[];
}

// ==================== 记忆精炼类型 ====================

/**
 * 记忆精炼配置
 */
export interface MemoryRefinementConfig {
  /** 相似度阈值（用于去重） */
  similarityThreshold: number;
  /** 最小重要性分数 */
  minImportanceScore: number;
  /** 保留天数 */
  retentionDays: number;
}

/**
 * 记忆精炼结果
 */
export interface MemoryRefinementResult {
  /** 删除的记忆数量 */
  deletedCount: number;
  /** 合并的记忆组 */
  mergedGroups: number;
  /** 精炼耗时（毫秒） */
  duration: number;
}

// ==================== 导出所有类型 ====================

export type {
  // 已在上面定义，这里仅为清晰展示导出结构
};

