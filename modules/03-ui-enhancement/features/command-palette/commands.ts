/**
 * 命令面板 - 命令定义
 * 
 * 所有可用命令的定义和分类
 */

import type { Command } from '../../types';

/**
 * 命令类别
 */
export enum CommandCategory {
  CONVERSATION = '对话',
  PROJECT = '项目',
  TEAM = '团队',
  NAVIGATION = '导航',
  SETTINGS = '设置',
  TOOLS = '工具',
}

/**
 * 默认命令列表
 */
export const DEFAULT_COMMANDS: Command[] = [
  // ==================== 对话命令 ====================
  {
    id: 'new-conversation',
    name: '新建对话',
    description: '创建一个新的对话',
    icon: '💬',
    shortcut: 'Cmd+N',
    category: CommandCategory.CONVERSATION,
    keywords: ['新建', '创建', '对话', 'new', 'conversation'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:new-conversation'));
    },
  },
  {
    id: 'close-conversation',
    name: '关闭当前对话',
    description: '关闭正在查看的对话',
    icon: '❌',
    shortcut: 'Cmd+W',
    category: CommandCategory.CONVERSATION,
    keywords: ['关闭', '删除', '对话', 'close', 'delete'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:close-conversation'));
    },
  },
  {
    id: 'next-conversation',
    name: '下一个对话',
    description: '切换到下一个对话',
    icon: '➡️',
    shortcut: 'Cmd+]',
    category: CommandCategory.CONVERSATION,
    keywords: ['下一个', '切换', '对话', 'next'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:next-conversation'));
    },
  },
  {
    id: 'previous-conversation',
    name: '上一个对话',
    description: '切换到上一个对话',
    icon: '⬅️',
    shortcut: 'Cmd+[',
    category: CommandCategory.CONVERSATION,
    keywords: ['上一个', '切换', '对话', 'previous'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:previous-conversation'));
    },
  },
  {
    id: 'rename-conversation',
    name: '重命名对话',
    description: '修改当前对话的名称',
    icon: '✏️',
    category: CommandCategory.CONVERSATION,
    keywords: ['重命名', '修改', '编辑', 'rename'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:rename-conversation'));
    },
  },
  {
    id: 'export-conversation',
    name: '导出对话',
    description: '将对话导出为文件',
    icon: '📤',
    shortcut: 'Cmd+E',
    category: CommandCategory.CONVERSATION,
    keywords: ['导出', 'export', '保存', 'save'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:export-conversation'));
    },
  },

  // ==================== 项目命令 ====================
  {
    id: 'new-project',
    name: '创建新项目',
    description: '创建一个新的项目空间',
    icon: '📁',
    category: CommandCategory.PROJECT,
    keywords: ['新建', '创建', '项目', 'new', 'project'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:new-project'));
    },
  },
  {
    id: 'switch-project',
    name: '切换项目',
    description: '切换到其他项目',
    icon: '🔄',
    category: CommandCategory.PROJECT,
    keywords: ['切换', '项目', 'switch', 'project'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:switch-project'));
    },
  },
  {
    id: 'project-settings',
    name: '项目设置',
    description: '配置当前项目',
    icon: '⚙️',
    category: CommandCategory.PROJECT,
    keywords: ['项目', '设置', 'project', 'settings'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:project-settings'));
    },
  },

  // ==================== 团队命令 ====================
  {
    id: 'invite-member',
    name: '邀请成员',
    description: '邀请团队成员加入',
    icon: '👥',
    category: CommandCategory.TEAM,
    keywords: ['邀请', '成员', '团队', 'invite', 'team'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:invite-member'));
    },
  },
  {
    id: 'team-members',
    name: '团队成员',
    description: '查看和管理团队成员',
    icon: '👨‍👩‍👧‍👦',
    category: CommandCategory.TEAM,
    keywords: ['团队', '成员', 'team', 'members'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:team-members'));
    },
  },
  {
    id: 'switch-team',
    name: '切换团队',
    description: '切换到其他团队',
    icon: '🔀',
    category: CommandCategory.TEAM,
    keywords: ['切换', '团队', 'switch', 'team'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:switch-team'));
    },
  },

  // ==================== 导航命令 ====================
  {
    id: 'toggle-sidebar',
    name: '切换侧边栏',
    description: '显示或隐藏侧边栏',
    icon: '📂',
    shortcut: 'Cmd+B',
    category: CommandCategory.NAVIGATION,
    keywords: ['侧边栏', 'sidebar', 'toggle'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:toggle-sidebar'));
    },
  },
  {
    id: 'search',
    name: '搜索对话',
    description: '在所有对话中搜索内容',
    icon: '🔍',
    shortcut: 'Cmd+F',
    category: CommandCategory.NAVIGATION,
    keywords: ['搜索', 'search', '查找', 'find'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:search'));
    },
  },
  {
    id: 'goto-home',
    name: '返回主页',
    description: '返回到主页',
    icon: '🏠',
    category: CommandCategory.NAVIGATION,
    keywords: ['主页', 'home'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:goto-home'));
    },
  },
  {
    id: 'focus-input',
    name: '聚焦输入框',
    description: '将焦点移到消息输入框',
    icon: '✍️',
    shortcut: 'Cmd+L',
    category: CommandCategory.NAVIGATION,
    keywords: ['输入', 'input', 'focus'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:focus-input'));
    },
  },

  // ==================== 设置命令 ====================
  {
    id: 'open-settings',
    name: '打开设置',
    description: '打开应用设置面板',
    icon: '⚙️',
    shortcut: 'Cmd+,',
    category: CommandCategory.SETTINGS,
    keywords: ['设置', 'settings', '配置', 'preferences'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:open-settings'));
    },
  },
  {
    id: 'change-theme',
    name: '切换主题',
    description: '在浅色和深色主题间切换',
    icon: '🎨',
    category: CommandCategory.SETTINGS,
    keywords: ['主题', 'theme', '外观', 'appearance'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:change-theme'));
    },
  },
  {
    id: 'change-model',
    name: '切换模型',
    description: '选择不同的 AI 模型',
    icon: '🤖',
    category: CommandCategory.SETTINGS,
    keywords: ['模型', 'model', 'AI'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:change-model'));
    },
  },
  {
    id: 'shortcuts',
    name: '快捷键列表',
    description: '查看所有可用的快捷键',
    icon: '⌨️',
    category: CommandCategory.SETTINGS,
    keywords: ['快捷键', 'shortcuts', 'keyboard'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:shortcuts'));
    },
  },

  // ==================== 工具命令 ====================
  {
    id: 'clear-cache',
    name: '清除缓存',
    description: '清除应用缓存数据',
    icon: '🗑️',
    category: CommandCategory.TOOLS,
    keywords: ['清除', '缓存', 'clear', 'cache'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:clear-cache'));
    },
  },
  {
    id: 'reload-app',
    name: '重新加载应用',
    description: '重新加载整个应用',
    icon: '🔄',
    category: CommandCategory.TOOLS,
    keywords: ['重新加载', 'reload', '刷新', 'refresh'],
    execute: () => {
      window.location.reload();
    },
  },
  {
    id: 'devtools',
    name: '开发者工具',
    description: '打开浏览器开发者工具',
    icon: '🛠️',
    category: CommandCategory.TOOLS,
    keywords: ['开发者', 'devtools', 'console'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:devtools'));
    },
  },
  {
    id: 'about',
    name: '关于',
    description: '查看应用信息',
    icon: 'ℹ️',
    category: CommandCategory.TOOLS,
    keywords: ['关于', 'about', '版本', 'version'],
    execute: () => {
      window.dispatchEvent(new CustomEvent('command:about'));
    },
  },
];

