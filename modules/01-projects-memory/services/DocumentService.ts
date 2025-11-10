/**
 * DocumentService - 文档管理服务
 * 
 * 负责项目文档的 CRUD 操作和文件处理
 * 
 * 功能：
 * - 上传和管理文档
 * - 支持多种文件格式（MD, PDF, TXT, 代码）
 * - 文件大小和类型验证
 * - 文档搜索和标签管理
 * - 全文搜索（FTS5）
 * 
 * 使用示例：
 * ```typescript
 * const documentService = new DocumentService(dbPath);
 * const result = await documentService.uploadDocument({
 *   projectId: 'proj_123',
 *   name: 'README.md',
 *   type: 'markdown',
 *   content: '# Hello World'
 * });
 * ```
 */

import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import type {
  ProjectDocument,
  CreateDocumentInput,
  DocumentSearchResult,
  OperationResult,
} from '../types';
import {
  createDocument,
  serializeDocument,
  deserializeDocument,
  validateDocumentName,
  validateDocumentSize,
  inferDocumentType,
  chunkDocument,
  getDocumentStats,
} from '../models/ProjectDocument';

export class DocumentService {
  private db: Database.Database;
  private dbPath: string;
  
  // 配置常量
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private readonly ALLOWED_TYPES = ['markdown', 'pdf', 'text', 'code', 'json', 'html'];
  private readonly CHUNK_SIZE = 1000; // 文档分块大小

  constructor(dbPath: string) {
    this.dbPath = dbPath;
    this.db = this.initializeDatabase();
  }

  /**
   * 初始化数据库连接
   */
  private initializeDatabase(): Database.Database {
    try {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const db = new Database(this.dbPath);
      db.pragma('journal_mode = WAL');
      db.pragma('foreign_keys = ON');

      console.log('✅ DocumentService 数据库初始化成功');
      return db;
    } catch (error) {
      console.error('❌ DocumentService 数据库初始化失败:', error);
      throw error;
    }
  }

  // ==================== 文档上传 ====================

