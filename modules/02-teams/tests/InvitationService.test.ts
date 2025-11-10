/**
 * InvitationService 单元测试
 */

import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import { TeamService } from '../services/TeamService';
import { MemberService } from '../services/MemberService';
import { InvitationService } from '../services/InvitationService';
import path from 'path';
import fs from 'fs';
import Database from 'better-sqlite3';

describe('InvitationService', () => {
  let db: Database.Database;
  let teamService: TeamService;
  let memberService: MemberService;
  let invitationService: InvitationService;
  const testDbPath = path.join(__dirname, 'test-invitations.db');
  const ownerId = 'user_owner_123';
  const inviteeEmail = 'invitee@example.com';
  let testTeamId: string;

  beforeEach(async () => {
    // 创建测试数据库和服务
    teamService = new TeamService(testDbPath);
    db = (teamService as any).db; // 访问内部 db
    memberService = new MemberService(db);
    invitationService = new InvitationService(db, memberService);

    // 创建测试团队
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      ownerId
    );
    testTeamId = team.id;
  });

  afterEach(() => {
    teamService.close();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  // ==================== 创建邀请测试 ====================

  test('应该能够创建邀请', async () => {
    const invitation = await invitationService.createInvitation({
      teamId: testTeamId,
      email: inviteeEmail,
      role: 'member',
      invitedBy: ownerId,
      message: 'Welcome to the team!',
    });

    expect(invitation.id).toBeDefined();
    expect(invitation.email).toBe(inviteeEmail);
    expect(invitation.role).toBe('member');
    expect(invitation.status).toBe('pending');
    expect(invitation.token).toBeDefined();
    expect(invitation.token.length).toBe(64); // 32 bytes = 64 hex chars
  });

  test('不应该向已存在的成员发送邀请', async () => {
    // 先添加为成员
    await memberService.addMember({
      teamId: testTeamId,
      userId: 'user_123',
      email: inviteeEmail,
      role: 'member',
    });

    // 尝试邀请
    await expect(
      invitationService.createInvitation({
        teamId: testTeamId,
        email: inviteeEmail,
        role: 'member',
        invitedBy: ownerId,
      })
    ).rejects.toThrow('already a team member');
  });

  test('不应该重复发送待处理的邀请', async () => {
    await invitationService.createInvitation({
      teamId: testTeamId,
      email: inviteeEmail,
      role: 'member',
      invitedBy: ownerId,
    });

    await expect(
      invitationService.createInvitation({
        teamId: testTeamId,
        email: inviteeEmail,
        role: 'admin',
        invitedBy: ownerId,
      })
    ).rejects.toThrow('invitation is already pending');
  });

  // ==================== 接受邀请测试 ====================

  test('应该能够接受邀请', async () => {
    const invitation = await invitationService.createInvitation({
      teamId: testTeamId,
      email: inviteeEmail,
      role: 'member',
      invitedBy: ownerId,
    });

    const member = await invitationService.acceptInvitation({
      token: invitation.token,
      userId: 'user_invitee_123',
    });

    expect(member.teamId).toBe(testTeamId);
    expect(member.email).toBe(inviteeEmail);
    expect(member.role).toBe('member');

    // 检查邀请状态更新
    const updatedInvitation = await invitationService.getInvitation(invitation.id);
    expect(updatedInvitation.status).toBe('accepted');
    expect(updatedInvitation.acceptedAt).toBeDefined();
  });

  test('不应该能够接受过期的邀请', async () => {
    // 创建一个已过期的邀请
    const invitation = await invitationService.createInvitation({
      teamId: testTeamId,
      email: inviteeEmail,
      role: 'member',
      invitedBy: ownerId,
    });

    // 手动设置为过期
    const stmt = db.prepare(`
      UPDATE team_invitations
      SET expires_at = ?
      WHERE id = ?
    `);
    stmt.run(new Date(Date.now() - 1000).toISOString(), invitation.id);

    await expect(
      invitationService.acceptInvitation({
        token: invitation.token,
        userId: 'user_123',
      })
    ).rejects.toThrow('expired');
  });

  // ==================== 拒绝邀请测试 ====================

  test('应该能够拒绝邀请', async () => {
    const invitation = await invitationService.createInvitation({
      teamId: testTeamId,
      email: inviteeEmail,
      role: 'member',
      invitedBy: ownerId,
    });

    await invitationService.rejectInvitation(invitation.token);

    const updated = await invitationService.getInvitation(invitation.id);
    expect(updated.status).toBe('rejected');
  });

  // ==================== 获取邀请测试 ====================

  test('应该能够获取团队的所有邀请', async () => {
    await invitationService.createInvitation({
      teamId: testTeamId,
      email: 'user1@example.com',
      role: 'member',
      invitedBy: ownerId,
    });

    await invitationService.createInvitation({
      teamId: testTeamId,
      email: 'user2@example.com',
      role: 'admin',
      invitedBy: ownerId,
    });

    const invitations = await invitationService.getTeamInvitations(testTeamId);

    expect(invitations.length).toBe(2);
  });

  test('应该能够获取用户的邀请', async () => {
    await invitationService.createInvitation({
      teamId: testTeamId,
      email: inviteeEmail,
      role: 'member',
      invitedBy: ownerId,
    });

    const invitations = await invitationService.getUserInvitations(inviteeEmail);

    expect(invitations.length).toBe(1);
    expect(invitations[0].email).toBe(inviteeEmail);
  });

  // ==================== 清理过期邀请测试 ====================

  test('应该能够清理过期邀请', async () => {
    const invitation = await invitationService.createInvitation({
      teamId: testTeamId,
      email: inviteeEmail,
      role: 'member',
      invitedBy: ownerId,
    });

    // 手动设置为过期
    const stmt = db.prepare(`
      UPDATE team_invitations
      SET expires_at = ?
      WHERE id = ?
    `);
    stmt.run(new Date(Date.now() - 1000).toISOString(), invitation.id);

    const cleaned = await invitationService.cleanupExpiredInvitations();

    expect(cleaned).toBe(1);

    const updated = await invitationService.getInvitation(invitation.id);
    expect(updated.status).toBe('expired');
  });
});

