/**
 * RAGService - 检索增强生成服务
 * 
 * RAG (Retrieval-Augmented Generation) 核心功能：
 * - 文档检索
 * - 上下文增强
 * - 提示词构建
 * - 引用追踪
 */

import Database from 'better-sqlite3';
import { DocumentService } from '@/features/projects/DocumentService';
import { EmbeddingService } from './EmbeddingService';
import { topKSimilar } from '@/utils/memory/vector-utils';
import { buildEnhancedPrompt, extractCitations, diversifyResults } from '@/utils/memory/rag-utils';
import type {
  RAGEnhancementInput,
  RAGEnhancementOutput,
  ProjectDocument,
  DocumentSearchResult,
  OperationResult,
} from '@/features/memory/types';

export class RAGService {
  private db: Database.Database;
  private documentService: DocumentService;
  private embeddingService: EmbeddingService;

  constructor(
    db: Database.Database,
    documentService: DocumentService,
    embeddingService: EmbeddingService
  ) {
    this.db = db;
    this.documentService = documentService;
    this.embeddingService = embeddingService;
  }

  // ==================== RAG 增强 ====================

  /**
   * RAG 增强生成
   */
  async enhance(input: RAGEnhancementInput): Promise<OperationResult<RAGEnhancementOutput>> {
    try {
      const { query, projectId, customInstructions, topK = 5 } = input;

      // 1. 检索相关文档
      const documentsResult = await this.retrieveRelevantDocuments(
        query,
        projectId,
        topK
      );

      if (!documentsResult.success) {
        return documentsResult as any;
      }

      const relevantDocuments = documentsResult.data!;

      // 2. 构建增强提示词
      const enhancedPrompt = buildEnhancedPrompt(
        query,
        relevantDocuments.map(r => r.document),
        [], // 相关记忆(在 MemoryOrchestrator 中集成)
        customInstructions
      );

      return {
        success: true,
        data: {
          enhancedPrompt,
          sourceDocuments: relevantDocuments,
          relatedMemories: [],
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'RAG 增强失败',
        errorCode: 'RAG_FAILED',
      };
    }
  }

  // ==================== 文档检索 ====================

  /**
   * 检索相关文档(混合检索)
   */
  async retrieveRelevantDocuments(
    query: string,
    projectId: string,
    topK: number = 5
  ): Promise<OperationResult<DocumentSearchResult[]>> {
    try {
      // 方法 1: 全文搜索(FTS5)
      const ftsResult = await this.documentService.searchDocuments(
        query,
        projectId,
        topK * 2 // 获取更多候选
      );

      if (!ftsResult.success) {
        return ftsResult;
      }

      let results = ftsResult.data!;

      // 方法 2: 向量相似度检索(如果文档有向量)
      try {
        const vectorResults = await this.vectorSearch(query, projectId, topK * 2);
        if (vectorResults.success && vectorResults.data) {
          // 合并结果(使用 RRF)
          results = this.mergeResults(results, vectorResults.data);
        }
      } catch (error) {
        console.warn('向量检索失败，使用全文搜索结果:', error);
      }

      // 多样性优化
      const diverse = diversifyResults(
        results.map(r => ({ ...r, id: r.document.id, content: r.document.content })),
        topK
      ) as any[];

      return {
        success: true,
        data: diverse.slice(0, topK),
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '检索文档失败',
        errorCode: 'RETRIEVAL_FAILED',
      };
    }
  }

  /**
   * 向量相似度检索
   */
  private async vectorSearch(
    query: string,
    projectId: string,
    limit: number
  ): Promise<OperationResult<DocumentSearchResult[]>> {
    try {
      // 获取项目所有文档
      const docsResult = await this.documentService.getDocuments(projectId);
      if (!docsResult.success || !docsResult.data) {
        return docsResult as any;
      }

      const documents = docsResult.data;

      // 过滤有向量的文档
      const docsWithVectors = documents.filter(doc => doc.embeddingVector);

      if (docsWithVectors.length === 0) {
        return { success: true, data: [] };
      }

      // 生成查询向量
      const queryVector = await this.embeddingService.embed(query);

      // 计算相似度
      const vectors = docsWithVectors.map(doc => ({
        id: doc.id,
        vector: doc.embeddingVector!,
        metadata: doc,
      }));

      const results = topKSimilar(queryVector, vectors, limit, 0.3);

      const searchResults: DocumentSearchResult[] = results.map(r => ({
        document: r.metadata as ProjectDocument,
        score: r.similarity,
        highlights: [],
      }));

      return { success: true, data: searchResults };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '向量检索失败',
        errorCode: 'VECTOR_SEARCH_FAILED',
      };
    }
  }

  /**
   * 合并多个检索结果
   */
  private mergeResults(
    ftsResults: DocumentSearchResult[],
    vectorResults: DocumentSearchResult[]
  ): DocumentSearchResult[] {
    const combined = new Map<string, DocumentSearchResult>();

    // 添加 FTS 结果
    ftsResults.forEach(result => {
      combined.set(result.document.id, result);
    });

    // 合并向量结果
    vectorResults.forEach(result => {
      const existing = combined.get(result.document.id);
      if (existing) {
        // 取平均分数
        existing.score = (existing.score + result.score) / 2;
      } else {
        combined.set(result.document.id, result);
      }
    });

    // 按分数排序
    return Array.from(combined.values())
      .sort((a, b) => b.score - a.score);
  }

  // ==================== 上下文构建 ====================

  /**
   * 构建 RAG 上下文
   */
  async buildContext(
    projectId: string,
    query: string,
    customInstructions?: CustomInstructions
  ): Promise<OperationResult<{ context: string; sources: string[] }>> {
    try {
      const result = await this.retrieveRelevantDocuments(query, projectId, 3);

      if (!result.success) {
        return result as any;
      }

      const documents = result.data!.map(r => r.document);
      const context = buildEnhancedPrompt(query, documents, [], customInstructions);
      const sources = extractCitations(documents).split('\n');

      return {
        success: true,
        data: { context, sources },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || '构建上下文失败',
        errorCode: 'CONTEXT_BUILD_FAILED',
      };
    }
  }
}

