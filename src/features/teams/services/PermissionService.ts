/**
 * PermissionService - 权限控制服务
 * 
 * 负责团队资源的权限检查和管理
 */

import Database from 'better-sqlite3';
import {
  PermissionCheck,
  PermissionResult,
  TeamRole,
  Action,
  ResourceType,
} from '../types';
import { MemberService } from './MemberService';

export class PermissionService {
  private db: Database.Database;
  private memberService: MemberService;

  // 权限矩阵：定义每个角色可以执行的操作
  private readonly PERMISSION_MATRIX: Record<TeamRole, Action[]> = {
    owner: ['view', 'create', 'edit', 'delete', 'share', 'manage'],
    admin: ['view', 'create', 'edit', 'share', 'manage'],
    member: ['view', 'create', 'edit', 'share'],
    guest: ['view'],
  };

  constructor(db: Database.Database, memberService: MemberService) {
    this.db = db;
    this.memberService = memberService;
  }

  /**
   * 检查用户权限
   */
  async checkPermission(check: PermissionCheck): Promise<PermissionResult> {
    try {
      // 1. 检查用户是否是团队成员
      const member = await this.memberService.getMemberByUserId(check.userId, check.teamId);

      if (!member) {
        return {
          allowed: false,
          reason: '用户不是团队成员',
        };
      }

      // 2. 获取用户角色对应的权限
      const allowedActions = this.PERMISSION_MATRIX[member.role];

      // 3. 检查是否有权限执行该操作
      if (!allowedActions.includes(check.action)) {
        return {
          allowed: false,
          reason: `${member.role} 角色无权执行 ${check.action} 操作`,
          userRole: member.role,
        };
      }

      // 4. 如果涉及资源，检查资源级别的权限
      if (check.resource) {
        const resourcePermission = await this.checkResourcePermission(
          check.userId,
          check.teamId,
          check.resource.type,
          check.resource.id,
          check.action
        );

        if (!resourcePermission.allowed) {
          return resourcePermission;
        }
      }

      return {
        allowed: true,
        userRole: member.role,
      };
    } catch (error) {
      return {
        allowed: false,
        reason: error instanceof Error ? error.message : '权限检查失败',
      };
    }
  }

  /**
   * 检查资源级别的权限
   */
  private async checkResourcePermission(
    _userId: string,
    teamId: string,
    resourceType: ResourceType,
    resourceId: string,
    action: Action
  ): Promise<PermissionResult> {
    // 检查资源是否共享给团队
    const stmt = this.db.prepare(`
      SELECT permission
      FROM shared_resources
      WHERE team_id = ?
        AND resource_type = ?
        AND resource_id = ?
    `);

    const row = stmt.get(teamId, resourceType, resourceId) as { permission: string } | undefined;

    if (!row) {
      return {
        allowed: false,
        reason: '资源未共享给该团队',
      };
    }

    // 检查共享权限是否允许该操作
    const resourcePermission = row.permission;

    if (resourcePermission === 'view' && action !== 'view') {
      return {
        allowed: false,
        reason: '该资源仅允许查看',
      };
    }

    return {
      allowed: true,
    };
  }

  /**
   * 批量检查权限
   */
  async checkPermissions(checks: PermissionCheck[]): Promise<PermissionResult[]> {
    return Promise.all(checks.map(check => this.checkPermission(check)));
  }

  /**
   * 检查用户是否可以邀请成员
   */
  async canInviteMembers(userId: string, teamId: string): Promise<boolean> {
    const result = await this.checkPermission({
      userId,
      teamId,
      action: 'manage',
    });

    return result.allowed;
  }

  /**
   * 检查用户是否可以修改团队设置
   */
  async canManageTeam(userId: string, teamId: string): Promise<boolean> {
    const result = await this.checkPermission({
      userId,
      teamId,
      action: 'manage',
    });

    return result.allowed;
  }

  /**
   * 检查用户是否可以共享资源
   */
  async canShareResource(userId: string, teamId: string): Promise<boolean> {
    const result = await this.checkPermission({
      userId,
      teamId,
      action: 'share',
    });

    return result.allowed;
  }

  /**
   * 获取用户在团队中的所有权限
   */
  async getUserPermissions(userId: string, teamId: string): Promise<{
    role: TeamRole;
    actions: Action[];
  }> {
    const member = await this.memberService.getMemberByUserId(userId, teamId);

    if (!member) {
      return {
        role: 'guest',
        actions: [],
      };
    }

    return {
      role: member.role,
      actions: this.PERMISSION_MATRIX[member.role],
    };
  }

  /**
   * 验证并抛出错误(用于需要权限的操作)
   */
  async requirePermission(check: PermissionCheck): Promise<void> {
    const result = await this.checkPermission(check);

    if (!result.allowed) {
      throw new Error(`Permission denied: ${result.reason}`);
    }
  }
}

export default PermissionService;

