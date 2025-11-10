/**
 * Memory Services 单元测试
 * 
 * 测试工作记忆和语义记忆服务
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import { WorkingMemoryService } from '../services/WorkingMemoryService';
import { SemanticMemoryService } from '../services/SemanticMemoryService';
import { EmbeddingService } from '../services/EmbeddingService';

const TEST_DB_PATH = path.join(__dirname, 'test-memory.db');

describe('Memory Services', () => {
  let db: Database.Database;
  let workingMemoryService: WorkingMemoryService;
  let semanticMemoryService: SemanticMemoryService;
  let embeddingService: EmbeddingService;

  beforeEach(() => {
    // 删除旧的测试数据库
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }

    // 创建数据库并执行 schema
    db = new Database(TEST_DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // 创建 memories 表
    db.exec(`
      CREATE TABLE IF NOT EXISTS memories (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        conversation_id TEXT,
        project_id TEXT,
        layer TEXT NOT NULL,
        content TEXT NOT NULL,
        embedding_vector TEXT,
        entities TEXT,
        timestamp INTEGER NOT NULL,
        importance_score REAL DEFAULT 0.5,
        metadata TEXT,
        ttl INTEGER
      );
      
      CREATE INDEX IF NOT EXISTS idx_memories_layer ON memories(layer, user_id);
      CREATE INDEX IF NOT EXISTS idx_memories_timestamp ON memories(timestamp DESC);
    `);

    // 创建服务实例
    embeddingService = new EmbeddingService({ useBedrockAPI: false });
    workingMemoryService = new WorkingMemoryService(db);
    semanticMemoryService = new SemanticMemoryService(db, embeddingService);
  });

  afterEach(() => {
    if (db) {
      db.close();
    }

    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  // ==================== WorkingMemoryService 测试 ====================

  describe('WorkingMemoryService', () => {
    describe('storeMemory', () => {
      it('应该能够存储工作记忆', async () => {
        const result = await workingMemoryService.storeMemory({
          userId: 'user-1',
          conversationId: 'conv-1',
          content: '这是一条工作记忆',
        });

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
        expect(result.data?.layer).toBe('working');
        expect(result.data?.ttl).toBeDefined();
      });

      it('应该自动设置 TTL', async () => {
        const result = await workingMemoryService.storeMemory({
          userId: 'user-1',
          content: '测试 TTL',
        });

        expect(result.success).toBe(true);
        expect(result.data?.ttl).toBeGreaterThan(0);
      });
    });

    describe('getRecentMemories', () => {
      beforeEach(async () => {
        // 创建多条工作记忆
        for (let i = 0; i < 5; i++) {
          await workingMemoryService.storeMemory({
            userId: 'user-1',
            conversationId: 'conv-1',
            content: `记忆 ${i}`,
          });
        }
      });

      it('应该获取最近的工作记忆', async () => {
        const result = await workingMemoryService.getRecentMemories('user-1', 'conv-1', 3);

        expect(result.success).toBe(true);
        expect(result.data?.length).toBeLessThanOrEqual(3);
      });

      it('应该按时间倒序排列', async () => {
        const result = await workingMemoryService.getRecentMemories('user-1', 'conv-1');

        expect(result.success).toBe(true);
        const memories = result.data!;
        
        for (let i = 1; i < memories.length; i++) {
          expect(memories[i-1].timestamp).toBeGreaterThanOrEqual(memories[i].timestamp);
        }
      });
    });

    describe('cleanup', () => {
      it('应该能够清理过期的工作记忆', async () => {
        // 创建一个已过期的记忆
        await workingMemoryService.storeMemory({
          userId: 'user-1',
          content: '将要过期',
          ttl: 1, // 1毫秒就过期
        });

        // 等待过期
        await new Promise(resolve => setTimeout(resolve, 10));

        const result = await workingMemoryService.cleanup('user-1');

        expect(result.success).toBe(true);
        expect(result.data?.deletedCount).toBeGreaterThan(0);
      });

      it('应该限制最大数量', async () => {
        // 创建超过限制的记忆
        for (let i = 0; i < 15; i++) {
          await workingMemoryService.storeMemory({
            userId: 'user-1',
            conversationId: 'conv-1',
            content: `记忆 ${i}`,
          });
        }

        const result = await workingMemoryService.getRecentMemories('user-1', 'conv-1');

        expect(result.success).toBe(true);
        expect(result.data?.length).toBeLessThanOrEqual(10);
      });
    });
  });

  // ==================== SemanticMemoryService 测试 ====================

  describe('SemanticMemoryService', () => {
    describe('storeMemory', () => {
      it('应该能够存储语义记忆', async () => {
        const result = await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content: '这是一条重要的语义记忆',
          importanceScore: 0.8,
        });

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
        expect(result.data?.layer).toBe('semantic');
        expect(result.data?.embeddingVector).toBeDefined();
      });

      it('应该拒绝重复的记忆', async () => {
        const content = '这是一条重复的记忆';

        // 第一次存储
        const result1 = await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content,
        });
        expect(result1.success).toBe(true);

        // 第二次存储相同内容
        const result2 = await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content,
        });

        expect(result2.success).toBe(false);
        expect(result2.errorCode).toBe('DUPLICATE_MEMORY');
      });
    });

    describe('searchMemories', () => {
      beforeEach(async () => {
        // 存储一些测试记忆
        await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content: 'React 是一个用于构建用户界面的 JavaScript 库',
        });
        await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content: 'Vue 是一个渐进式的 JavaScript 框架',
        });
        await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content: 'TypeScript 是 JavaScript 的超集',
        });
      });

      it('应该能够语义搜索记忆', async () => {
        const result = await semanticMemoryService.searchMemories(
          'React 前端框架',
          'user-1',
          { topK: 2 }
        );

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
        expect(result.data!.length).toBeGreaterThan(0);
      });

      it('搜索结果应该包含相似度分数', async () => {
        const result = await semanticMemoryService.searchMemories(
          'React',
          'user-1'
        );

        expect(result.success).toBe(true);
        expect(result.data![0].similarity).toBeDefined();
        expect(result.data![0].similarity).toBeGreaterThanOrEqual(0);
        expect(result.data![0].similarity).toBeLessThanOrEqual(1);
      });
    });

    describe('getSimilarMemories', () => {
      it('应该找到相似的记忆', async () => {
        const memory1 = await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content: 'React 组件开发',
        });

        await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content: 'React Hooks 使用',
        });

        const result = await semanticMemoryService.getSimilarMemories(
          memory1.data!,
          5
        );

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
      });
    });

    describe('refineMemories', () => {
      it('应该能够精炼记忆', async () => {
        // 创建一些低质量记忆
        await semanticMemoryService.storeMemory({
          userId: 'user-1',
          content: '低质量记忆',
          importanceScore: 0.3,
        });

        const result = await semanticMemoryService.refineMemories('user-1');

        expect(result.success).toBe(true);
        expect(result.data?.deletedCount).toBeGreaterThan(0);
      });
    });
  });

  // ==================== EmbeddingService 测试 ====================

  describe('EmbeddingService', () => {
    describe('embed', () => {
      it('应该能够向量化文本', async () => {
        const vector = await embeddingService.embed('这是一段测试文本');

        expect(vector).toBeDefined();
        expect(Array.isArray(vector)).toBe(true);
        expect(vector.length).toBeGreaterThan(0);
      });

      it('相同文本应该产生相同向量', async () => {
        const text = '测试文本';
        const vector1 = await embeddingService.embed(text);
        const vector2 = await embeddingService.embed(text);

        expect(vector1).toEqual(vector2);
      });
    });

    describe('embedBatch', () => {
      it('应该能够批量向量化', async () => {
        const texts = ['文本1', '文本2', '文本3'];
        const vectors = await embeddingService.embedBatch(texts);

        expect(vectors.length).toBe(3);
        vectors.forEach(vector => {
          expect(Array.isArray(vector)).toBe(true);
          expect(vector.length).toBeGreaterThan(0);
        });
      });
    });

    describe('trainVocabulary', () => {
      it('应该能够训练词汇表', () => {
        const texts = [
          'React is a JavaScript library',
          'Vue is a JavaScript framework',
          'TypeScript is a typed superset of JavaScript',
        ];

        embeddingService.trainVocabulary(texts, 10);
        const vocab = embeddingService.getVocabulary();

        expect(vocab.length).toBeGreaterThan(0);
        expect(vocab.length).toBeLessThanOrEqual(10);
      });
    });
  });
});

