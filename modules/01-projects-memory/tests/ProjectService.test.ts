/**
 * ProjectService 单元测试
 * 
 * 测试所有 CRUD 操作和业务逻辑
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { ProjectService } from '../services/ProjectService';
import type { CreateProjectInput } from '../types';

// 测试数据库路径
const TEST_DB_PATH = path.join(__dirname, 'test-projects.db');

describe('ProjectService', () => {
  let projectService: ProjectService;
  const testOwnerId = 'test-user-123';

  beforeEach(() => {
    // 删除旧的测试数据库
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
    
    // 创建新的服务实例
    projectService = new ProjectService(TEST_DB_PATH);
  });

  afterEach(() => {
    // 关闭数据库连接
    projectService.close();
    
    // 清理测试数据库
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  // ==================== 创建项目测试 ====================

  describe('createProject', () => {
    it('应该成功创建一个基本项目', async () => {
      const input: CreateProjectInput = {
        name: '测试项目',
        description: '这是一个测试项目',
      };

      const result = await projectService.createProject(input, testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.id).toBeDefined();
      expect(result.data?.name).toBe('测试项目');
      expect(result.data?.description).toBe('这是一个测试项目');
      expect(result.data?.ownerId).toBe(testOwnerId);
      expect(result.data?.status).toBe('active');
      expect(result.data?.isFavorite).toBe(false);
    });

    it('应该创建带有自定义指令的项目', async () => {
      const input: CreateProjectInput = {
        name: '带指令的项目',
        customInstructions: {
          systemPrompt: '你是一个专业的助手',
          role: '技术顾问',
          background: '有丰富的经验',
          outputFormat: 'Markdown 格式',
        },
      };

      const result = await projectService.createProject(input, testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.customInstructions).toBeDefined();
      expect(result.data?.customInstructions?.systemPrompt).toBe('你是一个专业的助手');
    });

    it('应该拒绝空名称的项目', async () => {
      const input: CreateProjectInput = {
        name: '',
      };

      const result = await projectService.createProject(input, testOwnerId);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('应该拒绝名称过长的项目', async () => {
      const input: CreateProjectInput = {
        name: 'a'.repeat(101),
      };

      const result = await projectService.createProject(input, testOwnerId);

      expect(result.success).toBe(false);
      expect(result.error).toContain('不能超过');
    });

    it('应该使用默认图标和颜色', async () => {
      const input: CreateProjectInput = {
        name: '默认样式项目',
      };

      const result = await projectService.createProject(input, testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.icon).toBeDefined();
      expect(result.data?.color).toBeDefined();
    });

    it('应该允许自定义图标和颜色', async () => {
      const input: CreateProjectInput = {
        name: '自定义样式项目',
        icon: '🚀',
        color: '#FF6B6B',
      };

      const result = await projectService.createProject(input, testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.icon).toBe('🚀');
      expect(result.data?.color).toBe('#FF6B6B');
    });
  });

  // ==================== 读取项目测试 ====================

  describe('getProject', () => {
    it('应该能够获取存在的项目', async () => {
      // 先创建项目
      const createResult = await projectService.createProject(
        { name: '测试项目' },
        testOwnerId
      );
      const projectId = createResult.data!.id;

      // 获取项目
      const result = await projectService.getProject(projectId);

      expect(result.success).toBe(true);
      expect(result.data?.id).toBe(projectId);
      expect(result.data?.name).toBe('测试项目');
    });

    it('应该返回错误当项目不存在', async () => {
      const result = await projectService.getProject('non-existent-id');

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
    });
  });

  describe('getProjects', () => {
    beforeEach(async () => {
      // 创建多个测试项目
      await projectService.createProject({ name: '项目1' }, testOwnerId);
      await projectService.createProject({ name: '项目2' }, testOwnerId);
      await projectService.createProject({ name: '项目3' }, testOwnerId);
    });

    it('应该获取用户的所有项目', async () => {
      const result = await projectService.getProjects(testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.items.length).toBe(3);
    });

    it('应该支持分页', async () => {
      const result = await projectService.getProjects(testOwnerId, {
        pagination: { page: 1, pageSize: 2 },
      });

      expect(result.success).toBe(true);
      expect(result.data?.items.length).toBe(2);
      expect(result.data?.total).toBe(3);
      expect(result.data?.totalPages).toBe(2);
    });

    it('应该能够按状态过滤', async () => {
      // 归档一个项目
      const projects = await projectService.getProjects(testOwnerId);
      await projectService.archiveProject(projects.data!.items[0].id);

      // 查询活跃项目
      const result = await projectService.getProjects(testOwnerId, {
        status: 'active',
      });

      expect(result.success).toBe(true);
      expect(result.data?.items.length).toBe(2);
    });

    it('应该能够按收藏状态过滤', async () => {
      // 收藏一个项目
      const projects = await projectService.getProjects(testOwnerId);
      await projectService.toggleFavorite(projects.data!.items[0].id);

      // 查询收藏项目
      const result = await projectService.getProjects(testOwnerId, {
        isFavorite: true,
      });

      expect(result.success).toBe(true);
      expect(result.data?.items.length).toBe(1);
    });
  });

  describe('searchProjects', () => {
    beforeEach(async () => {
      await projectService.createProject(
        { name: 'React 项目', description: '前端开发' },
        testOwnerId
      );
      await projectService.createProject(
        { name: 'Node.js 项目', description: '后端开发' },
        testOwnerId
      );
      await projectService.createProject(
        { name: 'Python 项目', description: '机器学习' },
        testOwnerId
      );
    });

    it('应该能够按名称搜索', async () => {
      const result = await projectService.searchProjects('React', testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
      expect(result.data?.[0].name).toContain('React');
    });

    it('应该能够按描述搜索', async () => {
      const result = await projectService.searchProjects('开发', testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBeGreaterThanOrEqual(2);
    });

    it('搜索不存在的内容应返回空数组', async () => {
      const result = await projectService.searchProjects('不存在的项目', testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(0);
    });
  });

  // ==================== 更新项目测试 ====================

  describe('updateProject', () => {
    let projectId: string;

    beforeEach(async () => {
      const result = await projectService.createProject(
        { name: '原始项目' },
        testOwnerId
      );
      projectId = result.data!.id;
    });

    it('应该能够更新项目名称', async () => {
      const result = await projectService.updateProject(projectId, {
        name: '新名称',
      });

      expect(result.success).toBe(true);
      expect(result.data?.name).toBe('新名称');
    });

    it('应该能够更新项目描述', async () => {
      const result = await projectService.updateProject(projectId, {
        description: '新的描述',
      });

      expect(result.success).toBe(true);
      expect(result.data?.description).toBe('新的描述');
    });

    it('应该能够更新自定义指令', async () => {
      const result = await projectService.updateProject(projectId, {
        customInstructions: {
          systemPrompt: '新的提示词',
        },
      });

      expect(result.success).toBe(true);
      expect(result.data?.customInstructions?.systemPrompt).toBe('新的提示词');
    });

    it('应该能够更新项目状态', async () => {
      const result = await projectService.updateProject(projectId, {
        status: 'completed',
      });

      expect(result.success).toBe(true);
      expect(result.data?.status).toBe('completed');
    });

    it('应该拒绝无效的状态', async () => {
      const result = await projectService.updateProject(projectId, {
        status: 'invalid' as any,
      });

      expect(result.success).toBe(false);
    });

    it('更新不存在的项目应返回错误', async () => {
      const result = await projectService.updateProject('non-existent', {
        name: '新名称',
      });

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
    });
  });

  describe('archiveProject', () => {
    it('应该能够归档项目', async () => {
      const createResult = await projectService.createProject(
        { name: '待归档项目' },
        testOwnerId
      );
      const projectId = createResult.data!.id;

      const result = await projectService.archiveProject(projectId);

      expect(result.success).toBe(true);
      expect(result.data?.status).toBe('archived');
    });
  });

  describe('unarchiveProject', () => {
    it('应该能够恢复归档的项目', async () => {
      const createResult = await projectService.createProject(
        { name: '待恢复项目' },
        testOwnerId
      );
      const projectId = createResult.data!.id;

      await projectService.archiveProject(projectId);
      const result = await projectService.unarchiveProject(projectId);

      expect(result.success).toBe(true);
      expect(result.data?.status).toBe('active');
    });
  });

  describe('toggleFavorite', () => {
    it('应该能够切换收藏状态', async () => {
      const createResult = await projectService.createProject(
        { name: '收藏测试项目' },
        testOwnerId
      );
      const projectId = createResult.data!.id;

      // 第一次切换：收藏
      let result = await projectService.toggleFavorite(projectId);
      expect(result.success).toBe(true);
      expect(result.data?.isFavorite).toBe(true);

      // 第二次切换：取消收藏
      result = await projectService.toggleFavorite(projectId);
      expect(result.success).toBe(true);
      expect(result.data?.isFavorite).toBe(false);
    });
  });

  // ==================== 删除项目测试 ====================

  describe('deleteProject', () => {
    it('应该能够删除存在的项目', async () => {
      const createResult = await projectService.createProject(
        { name: '待删除项目' },
        testOwnerId
      );
      const projectId = createResult.data!.id;

      const result = await projectService.deleteProject(projectId);

      expect(result.success).toBe(true);

      // 验证项目已被删除
      const getResult = await projectService.getProject(projectId);
      expect(getResult.success).toBe(false);
    });

    it('删除不存在的项目应返回错误', async () => {
      const result = await projectService.deleteProject('non-existent');

      expect(result.success).toBe(false);
    });
  });

  describe('deleteProjects', () => {
    it('应该能够批量删除项目', async () => {
      const project1 = await projectService.createProject({ name: '项目1' }, testOwnerId);
      const project2 = await projectService.createProject({ name: '项目2' }, testOwnerId);
      const project3 = await projectService.createProject({ name: '项目3' }, testOwnerId);

      const ids = [project1.data!.id, project2.data!.id, project3.data!.id];
      const result = await projectService.deleteProjects(ids);

      expect(result.success).toBe(true);
      expect(result.data?.deletedCount).toBe(3);
    });
  });

  // ==================== 统计信息测试 ====================

  describe('getProjectStats', () => {
    it('应该返回项目的统计信息', async () => {
      const createResult = await projectService.createProject(
        { name: '统计测试项目' },
        testOwnerId
      );
      const projectId = createResult.data!.id;

      const result = await projectService.getProjectStats(projectId);

      expect(result.success).toBe(true);
      expect(result.data?.id).toBe(projectId);
      expect(result.data?.name).toBe('统计测试项目');
      expect(result.data?.documentCount).toBe(0);
      expect(result.data?.memoryCount).toBe(0);
    });
  });

  describe('getAllProjectsStats', () => {
    it('应该返回所有项目的统计概览', async () => {
      await projectService.createProject({ name: '项目1' }, testOwnerId);
      await projectService.createProject({ name: '项目2' }, testOwnerId);
      
      const projects = await projectService.getProjects(testOwnerId);
      await projectService.archiveProject(projects.data!.items[0].id);
      await projectService.toggleFavorite(projects.data!.items[1].id);

      const result = await projectService.getAllProjectsStats(testOwnerId);

      expect(result.success).toBe(true);
      expect(result.data?.total).toBe(2);
      expect(result.data?.active).toBe(1);
      expect(result.data?.archived).toBe(1);
      expect(result.data?.favorite).toBe(1);
    });
  });

  // ==================== 性能测试 ====================

  describe('Performance', () => {
    it('应该能够快速创建多个项目', async () => {
      const startTime = Date.now();

      for (let i = 0; i < 100; i++) {
        await projectService.createProject(
          { name: `性能测试项目 ${i}` },
          testOwnerId
        );
      }

      const duration = Date.now() - startTime;
      console.log(`创建 100 个项目耗时: ${duration}ms`);

      expect(duration).toBeLessThan(5000); // 应该在 5 秒内完成
    });

    it('应该能够快速查询大量项目', async () => {
      // 创建 50 个项目
      for (let i = 0; i < 50; i++) {
        await projectService.createProject(
          { name: `项目 ${i}` },
          testOwnerId
        );
      }

      const startTime = Date.now();
      const result = await projectService.getProjects(testOwnerId);
      const duration = Date.now() - startTime;

      console.log(`查询 50 个项目耗时: ${duration}ms`);

      expect(result.success).toBe(true);
      expect(duration).toBeLessThan(100); // 应该在 100ms 内完成
    });
  });
});

