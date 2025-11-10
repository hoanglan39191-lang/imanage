/**
 * InvitationService - 团队邀请服务
 * 
 * 负责成员邀请、接受邀请等功能
 */

import Database from 'better-sqlite3';
import crypto from 'crypto';
import {
  Invitation,
  CreateInvitationInput,
  AcceptInvitationInput,
  InvitationStatus,
  DatabaseInvitation,
  TeamMember,
} from '../types';
import { MemberService } from './MemberService';

export class InvitationService {
  private db: Database.Database;
  private memberService: MemberService;

  constructor(db: Database.Database, memberService: MemberService) {
    this.db = db;
    this.memberService = memberService;
  }

  /**
   * 创建邀请
   */
  async createInvitation(input: CreateInvitationInput): Promise<Invitation> {
    // 检查邮箱是否已经是成员
    const existingMember = await this.checkExistingMember(input.teamId, input.email);
    
    if (existingMember) {
      throw new Error('User is already a team member');
    }

    // 检查是否有待处理的邀请
    const pendingInvite = await this.getPendingInvitation(input.teamId, input.email);
    
    if (pendingInvite) {
      throw new Error('An invitation is already pending for this email');
    }

    const id = this.generateId('invite');
    const token = this.generateToken();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7天后过期

    const stmt = this.db.prepare(`
      INSERT INTO team_invitations (
        id, team_id, email, role, token, status, invited_by, message, expires_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.teamId,
      input.email,
      input.role,
      token,
      'pending',
      input.invitedBy,
      input.message || null,
      expiresAt,
      now
    );

    return this.getInvitation(id);
  }

  /**
   * 获取邀请详情
   */
  async getInvitation(id: string): Promise<Invitation> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_invitations WHERE id = ?
    `);

    const row = stmt.get(id) as DatabaseInvitation | undefined;
    
    if (!row) {
      throw new Error(`Invitation not found: ${id}`);
    }

    return this.mapDatabaseToInvitation(row);
  }

  /**
   * 通过 token 获取邀请
   */
  async getInvitationByToken(token: string): Promise<Invitation> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_invitations WHERE token = ?
    `);

    const row = stmt.get(token) as DatabaseInvitation | undefined;
    
    if (!row) {
      throw new Error('Invalid invitation token');
    }

    const invitation = this.mapDatabaseToInvitation(row);

    // 检查是否过期
    if (new Date(invitation.expiresAt) < new Date()) {
      await this.expireInvitation(invitation.id);
      throw new Error('Invitation has expired');
    }

    if (invitation.status !== 'pending') {
      throw new Error(`Invitation is ${invitation.status}`);
    }

    return invitation;
  }

  /**
   * 接受邀请
   */
  async acceptInvitation(input: AcceptInvitationInput): Promise<TeamMember> {
    const invitation = await this.getInvitationByToken(input.token);

    // 添加为成员
    const member = await this.memberService.addMember({
      teamId: invitation.teamId,
      userId: input.userId,
      email: invitation.email,
      role: invitation.role,
    });

    // 更新邀请状态
    const stmt = this.db.prepare(`
      UPDATE team_invitations
      SET status = 'accepted', accepted_at = ?
      WHERE id = ?
    `);

    stmt.run(new Date().toISOString(), invitation.id);

    return member;
  }

  /**
   * 拒绝邀请
   */
  async rejectInvitation(token: string): Promise<void> {
    const invitation = await this.getInvitationByToken(token);

    const stmt = this.db.prepare(`
      UPDATE team_invitations
      SET status = 'rejected'
      WHERE id = ?
    `);

    stmt.run(invitation.id);
  }

  /**
   * 取消邀请
   */
  async cancelInvitation(invitationId: string, requesterId: string): Promise<void> {
    const invitation = await this.getInvitation(invitationId);

    // 只有邀请者或团队管理员可以取消
    const requesterMember = await this.memberService.getMemberByUserId(requesterId, invitation.teamId);
    
    if (!requesterMember || 
        (requesterMember.userId !== invitation.invitedBy && 
         !['owner', 'admin'].includes(requesterMember.role))) {
      throw new Error('Permission denied');
    }

    const stmt = this.db.prepare(`
      UPDATE team_invitations
      SET status = 'cancelled'
      WHERE id = ?
    `);

    stmt.run(invitationId);
  }

  /**
   * 获取团队的所有邀请
   */
  async getTeamInvitations(teamId: string, status?: InvitationStatus): Promise<Invitation[]> {
    let query = `
      SELECT * FROM team_invitations
      WHERE team_id = ?
    `;

    const params: any[] = [teamId];

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }

    query += ` ORDER BY created_at DESC`;

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as DatabaseInvitation[];

    return rows.map(row => this.mapDatabaseToInvitation(row));
  }

  /**
   * 获取用户的所有邀请
   */
  async getUserInvitations(email: string): Promise<Invitation[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_invitations
      WHERE email = ? AND status = 'pending'
      ORDER BY created_at DESC
    `);

    const rows = stmt.all(email) as DatabaseInvitation[];
    return rows.map(row => this.mapDatabaseToInvitation(row));
  }

  /**
   * 清理过期邀请(定时任务)
   */
  async cleanupExpiredInvitations(): Promise<number> {
    const stmt = this.db.prepare(`
      UPDATE team_invitations
      SET status = 'expired'
      WHERE status = 'pending' AND expires_at < ?
    `);

    const result = stmt.run(new Date().toISOString());
    return result.changes;
  }

  // ==================== 私有辅助方法 ====================

  /**
   * 检查邮箱是否已是成员
   */
  private async checkExistingMember(teamId: string, email: string): Promise<boolean> {
    const stmt = this.db.prepare(`
      SELECT COUNT(*) as count
      FROM team_members
      WHERE team_id = ? AND email = ? AND status = 'active'
    `);

    const row = stmt.get(teamId, email) as { count: number };
    return row.count > 0;
  }

  /**
   * 获取待处理的邀请
   */
  private async getPendingInvitation(teamId: string, email: string): Promise<Invitation | null> {
    const stmt = this.db.prepare(`
      SELECT * FROM team_invitations
      WHERE team_id = ? AND email = ? AND status = 'pending'
    `);

    const row = stmt.get(teamId, email) as DatabaseInvitation | undefined;
    return row ? this.mapDatabaseToInvitation(row) : null;
  }

  /**
   * 使邀请过期
   */
  private async expireInvitation(id: string): Promise<void> {
    const stmt = this.db.prepare(`
      UPDATE team_invitations
      SET status = 'expired'
      WHERE id = ?
    `);

    stmt.run(id);
  }

  /**
   * 生成邀请令牌
   */
  private generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * 数据库行映射到 Invitation 对象
   */
  private mapDatabaseToInvitation(row: DatabaseInvitation): Invitation {
    return {
      id: row.id,
      teamId: row.team_id,
      email: row.email,
      role: row.role as any,
      token: row.token,
      status: row.status as InvitationStatus,
      invitedBy: row.invited_by,
      message: row.message || undefined,
      expiresAt: row.expires_at,
      acceptedAt: row.accepted_at || undefined,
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

export default InvitationService;

