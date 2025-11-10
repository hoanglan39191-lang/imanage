/**
 * RelationalMemoryService - 关系记忆服务
 * 
 * 第三层记忆：关系记忆(Relational Memory)
 * 
 * 特点：
 * - 知识图谱
 * - 实体关系存储
 * - 多跳推理
 * - 关系强度
 * 
 * 使用场景：
 * - 实体关系追踪
 * - 知识图谱构建
 * - 关联推荐
 */

import Database from 'better-sqlite3';
import { extractEntities } from '@/features/projects/models/Memory';
import { nHopReasoning, buildKnowledgeGraph } from '@/features/projects/utils/graph-utils';
import type {
  Memory,
  CreateMemoryInput,
  EntityRelation,
  CreateEntityRelationInput,
  KnowledgeGraph,
  OperationResult,
} from '@/features/memory/types';
import {
  createMemory,
  serializeMemory,
} from '@/features/projects/models/Memory';

export class RelationalMemoryService {
  private db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  // ==================== 存储记忆 ====================

  /**
   * 存储关系记忆(自动提取实体)
   */
  async storeMemory(input: Omit<CreateMemoryInput, 'layer'>): Promise<OperationResult<{
    memory: Memory;
    relations: EntityRelation[];
  }>> {
    try {
      // 提取实体
      const entities = input.entities || extractEntities(input.content);

      // 创建关系记忆
      const memory = createMemory({
        ...input,
        layer: 'relational',
        entities,
      });

      // 保存记忆
      const serialized = serializeMemory(memory);
      const stmt = this.db.prepare(`
        INSERT INTO memories (
          id, user_id, conversation_id, project_id, layer,
          content, embedding_vector, entities, timestamp,
          importance_score, metadata, ttl
        ) VALUES (
          @id, @user_id, @conversation_id, @project_id, @layer,
          @content, @embedding_vector, @entities, @timestamp,
          @importance_score, @metadata, @ttl
        )
      `);

      stmt.run(serialized);

      // 创建实体关系
      const relations = await this.extractAndStoreRelations(memory);

      return {
        success: true,
        data: { memory, relations },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '存储关系记忆失败',
        errorCode: 'STORE_FAILED',
      };
    }
  }

  // ==================== 实体关系管理 ====================

  /**
   * 提取并存储实体关系
   */
  private async extractAndStoreRelations(memory: Memory): Promise<EntityRelation[]> {
    if (!memory.entities || memory.entities.length < 2) {
      return [];
    }

    const relations: EntityRelation[] = [];

    // 简单策略：相邻实体之间建立关系
    for (let i = 0; i < memory.entities.length - 1; i++) {
      const source = memory.entities[i];
      const target = memory.entities[i + 1];

      const relation = await this.createRelation({
        userId: memory.userId,
        sourceEntity: source,
        targetEntity: target,
        relationType: 'related_to',
        strength: memory.importanceScore,
        sourceConversation: memory.conversationId,
        sourceMemoryId: memory.id,
      });

      if (relation.success && relation.data) {
        relations.push(relation.data);
      }
    }

    return relations;
  }

