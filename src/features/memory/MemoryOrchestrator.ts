/**
 * MemoryOrchestrator - 记忆编排器
 * 
 * 核心编排服务，协调四层记忆系统：
 * - 工作记忆(Working Memory)
 * - 语义记忆(Semantic Memory)
 * - 关系记忆(Relational Memory)
 * - 时序记忆(Temporal Memory)
 * 
 * 功能：
 * - 多路召回
 * - RRF 融合排序
 * - 主动推荐
 * - 记忆精炼
 * - RAG 集成
 */

import Database from 'better-sqlite3';
import { WorkingMemoryService } from './WorkingMemoryService';
import { SemanticMemoryService } from './SemanticMemoryService';
import { RelationalMemoryService } from './RelationalMemoryService';
import { TemporalMemoryService } from './TemporalMemoryService';
import { RAGService } from './RAGService';
import { EmbeddingService } from './EmbeddingService';
import { reciprocalRankFusion, rerankResults, filterLowQualityResults } from '@/utils/memory/rag-utils';
import type {
  Memory,
  MemoryRetrievalContext,
  MemoryRetrievalResult,
  RAGEnhancementInput,
  RAGEnhancementOutput,
  OperationResult,
} from '@/features/memory/types';

export class MemoryOrchestrator {
  private workingMemory: WorkingMemoryService;
  private semanticMemory: SemanticMemoryService;
  private relationalMemory: RelationalMemoryService;
  private temporalMemory: TemporalMemoryService;
  private ragService: RAGService;

  constructor(db: Database.Database, documentService: any) {
    const embeddingService = new EmbeddingService({ useBedrockAPI: false });
    
    this.workingMemory = new WorkingMemoryService(db);
    this.semanticMemory = new SemanticMemoryService(db, embeddingService);
    this.relationalMemory = new RelationalMemoryService(db);
    this.temporalMemory = new TemporalMemoryService(db);
    this.ragService = new RAGService(db, documentService, embeddingService);
  }

  // ==================== 存储记忆 ====================

  /**
   * 智能存储记忆(自动分配到合适的层级)
   */
  async storeMemory(input: {
    content: string;
    userId: string;
    conversationId: string;
    projectId?: string;
    importanceScore?: number;
  }): Promise<OperationResult<{
    memoryId: string;
    layers: string[];
  }>> {
    try {
      const layers: string[] = [];
      let memoryId = '';

      // 1. 总是存储到工作记忆
      const workingResult = await this.workingMemory.storeMemory({
        userId: input.userId,
        conversationId: input.conversationId,
        projectId: input.projectId,
        content: input.content,
      });

      if (workingResult.success && workingResult.data) {
        memoryId = workingResult.data.id;
        layers.push('working');
      }

      // 2. 如果重要性高，存储到语义记忆
      const importance = input.importanceScore || 0.5;
      if (importance >= 0.7) {
        const semanticResult = await this.semanticMemory.storeMemory({
          userId: input.userId,
          conversationId: input.conversationId,
          projectId: input.projectId,
          content: input.content,
          importanceScore: importance,
        });

        if (semanticResult.success) {
          layers.push('semantic');
        }
      }

      // 3. 如果包含实体，存储到关系记忆
      if (input.content.includes('"') || input.content.includes('「')) {
        const relationalResult = await this.relationalMemory.storeMemory({
          userId: input.userId,
          conversationId: input.conversationId,
          projectId: input.projectId,
          content: input.content,
          importanceScore: importance,
        });

        if (relationalResult.success) {
          layers.push('relational');
        }
      }

      // 4. 总是存储到时序记忆(用于时间追踪)
      const temporalResult = await this.temporalMemory.storeMemory({
        userId: input.userId,
        conversationId: input.conversationId,
        projectId: input.projectId,
        content: input.content,
        importanceScore: importance,
      });

      if (temporalResult.success) {
        layers.push('temporal');
      }

      return {
        success: true,
        data: { memoryId, layers },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '存储记忆失败',
        errorCode: 'STORE_FAILED',
      };
    }
  }

  // ==================== 检索记忆 ====================

