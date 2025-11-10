/**
 * WorkingMemoryService - 工作记忆服务
 * 
 * 第一层记忆：工作记忆(Working Memory)
 * 
 * 特点：
 * - 短期存储，最近10轮对话
 * - 自动 TTL 过期清理
 * - 基于时间的召回
 * - 快速访问
 * 
 * 使用场景：
 * - 当前对话上下文
 * - 最近的用户偏好
 * - 临时会话数据
 */

import Database from 'better-sqlite3';
import type {
  Memory,
  CreateMemoryInput,
  OperationResult,
} from '@/features/memory/types';
import {
  createMemory,
  serializeMemory,
  isMemoryExpired,
  WORKING_MEMORY_DEFAULT_TTL,
} from '@/features/projects/models/Memory';

export class WorkingMemoryService {
  private db: Database.Database;
  
  // 配置
  private readonly MAX_WORKING_MEMORIES = 10; // 最多保留10条工作记忆
  private readonly DEFAULT_TTL = WORKING_MEMORY_DEFAULT_TTL; // 1小时

  constructor(db: Database.Database) {
    this.db = db;
  }

  // ==================== 存储记忆 ====================

  /**
   * 存储工作记忆
   */
  async storeMemory(input: Omit<CreateMemoryInput, 'layer'>): Promise<OperationResult<Memory>> {
    try {
      // 创建工作记忆
      const memory = createMemory({
        ...input,
        layer: 'working',
        ttl: input.ttl || this.DEFAULT_TTL,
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

      // 清理旧的工作记忆
      await this.cleanup(input.userId, input.conversationId);

      return { success: true, data: memory };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '存储工作记忆失败',
        errorCode: 'STORE_FAILED',
      };
    }
  }

  // ==================== 检索记忆 ====================

  /**
   * 获取最近的工作记忆
   */
  async getRecentMemories(
    userId: string,
    conversationId?: string,
    limit: number = 10
  ): Promise<OperationResult<Memory[]>> {
    try {
      let sql = `
        SELECT * FROM memories
        WHERE layer = 'working' AND user_id = ?
      `;
      const params: any[] = [userId];

      if (conversationId) {
        sql += ' AND conversation_id = ?';
        params.push(conversationId);
      }

      sql += ' ORDER BY timestamp DESC LIMIT ?';
      params.push(limit);

      const stmt = this.db.prepare(sql);
      const rows = stmt.all(...params);

      // 过滤过期的记忆
      const memories = rows
        .map(row => deserializeMemory(row))
        .filter(memory => !isMemoryExpired(memory));

      return { success: true, data: memories };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取工作记忆失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  /**
   * 获取对话的工作记忆上下文
   */
  async getConversationContext(
    conversationId: string,
    limit: number = 5
  ): Promise<OperationResult<string>> {
    try {
      const result = await this.getRecentMemories('default-user', conversationId, limit);
      
      if (!result.success || !result.data) {
        return result as any;
      }

      // 构建上下文字符串
      const context = result.data
        .reverse() // 按时间正序
        .map(memory => memory.content)
        .join('\n\n');

      return { success: true, data: context };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取上下文失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  // ==================== 清理过期记忆 ====================

  /**
   * 清理过期的工作记忆
   */
  async cleanup(userId: string, conversationId?: string): Promise<OperationResult<{ deletedCount: number }>> {
    try {
      const now = Date.now();

      // 1. 删除过期的记忆(基于 TTL)
      let sql = `
        DELETE FROM memories
        WHERE layer = 'working'
        AND user_id = ?
        AND (timestamp + ttl) < ?
      `;
      const params: any[] = [userId, now];

      if (conversationId) {
        sql += ' AND conversation_id = ?';
        params.push(conversationId);
      }

      const deleteExpiredStmt = this.db.prepare(sql);
      const expiredResult = deleteExpiredStmt.run(...params);
      let deletedCount = expiredResult.changes;

      // 2. 如果超过最大数量，删除最旧的
      let countSql = `
        SELECT COUNT(*) as count FROM memories
        WHERE layer = 'working' AND user_id = ?
      `;
      const countParams: any[] = [userId];

      if (conversationId) {
        countSql += ' AND conversation_id = ?';
        countParams.push(conversationId);
      }

      const countStmt = this.db.prepare(countSql);
      const { count } = countStmt.get(...countParams) as { count: number };

      if (count > this.MAX_WORKING_MEMORIES) {
        const excess = count - this.MAX_WORKING_MEMORIES;
        
        let deleteSql = `
          DELETE FROM memories
          WHERE id IN (
            SELECT id FROM memories
            WHERE layer = 'working' AND user_id = ?
        `;
        const deleteParams: any[] = [userId];

        if (conversationId) {
          deleteSql += ' AND conversation_id = ?';
          deleteParams.push(conversationId);
        }

        deleteSql += ` 
            ORDER BY timestamp ASC
            LIMIT ?
          )
        `;
        deleteParams.push(excess);

        const deleteOldStmt = this.db.prepare(deleteSql);
        const oldResult = deleteOldStmt.run(...deleteParams);
        deletedCount += oldResult.changes;
      }

      return { success: true, data: { deletedCount } };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '清理失败',
        errorCode: 'CLEANUP_FAILED',
      };
    }
  }

  /**
   * 清理所有过期的工作记忆(定时任务)
   */
  async cleanupAll(): Promise<OperationResult<{ deletedCount: number }>> {
    try {
      const now = Date.now();
      
      const stmt = this.db.prepare(`
        DELETE FROM memories
        WHERE layer = 'working'
        AND (timestamp + ttl) < ?
      `);

      const result = stmt.run(now);

      return {
        success: true,
        data: { deletedCount: result.changes },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '清理失败',
        errorCode: 'CLEANUP_FAILED',
      };
    }
  }

  // ==================== 统计信息 ====================

  /**
   * 获取工作记忆统计
   */
  async getStats(userId: string): Promise<OperationResult<{
    total: number;
    expired: number;
    byConversation: Record<string, number>;
  }>> {
    try {
      const now = Date.now();

      // 总数
      const totalStmt = this.db.prepare(`
        SELECT COUNT(*) as count FROM memories
        WHERE layer = 'working' AND user_id = ?
      `);
      const { count: total } = totalStmt.get(userId) as { count: number };

      // 过期数
      const expiredStmt = this.db.prepare(`
        SELECT COUNT(*) as count FROM memories
        WHERE layer = 'working' AND user_id = ?
        AND (timestamp + ttl) < ?
      `);
      const { count: expired } = expiredStmt.get(userId, now) as { count: number };

      // 按对话分组
      const byConvStmt = this.db.prepare(`
        SELECT conversation_id, COUNT(*) as count
        FROM memories
        WHERE layer = 'working' AND user_id = ?
        GROUP BY conversation_id
      `);
      const rows = byConvStmt.all(userId) as Array<{
        conversation_id: string;
        count: number;
      }>;

      const byConversation: Record<string, number> = {};
      rows.forEach(row => {
        if (row.conversation_id) {
          byConversation[row.conversation_id] = row.count;
        }
      });

      return {
        success: true,
        data: { total, expired, byConversation },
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

