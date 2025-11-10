/**
 * Team Model - 团队模型类
 * 
 * 提供团队相关的业务逻辑方法
 */

import { Team, TeamSettings } from '../types';

export class TeamModel {
  private data: Team;

  constructor(data: Team) {
    this.data = data;
  }

  /**
   * 获取团队数据
   */
  getData(): Team {
    return { ...this.data };
  }

  /**
   * 检查是否是所有者
   */
  isOwner(userId: string): boolean {
    return this.data.ownerId === userId;
  }

  /**
   * 检查团队是否已归档
   */
  isArchived(): boolean {
    return !!this.data.deletedAt;
  }

  /**
   * 获取团队年龄（天数）
   */
  getAgeInDays(): number {
    const created = new Date(this.data.createdAt);
    const now = new Date();
    const diff = now.getTime() - created.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  /**
   * 格式化团队名称（用于显示）
   */
  getDisplayName(): string {
    return `${this.data.logo || '👥'} ${this.data.name}`;
  }

  /**
   * 验证团队设置
   */
  static validateSettings(settings: TeamSettings): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (settings.maxMembers !== undefined && settings.maxMembers < 1) {
      errors.push('最大成员数必须大于0');
    }

    if (settings.maxMembers !== undefined && settings.maxMembers > 1000) {
      errors.push('最大成员数不能超过1000');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * 创建默认设置
   */
  static createDefaultSettings(): TeamSettings {
    return {
      defaultModel: 'gpt-4',
      allowGuestInvite: true,
      maxMembers: 50,
      features: {
        projects: true,
        documents: true,
        aiChat: true,
      },
    };
  }
}

export default TeamModel;