  /**
   * 多路召回：从四层记忆中检索
   */
  async retrieveMemories(
    context: MemoryRetrievalContext
  ): Promise<OperationResult<MemoryRetrievalResult[]>> {
    try {
      const { query, userId, projectId, topK = 10, layers } = context;

      const allResults: Array<{
        memory: Memory;
        score: number;
        source: string;
      }> = [];

      // 1. 工作记忆召回(如果需要)
      if (!layers || layers.includes('working')) {
        const workingResult = await this.workingMemory.getRecentMemories(userId);
        if (workingResult.success && workingResult.data) {
          workingResult.data.forEach(memory => {
            allResults.push({
              memory,
              score: 0.5, // 基础分数
              source: 'working',
            });
          });
        }
      }

      // 2. 语义记忆召回
      if (!layers || layers.includes('semantic')) {
        const semanticResult = await this.semanticMemory.searchMemories(
          query,
          userId,
          { projectId, topK: topK * 2 }
        );
        if (semanticResult.success && semanticResult.data) {
          semanticResult.data.forEach(({ memory, similarity }) => {
            allResults.push({
              memory,
              score: similarity,
              source: 'semantic',
            });
          });
        }
      }

      // 3. 关系记忆召回(基于实体)
      if (!layers || layers.includes('relational')) {
        // 提取查询中的实体
        const queryEntities = this.extractQueryEntities(query);
        
        for (const entity of queryEntities) {
          const relResult = await this.relationalMemory.reasonWithNHops(entity, userId, 2);
          if (relResult.success && relResult.data) {
            // 基于推理强度评分
            relResult.data.forEach(({ entity, path, strength }) => {
              allResults.push({
                memory: {
                  id: `rel_${entity}`,
                  userId,
                  layer: 'relational',
                  content: `${entity} (通过 ${path.join(' -> ')} 关联)`,
                  timestamp: Date.now(),
                  importanceScore: strength,
                } as Memory,
                score: strength,
                source: 'relational',
              });
            });
          }
        }
      }

      // 4. 时序记忆召回(最近的记忆)
      if (!layers || layers.includes('temporal')) {
        const { timeRange } = context;
        if (timeRange) {
          const temporalResult = await this.temporalMemory.getMemoriesByTimeRange(
            userId,
            timeRange.start,
            timeRange.end
          );
          if (temporalResult.success && temporalResult.data) {
            temporalResult.data.forEach(memory => {
              allResults.push({
                memory,
                score: 0.6,
                source: 'temporal',
              });
            });
          }
        }
      }

      // 5. 融合排序(RRF)
      const reranked = rerankResults(allResults, {
        recency: 0.2,
        importance: 0.3,
        relevance: 0.5,
      });

      // 6. 过滤和多样化
      const filtered = filterLowQualityResults(reranked, 0.3, 1);

      const finalResults: MemoryRetrievalResult[] = filtered
        .slice(0, topK)
        .map(r => ({
          memory: r.memory,
          score: r.score,
          source: r.source,
          reason: this.generateReason(r.source, r.score),
        }));

      return { success: true, data: finalResults };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '检索记忆失败',
        errorCode: 'RETRIEVAL_FAILED',
      };
    }
  }

  // ==================== RAG 增强 ====================

  /**
   * RAG 增强(集成记忆和文档)
   */
  async enhanceWithRAG(input: RAGEnhancementInput): Promise<OperationResult<RAGEnhancementOutput>> {
    try {
      // 1. 检索相关文档
      const ragResult = await this.ragService.enhance(input);

      if (!ragResult.success) {
        return ragResult;
      }

      // 2. 检索相关记忆
      const memoryResult = await this.retrieveMemories({
        query: input.query,
        userId: 'default-user',
        projectId: input.projectId,
        topK: 5,
      });

      const relatedMemories = memoryResult.success && memoryResult.data
        ? memoryResult.data
        : [];

      return {
        success: true,
        data: {
          ...ragResult.data!,
          relatedMemories,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'RAG 增强失败',
        errorCode: 'RAG_FAILED',
      };
    }
  }

  // ==================== 主动推荐 ====================

  /**
   * 主动推荐相关记忆
   */
  async suggestRelatedMemories(input: {
    currentTopic: string;
    userId: string;
  }): Promise<OperationResult<MemoryRetrievalResult[]>> {
    try {
      const { currentTopic, userId } = input;

      // 从语义记忆中检索
      const suggestions = await this.retrieveMemories({
        query: currentTopic,
        userId,
        topK: 5,
        layers: ['semantic', 'relational'],
      });

      if (suggestions.success && suggestions.data) {
        // 添加推荐理由
        suggestions.data.forEach(result => {
          result.reason = `与当前话题"${currentTopic}"相关`;
        });
      }

      return suggestions;
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '推荐失败',
        errorCode: 'SUGGEST_FAILED',
      };
    }
  }

  // ==================== 工具方法 ====================

  /**
   * 提取查询中的实体
   */
  private extractQueryEntities(query: string): string[] {
    // 简单提取：引号中的内容和大写开头的词
    const entities: string[] = [];

    const quotedMatches = query.match(/"([^"]+)"|'([^']+)'|「([^」]+)」/g);
    if (quotedMatches) {
      quotedMatches.forEach(match => {
        const cleaned = match.replace(/["'「」]/g, '');
        entities.push(cleaned);
      });
    }

    const capitalizedMatches = query.match(/\b[A-Z][a-z]+\b/g);
    if (capitalizedMatches) {
      entities.push(...capitalizedMatches);
    }

    return [...new Set(entities)]; // 去重
  }

  /**
   * 生成推荐理由
   */
  private generateReason(source: string, score: number): string {
    const scorePercent = (score * 100).toFixed(0);

    const reasons: Record<string, string> = {
      working: `来自最近对话(相关度 ${scorePercent}%)`,
      semantic: `语义相似(相关度 ${scorePercent}%)`,
      relational: `通过知识图谱关联(强度 ${scorePercent}%)`,
      temporal: `历史记录(相关度 ${scorePercent}%)`,
    };

    return reasons[source] || `相关度 ${scorePercent}%`;
  }

  /**
   * 记忆精炼(定时任务)
   */
  async refineAllMemories(userId: string): Promise<OperationResult<{
    workingCleaned: number;
    semanticRefined: number;
  }>> {
    try {
      // 1. 清理过期的工作记忆
      const workingResult = await this.workingMemory.cleanupAll();
      const workingCleaned = workingResult.success ? workingResult.data!.deletedCount : 0;

      // 2. 精炼语义记忆
      const semanticResult = await this.semanticMemory.refineMemories(userId);
      const semanticRefined = semanticResult.success ? semanticResult.data!.deletedCount : 0;

      return {
        success: true,
        data: { workingCleaned, semanticRefined },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '精炼失败',
        errorCode: 'REFINE_FAILED',
      };
    }
  }
}

