/**
 * ProjectService - 项目管理服务
 * 
 * 负责项目的 CRUD 操作和业务逻辑
 * 
 * 功能：
 * - 创建、读取、更新、删除项目
 * - 管理项目设置和自定义指令
 * - 项目归档和收藏
 * - 项目统计信息
 * 
 * 使用示例：
 * ```typescript
 * const projectService = new ProjectService(dbPath);
 * const project = await projectService.createProject({
 *   name: 'My Project',
 *   description: 'Description'
 * });
 * ```
 */

import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectStats,
  OperationResult,
  PaginationParams,
  PaginatedResult,
} from '../types';
import {
  createProject,
  serializeProject,
  deserializeProject,
  validateProjectName,
  validateCustomInstructions,
  isValidProjectStatus,
} from '../models/Project';

export class ProjectService {
  private db: Database.Database;
  private dbPath: string;

  constructor(dbPath: string) {
    this.dbPath = dbPath;
    this.db = this.initializeDatabase();
  }

  /**
   * 初始化数据库
   */
  private initializeDatabase(): Database.Database {
    try {
      // 确保数据库目录存在
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // 打开数据库连接
      const db = new Database(this.dbPath);
      
      // 启用 WAL 模式
      db.pragma('journal_mode = WAL');
      
      // 启用外键约束
      db.pragma('foreign_keys = ON');
      
      // 执行 schema
      this.executeSchema(db);
      
      console.log('✅ ProjectService 数据库初始化成功');
      return db;
    } catch (error) {
      console.error('❌ ProjectService 数据库初始化失败:', error);
      throw error;
    }
  }