  /**
   * 上传文档
   */
  async uploadDocument(input: CreateDocumentInput): Promise<OperationResult<ProjectDocument>> {
    try {
      // 验证文档名称
      const nameValidation = validateDocumentName(input.name);
      if (!nameValidation.valid) {
        return { success: false, error: nameValidation.error };
      }

      // 验证文件大小
      const sizeValidation = validateDocumentSize(input.fileSize || input.content.length);
      if (!sizeValidation.valid) {
        return { success: false, error: sizeValidation.error };
      }

      // 验证文件类型
      if (!this.ALLOWED_TYPES.includes(input.type)) {
        return {
          success: false,
          error: `不支持的文件类型: ${input.type}`,
          errorCode: 'INVALID_FILE_TYPE',
        };
      }

      // 创建文档对象
      const document = createDocument(input);

      // 保存到数据库
      const serialized = serializeDocument(document);
      const stmt = this.db.prepare(`
        INSERT INTO project_documents (
          id, project_id, name, type, content, file_path, file_size,
          embedding_vector, tags, created_at, updated_at
        ) VALUES (
          @id, @project_id, @name, @type, @content, @file_path, @file_size,
          @embedding_vector, @tags, @created_at, @updated_at
        )
      `);

      stmt.run(serialized);

      return { success: true, data: document };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '上传文档失败',
        errorCode: 'UPLOAD_FAILED',
      };
    }
  }

  /**
   * 批量上传文档
   */
  async uploadDocuments(
    documents: CreateDocumentInput[]
  ): Promise<OperationResult<{ uploaded: number; failed: number }>> {
    try {
      let uploaded = 0;
      let failed = 0;

      for (const doc of documents) {
        const result = await this.uploadDocument(doc);
        if (result.success) {
          uploaded++;
        } else {
          failed++;
        }
      }

      return {
        success: true,
        data: { uploaded, failed },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '批量上传失败',
        errorCode: 'BATCH_UPLOAD_FAILED',
      };
    }
  }

  // ==================== 文档查询 ====================

  /**
   * 获取单个文档
   */
  async getDocument(id: string): Promise<OperationResult<ProjectDocument>> {
    try {
      const stmt = this.db.prepare('SELECT * FROM project_documents WHERE id = ?');
      const row = stmt.get(id);

      if (!row) {
        return {
          success: false,
          error: '文档不存在',
          errorCode: 'NOT_FOUND',
        };
      }

      const document = deserializeDocument(row);
      return { success: true, data: document };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取文档失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  /**
   * 获取项目的所有文档
   */
  async getDocuments(projectId: string): Promise<OperationResult<ProjectDocument[]>> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM project_documents
        WHERE project_id = ?
        ORDER BY created_at DESC
      `);

      const rows = stmt.all(projectId);
      const documents = rows.map(row => deserializeDocument(row));

      return { success: true, data: documents };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取文档列表失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  /**
   * 按类型获取文档
   */
  async getDocumentsByType(
    projectId: string,
    type: string
  ): Promise<OperationResult<ProjectDocument[]>> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM project_documents
        WHERE project_id = ? AND type = ?
        ORDER BY created_at DESC
      `);

      const rows = stmt.all(projectId, type);
      const documents = rows.map(row => deserializeDocument(row));

      return { success: true, data: documents };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取文档失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  // ==================== 全文搜索 ====================

  /**
   * 全文搜索文档
   */
  async searchDocuments(
    query: string,
    projectId?: string,
    limit: number = 10
  ): Promise<OperationResult<DocumentSearchResult[]>> {
    try {
      let sql = `
        SELECT d.*, fts.rank
        FROM documents_fts fts
        JOIN project_documents d ON fts.document_id = d.id
        WHERE documents_fts MATCH ?
      `;

      const params: any[] = [query];

      if (projectId) {
        sql += ' AND d.project_id = ?';
        params.push(projectId);
      }

      sql += ' ORDER BY fts.rank LIMIT ?';
      params.push(limit);

      const stmt = this.db.prepare(sql);
      const rows = stmt.all(...params);

      const results: DocumentSearchResult[] = rows.map((row: any) => ({
        document: deserializeDocument(row),
        score: -row.rank, // FTS5 rank 是负数，转为正数
        highlights: this.extractHighlights(row.content, query),
      }));

      return { success: true, data: results };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '搜索失败',
        errorCode: 'SEARCH_FAILED',
      };
    }
  }

  /**
   * 提取搜索高亮片段
   */
  private extractHighlights(content: string, query: string, maxLength: number = 200): string[] {
    const highlights: string[] = [];
    const terms = query.toLowerCase().split(/\s+/);
    const contentLower = content.toLowerCase();

    for (const term of terms) {
      let index = contentLower.indexOf(term);
      while (index !== -1 && highlights.length < 3) {
        const start = Math.max(0, index - 50);
        const end = Math.min(content.length, index + term.length + 50);
        const snippet = content.substring(start, end);
        highlights.push(
          (start > 0 ? '...' : '') + snippet + (end < content.length ? '...' : '')
        );
        index = contentLower.indexOf(term, index + 1);
      }
    }

    return highlights;
  }

  // ==================== 标签管理 ====================

  /**
   * 更新文档标签
   */
  async updateDocumentTags(
    id: string,
    tags: string[]
  ): Promise<OperationResult<ProjectDocument>> {
    try {
      const stmt = this.db.prepare(`
        UPDATE project_documents
        SET tags = ?, updated_at = ?
        WHERE id = ?
      `);

      stmt.run(tags.join(','), new Date().toISOString(), id);

      return await this.getDocument(id);
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '更新标签失败',
        errorCode: 'UPDATE_FAILED',
      };
    }
  }

  /**
   * 按标签获取文档
   */
  async getDocumentsByTag(
    projectId: string,
    tag: string
  ): Promise<OperationResult<ProjectDocument[]>> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM project_documents
        WHERE project_id = ? AND tags LIKE ?
        ORDER BY created_at DESC
      `);

      const rows = stmt.all(projectId, `%${tag}%`);
      const documents = rows.map(row => deserializeDocument(row));

      return { success: true, data: documents };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取文档失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  /**
   * 获取项目的所有标签
   */
  async getProjectTags(projectId: string): Promise<OperationResult<string[]>> {
    try {
      const stmt = this.db.prepare(`
        SELECT DISTINCT tags FROM project_documents
        WHERE project_id = ? AND tags IS NOT NULL AND tags != ''
      `);

      const rows = stmt.all(projectId) as Array<{ tags: string }>;
      const tagSet = new Set<string>();

      rows.forEach(row => {
        if (row.tags) {
          row.tags.split(',').forEach(tag => {
            const trimmed = tag.trim();
            if (trimmed) tagSet.add(trimmed);
          });
        }
      });

      return { success: true, data: Array.from(tagSet).sort() };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取标签失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  // ==================== 文档更新和删除 ====================

  /**
   * 更新文档内容
   */
  async updateDocument(
    id: string,
    updates: {
      name?: string;
      content?: string;
      tags?: string[];
    }
  ): Promise<OperationResult<ProjectDocument>> {
    try {
      const fields: string[] = [];
      const values: any[] = [];

      if (updates.name !== undefined) {
        const validation = validateDocumentName(updates.name);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }
        fields.push('name = ?');
        values.push(updates.name);
      }

      if (updates.content !== undefined) {
        fields.push('content = ?');
        values.push(updates.content);
      }

      if (updates.tags !== undefined) {
        fields.push('tags = ?');
        values.push(updates.tags.join(','));
      }

      if (fields.length === 0) {
        return await this.getDocument(id);
      }

      fields.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);

      const stmt = this.db.prepare(`
        UPDATE project_documents
        SET ${fields.join(', ')}
        WHERE id = ?
      `);

      stmt.run(...values);

      return await this.getDocument(id);
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '更新文档失败',
        errorCode: 'UPDATE_FAILED',
      };
    }
  }

  /**
   * 删除文档
   */
  async deleteDocument(id: string): Promise<OperationResult<void>> {
    try {
      const stmt = this.db.prepare('DELETE FROM project_documents WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '删除文档失败',
        errorCode: 'DELETE_FAILED',
      };
    }
  }

  /**
   * 删除项目的所有文档
   */
  async deleteProjectDocuments(projectId: string): Promise<OperationResult<{ deletedCount: number }>> {
    try {
      const stmt = this.db.prepare('DELETE FROM project_documents WHERE project_id = ?');
      const result = stmt.run(projectId);

      return {
        success: true,
        data: { deletedCount: result.changes },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '删除文档失败',
        errorCode: 'DELETE_FAILED',
      };
    }
  }

  // ==================== 统计信息 ====================

  /**
   * 获取文档统计
   */
  async getDocumentStats(id: string): Promise<OperationResult<ReturnType<typeof getDocumentStats>>> {
    try {
      const result = await this.getDocument(id);
      if (!result.success || !result.data) {
        return result as any;
      }

      const stats = getDocumentStats(result.data);
      return { success: true, data: stats };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取统计失败',
        errorCode: 'STATS_FAILED',
      };
    }
  }

  /**
   * 获取项目文档统计
   */
  async getProjectDocumentStats(projectId: string): Promise<OperationResult<{
    total: number;
    byType: Record<string, number>;
    totalSize: number;
  }>> {
    try {
      const stmt = this.db.prepare(`
        SELECT 
          COUNT(*) as total,
          type,
          SUM(file_size) as total_size
        FROM project_documents
        WHERE project_id = ?
        GROUP BY type
      `);

      const rows = stmt.all(projectId) as Array<{
        total: number;
        type: string;
        total_size: number;
      }>;

      const byType: Record<string, number> = {};
      let total = 0;
      let totalSize = 0;

      rows.forEach(row => {
        byType[row.type] = row.total;
        total += row.total;
        totalSize += row.total_size || 0;
      });

      return {
        success: true,
        data: { total, byType, totalSize },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取统计失败',
        errorCode: 'STATS_FAILED',
      };
    }
  }

  // ==================== 工具方法 ====================

  /**
   * 文档分块（用于 RAG）
   */
  async chunkDocument(id: string, chunkSize?: number): Promise<OperationResult<string[]>> {
    try {
      const result = await this.getDocument(id);
      if (!result.success || !result.data) {
        return result as any;
      }

      const chunks = chunkDocument(result.data.content, {
        chunkSize: chunkSize || this.CHUNK_SIZE,
        overlap: 200,
      });

      return { success: true, data: chunks };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '文档分块失败',
        errorCode: 'CHUNK_FAILED',
      };
    }
  }

  /**
   * 关闭数据库连接
   */
  close(): void {
    if (this.db) {
      this.db.close();
      console.log('✅ DocumentService 数据库连接已关闭');
    }
  }
}