  /**
   * 创建实体关系
   */
  async createRelation(
    input: CreateEntityRelationInput
  ): Promise<OperationResult<EntityRelation>> {
    try {
      const now = new Date().toISOString();
      const id = `rel_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const relation: EntityRelation = {
        id,
        userId: input.userId,
        sourceEntity: input.sourceEntity,
        targetEntity: input.targetEntity,
        relationType: input.relationType,
        strength: input.strength || 0.5,
        sourceConversation: input.sourceConversation,
        sourceMemoryId: input.sourceMemoryId,
        createdAt: now,
        updatedAt: now,
        metadata: input.metadata,
      };

      const stmt = this.db.prepare(`
        INSERT INTO entity_relations (
          id, user_id, source_entity, target_entity, relation_type,
          strength, source_conversation, source_memory_id,
          created_at, updated_at, metadata
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )
      `);

      stmt.run(
        relation.id,
        relation.userId,
        relation.sourceEntity,
        relation.targetEntity,
        relation.relationType,
        relation.strength,
        relation.sourceConversation || null,
        relation.sourceMemoryId || null,
        relation.createdAt,
        relation.updatedAt,
        relation.metadata ? JSON.stringify(relation.metadata) : null
      );

      return { success: true, data: relation };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '创建关系失败',
        errorCode: 'CREATE_FAILED',
      };
    }
  }

  /**
   * 获取实体的所有关系
   */
  async getEntityRelations(entity: string, userId: string): Promise<OperationResult<EntityRelation[]>> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM entity_relations
        WHERE user_id = ?
        AND (source_entity = ? OR target_entity = ?)
        ORDER BY strength DESC
      `);

      const rows = stmt.all(userId, entity, entity);
      const relations = rows.map(row => this.deserializeRelation(row));

      return { success: true, data: relations };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取关系失败',
        errorCode: 'READ_FAILED',
      };
    }
  }

  // ==================== 多跳推理 ====================

  /**
   * 多跳推理：从起始实体推理相关实体
   */
  async reasonWithNHops(
    entity: string,
    userId: string,
    hops: number = 2
  ): Promise<OperationResult<Array<{ entity: string; path: string[]; strength: number }>>> {
    try {
      const stmt = this.db.prepare(`
        SELECT * FROM entity_relations
        WHERE user_id = ?
      `);

      const rows = stmt.all(userId);
      const relations = rows.map(row => this.deserializeRelation(row));

      const results = nHopReasoning(relations, entity, hops);

      return { success: true, data: results };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '推理失败',
        errorCode: 'REASONING_FAILED',
      };
    }
  }

  /**
   * 获取知识图谱
   */
  async getKnowledgeGraph(userId: string, projectId?: string): Promise<OperationResult<KnowledgeGraph>> {
    try {
      let sql = 'SELECT * FROM entity_relations WHERE user_id = ?';
      const params: any[] = [userId];

      if (projectId) {
        sql += ' AND EXISTS (SELECT 1 FROM memories WHERE id = entity_relations.source_memory_id AND project_id = ?)';
        params.push(projectId);
      }

      const stmt = this.db.prepare(sql);
      const rows = stmt.all(...params);
      const relations = rows.map(row => this.deserializeRelation(row));

      const graph = buildKnowledgeGraph(relations);

      return { success: true, data: graph };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '构建图谱失败',
        errorCode: 'GRAPH_BUILD_FAILED',
      };
    }
  }

  // ==================== 工具方法 ====================

  /**
   * 反序列化实体关系
   */
  private deserializeRelation(row: any): EntityRelation {
    return {
      id: row.id,
      userId: row.user_id,
      sourceEntity: row.source_entity,
      targetEntity: row.target_entity,
      relationType: row.relation_type,
      strength: row.strength,
      sourceConversation: row.source_conversation,
      sourceMemoryId: row.source_memory_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
    };
  }

  /**
   * 获取统计信息
   */
  async getStats(userId: string): Promise<OperationResult<{
    totalRelations: number;
    totalEntities: number;
    relationTypes: Record<string, number>;
  }>> {
    try {
      // 关系总数
      const totalStmt = this.db.prepare(`
        SELECT COUNT(*) as count FROM entity_relations WHERE user_id = ?
      `);
      const { count: totalRelations } = totalStmt.get(userId) as { count: number };

      // 实体总数
      const entitiesStmt = this.db.prepare(`
        SELECT COUNT(DISTINCT entity) as count FROM (
          SELECT source_entity as entity FROM entity_relations WHERE user_id = ?
          UNION
          SELECT target_entity as entity FROM entity_relations WHERE user_id = ?
        )
      `);
      const { count: totalEntities } = entitiesStmt.get(userId, userId) as { count: number };

      // 关系类型分布
      const typesStmt = this.db.prepare(`
        SELECT relation_type, COUNT(*) as count
        FROM entity_relations
        WHERE user_id = ?
        GROUP BY relation_type
      `);
      const typeRows = typesStmt.all(userId) as Array<{ relation_type: string; count: number }>;
      
      const relationTypes: Record<string, number> = {};
      typeRows.forEach(row => {
        relationTypes[row.relation_type] = row.count;
      });

      return {
        success: true,
        data: { totalRelations, totalEntities, relationTypes },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '获取统计失败',
        errorCode: 'STATS_FAILED',
      };
    }
  }
}

