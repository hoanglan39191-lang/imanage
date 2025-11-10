/**
 * SharingService - 资源共享服务
 * 
 * 负责项目、对话、文档等资源的共享管理
 */

import Database from 'better-sqlite3';
import {
  SharedResource,
  ShareResourceInput,
  ResourceType,
  Permission,
  Action,
} from '../types';
import { PermissionService } from './PermissionService';

export class SharingService {
  private db: Database.Database;
  private permissionService: PermissionService;

  constructor(db: Database.Database, permissionService: PermissionService) {
    this.db = db;
    this.permissionService = permissionService;
  }

  /**
   * 共享资源到团队
   */
  async shareResource(input: ShareResourceInput): Promise<SharedResource> {
    // 检查用户是否有共享权限
    await this.permissionService.requirePermission({
      userId: input.sharedBy,
      teamId: input.teamId,
      action: 'share',
    });

    // 检查资源是否已共享
    const existing = await this.getSharedResource(
      input.resourceType,
      input.resourceId,
      input.teamId
    );

    if (existing) {
      throw new Error('Resource is already shared with this team');
    }

    const id = this.generateId('share');
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO shared_resources (
        id, resource_type, resource_id, team_id, shared_by, permission, shared_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.resourceType,
      input.resourceId,
      input.teamId,
      input.sharedBy,
      input.permission || 'view',
      now,
      input.expiresAt || null
    );

    return this.getSharedResourceById(id);
  }

  /**
   * 取消共享
   */
  async unshareResource(
    resourceType: ResourceType,
    resourceId: string,
    teamId: string,
    userId: string
  ): Promise<void> {
    // 检查权限：只有共享者或管理员可以取消共享
    const resource = await this.getSharedResource(resourceType, resourceId, teamId);

    if (!resource) {
      throw new Error('Resource is not shared with this team');
    }
    
    if (!resource) return;

    const member = await this.permissionService['memberService'].getMemberByUserId(userId, teamId);

    if (resource.sharedBy !== userId && (!member || !['owner', 'admin'].includes(member.role))) {
      throw new Error('Permission denied: Only sharer or admin can unshare');
    }

    const stmt = this.db.prepare(`
      DELETE FROM shared_resources
      WHERE resource_type = ? AND resource_id = ? AND team_id = ?
    `);

    stmt.run(resourceType, resourceId, teamId);
  }

  /**
   * 获取团队的共享资源列表
   */
  async getSharedResources(
    teamId: string,
    resourceType?: ResourceType
  ): Promise<SharedResource[]> {
    let query = `
      SELECT * FROM shared_resources
      WHERE team_id = ?
    `;

    const params: any[] = [teamId];

    if (resourceType) {
      query += ` AND resource_type = ?`;
      params.push(resourceType);
    }

    query += ` ORDER BY shared_at DESC`;

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as any[];

    return rows.map(row => this.mapDatabaseToSharedResource(row));
  }

  /**
   * 获取资源的共享信息
   */
  async getResourceSharing(
    resourceType: ResourceType,
    resourceId: string
  ): Promise<SharedResource[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM shared_resources
      WHERE resource_type = ? AND resource_id = ?
      ORDER BY shared_at DESC
    `);

    const rows = stmt.all(resourceType, resourceId) as any[];
    return rows.map(row => this.mapDatabaseToSharedResource(row));
  }

  /**
   * 更新共享权限
   */
  async updateSharePermission(
    resourceType: ResourceType,
    resourceId: string,
    teamId: string,
    permission: Permission,
    userId: string
  ): Promise<SharedResource> {
    // 检查权限
    await this.permissionService.requirePermission({
      userId,
      teamId,
      action: 'manage',
    });

    const stmt = this.db.prepare(`
      UPDATE shared_resources
      SET permission = ?
      WHERE resource_type = ? AND resource_id = ? AND team_id = ?
    `);

    stmt.run(permission, resourceType, resourceId, teamId);

    const updated = await this.getSharedResource(resourceType, resourceId, teamId);
    if (!updated) {
      throw new Error('Failed to get updated shared resource');
    }
    return updated;
  }

  /**
   * 检查资源是否共享给团队
   */
  async isSharedWithTeam(
    resourceType: ResourceType,
    resourceId: string,
    teamId: string
  ): Promise<boolean> {
    const resource = await this.getSharedResource(resourceType, resourceId, teamId);
    return resource !== null;
  }

  /**
   * 检查用户是否可以访问共享资源
   */
  async canAccessSharedResource(
    userId: string,
    resourceType: ResourceType,
    resourceId: string,
    action: Action = 'view'
  ): Promise<boolean> {
    // 查找用户所在的团队中共享了该资源的团队
    const stmt = this.db.prepare(`
      SELECT sr.*, tm.user_id
      FROM shared_resources sr
      JOIN team_members tm ON sr.team_id = tm.team_id
      WHERE sr.resource_type = ?
        AND sr.resource_id = ?
        AND tm.user_id = ?
        AND tm.status = 'active'
    `);

    const rows = stmt.all(resourceType, resourceId, userId) as any[];

    if (rows.length === 0) {
      return false;
    }

    // 检查权限
    for (const row of rows) {
      const permission = row.permission as Permission;

      if (action === 'view') {
        return true; // view 和 edit 都允许查看
      }

      if (action === 'edit' && permission === 'edit') {
        return true;
      }
    }

    return false;
  }

  /**
   * 清理过期的共享
   */
  async cleanupExpiredShares(): Promise<number> {
    const stmt = this.db.prepare(`
      DELETE FROM shared_resources
      WHERE expires_at IS NOT NULL AND expires_at < ?
    `);

    const result = stmt.run(new Date().toISOString());
    return result.changes;
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 获取共享资源
   */
  private async getSharedResource(
    resourceType: ResourceType,
    resourceId: string,
    teamId: string
  ): Promise<SharedResource | null> {
    const stmt = this.db.prepare(`
      SELECT * FROM shared_resources
      WHERE resource_type = ? AND resource_id = ? AND team_id = ?
    `);

    const row = stmt.get(resourceType, resourceId, teamId) as any;
    return row ? this.mapDatabaseToSharedResource(row) : null;
  }

  /**
   * 根据 ID 获取共享资源
   */
  private async getSharedResourceById(id: string): Promise<SharedResource> {
    const stmt = this.db.prepare(`
      SELECT * FROM shared_resources WHERE id = ?
    `);

    const row = stmt.get(id) as any;

    if (!row) {
      throw new Error(`Shared resource not found: ${id}`);
    }

    return this.mapDatabaseToSharedResource(row);
  }

  /**
   * 数据库行映射
   */
  private mapDatabaseToSharedResource(row: any): SharedResource {
    return {
      id: row.id,
      resourceType: row.resource_type as ResourceType,
      resourceId: row.resource_id,
      teamId: row.team_id,
      sharedBy: row.shared_by,
      permission: row.permission as Permission,
      sharedAt: row.shared_at,
      expiresAt: row.expires_at || undefined,
    };
  }

  /**
   * 生成唯一 ID
   */
  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default SharingService;