  /**
   * 执行数据库 schema
   */
  private executeSchema(db: Database.Database): void {
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      db.exec(schema);
    } else {
      // 如果 schema 文件不存在，使用内联 schema
      db.exec(`
        CREATE TABLE IF NOT EXISTS projects (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          icon TEXT DEFAULT '📁',
          color TEXT DEFAULT '#D4AF37',
          owner_id TEXT NOT NULL DEFAULT 'default-user',
          custom_instructions TEXT,
          default_model TEXT,
          status TEXT DEFAULT 'active',
          is_favorite INTEGER DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          CHECK (status IN ('active', 'completed', 'archived')),
          CHECK (is_favorite IN (0, 1))
        );
        
        CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner_id);
        CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
        CREATE INDEX IF NOT EXISTS idx_projects_updated ON projects(updated_at DESC);
      `);
    }
  }

  // ==================== 创建操作 ====================

  /**
   * 创建项目
   */
  async createProject(
    input: CreateProjectInput,
    ownerId: string = 'default-user'
  ): Promise<OperationResult<Project>> {
    try {
      // 验证输入
      const nameValidation = validateProjectName(input.name);
      if (!nameValidation.valid) {
        return { success: false, error: nameValidation.error };
      }

      const instructionsValidation = validateCustomInstructions(input.customInstructions);
      if (!instructionsValidation.valid) {
        return { success: false, error: instructionsValidation.error };
      }

      // 创建项目对象
      const project = createProject(input, ownerId);
      
      // 保存到数据库
      const serialized = serializeProject(project);
      const stmt = this.db.prepare(`
        INSERT INTO projects (
          id, name, description, icon, color, owner_id,
          custom_instructions, default_model, status, is_favorite,
          created_at, updated_at
        ) VALUES (
          @id, @name, @description, @icon, @color, @owner_id,
          @custom_instructions, @default_model, @status, @is_favorite,
          @created_at, @updated_at
        )
      `);

      stmt.run(serialized);

      return { success: true, data: project };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'CREATE_FAILED' };
    }
  }

  // ==================== 读取操作 ====================

  /**
   * 获取单个项目
   */
  async getProject(id: string): Promise<OperationResult<Project>> {
    try {
      const stmt = this.db.prepare('SELECT * FROM projects WHERE id = ?');
      const row = stmt.get(id);

      if (!row) {
        return { success: false, error: '项目不存在', errorCode: 'NOT_FOUND' };
      }

      const project = deserializeProject(row);
      return { success: true, data: project };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'READ_FAILED' };
    }
  }

  /**
   * 获取项目列表
   */
  async getProjects(
    ownerId: string = 'default-user',
    options?: {
      status?: string;
      isFavorite?: boolean;
      pagination?: PaginationParams;
    }
  ): Promise<OperationResult<PaginatedResult<Project>>> {
    try {
      const { status, isFavorite, pagination } = options || {};
      const { page = 1, pageSize = 50, sortBy = 'updated_at', sortOrder = 'desc' } = pagination || {};

      // 构建查询条件
      const conditions: string[] = ['owner_id = ?'];
      const params: any[] = [ownerId];

      if (status) {
        conditions.push('status = ?');
        params.push(status);
      }

      if (isFavorite !== undefined) {
        conditions.push('is_favorite = ?');
        params.push(isFavorite ? 1 : 0);
      }

      const whereClause = conditions.join(' AND ');

      // 计算总数
      const countStmt = this.db.prepare(`SELECT COUNT(*) as count FROM projects WHERE ${whereClause}`);
      const { count } = countStmt.get(...params) as { count: number };

      // 查询数据
      const offset = (page - 1) * pageSize;
      const orderClause = `${sortBy} ${sortOrder.toUpperCase()}`;
      
      const stmt = this.db.prepare(`
        SELECT * FROM projects
        WHERE ${whereClause}
        ORDER BY ${orderClause}
        LIMIT ? OFFSET ?
      `);

      const rows = stmt.all(...params, pageSize, offset);
      const projects = rows.map(row => deserializeProject(row));

      return {
        success: true,
        data: {
          items: projects,
          total: count,
          page,
          pageSize,
          totalPages: Math.ceil(count / pageSize),
        },
      };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'READ_FAILED' };
    }
  }

  /**
   * 获取所有活跃项目
   */
  async getActiveProjects(ownerId: string = 'default-user'): Promise<OperationResult<Project[]>> {
    const result = await this.getProjects(ownerId, { status: 'active' });
    if (!result.success) return result;
    return { success: true, data: result.data!.items };
  }

  /**
   * 获取收藏的项目
   */
  async getFavoriteProjects(ownerId: string = 'default-user'): Promise<OperationResult<Project[]>> {
    const result = await this.getProjects(ownerId, { isFavorite: true });
    if (!result.success) return result;
    return { success: true, data: result.data!.items };
  }

  /**
   * 搜索项目
   */
  async searchProjects(
    query: string,
    ownerId: string = 'default-user'
  ): Promise<OperationResult<Project[]>> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM projects
        WHERE owner_id = ?
        AND (name LIKE ? OR description LIKE ?)
        ORDER BY updated_at DESC
        LIMIT 50
      `);

      const searchPattern = `%${query}%`;
      const rows = stmt.all(ownerId, searchPattern, searchPattern);
      const projects = rows.map(row => deserializeProject(row));

      return { success: true, data: projects };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'SEARCH_FAILED' };
    }
  }

  // ==================== 更新操作 ====================

  /**
   * 更新项目
   */
  async updateProject(
    id: string,
    updates: UpdateProjectInput
  ): Promise<OperationResult<Project>> {
    try {
      // 验证项目是否存在
      const existingResult = await this.getProject(id);
      if (!existingResult.success) return existingResult;

      // 验证更新数据
      if (updates.name !== undefined) {
        const validation = validateProjectName(updates.name);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }
      }

      if (updates.customInstructions !== undefined) {
        const validation = validateCustomInstructions(updates.customInstructions);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }
      }

      if (updates.status !== undefined && !isValidProjectStatus(updates.status)) {
        return { success: false, error: '无效的项目状态' };
      }

      // 构建更新语句
      const fields: string[] = [];
      const values: any[] = [];

      if (updates.name !== undefined) {
        fields.push('name = ?');
        values.push(updates.name.trim());
      }

      if (updates.description !== undefined) {
        fields.push('description = ?');
        values.push(updates.description?.trim() || null);
      }

      if (updates.icon !== undefined) {
        fields.push('icon = ?');
        values.push(updates.icon);
      }

      if (updates.color !== undefined) {
        fields.push('color = ?');
        values.push(updates.color);
      }

      if (updates.customInstructions !== undefined) {
        fields.push('custom_instructions = ?');
        values.push(JSON.stringify(updates.customInstructions));
      }

      if (updates.defaultModel !== undefined) {
        fields.push('default_model = ?');
        values.push(updates.defaultModel || null);
      }

      if (updates.status !== undefined) {
        fields.push('status = ?');
        values.push(updates.status);
      }

      if (updates.isFavorite !== undefined) {
        fields.push('is_favorite = ?');
        values.push(updates.isFavorite ? 1 : 0);
      }

      // 更新时间
      fields.push('updated_at = ?');
      values.push(new Date().toISOString());

      // 执行更新
      const stmt = this.db.prepare(`
        UPDATE projects
        SET ${fields.join(', ')}
        WHERE id = ?
      `);

      stmt.run(...values, id);

      // 返回更新后的项目
      return await this.getProject(id);
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'UPDATE_FAILED' };
    }
  }

  /**
   * 归档项目
   */
  async archiveProject(id: string): Promise<OperationResult<Project>> {
    return await this.updateProject(id, { status: 'archived' });
  }

  /**
   * 恢复归档的项目
   */
  async unarchiveProject(id: string): Promise<OperationResult<Project>> {
    return await this.updateProject(id, { status: 'active' });
  }

  /**
   * 标记项目为完成
   */
  async completeProject(id: string): Promise<OperationResult<Project>> {
    return await this.updateProject(id, { status: 'completed' });
  }

  /**
   * 切换项目收藏状态
   */
  async toggleFavorite(id: string): Promise<OperationResult<Project>> {
    const result = await this.getProject(id);
    if (!result.success) return result;
    
    return await this.updateProject(id, { isFavorite: !result.data!.isFavorite });
  }

  // ==================== 删除操作 ====================

  /**
   * 删除项目（级联删除关联数据）
   */
  async deleteProject(id: string): Promise<OperationResult<void>> {
    try {
      // 验证项目是否存在
      const existingResult = await this.getProject(id);
      if (!existingResult.success) return existingResult as OperationResult<void>;

      // 删除项目（外键约束会自动删除关联的文档和记忆）
      const stmt = this.db.prepare('DELETE FROM projects WHERE id = ?');
      stmt.run(id);

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'DELETE_FAILED' };
    }
  }

  /**
   * 批量删除项目
   */
  async deleteProjects(ids: string[]): Promise<OperationResult<{ deletedCount: number }>> {
    try {
      let deletedCount = 0;
      
      for (const id of ids) {
        const result = await this.deleteProject(id);
        if (result.success) deletedCount++;
      }

      return { success: true, data: { deletedCount } };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'BATCH_DELETE_FAILED' };
    }
  }

  // ==================== 统计信息 ====================

  /**
   * 获取项目统计信息
   */
  async getProjectStats(id: string): Promise<OperationResult<ProjectStats>> {
    try {
      const stmt = this.db.prepare(`
        SELECT 
          p.id,
          p.name,
          COUNT(DISTINCT pd.id) as document_count,
          COUNT(DISTINCT m.id) as memory_count,
          p.updated_at as last_updated
        FROM projects p
        LEFT JOIN project_documents pd ON p.id = pd.project_id
        LEFT JOIN memories m ON p.id = m.project_id
        WHERE p.id = ?
        GROUP BY p.id, p.name, p.updated_at
      `);

      const row = stmt.get(id);
      if (!row) {
        return { success: false, error: '项目不存在', errorCode: 'NOT_FOUND' };
      }

      const stats: ProjectStats = {
        id: row.id,
        name: row.name,
        documentCount: row.document_count,
        memoryCount: row.memory_count,
        lastUpdated: row.last_updated,
      };

      return { success: true, data: stats };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'STATS_FAILED' };
    }
  }

  /**
   * 获取所有项目的统计概览
   */
  async getAllProjectsStats(
    ownerId: string = 'default-user'
  ): Promise<OperationResult<{ total: number; active: number; archived: number; favorite: number }>> {
    try {
      const stmt = this.db.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
          SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) as archived,
          SUM(CASE WHEN is_favorite = 1 THEN 1 ELSE 0 END) as favorite
        FROM projects
        WHERE owner_id = ?
      `);

      const stats = stmt.get(ownerId) as any;
      return { success: true, data: stats };
    } catch (error: any) {
      return { success: false, error: error.message, errorCode: 'STATS_FAILED' };
    }
  }

  // ==================== 数据库维护 ====================

  /**
   * 优化数据库
   */
  async optimize(): Promise<OperationResult<void>> {
    try {
      this.db.exec('VACUUM');
      this.db.exec('ANALYZE');
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  /**
   * 关闭数据库连接
   */
  close(): void {
    if (this.db) {
      this.db.close();
      console.log('✅ ProjectService 数据库连接已关闭');
    }
  }
}

