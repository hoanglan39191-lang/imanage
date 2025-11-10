/**
 * TeamService - 团队管理服务
 * 
 * 负责团队的 CRUD 操作和基础管理功能
 */

import Database from 'better-sqlite3';
import {
  Team,
  CreateTeamInput,
  UpdateTeamInput,
  TeamSettings,
  DatabaseTeam,
  TeamResponse,
} from '../types';

export class TeamService {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.initializeDatabase();
  }

  /**
   * 初始化数据库
   */
  private initializeDatabase(): void {
    // 读取并执行 schema.sql
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    this.db.exec(schema);
    
    console.log('✅ Teams database initialized');
  }

  /**
   * 创建团队
   */
  async createTeam(input: CreateTeamInput, ownerId: string): Promise<Team> {
    const id = this.generateId('team');
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO teams (id, name, description, logo, owner_id, settings, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.name,
      input.description || null,
      input.logo || '👥',
      ownerId,
      input.settings ? JSON.stringify(input.settings) : null,
      now,
      now
    );

    // 自动添加创建者为 owner 成员
    await this.addOwnerAsMember(id, ownerId);

    return this.getTeam(id);
  }

  /**
   * 获取团队列表
   */
  async getTeams(userId: string): Promise<Team[]> {
    const stmt = this.db.prepare(`
      SELECT DISTINCT t.*
      FROM teams t
      LEFT JOIN team_members tm ON t.id = tm.team_id
      WHERE t.deleted_at IS NULL
        AND (t.owner_id = ? OR tm.user_id = ?)
      ORDER BY t.updated_at DESC
    `);

    const rows = stmt.all(userId, userId) as DatabaseTeam[];
    return rows.map(row => this.mapDatabaseToTeam(row));
  }

  /**
   * 获取团队详情
   */
  async getTeam(id: string): Promise<Team> {
    const stmt = this.db.prepare(`
      SELECT * FROM teams WHERE id = ? AND deleted_at IS NULL
    `);

    const row = stmt.get(id) as DatabaseTeam | undefined;
    
    if (!row) {
      throw new Error(`Team not found: ${id}`);
    }

    return this.mapDatabaseToTeam(row);
  }

  /**
   * 更新团队
   */
  async updateTeam(id: string, input: UpdateTeamInput, userId: string): Promise<Team> {
    // 检查权限
    await this.checkPermission(userId, id, 'edit');

    const fields: string[] = [];
    const values: any[] = [];

    if (input.name !== undefined) {
      fields.push('name = ?');
      values.push(input.name);
    }

    if (input.description !== undefined) {
      fields.push('description = ?');
      values.push(input.description);
    }

    if (input.logo !== undefined) {
      fields.push('logo = ?');
      values.push(input.logo);
    }

    if (input.settings !== undefined) {
      fields.push('settings = ?');
      values.push(JSON.stringify(input.settings));
    }

    fields.push('updated_at = ?');
    values.push(new Date().toISOString());

    values.push(id);

    if (fields.length === 0) {
      return this.getTeam(id);
    }

    const stmt = this.db.prepare(`
      UPDATE teams 
      SET ${fields.join(', ')}
      WHERE id = ? AND deleted_at IS NULL
    `);

    stmt.run(...values);

    return this.getTeam(id);
  }

  /**
   * 删除团队（软删除）
   */
  async deleteTeam(id: string, userId: string): Promise<void> {
    // 只有 owner 可以删除团队
    const team = await this.getTeam(id);
    
    if (team.ownerId !== userId) {
      throw new Error('Only owner can delete team');
    }

    const stmt = this.db.prepare(`
      UPDATE teams 
      SET deleted_at = ?
      WHERE id = ?
    `);

    stmt.run(new Date().toISOString(), id);
  }

  /**
   * 获取团队统计信息
   */
  async getTeamStats(teamId: string): Promise<{
    memberCount: number;
    sharedResourcesCount: number;
    lastActivityAt: string | null;
  }> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_stats WHERE team_id = ?
    `);

    const row = stmt.get(teamId) as any;
    
    if (!row) {
      return {
        memberCount: 0,
        sharedResourcesCount: 0,
        lastActivityAt: null,
      };
    }

    return {
      memberCount: row.member_count || 0,
      sharedResourcesCount: row.shared_resources_count || 0,
      lastActivityAt: row.last_activity_at || null,
    };
  }

  /**
   * 检查用户是否是团队成员
   */
  async isMember(userId: string, teamId: string): Promise<boolean> {
    const stmt = this.db.prepare(`
      SELECT COUNT(*) as count
      FROM team_members
      WHERE team_id = ? AND user_id = ? AND status = 'active'
    `);

    const row = stmt.get(teamId, userId) as { count: number };
    return row.count > 0;
  }

  /**
   * 获取用户在团队中的角色
   */
  async getUserRole(userId: string, teamId: string): Promise<TeamRole | null> {
    const stmt = this.db.prepare(`
      SELECT role
      FROM team_members
      WHERE team_id = ? AND user_id = ? AND status = 'active'
    `);

    const row = stmt.get(teamId, userId) as { role: string } | undefined;
    return row ? (row.role as TeamRole) : null;
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 将创建者添加为 owner 成员
   */
  private async addOwnerAsMember(teamId: string, userId: string): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO team_members (id, team_id, user_id, email, role, status, joined_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      this.generateId('member'),
      teamId,
      userId,
      '', // email 暂时为空，后续可以从用户表获取
      'owner',
      'active',
      new Date().toISOString()
    );
  }

  /**
   * 检查用户权限
   */
  private async checkPermission(
    userId: string,
    teamId: string,
    action: 'view' | 'edit' | 'delete' | 'manage'
  ): Promise<void> {
    const role = await this.getUserRole(userId, teamId);

    if (!role) {
      throw new Error('User is not a member of this team');
    }

    // 权限规则
    const permissions = {
      owner: ['view', 'edit', 'delete', 'manage'],
      admin: ['view', 'edit', 'manage'],
      member: ['view', 'edit'],
      guest: ['view'],
    };

    const allowedActions = permissions[role];

    if (!allowedActions.includes(action)) {
      throw new Error(`Permission denied: ${role} cannot ${action}`);
    }
  }

  /**
   * 数据库行映射到 Team 对象
   */
  private mapDatabaseToTeam(row: DatabaseTeam): Team {
    return {
      id: row.id,
      name: row.name,
      description: row.description || undefined,
      logo: row.logo || undefined,
      ownerId: row.owner_id,
      settings: row.settings ? JSON.parse(row.settings) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at || undefined,
    };
  }

  /**
   * 生成唯一 ID
   */
  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 关闭数据库连接
   */
  close(): void {
    this.db.close();
  }
}

export default TeamService;

