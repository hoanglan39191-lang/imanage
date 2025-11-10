/**
 * Project Model
 * 
 * 项目实体模型，包含验证和工厂方法
 */

import type { Project, CreateProjectInput, CustomInstructions, ProjectStatus } from '../types';

/**
 * 生成唯一 ID
 */
export function generateProjectId(): string {
  return `proj_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * 生成默认颜色
 */
export function generateDefaultColor(): string {
  const colors = [
    '#D4AF37', // 金色
    '#FF6B6B', // 红色
    '#4ECDC4', // 青色
    '#45B7D1', // 蓝色
    '#96CEB4', // 绿色
    '#FFEAA7', // 黄色
    '#DFE6E9', // 灰色
    '#A29BFE', // 紫色
    '#FD79A8', // 粉色
    '#FDCB6E', // 橙色
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * 生成默认图标
 */
export function generateDefaultIcon(): string {
  const icons = ['📁', '📂', '🎯', '💡', '🚀', '⭐', '📝', '🔥', '💻', '🎨'];
  return icons[Math.floor(Math.random() * icons.length)];
}

/**
 * 验证项目名称
 */
export function validateProjectName(name: string): { valid: boolean; error?: string } {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: '项目名称不能为空' };
  }
  
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: '项目名称不能为空' };
  }
  
  if (trimmed.length > 100) {
    return { valid: false, error: '项目名称不能超过 100 个字符' };
  }
  
  return { valid: true };
}

/**
 * 验证自定义指令
 */
export function validateCustomInstructions(
  instructions?: CustomInstructions
): { valid: boolean; error?: string } {
  if (!instructions) {
    return { valid: true };
  }
  
  // 验证系统提示词长度
  if (instructions.systemPrompt && instructions.systemPrompt.length > 10000) {
    return { valid: false, error: '系统提示词不能超过 10000 个字符' };
  }
  
  // 验证角色定义长度
  if (instructions.role && instructions.role.length > 1000) {
    return { valid: false, error: '角色定义不能超过 1000 个字符' };
  }
  
  // 验证背景知识长度
  if (instructions.background && instructions.background.length > 10000) {
    return { valid: false, error: '背景知识不能超过 10000 个字符' };
  }
  
  return { valid: true };
}

/**
 * 创建新项目
 */
export function createProject(input: CreateProjectInput, ownerId: string = 'default-user'): Project {
  const now = new Date().toISOString();
  
  return {
    id: generateProjectId(),
    name: input.name.trim(),
    description: input.description?.trim(),
    icon: input.icon || generateDefaultIcon(),
    color: input.color || generateDefaultColor(),
    ownerId,
    customInstructions: input.customInstructions,
    defaultModel: input.defaultModel,
    status: 'active',
    isFavorite: false,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * 序列化项目为数据库存储格式
 */
export function serializeProject(project: Project): Record<string, any> {
  return {
    id: project.id,
    name: project.name,
    description: project.description || null,
    icon: project.icon,
    color: project.color,
    owner_id: project.ownerId,
    custom_instructions: project.customInstructions 
      ? JSON.stringify(project.customInstructions) 
      : null,
    default_model: project.defaultModel || null,
    status: project.status,
    is_favorite: project.isFavorite ? 1 : 0,
    created_at: project.createdAt,
    updated_at: project.updatedAt,
  };
}

/**
 * 从数据库行反序列化为项目对象
 */
export function deserializeProject(row: Record<string, any>): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    icon: row.icon,
    color: row.color,
    ownerId: row.owner_id,
    customInstructions: row.custom_instructions 
      ? JSON.parse(row.custom_instructions) 
      : undefined,
    defaultModel: row.default_model,
    status: row.status as ProjectStatus,
    isFavorite: Boolean(row.is_favorite),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * 检查项目状态是否有效
 */
export function isValidProjectStatus(status: string): status is ProjectStatus {
  return ['active', 'completed', 'archived'].includes(status);
}

/**
 * 格式化项目显示名称（带图标）
 */
export function formatProjectDisplayName(project: Project): string {
  return `${project.icon} ${project.name}`;
}

/**
 * 检查项目是否已归档
 */
export function isArchived(project: Project): boolean {
  return project.status === 'archived';
}

/**
 * 检查项目是否活跃
 */
export function isActive(project: Project): boolean {
  return project.status === 'active';
}

/**
 * 合并自定义指令
 */
export function mergeCustomInstructions(
  base?: CustomInstructions,
  updates?: CustomInstructions
): CustomInstructions | undefined {
  if (!base && !updates) return undefined;
  if (!base) return updates;
  if (!updates) return base;
  
  return {
    systemPrompt: updates.systemPrompt ?? base.systemPrompt,
    role: updates.role ?? base.role,
    background: updates.background ?? base.background,
    outputFormat: updates.outputFormat ?? base.outputFormat,
    additionalSettings: {
      ...base.additionalSettings,
      ...updates.additionalSettings,
    },
  };
}

/**
 * 构建完整的系统提示词
 */
export function buildSystemPrompt(instructions?: CustomInstructions): string {
  if (!instructions) return '';
  
  const parts: string[] = [];
  
  if (instructions.systemPrompt) {
    parts.push(instructions.systemPrompt);
  }
  
  if (instructions.role) {
    parts.push(`\n角色: ${instructions.role}`);
  }
  
  if (instructions.background) {
    parts.push(`\n背景知识:\n${instructions.background}`);
  }
  
  if (instructions.outputFormat) {
    parts.push(`\n输出格式:\n${instructions.outputFormat}`);
  }
  
  return parts.join('\n\n').trim();
}

