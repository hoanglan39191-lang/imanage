/**
 * SemanticMemoryService - 语义记忆服务
 * 
 * 第二层记忆：语义记忆(Semantic Memory)
 * 
 * 特点：
 * - 长期存储
 * - 基于向量的语义检索
 * - 相似度搜索
 * - 自动去重
 * 
 * 使用场景：
 * - 重要信息长期保存
 * - 基于意图的检索
 * - 跨对话的知识检索
 */

import Database from 'better-sqlite3';
import { EmbeddingService } from './EmbeddingService';
import { cosineSimilarity, topKSimilar } from '@/utils/memory/vector-utils';
import type {
  Memory,
  CreateMemoryInput,
  OperationResult,
} from '@/features/memory/types';
import {
  createMemory,
  serializeMemory,
} from '@/features/projects/models/Memory';

export class SemanticMemoryService {
  private db: Database.Database;
  private embeddingService: EmbeddingService;
  
  // 配置
  private readonly SIMILARITY_THRESHOLD = 0.8; // 去重阈值
  private readonly MIN_IMPORTANCE_SCORE = 0.6; // 最小重要性分数

  constructor(db: Database.Database, embeddingService: EmbeddingService) {
    this.db = db;
    this.embeddingService = embeddingService;
  }

  // ==================== 存储记忆 ====================

  /**
   * 存储语义记忆
   */
  async storeMemory(input: Omit<CreateMemoryInput, 'layer'>): Promise<OperationResult<Memory>> {
    try {
      // 生成向量
      const embeddingVector = await this.embeddingService.embed(input.content);

      // 检查是否重复
      const duplicate = await this.findDuplicate(input.userId, embeddingVector);
      if (duplicate) {
        return {
          success: false,
          error: '相似记忆已存在',
          errorCode: 'DUPLICATE_MEMORY',
          data: duplicate,
        };
      }

      // 创建语义记忆
      const memory = createMemory({
        ...input,
        layer: 'semantic',
        embeddingVector,
      });

      // 保存到数据库
      const serialized = serializeMemory(memory);
      const stmt = this.db.prepare(`
        INSERT INTO memories (
          id, user_id, conversation_id, project_id, layer,
          content, embedding_vector, entities, timestamp,
          importance_score, metadata, ttl
        ) VALUES (
          @id, @user_id, @conversation_id, @project_id, @layer,
          @content, @embedding_vector, @entities, @timestamp,
          @importance_score, @metadata, @ttl
        )
      `);

      stmt.run(serialized);

      return { success: true, data: memory };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '存储语义记忆失败',
        errorCode: 'STORE_FAILED',
      };
    }
  }

  // ==================== 检索记忆 ====================

  /**
   * 语义搜索记忆
   */
  async searchMemories(
    query: string,
    userId: string,
    options: {
      projectId?: string;
      topK?: number;
      threshold?: number;
    } = {}
  ): Promise<OperationResult<Array<{ memory: Memory; similarity: number }>>> {
    try {
      const { projectId, topK = 10, threshold = 0.5 } = options;

      // 生成查询向量
      const queryVector = await this.embeddingService.embed(query);

      // 获取所有语义记忆
      let sql = `
        SELECT * FROM memories
        WHERE layer = 'semantic' AND user_id = ?
      `;
      const params: any[] = [userId];

      if (projectId) {
        sql += ' AND project_id = ?';
        params.push(projectId);
      }

      const stmt = this.db.prepare(sql);
      const rows = stmt.all(...params);

      const memories = rows.map(row => deserializeMemory(row));

      // 计算相似度
      const vectors = memories
        .filter(m => m.embeddingVector)
        .map(m => ({
          id: m.id,
          vector: m.embeddingVector!,
          metadata: m,
        }));

      const results = topKSimilar(queryVector, vectors, topK, threshold);

      const searchResults = results.map(r => ({
        memory: r.metadata as Memory,
        similarity: r.similarity,
      }));

      return { success: true, data: searchResults };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '搜索失败',
        errorCode: 'SEARCH_FAILED',
      };
    }
  }

  /**
   * 获取相似记忆
   */
  async getSimilarMemories(
    memory: Memory,
    limit: number = 5
  ): Promise<OperationResult<Array<{ memory: Memory; similarity: number }>>> {
    try {
      if (!memory.embeddingVector) {
        return { success: false, error: '记忆没有向量', errorCode: 'NO_VECTOR' };
      }

      const stmt = this.db.prepare(`
        SELECT * FROM memories
        WHERE layer = 'semantic' 
        AND user_id = ?
        AND id != ?
      `);

      const rows = stmt.all(memory.userId, memory.id);
      const memories = rows.map(row => deserializeMemory(row));

      const vectors = memories
        .filter(m => m.embeddingVector)
        .map(m => ({
          id: m.id,
          vector: m.embeddingVector!,
          metadata: m,
        }));

      const results = topKSimilar(memory.embeddingVector, vectors, limit, 0.5);

      const similar = results.map(r => ({
        memory: r.metadata as Memory,
        similarity: r.similarity,
      }));

      return { success: true, data: similar };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取相似记忆失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  // ==================== 去重和精炼 ====================

  /**
   * 查找重复记忆
   */
  private async findDuplicate(
    userId: string,
    embeddingVector: number[]
  ): Promise<Memory | null> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM memories
        WHERE layer = 'semantic' AND user_id = ?
      `);

      const rows = stmt.all(userId);
      const memories = rows.map(row => deserializeMemory(row));

      for (const memory of memories) {
        if (memory.embeddingVector) {
          const similarity = cosineSimilarity(embeddingVector, memory.embeddingVector);
          if (similarity >= this.SIMILARITY_THRESHOLD) {
            return memory;
          }
        }
      }

      return null;
    } catch (error) {
      console.error('查找重复记忆失败:', error);
      return null;
    }
  }

  /**
   * 精炼记忆(删除低质量和重复记忆)
   */
  async refineMemories(userId: string): Promise<OperationResult<{
    deletedCount: number;
    mergedCount: number;
  }>> {
    try {
      let deletedCount = 0;
      let mergedCount = 0;

      // 1. 删除低重要性的记忆
      const deleteLowStmt = this.db.prepare(`
        DELETE FROM memories
        WHERE layer = 'semantic'
        AND user_id = ?
        AND importance_score < ?
      `);

      const lowResult = deleteLowStmt.run(userId, this.MIN_IMPORTANCE_SCORE);
      deletedCount += lowResult.changes;

      // 2. 查找并合并重复记忆
      // TODO: 实现更复杂的合并逻辑

      return {
        success: true,
        data: { deletedCount, mergedCount },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '精炼记忆失败',
        errorCode: 'REFINE_FAILED',
      };
    }
  }

  // ==================== 统计信息 ====================

  /**
   * 获取语义记忆统计
   */
  async getStats(userId: string): Promise<OperationResult<{
    total: number;
    withVectors: number;
    averageImportance: number;
  }>> {
    try {
      const stmt = this.db.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN embedding_vector IS NOT NULL THEN 1 ELSE 0 END) as with_vectors,
          AVG(importance_score) as avg_importance
        FROM memories
        WHERE layer = 'semantic' AND user_id = ?
      `);

      const stats = stmt.get(userId) as {
        total: number;
        with_vectors: number;
        avg_importance: number;
      };

      return {
        success: true,
        data: {
          total: stats.total,
          withVectors: stats.with_vectors,
          averageImportance: stats.avg_importance || 0,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取统计失败',
        errorCode: 'STATS_FAILED',
      };
    }
  }
}

