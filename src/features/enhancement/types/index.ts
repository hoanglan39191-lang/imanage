/**
 * UI Enhancement Module Types
 * 
 * 定义 UI 增强模块的所有类型
 */

// ==================== 快捷键相关 ====================

/**
 * 快捷键定义
 */
export interface Shortcut {
  /** 快捷键 ID */
  id: string;
  
  /** 快捷键组合，如 'CommandOrControl+Shift+Space' */
  accelerator: string;
  
  /** 快捷键描述 */
  description: string;
  
  /** 是否全局（可在应用外使用） */
  global?: boolean;
  
  /** 回调函数 */
  handler: () => void;
  
  /** 是否启用 */
  enabled?: boolean;
}

/**
 * 快捷键类别
 */
export enum ShortcutCategory {
  APP = 'app',           // 应用级
  CONVERSATION = 'conversation',  // 对话级
  NAVIGATION = 'navigation',      // 导航
  EDITING = 'editing',            // 编辑
}

// ==================== Tray 相关 ====================

/**
 * Tray 菜单项
 */
export type TrayMenuItem =
  | TrayMenuItemNormal
  | TrayMenuItemSeparator
  | TrayMenuItemSubmenu
  | TrayMenuItemCheckbox
  | TrayMenuItemRadio;

/**
 * 普通菜单项
 */
export interface TrayMenuItemNormal {
  /** 菜单项 ID */
  id: string;

  /** 菜单项标签 */
  label: string;

  /** 快捷键（可选） */
  accelerator?: string;

  /** 图标（可选） */
  icon?: string;

  /** 点击处理函数 */
  click?: () => void;

  /** 菜单项类型 */
  type?: 'normal';

  /** 是否启用 */
  enabled?: boolean;
}

/**
 * 分隔符菜单项
 */
export interface TrayMenuItemSeparator {
  /** 菜单项 ID */
  id: string;

  /** 菜单项类型 */
  type: 'separator';
}

/**
 * 子菜单项
 */
export interface TrayMenuItemSubmenu {
  /** 菜单项 ID */
  id: string;

  /** 菜单项标签 */
  label: string;

  /** 菜单项类型 */
  type: 'submenu';

  /** 子菜单 */
  submenu: TrayMenuItem[];

  /** 快捷键（可选） */
  accelerator?: string;

  /** 图标（可选） */
  icon?: string;

  /** 是否启用 */
  enabled?: boolean;
}

/**
 * 复选框菜单项
 */
export interface TrayMenuItemCheckbox {
  /** 菜单项 ID */
  id: string;

  /** 菜单项标签 */
  label: string;

  /** 菜单项类型 */
  type: 'checkbox';

  /** 是否选中 */
  checked?: boolean;

  /** 点击处理函数 */
  click?: () => void;

  /** 是否启用 */
  enabled?: boolean;
}

/**
 * 单选按钮菜单项
 */
export interface TrayMenuItemRadio {
  /** 菜单项 ID */
  id: string;

  /** 菜单项标签 */
  label: string;

  /** 菜单项类型 */
  type: 'radio';

  /** 是否选中 */
  checked?: boolean;

  /** 点击处理函数 */
  click?: () => void;

  /** 是否启用 */
  enabled?: boolean;
}

// ==================== 命令面板相关 ====================

/**
 * 命令定义
 */
export interface Command {
  /** 命令 ID */
  id: string;
  
  /** 命令名称 */
  name: string;
  
  /** 命令描述 */
  description: string;
  
  /** 命令图标 */
  icon?: string;
  
  /** 快捷键 */
  shortcut?: string;
  
  /** 执行函数 */
  execute: (...args: any[]) => void | Promise<void>;
  
  /** 命令类别 */
  category?: string;
  
  /** 搜索关键词 */
  keywords?: string[];
}

// ==================== 搜索相关 ====================

/**
 * 搜索结果
 */
export interface SearchResult {
  /** 结果 ID */
  id: string;
  
  /** 结果类型 */
  type: 'conversation' | 'message' | 'project' | 'document';
  
  /** 标题 */
  title: string;
  
  /** 内容摘要 */
  snippet: string;
  
  /** 完整内容 */
  content?: string;
  
  /** 匹配高亮位置 */
  highlights?: Array<{ start: number; end: number }>;
  
  /** 所属对话/项目 */
  parent?: {
    id: string;
    name: string;
  };
  
  /** 创建时间 */
  createdAt: Date;
  
  /** 更新时间 */
  updatedAt: Date;
  
  /** 相关性评分 */
  score?: number;
}

// ==================== 设置相关 ====================

/**
 * 应用设置
 */
export interface AppSettings {
  /** 外观设置 */
  appearance: {
    theme: 'light' | 'dark' | 'auto';
    fontSize: number;
    fontFamily: string;
    accentColor: string;
  };
  
  /** 快捷键设置 */
  shortcuts: Record<string, string>;
  
  /** 通知设置 */
  notifications: {
    enabled: boolean;
    sound: boolean;
    badge: boolean;
  };
  
  /** 系统集成 */
  system: {
    trayIcon: boolean;
    startOnLogin: boolean;
    minimizeToTray: boolean;
  };
  
  /** API 配置 */
  api: {
    baseURL: string;
    timeout: number;
  };
}

// ==================== 导出相关 ====================

/**
 * 导出选项
 */
export interface ExportOptions {
  /** 导出格式 */
  format: 'markdown' | 'pdf' | 'text' | 'json';
  
  /** 是否包含图片 */
  includeImages?: boolean;
  
  /** 是否包含代码块 */
  includeCodeBlocks?: boolean;
  
  /** 是否包含元数据 */
  includeMetadata?: boolean;
  
  /** 自定义文件名 */
  filename?: string;
}

/**
 * 导出结果
 */
export interface ExportResult {
  /** 导出成功 */
  success: boolean;
  
  /** 文件路径 */
  filePath?: string;
  
  /** 错误信息 */
  error?: string;
  
  /** 文件大小（字节） */
  size?: number;
}

