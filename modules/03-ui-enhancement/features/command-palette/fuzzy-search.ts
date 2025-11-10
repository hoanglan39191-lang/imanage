/**
 * 命令面板 - 模糊搜索
 * 
 * 使用简单但有效的模糊搜索算法（无需外部依赖）
 */

import type { Command } from '../../types';

/**
 * 搜索结果项
 */
export interface SearchResultItem {
  command: Command;
  score: number;
  matches: Array<{ start: number; end: number }>;
}

/**
 * 模糊搜索引擎
 */
export class FuzzySearchEngine {
  private commands: Command[] = [];

  /**
   * 设置要搜索的命令列表
   */
  public setCommands(commands: Command[]): void {
    this.commands = commands;
  }

  /**
   * 执行搜索
   */
  public search(query: string, limit: number = 10): SearchResultItem[] {
    if (!query || query.trim() === '') {
      // 空查询返回所有命令
      return this.commands.slice(0, limit).map(command => ({
        command,
        score: 1,
        matches: [],
      }));
    }

    const normalizedQuery = query.toLowerCase().trim();
    const results: SearchResultItem[] = [];

    // 搜索每个命令
    for (const command of this.commands) {
      const score = this.calculateScore(command, normalizedQuery);
      
      if (score > 0) {
        results.push({
          command,
          score,
          matches: this.findMatches(command, normalizedQuery),
        });
      }
    }

    // 按分数排序并限制数量
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  /**
   * 计算命令与查询的匹配分数
   */
  private calculateScore(command: Command, query: string): number {
    const name = command.name.toLowerCase();
    const description = command.description.toLowerCase();
    const keywords = (command.keywords || []).map(k => k.toLowerCase());
    
    let score = 0;

    // 1. 精确匹配名称（最高分）
    if (name === query) {
      return 100;
    }

    // 2. 名称开头匹配
    if (name.startsWith(query)) {
      score += 80;
    }

    // 3. 名称包含
    if (name.includes(query)) {
      score += 60;
    }

    // 4. 描述包含
    if (description.includes(query)) {
      score += 40;
    }

    // 5. 关键词匹配
    for (const keyword of keywords) {
      if (keyword === query) {
        score += 50;
      } else if (keyword.startsWith(query)) {
        score += 30;
      } else if (keyword.includes(query)) {
        score += 20;
      }
    }

    // 6. 模糊匹配（字符序列）
    const fuzzyScore = this.fuzzyMatch(name, query);
    score += fuzzyScore * 10;

    // 7. 首字母缩写匹配
    if (this.matchInitials(name, query)) {
      score += 25;
    }

    return score;
  }

  /**
   * 模糊匹配算法
   */
  private fuzzyMatch(text: string, query: string): number {
    let textIndex = 0;
    let queryIndex = 0;
    let matches = 0;

    while (textIndex < text.length && queryIndex < query.length) {
      if (text[textIndex] === query[queryIndex]) {
        matches++;
        queryIndex++;
      }
      textIndex++;
    }

    // 返回匹配比例
    return queryIndex === query.length ? matches / query.length : 0;
  }

  /**
   * 匹配首字母缩写
   */
  private matchInitials(text: string, query: string): boolean {
    const words = text.split(/\s+/);
    const initials = words.map(word => word[0]).join('').toLowerCase();
    return initials.includes(query);
  }

  /**
   * 查找匹配位置
   */
  private findMatches(command: Command, query: string): Array<{ start: number; end: number }> {
    const name = command.name.toLowerCase();
    const matches: Array<{ start: number; end: number }> = [];
    
    let index = name.indexOf(query);
    while (index !== -1) {
      matches.push({
        start: index,
        end: index + query.length,
      });
      index = name.indexOf(query, index + 1);
    }

    return matches;
  }

  /**
   * 高亮匹配文本
   */
  public highlightText(text: string, query: string): string {
    if (!query) return text;

    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    
    let result = '';
    let lastIndex = 0;
    let index = lowerText.indexOf(lowerQuery);

    while (index !== -1) {
      // 添加未匹配部分
      result += text.substring(lastIndex, index);
      
      // 添加高亮的匹配部分
      result += `<mark>${text.substring(index, index + query.length)}</mark>`;
      
      lastIndex = index + query.length;
      index = lowerText.indexOf(lowerQuery, lastIndex);
    }

    // 添加剩余部分
    result += text.substring(lastIndex);
    
    return result;
  }
}

// 创建全局搜索引擎实例
export const searchEngine = new FuzzySearchEngine();

