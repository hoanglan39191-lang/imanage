/**
 * 全局快捷键配置
 * 
 * 定义所有快捷键及其行为
 */

import type { Shortcut, ShortcutCategory } from '../../types';

/**
 * 判断是否为 macOS
 */
export const isMac = process.platform === 'darwin';

/**
 * 获取命令键（Mac 用 Command，其他用 Control）
 */
export const getCommandKey = () => (isMac ? 'Command' : 'Control');

/**
 * 默认快捷键配置
 */
export const DEFAULT_SHORTCUTS: Record<string, Shortcut> = {
  // ==================== 应用级快捷键 ====================
  
  /**
   * 全局唤醒应用
   * Mac: Cmd+Shift+Space
   * Win/Linux: Ctrl+Shift+Space
   */
  GLOBAL_ACTIVATE: {
    id: 'global-activate',
    accelerator: 'CommandOrControl+Shift+Space',
    description: '全局唤醒应用',
    global: true,
    handler: () => {}, // 将在 main.js 中设置
    enabled: true,
  },

  /**
   * 新建对话
   * Mac: Cmd+N
   * Win/Linux: Ctrl+N
   */
  NEW_CONVERSATION: {
    id: 'new-conversation',
    accelerator: 'CommandOrControl+N',
    description: '新建对话',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 打开命令面板
   * Mac: Cmd+K
   * Win/Linux: Ctrl+K
   */
  COMMAND_PALETTE: {
    id: 'command-palette',
    accelerator: 'CommandOrControl+K',
    description: '打开命令面板',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 全局搜索
   * Mac: Cmd+F
   * Win/Linux: Ctrl+F
   */
  GLOBAL_SEARCH: {
    id: 'global-search',
    accelerator: 'CommandOrControl+F',
    description: '全局搜索',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 打开设置
   * Mac: Cmd+,
   * Win/Linux: Ctrl+,
   */
  OPEN_SETTINGS: {
    id: 'open-settings',
    accelerator: 'CommandOrControl+,',
    description: '打开设置',
    global: false,
    handler: () => {},
    enabled: true,
  },

  // ==================== 导航快捷键 ====================

  /**
   * 切换到上一个对话
   * Mac: Cmd+[
   * Win/Linux: Ctrl+[
   */
  PREVIOUS_CONVERSATION: {
    id: 'previous-conversation',
    accelerator: 'CommandOrControl+[',
    description: '切换到上一个对话',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 切换到下一个对话
   * Mac: Cmd+]
   * Win/Linux: Ctrl+]
   */
  NEXT_CONVERSATION: {
    id: 'next-conversation',
    accelerator: 'CommandOrControl+]',
    description: '切换到下一个对话',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 关闭当前对话
   * Mac: Cmd+W
   * Win/Linux: Ctrl+W
   */
  CLOSE_CONVERSATION: {
    id: 'close-conversation',
    accelerator: 'CommandOrControl+W',
    description: '关闭当前对话',
    global: false,
    handler: () => {},
    enabled: true,
  },

  // ==================== 编辑快捷键 ====================

  /**
   * 聚焦到输入框
   * Mac: Cmd+L
   * Win/Linux: Ctrl+L
   */
  FOCUS_INPUT: {
    id: 'focus-input',
    accelerator: 'CommandOrControl+L',
    description: '聚焦到输入框',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 重新生成响应
   * Mac: Cmd+R
   * Win/Linux: Ctrl+R
   */
  REGENERATE_RESPONSE: {
    id: 'regenerate-response',
    accelerator: 'CommandOrControl+R',
    description: '重新生成响应',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 停止生成
   * Mac: Cmd+.
   * Win/Linux: Ctrl+.
   */
  STOP_GENERATION: {
    id: 'stop-generation',
    accelerator: 'CommandOrControl+.',
    description: '停止生成',
    global: false,
    handler: () => {},
    enabled: true,
  },

  // ==================== 其他快捷键 ====================

  /**
   * 切换侧边栏
   * Mac: Cmd+B
   * Win/Linux: Ctrl+B
   */
  TOGGLE_SIDEBAR: {
    id: 'toggle-sidebar',
    accelerator: 'CommandOrControl+B',
    description: '切换侧边栏',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 导出对话
   * Mac: Cmd+E
   * Win/Linux: Ctrl+E
   */
  EXPORT_CONVERSATION: {
    id: 'export-conversation',
    accelerator: 'CommandOrControl+E',
    description: '导出对话',
    global: false,
    handler: () => {},
    enabled: true,
  },

  /**
   * 切换开发者工具
   * Mac: Cmd+Option+I
   * Win/Linux: Ctrl+Shift+I
   */
  TOGGLE_DEVTOOLS: {
    id: 'toggle-devtools',
    accelerator: isMac ? 'Command+Option+I' : 'Control+Shift+I',
    description: '切换开发者工具',
    global: false,
    handler: () => {},
    enabled: true,
  },
};

/**
 * 获取快捷键列表
 */
export function getShortcutsList(): Shortcut[] {
  return Object.values(DEFAULT_SHORTCUTS);
}

/**
 * 根据 ID 获取快捷键
 */
export function getShortcutById(id: string): Shortcut | undefined {
  return Object.values(DEFAULT_SHORTCUTS).find(s => s.id === id);
}

/**
 * 格式化快捷键显示
 */
export function formatShortcut(accelerator: string): string {
  return accelerator
    .replace(/CommandOrControl/g, isMac ? '⌘' : 'Ctrl')
    .replace(/Command/g, '⌘')
    .replace(/Control/g, 'Ctrl')
    .replace(/Shift/g, isMac ? '⇧' : 'Shift')
    .replace(/Option/g, '⌥')
    .replace(/Alt/g, 'Alt')
    .replace(/\+/g, isMac ? '' : '+');
}

/**
 * 验证快捷键是否可用
 */
export function isShortcutAvailable(accelerator: string): boolean {
  const usedShortcuts = Object.values(DEFAULT_SHORTCUTS).map(s => s.accelerator);
  return !usedShortcuts.includes(accelerator);
}

