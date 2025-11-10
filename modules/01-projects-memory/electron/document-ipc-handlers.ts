/**
 * Document IPC Handlers
 * 
 * 文档管理的 Electron IPC 处理器
 */

import { ipcMain, type IpcMainInvokeEvent } from 'electron';
import { DocumentService } from '../services/DocumentService';
import type { CreateDocumentInput } from '../types';

/**
 * 注册文档相关的 IPC handlers
 */
export function registerDocumentIPCHandlers(documentService: DocumentService) {
  // ==================== 文档上传 ====================

  /**
   * 上传单个文档
   */
  ipcMain.handle(
    'document:upload',
    async (event: IpcMainInvokeEvent, input: CreateDocumentInput) => {
      try {
        return await documentService.uploadDocument(input);
      } catch (error: any) {
        console.error('IPC Error [document:upload]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 批量上传文档
   */
  ipcMain.handle(
    'document:upload-batch',
    async (event: IpcMainInvokeEvent, inputs: CreateDocumentInput[]) => {
      try {
        return await documentService.uploadDocuments(inputs);
      } catch (error: any) {
        console.error('IPC Error [document:upload-batch]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  // ==================== 文档查询 ====================

  /**
   * 获取单个文档
   */
  ipcMain.handle(
    'document:get',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await documentService.getDocument(id);
      } catch (error: any) {
        console.error('IPC Error [document:get]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 获取项目的所有文档
   */
  ipcMain.handle(
    'document:list',
    async (event: IpcMainInvokeEvent, projectId: string) => {
      try {
        return await documentService.getDocuments(projectId);
      } catch (error: any) {
        console.error('IPC Error [document:list]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 按类型获取文档
   */
  ipcMain.handle(
    'document:list-by-type',
    async (event: IpcMainInvokeEvent, projectId: string, type: string) => {
      try {
        return await documentService.getDocumentsByType(projectId, type);
      } catch (error: any) {
        console.error('IPC Error [document:list-by-type]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  // ==================== 文档搜索 ====================

  /**
   * 全文搜索文档
   */
  ipcMain.handle(
    'document:search',
    async (
      event: IpcMainInvokeEvent,
      query: string,
      projectId?: string,
      limit?: number
    ) => {
      try {
        return await documentService.searchDocuments(query, projectId, limit);
      } catch (error: any) {
        console.error('IPC Error [document:search]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  // ==================== 标签管理 ====================

  /**
   * 更新文档标签
   */
  ipcMain.handle(
    'document:update-tags',
    async (event: IpcMainInvokeEvent, id: string, tags: string[]) => {
      try {
        return await documentService.updateDocumentTags(id, tags);
      } catch (error: any) {
        console.error('IPC Error [document:update-tags]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 按标签获取文档
   */
  ipcMain.handle(
    'document:list-by-tag',
    async (event: IpcMainInvokeEvent, projectId: string, tag: string) => {
      try {
        return await documentService.getDocumentsByTag(projectId, tag);
      } catch (error: any) {
        console.error('IPC Error [document:list-by-tag]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 获取项目的所有标签
   */
  ipcMain.handle(
    'document:get-tags',
    async (event: IpcMainInvokeEvent, projectId: string) => {
      try {
        return await documentService.getProjectTags(projectId);
      } catch (error: any) {
        console.error('IPC Error [document:get-tags]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  // ==================== 文档更新和删除 ====================

  /**
   * 更新文档
   */
  ipcMain.handle(
    'document:update',
    async (
      event: IpcMainInvokeEvent,
      id: string,
      updates: { name?: string; content?: string; tags?: string[] }
    ) => {
      try {
        return await documentService.updateDocument(id, updates);
      } catch (error: any) {
        console.error('IPC Error [document:update]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 删除文档
   */
  ipcMain.handle(
    'document:delete',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await documentService.deleteDocument(id);
      } catch (error: any) {
        console.error('IPC Error [document:delete]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 删除项目的所有文档
   */
  ipcMain.handle(
    'document:delete-all',
    async (event: IpcMainInvokeEvent, projectId: string) => {
      try {
        return await documentService.deleteProjectDocuments(projectId);
      } catch (error: any) {
        console.error('IPC Error [document:delete-all]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  // ==================== 统计信息 ====================

  /**
   * 获取文档统计
   */
  ipcMain.handle(
    'document:get-stats',
    async (event: IpcMainInvokeEvent, id: string) => {
      try {
        return await documentService.getDocumentStats(id);
      } catch (error: any) {
        console.error('IPC Error [document:get-stats]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 获取项目文档统计
   */
  ipcMain.handle(
    'document:get-project-stats',
    async (event: IpcMainInvokeEvent, projectId: string) => {
      try {
        return await documentService.getProjectDocumentStats(projectId);
      } catch (error: any) {
        console.error('IPC Error [document:get-project-stats]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  /**
   * 文档分块（用于 RAG）
   */
  ipcMain.handle(
    'document:chunk',
    async (event: IpcMainInvokeEvent, id: string, chunkSize?: number) => {
      try {
        return await documentService.chunkDocument(id, chunkSize);
      } catch (error: any) {
        console.error('IPC Error [document:chunk]:', error);
        return { success: false, error: error.message };
      }
    }
  );

  console.log('✅ Document IPC handlers registered');
}

/**
 * 移除文档相关的 IPC handlers
 */
export function unregisterDocumentIPCHandlers() {
  const handlers = [
    'document:upload',
    'document:upload-batch',
    'document:get',
    'document:list',
    'document:list-by-type',
    'document:search',
    'document:update-tags',
    'document:list-by-tag',
    'document:get-tags',
    'document:update',
    'document:delete',
    'document:delete-all',
    'document:get-stats',
    'document:get-project-stats',
    'document:chunk',
  ];

  handlers.forEach(channel => {
    ipcMain.removeHandler(channel);
  });

  console.log('✅ Document IPC handlers unregistered');
}

/**
 * Document Electron API 类型定义
 */
export interface DocumentElectronAPI {
  upload: (input: CreateDocumentInput) => Promise<any>;
  uploadBatch: (inputs: CreateDocumentInput[]) => Promise<any>;
  get: (id: string) => Promise<any>;
  list: (projectId: string) => Promise<any>;
  listByType: (projectId: string, type: string) => Promise<any>;
  search: (query: string, projectId?: string, limit?: number) => Promise<any>;
  updateTags: (id: string, tags: string[]) => Promise<any>;
  listByTag: (projectId: string, tag: string) => Promise<any>;
  getTags: (projectId: string) => Promise<any>;
  update: (id: string, updates: any) => Promise<any>;
  delete: (id: string) => Promise<any>;
  deleteAll: (projectId: string) => Promise<any>;
  getStats: (id: string) => Promise<any>;
  getProjectStats: (projectId: string) => Promise<any>;
  chunk: (id: string, chunkSize?: number) => Promise<any>;
}

