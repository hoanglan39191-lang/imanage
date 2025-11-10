/**
 * TeamService 单元测试
 */

import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import { TeamService } from '../services/TeamService';
import path from 'path';
import fs from 'fs';

describe('TeamService', () => {
  let teamService: TeamService;
  const testDbPath = path.join(__dirname, 'test-teams.db');
  const testUserId = 'user_test_123';

  beforeEach(() => {
    // 创建测试数据库
    teamService = new TeamService(testDbPath);
  });

  afterEach(() => {
    // 清理测试数据库
    teamService.close();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  // ==================== 创建团队测试 ====================

  test('应该能够创建团队', async () => {
    const team = await teamService.createTeam(
      {
        name: 'Test Team',
        description: 'This is a test team',
        logo: '👥',
      },
      testUserId
    );

    expect(team.id).toBeDefined();
    expect(team.name).toBe('Test Team');
    expect(team.description).toBe('This is a test team');
    expect(team.ownerId).toBe(testUserId);
    expect(team.createdAt).toBeDefined();
  });

  test('创建团队时应自动添加 owner 为成员', async () => {
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      testUserId
    );

    const isMember = await teamService.isMember(testUserId, team.id);
    expect(isMember).toBe(true);

    const role = await teamService.getUserRole(testUserId, team.id);
    expect(role).toBe('owner');
  });

  // ==================== 获取团队测试 ====================

  test('应该能够获取团队列表', async () => {
    await teamService.createTeam({ name: 'Team 1' }, testUserId);
    await teamService.createTeam({ name: 'Team 2' }, testUserId);

    const teams = await teamService.getTeams(testUserId);

    expect(teams.length).toBe(2);
    expect(teams[0].name).toBe('Team 2'); // 按创建时间倒序
    expect(teams[1].name).toBe('Team 1');
  });

  test('应该能够获取单个团队详情', async () => {
    const created = await teamService.createTeam(
      { name: 'Test Team', description: 'Test' },
      testUserId
    );

    const team = await teamService.getTeam(created.id);

    expect(team.id).toBe(created.id);
    expect(team.name).toBe('Test Team');
    expect(team.description).toBe('Test');
  });

  test('获取不存在的团队应该抛出错误', async () => {
    await expect(
      teamService.getTeam('nonexistent_id')
    ).rejects.toThrow('Team not found');
  });

  // ==================== 更新团队测试 ====================

  test('应该能够更新团队信息', async () => {
    const team = await teamService.createTeam(
      { name: 'Original Name' },
      testUserId
    );

    const updated = await teamService.updateTeam(
      team.id,
      {
        name: 'Updated Name',
        description: 'New description',
      },
      testUserId
    );

    expect(updated.name).toBe('Updated Name');
    expect(updated.description).toBe('New description');
  });

  test('非成员不应该能够更新团队', async () => {
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      testUserId
    );

    await expect(
      teamService.updateTeam(
        team.id,
        { name: 'Hacked Name' },
        'another_user_id'
      )
    ).rejects.toThrow();
  });

  // ==================== 删除团队测试 ====================

  test('owner 应该能够删除团队', async () => {
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      testUserId
    );

    await teamService.deleteTeam(team.id, testUserId);

    await expect(
      teamService.getTeam(team.id)
    ).rejects.toThrow('Team not found');
  });

  test('非 owner 不应该能够删除团队', async () => {
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      testUserId
    );

    await expect(
      teamService.deleteTeam(team.id, 'another_user_id')
    ).rejects.toThrow('Only owner can delete team');
  });

  // ==================== 团队统计测试 ====================

  test('应该能够获取团队统计信息', async () => {
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      testUserId
    );

    const stats = await teamService.getTeamStats(team.id);

    expect(stats.memberCount).toBeGreaterThan(0);
    expect(stats).toHaveProperty('sharedResourcesCount');
  });

  // ==================== 成员检查测试 ====================

  test('应该正确检查成员身份', async () => {
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      testUserId
    );

    const isMember = await teamService.isMember(testUserId, team.id);
    expect(isMember).toBe(true);

    const isNotMember = await teamService.isMember('another_user', team.id);
    expect(isNotMember).toBe(false);
  });

  test('应该正确获取用户角色', async () => {
    const team = await teamService.createTeam(
      { name: 'Test Team' },
      testUserId
    );

    const role = await teamService.getUserRole(testUserId, team.id);
    expect(role).toBe('owner');

    const noRole = await teamService.getUserRole('another_user', team.id);
    expect(noRole).toBeNull();
  });
});