/**
 * 命令注册表
 */
export class CommandRegistry {
  private commands: Map<string, Command> = new Map();

  constructor() {
    this.registerDefaultCommands();
  }

  /**
   * 注册默认命令
   */
  private registerDefaultCommands(): void {
    DEFAULT_COMMANDS.forEach(command => {
      this.commands.set(command.id, command);
    });
  }

  /**
   * 注册命令
   */
  public register(command: Command): void {
    this.commands.set(command.id, command);
  }

  /**
   * 注销命令
   */
  public unregister(commandId: string): void {
    this.commands.delete(commandId);
  }

  /**
   * 获取所有命令
   */
  public getAll(): Command[] {
    return Array.from(this.commands.values());
  }

  /**
   * 根据 ID 获取命令
   */
  public get(commandId: string): Command | undefined {
    return this.commands.get(commandId);
  }

  /**
   * 执行命令
   */
  public execute(commandId: string): void {
    const command = this.commands.get(commandId);
    if (command) {
      console.log(`⚡ 执行命令: ${command.name} (${commandId})`);
      command.execute();
    } else {
      console.error(`❌ 命令不存在: ${commandId}`);
    }
  }

  /**
   * 根据类别获取命令
   */
  public getByCategory(category: CommandCategory): Command[] {
    return this.getAll().filter(cmd => cmd.category === category);
  }
}

// 创建全局命令注册表实例
export const commandRegistry = new CommandRegistry();

