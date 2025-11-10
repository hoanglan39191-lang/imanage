/**
 * 应用常量定义
 */

// ==================== 应用信息 ====================

export const APP_NAME = 'iManage Chat';
export const APP_VERSION = '2.0.0';
export const APP_DESCRIPTION = '智能项目管理与团队协作 AI 客户端';

// ==================== API 配置 ====================

export const LIBRECHAT_URL = import.meta.env.VITE_LIBRECHAT_URL || 'http://54.198.95.211:3080';
export const LIBRECHAT_WS_URL = import.meta.env.VITE_LIBRECHAT_WS_URL || 'ws://54.198.95.211:3080';

// ==================== 本地存储 Key ====================

export const STORAGE_KEYS = {
  USER: 'librechat_user',
  TOKEN: 'librechat_token',
  THEME: 'librechat_theme',
  SELECTED_MODEL: 'librechat_selected_model',
  SIDEBAR_STATE: 'librechat_sidebar_state',
} as const;

// ==================== 默认值 ====================

export const DEFAULT_MODEL = 'gpt-4';
export const DEFAULT_CONVERSATION_TITLE = '新对话';
export const MAX_MESSAGE_LENGTH = 32000;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// ==================== UI 常量 ====================

export const SIDEBAR_WIDTH = 280;
export const MESSAGE_ANIMATION_DURATION = 400; // ms
export const TOAST_DURATION = 3000; // ms

// ==================== 支持的文件类型 ====================

export const SUPPORTED_FILE_TYPES = {
  documents: ['.pdf', '.txt', '.doc', '.docx', '.md'],
  images: ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
  code: ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c'],
} as const;

export const ACCEPTED_FILE_TYPES = [
  ...SUPPORTED_FILE_TYPES.documents,
  ...SUPPORTED_FILE_TYPES.images,
  ...SUPPORTED_FILE_TYPES.code,
].join(',');

// ==================== 模型提供商 ====================

export const MODEL_PROVIDERS = {
  LIBRECHAT: 'librechat',
  BEDROCK: 'bedrock',
  OPENAI: 'openai',
  ANTHROPIC: 'anthropic',
} as const;

// ==================== 错误消息 ====================

export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败，请检查网络设置',
  AUTH_FAILED: '认证失败，请重新登录',
  FILE_TOO_LARGE: '文件过大，请选择小于 10MB 的文件',
  UNSUPPORTED_FILE: '不支持的文件类型',
  MESSAGE_TOO_LONG: '消息过长，请缩短后重试',
  UNKNOWN_ERROR: '发生未知错误，请稍后重试',
} as const;

// ==================== 成功消息 ====================

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: '登录成功',
  REGISTER_SUCCESS: '注册成功',
  FILE_UPLOADED: '文件上传成功',
  CONVERSATION_CREATED: '创建新对话成功',
  CONVERSATION_DELETED: '删除对话成功',
} as const;

// ==================== Eva 设计系统颜色 ====================

export const COLORS = {
  BG_PRIMARY: '#0A0A0B',
  BG_SECONDARY: '#161618',
  BG_TERTIARY: '#1C1C1F',
  ACCENT_GOLD: '#D4AF37',
  ACCENT_GOLD_LIGHT: '#E8D5A6',
  ACCENT_GOLD_DARK: '#B8941F',
  ACCENT_HOVER: '#E5C158',
  TEXT_PRIMARY: '#FAFAF9',
  TEXT_SECONDARY: '#B8B8B0',
  TEXT_TERTIARY: '#78787A',
} as const;

// ==================== 动画配置 ====================

export const ANIMATION = {
  EASE_ELEGANT: 'cubic-bezier(0.23, 1, 0.32, 1)',
  DURATION_FAST: 200,
  DURATION_NORMAL: 400,
  DURATION_SLOW: 600,
} as const;

