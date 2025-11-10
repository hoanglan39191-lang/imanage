/**
 * ActivityService - 活动日志服务
 * 
 * 记录和查询团队活动
 */

import Database from 'better-sqlite3';
import {
  Activity,
  CreateActivityInput,
  ActivityAction,
} from '../types';

export class ActivityService {
  private db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  /**
   * 记录活动
   */
  async logActivity(input: CreateActivityInput): Promise<Activity> {
    const id = this.generateId('activity');
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO team_activity (
        id, team_id, user_id, action, resource_type, resource_id, resource_name, details, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.teamId,
      input.userId,
      input.action,
      input.resourceType || null,
      input.resourceId || null,
      input.resourceName || null,
      input.details ? JSON.stringify(input.details) : null,
      now
    );

    return this.getActivity(id);
  }

  /**
   * 获取团队活动列表
   */
  async getTeamActivities(
    teamId: string,
    options?: {
      limit?: number;
      offset?: number;
      userId?: string;
      action?: ActivityAction;
    }
  ): Promise<Activity[]> {
    let query = `
      SELECT * FROM team_activity
      WHERE team_id = ?
    `;

    const params: any[] = [teamId];

    if (options?.userId) {
      query += ` AND user_id = ?`;
      params.push(options.userId);
    }

    if (options?.action) {
      query += ` AND action = ?`;
      params.push(options.action);
    }

    query += ` ORDER BY created_at DESC`;

    if (options?.limit) {
      query += ` LIMIT ?`;
      params.push(options.limit);

      if (options?.offset) {
        query += ` OFFSET ?`;
        params.push(options.offset);
      }
    }

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as any[];

    return rows.map(row => this.mapDatabaseToActivity(row));
  }

  /**
   * 获取用户活动列表
   */
  async getUserActivities(
    userId: string,
    options?: {
      limit?: number;
      teamId?: string;
    }
  ): Promise<Activity[]> {
    let query = `
      SELECT * FROM team_activity
      WHERE user_id = ?
    `;

    const params: any[] = [userId];

    if (options?.teamId) {
      query += ` AND team_id = ?`;
      params.push(options.teamId);
    }

    query += ` ORDER BY created_at DESC`;

    if (options?.limit) {
      query += ` LIMIT ?`;
      params.push(options.limit);
    }

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as any[];

    return rows.map(row => this.mapDatabaseToActivity(row));
  }

  /**
   * 获取单个活动
   */
  async getActivity(id: string): Promise<Activity> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_activity WHERE id = ?
    `);

    const row = stmt.get(id) as any;

    if (!row) {
      throw new Error(`Activity not found: ${id}`);
    }

    return this.mapDatabaseToActivity(row);
  }

  /**
   * 获取最近的活动
   */
  async getRecentActivities(teamId: string, hours: number = 24): Promise<Activity[]> {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

    const stmt = this.db.prepare(`
      SELECT * FROM team_activity
      WHERE team_id = ? AND created_at >= ?
      ORDER BY created_at DESC
    `);

    const rows = stmt.all(teamId, since) as any[];
    return rows.map(row => this.mapDatabaseToActivity(row));
  }

  /**
   * 获取活动统计
   */
  async getActivityStats(teamId: string, days: number = 30): Promise<{
    totalActivities: number;
    byAction: Record<string, number>;
    byUser: Record<string, number>;
    mostActiveDay: { date: string; count: number } | null;
  }> {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    // 总活动数
    const totalStmt = this.db.prepare(`
      SELECT COUNT(*) as count
      FROM team_activity
      WHERE team_id = ? AND created_at >= ?
    `);
    const totalRow = totalStmt.get(teamId, since) as { count: number };

    // 按操作类型统计
    const byActionStmt = this.db.prepare(`
      SELECT action, COUNT(*) as count
      FROM team_activity
      WHERE team_id = ? AND created_at >= ?
      GROUP BY action
    `);
    const byActionRows = byActionStmt.all(teamId, since) as Array<{ action: string; count: number }>;
    const byAction: Record<string, number> = {};
    byActionRows.forEach(row => {
      byAction[row.action] = row.count;
    });

    // 按用户统计
    const byUserStmt = this.db.prepare(`
      SELECT user_id, COUNT(*) as count
      FROM team_activity
      WHERE team_id = ? AND created_at >= ?
      GROUP BY user_id
    `);
    const byUserRows = byUserStmt.all(teamId, since) as Array<{ user_id: string; count: number }>;
    const byUser: Record<string, number> = {};
    byUserRows.forEach(row => {
      byUser[row.user_id] = row.count;
    });

    // 最活跃的一天
    const mostActiveDayStmt = this.db.prepare(`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM team_activity
      WHERE team_id = ? AND created_at >= ?
      GROUP BY DATE(created_at)
      ORDER BY count DESC
      LIMIT 1
    `);
    const mostActiveDayRow = mostActiveDayStmt.get(teamId, since) as { date: string; count: number } | undefined;

    return {
      totalActivities: totalRow.count,
      byAction,
      byUser,
      mostActiveDay: mostActiveDayRow || null,
    };
  }

  /**
   * 删除旧活动（清理）
   */
  async cleanupOldActivities(teamId: string, daysToKeep: number = 90): Promise<number> {
    const cutoff = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000).toISOString();

    const stmt = this.db.prepare(`
      DELETE FROM team_activity
      WHERE team_id = ? AND created_at < ?
    `);

    const result = stmt.run(teamId, cutoff);
    return result.changes;
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 数据库行映射
   */
  private mapDatabaseToActivity(row: any): Activity {
    return {
      id: row.id,
      teamId: row.team_id,
      userId: row.user_id,
      action: row.action as ActivityAction,
      resourceType: row.resource_type || undefined,
      resourceId: row.resource_id || undefined,
      resourceName: row.resource_name || undefined,
      details: row.details ? JSON.parse(row.details) : undefined,
      createdAt: row.created_at,
    };
  }

  /**
   * 生成唯一 ID
   */
  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default ActivityService;

