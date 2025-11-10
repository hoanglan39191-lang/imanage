/**
 * MemberService - 团队成员管理服务
 * 
 * 负责团队成员的增删改查和角色管理
 */

import Database from 'better-sqlite3';
import {
  TeamMember,
  AddMemberInput,
  UpdateMemberRoleInput,
  TeamRole,
  DatabaseTeamMember,
} from '../types';

export class MemberService {
  private db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  /**
   * 添加成员
   */
  async addMember(input: AddMemberInput): Promise<TeamMember> {
    const id = this.generateId('member');
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO team_members (id, team_id, user_id, email, role, status, joined_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.teamId,
      input.userId,
      input.email,
      input.role,
      'active',
      now
    );

    return this.getMember(id);
  }

  /**
   * 获取成员列表
   */
  async getMembers(teamId: string): Promise<TeamMember[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_members
      WHERE team_id = ? AND status = 'active'
      ORDER BY 
        CASE role
          WHEN 'owner' THEN 1
          WHEN 'admin' THEN 2
          WHEN 'member' THEN 3
          WHEN 'guest' THEN 4
        END,
        joined_at ASC
    `);

    const rows = stmt.all(teamId) as DatabaseTeamMember[];
    return rows.map(row => this.mapDatabaseToMember(row));
  }

  /**
   * 获取单个成员
   */
  async getMember(id: string): Promise<TeamMember> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_members WHERE id = ?
    `);

    const row = stmt.get(id) as DatabaseTeamMember | undefined;
    
    if (!row) {
      throw new Error(`Member not found: ${id}`);
    }

    return this.mapDatabaseToMember(row);
  }

  /**
   * 根据 userId 和 teamId 获取成员
   */
  async getMemberByUserId(userId: string, teamId: string): Promise<TeamMember | null> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_members
      WHERE team_id = ? AND user_id = ? AND status = 'active'
    `);

    const row = stmt.get(teamId, userId) as DatabaseTeamMember | undefined;
    
    if (!row) return null;
    return this.mapDatabaseToMember(row);
  }

  /**
   * 更新成员角色
   */
  async updateMemberRole(input: UpdateMemberRoleInput, requesterId: string): Promise<TeamMember> {
    // 检查权限：只有 owner 和 admin 可以修改角色
    const requesterMember = await this.getMemberByUserId(requesterId, input.teamId);
    
    if (!requesterMember || !['owner', 'admin'].includes(requesterMember.role)) {
      throw new Error('Permission denied: Only owner and admin can update roles');
    }

    // 不能修改 owner 的角色
    const targetMember = await this.getMemberByUserId(input.userId, input.teamId);
    
    if (targetMember?.role === 'owner' && requesterMember.role !== 'owner') {
      throw new Error('Permission denied: Only owner can modify owner role');
    }

    const stmt = this.db.prepare(`
      UPDATE team_members
      SET role = ?
      WHERE team_id = ? AND user_id = ?
    `);

    stmt.run(input.role, input.teamId, input.userId);

    const updatedMember = await this.getMemberByUserId(input.userId, input.teamId);
    if (!updatedMember) {
      throw new Error('Failed to get updated member');
    }
    return updatedMember;
  }

  /**
   * 移除成员
   */
  async removeMember(teamId: string, userId: string, requesterId: string): Promise<void> {
    // 检查权限
    const requesterMember = await this.getMemberByUserId(requesterId, teamId);
    
    if (!requesterMember || !['owner', 'admin'].includes(requesterMember.role)) {
      throw new Error('Permission denied: Only owner and admin can remove members');
    }

    // 不能移除 owner
    const targetMember = await this.getMemberByUserId(userId, teamId);
    
    if (targetMember?.role === 'owner') {
      throw new Error('Cannot remove team owner');
    }

    // 软删除：设置状态为 inactive
    const stmt = this.db.prepare(`
      UPDATE team_members
      SET status = 'inactive'
      WHERE team_id = ? AND user_id = ?
    `);

    stmt.run(teamId, userId);
  }

  /**
   * 成员离开团队(自己退出)
   */
  async leaveTeam(teamId: string, userId: string): Promise<void> {
    const member = await this.getMemberByUserId(userId, teamId);
    
    // owner 不能离开团队，必须先转移所有权
    if (member?.role === 'owner') {
      throw new Error('Owner must transfer ownership before leaving team');
    }

    const stmt = this.db.prepare(`
      UPDATE team_members
      SET status = 'inactive'
      WHERE team_id = ? AND user_id = ?
    `);

    stmt.run(teamId, userId);
  }

  /**
   * 转移所有权
   */
  async transferOwnership(teamId: string, newOwnerId: string, currentOwnerId: string): Promise<void> {
    // 验证当前用户是 owner
    const currentMember = await this.getMemberByUserId(currentOwnerId, teamId);
    
    if (currentMember?.role !== 'owner') {
      throw new Error('Only current owner can transfer ownership');
    }

    // 验证新 owner 是团队成员
    const newMember = await this.getMemberByUserId(newOwnerId, teamId);
    
    if (!newMember) {
      throw new Error('New owner must be a team member');
    }

    // 开始事务
    const updateCurrentOwner = this.db.prepare(`
      UPDATE team_members
      SET role = 'admin'
      WHERE team_id = ? AND user_id = ?
    `);

    const updateNewOwner = this.db.prepare(`
      UPDATE team_members
      SET role = 'owner'
      WHERE team_id = ? AND user_id = ?
    `);

    const updateTeamOwner = this.db.prepare(`
      UPDATE teams
      SET owner_id = ?
      WHERE id = ?
    `);

    // 执行事务
    const transaction = this.db.transaction(() => {
      updateCurrentOwner.run(teamId, currentOwnerId);
      updateNewOwner.run(teamId, newOwnerId);
      updateTeamOwner.run(newOwnerId, teamId);
    });

    transaction();
  }

  /**
   * 更新成员最后活跃时间
   */
  async updateLastActive(userId: string, teamId: string): Promise<void> {
    const stmt = this.db.prepare(`
      UPDATE team_members
      SET last_active_at = ?
      WHERE team_id = ? AND user_id = ?
    `);

    stmt.run(new Date().toISOString(), teamId, userId);
  }

  /**
   * 获取团队成员数量
   */
  async getMemberCount(teamId: string): Promise<number> {
    const stmt = this.db.prepare(`
      SELECT COUNT(*) as count
      FROM team_members
      WHERE team_id = ? AND status = 'active'
    `);

    const row = stmt.get(teamId) as { count: number };
    return row.count;
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 数据库行映射到 TeamMember 对象
   */
  private mapDatabaseToMember(row: DatabaseTeamMember): TeamMember {
    return {
      id: row.id,
      teamId: row.team_id,
      userId: row.user_id,
      email: row.email,
      role: row.role as TeamRole,
      status: row.status as any,
      joinedAt: row.joined_at,
      lastActiveAt: row.last_active_at || undefined,
    };
  }

  /**
   * 生成唯一 ID
   */
  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default MemberService;

