/**
 * DocumentService 单元测试
 * 
 * 测试文档 CRUD、搜索、标签管理等功能
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { DocumentService } from '../services/DocumentService';
import { ProjectService } from '../services/ProjectService';
import type { CreateDocumentInput } from '../types';

const TEST_DB_PATH = path.join(__dirname, 'test-documents.db');

describe('DocumentService', () => {
  let documentService: DocumentService;
  let projectService: ProjectService;
  let testProjectId: string;

  beforeEach(async () => {
    // 删除旧的测试数据库
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }

    // 创建服务实例
    projectService = new ProjectService(TEST_DB_PATH);
    documentService = new DocumentService(TEST_DB_PATH);

    // 创建测试项目
    const projectResult = await projectService.createProject({
      name: '测试项目',
    });
    testProjectId = projectResult.data!.id;
  });

  afterEach(() => {
    documentService.close();
    projectService.close();

    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  // ==================== 上传文档测试 ====================

  describe('uploadDocument', () => {
    it('应该成功上传一个文档', async () => {
      const input: CreateDocumentInput = {
        projectId: testProjectId,
        name: 'README.md',
        type: 'markdown',
        content: '# Hello World\n\nThis is a test document.',
        fileSize: 40,
        tags: ['test', 'readme'],
      };

      const result = await documentService.uploadDocument(input);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.id).toBeDefined();
      expect(result.data?.name).toBe('README.md');
      expect(result.data?.type).toBe('markdown');
      expect(result.data?.tags).toEqual(['test', 'readme']);
    });

    it('应该拒绝空名称的文档', async () => {
      const input: CreateDocumentInput = {
        projectId: testProjectId,
        name: '',
        type: 'text',
        content: 'Content',
      };

      const result = await documentService.uploadDocument(input);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('应该拒绝过大的文件', async () => {
      const input: CreateDocumentInput = {
        projectId: testProjectId,
        name: 'large.txt',
        type: 'text',
        content: 'x'.repeat(1000),
        fileSize: 11 * 1024 * 1024, // 11MB
      };

      const result = await documentService.uploadDocument(input);

      expect(result.success).toBe(false);
      expect(result.error).toContain('不能超过');
    });

    it('应该拒绝不支持的文件类型', async () => {
      const input: CreateDocumentInput = {
        projectId: testProjectId,
        name: 'file.xyz',
        type: 'invalid' as any,
        content: 'Content',
      };

      const result = await documentService.uploadDocument(input);

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe('INVALID_FILE_TYPE');
    });
  });

  describe('uploadDocuments', () => {
    it('应该能够批量上传文档', async () => {
      const inputs: CreateDocumentInput[] = [
        {
          projectId: testProjectId,
          name: 'doc1.md',
          type: 'markdown',
          content: '# Doc 1',
        },
        {
          projectId: testProjectId,
          name: 'doc2.txt',
          type: 'text',
          content: 'Doc 2 content',
        },
        {
          projectId: testProjectId,
          name: 'doc3.json',
          type: 'json',
          content: '{"key": "value"}',
        },
      ];

      const result = await documentService.uploadDocuments(inputs);

      expect(result.success).toBe(true);
      expect(result.data?.uploaded).toBe(3);
      expect(result.data?.failed).toBe(0);
    });
  });

  // ==================== 查询文档测试 ====================

  describe('getDocument', () => {
    it('应该能够获取存在的文档', async () => {
      const uploadResult = await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'test.md',
        type: 'markdown',
        content: 'Test content',
      });

      const documentId = uploadResult.data!.id;
      const result = await documentService.getDocument(documentId);

      expect(result.success).toBe(true);
      expect(result.data?.id).toBe(documentId);
      expect(result.data?.name).toBe('test.md');
    });

    it('应该返回错误当文档不存在', async () => {
      const result = await documentService.getDocument('non-existent');

      expect(result.success).toBe(false);
      expect(result.errorCode).toBe('NOT_FOUND');
    });
  });

  describe('getDocuments', () => {
    beforeEach(async () => {
      // 上传多个文档
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc1.md',
        type: 'markdown',
        content: 'Doc 1',
      });
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc2.txt',
        type: 'text',
        content: 'Doc 2',
      });
    });

    it('应该获取项目的所有文档', async () => {
      const result = await documentService.getDocuments(testProjectId);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(2);
    });

    it('应该按创建时间倒序排列', async () => {
      const result = await documentService.getDocuments(testProjectId);

      expect(result.success).toBe(true);
      const docs = result.data!;
      expect(docs[0].name).toBe('doc2.txt'); // 最后创建的
      expect(docs[1].name).toBe('doc1.md');
    });
  });

  describe('getDocumentsByType', () => {
    beforeEach(async () => {
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'readme.md',
        type: 'markdown',
        content: 'Markdown doc',
      });
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'notes.txt',
        type: 'text',
        content: 'Text doc',
      });
    });

    it('应该能够按类型筛选文档', async () => {
      const result = await documentService.getDocumentsByType(testProjectId, 'markdown');

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
      expect(result.data?.[0].type).toBe('markdown');
    });
  });

  // ==================== 搜索测试 ====================

  describe('searchDocuments', () => {
    beforeEach(async () => {
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'react-guide.md',
        type: 'markdown',
        content: 'React is a JavaScript library for building user interfaces.',
      });
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'vue-guide.md',
        type: 'markdown',
        content: 'Vue is a progressive framework for building user interfaces.',
      });
    });

    it('应该能够搜索文档内容', async () => {
      const result = await documentService.searchDocuments('React', testProjectId);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBeGreaterThan(0);
      expect(result.data?.[0].document.name).toContain('react');
    });

    it('应该返回搜索高亮片段', async () => {
      const result = await documentService.searchDocuments('React', testProjectId);

      expect(result.success).toBe(true);
      expect(result.data?.[0].highlights).toBeDefined();
      expect(result.data?.[0].highlights!.length).toBeGreaterThan(0);
    });
  });

  // ==================== 标签管理测试 ====================

  describe('updateDocumentTags', () => {
    it('应该能够更新文档标签', async () => {
      const uploadResult = await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'test.md',
        type: 'markdown',
        content: 'Content',
        tags: ['old'],
      });

      const documentId = uploadResult.data!.id;
      const result = await documentService.updateDocumentTags(documentId, ['new', 'updated']);

      expect(result.success).toBe(true);
      expect(result.data?.tags).toEqual(['new', 'updated']);
    });
  });

  describe('getDocumentsByTag', () => {
    beforeEach(async () => {
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc1.md',
        type: 'markdown',
        content: 'Doc 1',
        tags: ['frontend', 'react'],
      });
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc2.md',
        type: 'markdown',
        content: 'Doc 2',
        tags: ['backend', 'node'],
      });
    });

    it('应该能够按标签筛选文档', async () => {
      const result = await documentService.getDocumentsByTag(testProjectId, 'frontend');

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
      expect(result.data?.[0].tags).toContain('frontend');
    });
  });

  describe('getProjectTags', () => {
    beforeEach(async () => {
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc1.md',
        type: 'markdown',
        content: 'Doc 1',
        tags: ['tag1', 'tag2'],
      });
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc2.md',
        type: 'markdown',
        content: 'Doc 2',
        tags: ['tag2', 'tag3'],
      });
    });

    it('应该返回项目的所有唯一标签', async () => {
      const result = await documentService.getProjectTags(testProjectId);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(3);
      expect(result.data).toContain('tag1');
      expect(result.data).toContain('tag2');
      expect(result.data).toContain('tag3');
    });

    it('标签应该按字母顺序排列', async () => {
      const result = await documentService.getProjectTags(testProjectId);

      expect(result.success).toBe(true);
      const tags = result.data!;
      expect(tags[0]).toBe('tag1');
      expect(tags[1]).toBe('tag2');
      expect(tags[2]).toBe('tag3');
    });
  });

  // ==================== 更新和删除测试 ====================

  describe('updateDocument', () => {
    it('应该能够更新文档内容', async () => {
      const uploadResult = await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'test.md',
        type: 'markdown',
        content: 'Original content',
      });

      const documentId = uploadResult.data!.id;
      const result = await documentService.updateDocument(documentId, {
        content: 'Updated content',
      });

      expect(result.success).toBe(true);
      expect(result.data?.content).toBe('Updated content');
    });

    it('应该能够更新文档名称', async () => {
      const uploadResult = await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'old-name.md',
        type: 'markdown',
        content: 'Content',
      });

      const documentId = uploadResult.data!.id;
      const result = await documentService.updateDocument(documentId, {
        name: 'new-name.md',
      });

      expect(result.success).toBe(true);
      expect(result.data?.name).toBe('new-name.md');
    });
  });

  describe('deleteDocument', () => {
    it('应该能够删除文档', async () => {
      const uploadResult = await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'to-delete.md',
        type: 'markdown',
        content: 'Content',
      });

      const documentId = uploadResult.data!.id;
      const result = await documentService.deleteDocument(documentId);

      expect(result.success).toBe(true);

      // 验证文档已被删除
      const getResult = await documentService.getDocument(documentId);
      expect(getResult.success).toBe(false);
    });
  });

  describe('deleteProjectDocuments', () => {
    it('应该能够删除项目的所有文档', async () => {
      // 上传多个文档
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc1.md',
        type: 'markdown',
        content: 'Doc 1',
      });
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc2.md',
        type: 'markdown',
        content: 'Doc 2',
      });

      const result = await documentService.deleteProjectDocuments(testProjectId);

      expect(result.success).toBe(true);
      expect(result.data?.deletedCount).toBe(2);

      // 验证文档已被删除
      const getResult = await documentService.getDocuments(testProjectId);
      expect(getResult.data?.length).toBe(0);
    });
  });

  // ==================== 统计信息测试 ====================

  describe('getDocumentStats', () => {
    it('应该返回文档的统计信息', async () => {
      const uploadResult = await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'test.md',
        type: 'markdown',
        content: 'This is a test document with some content.',
        fileSize: 43,
      });

      const documentId = uploadResult.data!.id;
      const result = await documentService.getDocumentStats(documentId);

      expect(result.success).toBe(true);
      expect(result.data?.charCount).toBeGreaterThan(0);
      expect(result.data?.wordCount).toBeGreaterThan(0);
      expect(result.data?.lineCount).toBeGreaterThan(0);
    });
  });

  describe('getProjectDocumentStats', () => {
    it('应该返回项目文档的统计概览', async () => {
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc1.md',
        type: 'markdown',
        content: 'Markdown doc',
        fileSize: 100,
      });
      await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'doc2.txt',
        type: 'text',
        content: 'Text doc',
        fileSize: 200,
      });

      const result = await documentService.getProjectDocumentStats(testProjectId);

      expect(result.success).toBe(true);
      expect(result.data?.total).toBe(2);
      expect(result.data?.byType.markdown).toBe(1);
      expect(result.data?.byType.text).toBe(1);
      expect(result.data?.totalSize).toBe(300);
    });
  });

  // ==================== 文档分块测试 ====================

  describe('chunkDocument', () => {
    it('应该能够将文档分块', async () => {
      const longContent = 'This is a paragraph.\n\n'.repeat(100);
      const uploadResult = await documentService.uploadDocument({
        projectId: testProjectId,
        name: 'long-doc.md',
        type: 'markdown',
        content: longContent,
      });

      const documentId = uploadResult.data!.id;
      const result = await documentService.chunkDocument(documentId);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.length).toBeGreaterThan(1);
    });
  });

  // ==================== 性能测试 ====================

  describe('Performance', () => {
    it('应该能够快速上传多个文档', async () => {
      const startTime = Date.now();

      for (let i = 0; i < 50; i++) {
        await documentService.uploadDocument({
          projectId: testProjectId,
          name: `doc${i}.md`,
          type: 'markdown',
          content: `Document ${i} content`,
        });
      }

      const duration = Date.now() - startTime;
      console.log(`上传 50 个文档耗时: ${duration}ms`);

      expect(duration).toBeLessThan(3000); // 应该在 3 秒内完成
    });

    it('应该能够快速搜索文档', async () => {
      // 先上传一些文档
      for (let i = 0; i < 20; i++) {
        await documentService.uploadDocument({
          projectId: testProjectId,
          name: `doc${i}.md`,
          type: 'markdown',
          content: `Document ${i} with React and TypeScript content`,
        });
      }

      const startTime = Date.now();
      const result = await documentService.searchDocuments('React', testProjectId);
      const duration = Date.now() - startTime;

      console.log(`搜索 20 个文档耗时: ${duration}ms`);

      expect(result.success).toBe(true);
      expect(duration).toBeLessThan(200); // 应该在 200ms 内完成
    });
  });
});

