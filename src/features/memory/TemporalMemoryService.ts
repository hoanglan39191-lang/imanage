/**
 * TemporalMemoryService - 时序记忆服务
 * 
 * 第四层记忆：时序记忆(Temporal Memory)
 * 
 * 特点：
 * - 时间序列存储
 * - 时间旅行查询
 * - 演化追踪
 * - 趋势分析
 * 
 * 使用场景：
 * - 查看历史状态
 * - 追踪变化趋势
 * - 时间点回溯
 */

import Database from 'better-sqlite3';
import type {
  Memory,
  CreateMemoryInput,
  TimeTravelQueryInput,
  TimeTravelQueryResult,
  OperationResult,
} from '@/features/memory/types';
import {
  createMemory,
  serializeMemory,
} from '@/features/projects/models/Memory';

export class TemporalMemoryService {
  private db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  // ==================== 存储记忆 ====================

  /**
   * 存储时序记忆
   */
  async storeMemory(input: Omit<CreateMemoryInput, 'layer'>): Promise<OperationResult<Memory>> {
    try {
      const memory = createMemory({
        ...input,
        layer: 'temporal',
      });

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
        error: error.message || '存储时序记忆失败',
        errorCode: 'STORE_FAILED',
      };
    }
  }

  // ==================== 时间查询 ====================

  /**
   * 时间范围查询
   */
  async getMemoriesByTimeRange(
    userId: string,
    startTime: number,
    endTime: number
  ): Promise<OperationResult<Memory[]>> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM memories
        WHERE layer = 'temporal'
        AND user_id = ?
        AND timestamp >= ?
        AND timestamp <= ?
        ORDER BY timestamp ASC
      `);

      const rows = stmt.all(userId, startTime, endTime);
      const memories = rows.map(row => deserializeMemory(row));

      return { success: true, data: memories };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '查询失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  /**
   * 时间旅行查询：查看某个实体在特定时间点的状态
   */
  async timeTravelQuery(
    input: TimeTravelQueryInput
  ): Promise<OperationResult<TimeTravelQueryResult>> {
    try {
      const { entity, timestamp, userId } = input;

      // 查找该时间点之前的所有相关记忆
      const stmt = this.db.prepare(`
        SELECT * FROM memories
        WHERE layer = 'temporal'
        AND user_id = ?
        AND timestamp <= ?
        AND (
          content LIKE ? OR
          entities LIKE ?
        )
        ORDER BY timestamp DESC
        LIMIT 10
      `);

      const entityPattern = `%${entity}%`;
      const rows = stmt.all(userId, timestamp, entityPattern, entityPattern);
      const memories = rows.map(row => deserializeMemory(row));

      // 构建状态描述
      let state = '未知状态';
      if (memories.length > 0) {
        const latestMemory = memories[0];
        state = latestMemory.content;
      }

      // 查找相关关系
      const relStmt = this.db.prepare(`
        SELECT * FROM entity_relations
        WHERE user_id = ?
        AND created_at <= ?
        AND (source_entity = ? OR target_entity = ?)
        ORDER BY created_at DESC
      `);

      const relRows = relStmt.all(
        userId,
        new Date(timestamp).toISOString(),
        entity,
        entity
      );

      const relations = relRows.map(row => this.deserializeRelation(row));

      return {
        success: true,
        data: {
          time: new Date(timestamp),
          state,
          memories,
          relations,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '时间旅行查询失败',
        errorCode: 'TIME_TRAVEL_FAILED',
      };
    }
  }

  /**
   * 追踪实体演化
   */
  async trackEntityEvolution(
    entity: string,
    userId: string
  ): Promise<OperationResult<Array<{ timestamp: number; content: string; importance: number }>>> {
    try {
      const stmt = this.db.prepare(`
        SELECT timestamp, content, importance_score
        FROM memories
        WHERE layer = 'temporal'
        AND user_id = ?
        AND (content LIKE ? OR entities LIKE ?)
        ORDER BY timestamp ASC
      `);

      const entityPattern = `%${entity}%`;
      const rows = stmt.all(userId, entityPattern, entityPattern) as Array<{
        timestamp: number;
        content: string;
        importance_score: number;
      }>;

      const evolution = rows.map(row => ({
        timestamp: row.timestamp,
        content: row.content,
        importance: row.importance_score,
      }));

      return { success: true, data: evolution };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '追踪演化失败',
        errorCode: 'EVOLUTION_FAILED',
      };
    }
  }

  // ==================== 统计分析 ====================

  /**
   * 获取时间线统计
   */
  async getTimelineStats(
    userId: string,
    granularity: 'hour' | 'day' | 'week' | 'month' = 'day'
  ): Promise<OperationResult<Array<{ period: string; count: number }>>> {
    try {
      // 根据粒度确定时间格式
      const timeFormat: Record<typeof granularity, string> = {
        hour: '%Y-%m-%d %H:00',
        day: '%Y-%m-%d',
        week: '%Y-W%W',
        month: '%Y-%m',
      };

      const stmt = this.db.prepare(`
        SELECT 
          strftime('${timeFormat[granularity]}', datetime(timestamp/1000, 'unixepoch')) as period,
          COUNT(*) as count
        FROM memories
        WHERE layer = 'temporal' AND user_id = ?
        GROUP BY period
        ORDER BY period ASC
      `);

      const rows = stmt.all(userId) as Array<{ period: string; count: number }>;

      return { success: true, data: rows };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取统计失败',
        errorCode: 'STATS_FAILED',
      };
    }
  }

  /**
   * 获取统计信息
   */
  async getStats(userId: string): Promise<OperationResult<{
    total: number;
    oldest: number | null;
    newest: number | null;
    averageImportance: number;
  }>> {
    try {
      const stmt = this.db.prepare(`
        SELECT 
          COUNT(*) as total,
          MIN(timestamp) as oldest,
          MAX(timestamp) as newest,
          AVG(importance_score) as avg_importance
        FROM memories
        WHERE layer = 'temporal' AND user_id = ?
      `);

      const stats = stmt.get(userId) as {
        total: number;
        oldest: number | null;
        newest: number | null;
        avg_importance: number;
      };

      return {
        success: true,
        data: {
          total: stats.total,
          oldest: stats.oldest,
          newest: stats.newest,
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

  // ==================== 工具方法 ====================

  /**
   * 反序列化实体关系
   */
  private deserializeRelation(row: any): any {
    return {
      id: row.id,
      userId: row.user_id,
      sourceEntity: row.source_entity,
      targetEntity: row.target_entity,
      relationType: row.relation_type,
      strength: row.strength,
      sourceConversation: row.source_conversation,
      sourceMemoryId: row.source_memory_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
    };
  }
}

