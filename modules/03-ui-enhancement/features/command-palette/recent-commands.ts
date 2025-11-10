/**
 * 命令面板 - 最近使用记录
 * 
 * 跟踪和管理最近使用的命令
 */

import type { Command } from '../../types';

/**
 * 最近使用的命令项
 */
export interface RecentCommand {
  commandId: string;
  timestamp: number;
  count: number;
}

/**
 * 最近命令管理器
 */
export class RecentCommandsManager {
  private static readonly STORAGE_KEY = 'command-palette:recent-commands';
  private static readonly MAX_RECENT = 10;
  
  private recentCommands: Map<string, RecentCommand> = new Map();

  constructor() {
    this.load();
  }

  /**
   * 记录命令使用
   */
  public recordUsage(commandId: string): void {
    const existing = this.recentCommands.get(commandId);
    
    if (existing) {
      // 更新现有记录
      existing.timestamp = Date.now();
      existing.count++;
    } else {
      // 创建新记录
      this.recentCommands.set(commandId, {
        commandId,
        timestamp: Date.now(),
        count: 1,
      });
    }

    // 限制数量
    this.limitSize();
    
    // 保存到本地存储
    this.save();
  }

  /**
   * 获取最近使用的命令 ID
   */
  public getRecentCommandIds(limit: number = 5): string[] {
    return Array.from(this.recentCommands.values())
      .sort((a, b) => {
        // 综合考虑使用次数和时间
        const scoreA = a.count * 0.3 + (Date.now() - a.timestamp) / 1000000;
        const scoreB = b.count * 0.3 + (Date.now() - b.timestamp) / 1000000;
        return scoreB - scoreA;
      })
      .slice(0, limit)
      .map(cmd => cmd.commandId);
  }

  /**
   * 获取最近使用的命令
   */
  public getRecentCommands(allCommands: Command[], limit: number = 5): Command[] {
    const recentIds = this.getRecentCommandIds(limit);
    const commandMap = new Map(allCommands.map(cmd => [cmd.id, cmd]));
    
    return recentIds
      .map(id => commandMap.get(id))
      .filter((cmd): cmd is Command => cmd !== undefined);
  }

  /**
   * 清除所有记录
   */
  public clear(): void {
    this.recentCommands.clear();
    this.save();
  }

  /**
   * 限制记录数量
   */
  private limitSize(): void {
    if (this.recentCommands.size > RecentCommandsManager.MAX_RECENT) {
      // 按时间戳排序，删除最旧的
      const sorted = Array.from(this.recentCommands.entries())
        .sort(([, a], [, b]) => b.timestamp - a.timestamp);
      
      this.recentCommands.clear();
      sorted.slice(0, RecentCommandsManager.MAX_RECENT).forEach(([id, cmd]) => {
        this.recentCommands.set(id, cmd);
      });
    }
  }

  /**
   * 保存到本地存储
   */
  private save(): void {
    try {
      const data = Array.from(this.recentCommands.entries());
      localStorage.setItem(
        RecentCommandsManager.STORAGE_KEY,
        JSON.stringify(data)
      );
    } catch (error) {
      console.error('保存最近命令失败:', error);
    }
  }

  /**
   * 从本地存储加载
   */
  private load(): void {
    try {
      const data = localStorage.getItem(RecentCommandsManager.STORAGE_KEY);
      if (data) {
        const entries: Array<[string, RecentCommand]> = JSON.parse(data);
        this.recentCommands = new Map(entries);
      }
    } catch (error) {
      console.error('加载最近命令失败:', error);
      this.recentCommands.clear();
    }
  }

  /**
   * 获取命令使用统计
   */
  public getStats(commandId: string): RecentCommand | undefined {
    return this.recentCommands.get(commandId);
  }

  /**
   * 获取总使用次数
   */
  public getTotalUsage(): number {
    return Array.from(this.recentCommands.values())
      .reduce((sum, cmd) => sum + cmd.count, 0);
  }
}

// 创建全局实例
export const recentCommandsManager = new RecentCommandsManager();

