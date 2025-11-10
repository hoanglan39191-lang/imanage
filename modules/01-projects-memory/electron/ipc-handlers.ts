/**
 * Electron IPC Handlers for Projects + Memory System
 * 
 * 注册所有项目和记忆相关的 IPC 处理器
 * 连接渲染进程和主进程的 ProjectService
 */

import { ipcMain, type IpcMainInvokeEvent } from 'electron';
import { ProjectService } from '../services/ProjectService';
import type {
  CreateProjectInput,
  UpdateProjectInput,
  PaginationParams,
} from '../types';

/**
 * 注册项目相关的 IPC handlers
 */
export function registerProjectIPCHandlers(projectService: ProjectService) {
  // ==================== 项目 CRUD ====================

  /**
   * 获取项目列表
   */
  ipcMain.handle(
    'project:list',
    async (
      event: IpcMainInvokeEvent,
      options: {
        userId?: string;
        pagination?: PaginationParams;
        status?: string;
        isFavorite?: boolean;
      } = {}
    ) => {
      try {
        const { userId = 'default-user', pagination, status, isFavorite } = options;
        
        return await projectService.getProjects(userId, {
          pagination,
          status,
          isFavorite,
        });
      } catch (error: any) {
        console.error('IPC Error [project:list]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 获取单个项目
   */
  ipcMain.handle(
    'project:get',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await projectService.getProject(id);
      } catch (error: any) {
        console.error('IPC Error [project:get]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 获取活跃项目
   */
  ipcMain.handle(
    'project:list-active',
    async (event: IpcMainInvokeEvent, userId: string = 'default-user') => {
      try {
        return await projectService.getActiveProjects(userId);
      } catch (error: any) {
        console.error('IPC Error [project:list-active]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 获取收藏项目
   */
  ipcMain.handle(
    'project:list-favorites',
    async (event: IpcMainInvokeEvent, userId: string = 'default-user') => {
      try {
        return await projectService.getFavoriteProjects(userId);
      } catch (error: any) {
        console.error('IPC Error [project:list-favorites]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 搜索项目
   */
  ipcMain.handle(
    'project:search',
    async (
      event: IpcMainInvokeEvent,
      query: string,
      userId: string = 'default-user'
    ) => {
      try {
        return await projectService.searchProjects(query, userId);
      } catch (error: any) {
        console.error('IPC Error [project:search]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 创建项目
   */
  ipcMain.handle(
    'project:create',
    async (
      event: IpcMainInvokeEvent,
      input: CreateProjectInput,
      userId: string = 'default-user'
    ) => {
      try {
        return await projectService.createProject(input, userId);
      } catch (error: any) {
        console.error('IPC Error [project:create]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 更新项目
   */
  ipcMain.handle(
    'project:update',
    async (
      event: IpcMainInvokeEvent,
      id: string,
      updates: UpdateProjectInput
    ) => {
      try {
        return await projectService.updateProject(id, updates);
      } catch (error: any) {
        console.error('IPC Error [project:update]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 删除项目
   */
  ipcMain.handle(
    'project:delete',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await projectService.deleteProject(id);
      } catch (error: any) {
        console.error('IPC Error [project:delete]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 批量删除项目
   */
  ipcMain.handle(
    'project:delete-batch',
    async (event: IpcMainInvokeEvent, ids: string[]) => {
      try {
        return await projectService.deleteProjects(ids);
      } catch (error: any) {
        console.error('IPC Error [project:delete-batch]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  // ==================== 项目状态操作 ====================

  /**
   * 归档项目
   */
  ipcMain.handle(
    'project:archive',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await projectService.archiveProject(id);
      } catch (error: any) {
        console.error('IPC Error [project:archive]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 恢复归档项目
   */
  ipcMain.handle(
    'project:unarchive',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await projectService.unarchiveProject(id);
      } catch (error: any) {
        console.error('IPC Error [project:unarchive]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 标记项目完成
   */
  ipcMain.handle(
    'project:complete',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await projectService.completeProject(id);
      } catch (error: any) {
        console.error('IPC Error [project:complete]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 切换收藏状态
   */
  ipcMain.handle(
    'project:toggle-favorite',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await projectService.toggleFavorite(id);
      } catch (error: any) {
        console.error('IPC Error [project:toggle-favorite]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  // ==================== 统计信息 ====================

  /**
   * 获取项目统计
   */
  ipcMain.handle(
    'project:get-stats',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await projectService.getProjectStats(id);
      } catch (error: any) {
        console.error('IPC Error [project:get-stats]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 获取所有项目统计概览
   */
  ipcMain.handle(
    'project:get-all-stats',
    async (event: IpcMainInvokeEvent, userId: string = 'default-user') => {
      try {
        return await projectService.getAllProjectsStats(userId);
      } catch (error: any) {
        console.error('IPC Error [project:get-all-stats]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  console.log('✅ Project IPC handlers registered');
}

/**
 * 移除项目相关的 IPC handlers
 */
export function unregisterProjectIPCHandlers() {
  const handlers = [
    'project:list',
    'project:get',
    'project:list-active',
    'project:list-favorites',
    'project:search',
    'project:create',
    'project:update',
    'project:delete',
    'project:delete-batch',
    'project:archive',
    'project:unarchive',
    'project:complete',
    'project:toggle-favorite',
    'project:get-stats',
    'project:get-all-stats',
  ];

  handlers.forEach(channel => {
    ipcMain.removeHandler(channel);
  });

  console.log('✅ Project IPC handlers unregistered');
}

// ==================== 类型定义（供 preload.js 使用）====================

/**
 * Electron API 类型定义
 * 应在 preload.js 中暴露给渲染进程
 */
export interface ProjectElectronAPI {
  list: (options?: {
    userId?: string;
    pagination?: PaginationParams;
    status?: string;
    isFavorite?: boolean;
  }) => Promise<any>;
  
  get: (id: string) => Promise<any>;
  
  listActive: (userId?: string) => Promise<any>;
  
  listFavorites: (userId?: string) => Promise<any>;
  
  search: (query: string, userId?: string) => Promise<any>;
  
  create: (input: CreateProjectInput, userId?: string) => Promise<any>;
  
  update: (id: string, updates: UpdateProjectInput) => Promise<any>;
  
  delete: (id: string) => Promise<any>;
  
  deleteBatch: (ids: string[]) => Promise<any>;
  
  archive: (id: string) => Promise<any>;
  
  unarchive: (id: string) => Promise<any>;
  
  complete: (id: string) => Promise<any>;
  
  toggleFavorite: (id: string) => Promise<any>;
  
  getStats: (id: string) => Promise<any>;
  
  getAllStats: (userId?: string) => Promise<any>;
}

/**
 * Window 全局类型扩展
 */
declare global {
  interface Window {
    electronAPI?: {
      project?: ProjectElectronAPI;
    };
  }
}

