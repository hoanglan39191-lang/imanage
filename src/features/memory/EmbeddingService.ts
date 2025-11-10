/**
 * EmbeddingService - 向量化服务
 * 
 * 负责文本向量化，支持两种模式：
 * 1. AWS Bedrock Embeddings API(生产环境)
 * 2. 简化的 TF-IDF(开发/测试环境)
 */

import { simpleTFIDF, buildVocabulary } from '@/utils/memory/vector-utils';

export class EmbeddingService {
  private useBedrockAPI: boolean;
  private vocabulary: string[] = [];
  
  constructor(options: { useBedrockAPI?: boolean } = {}) {
    this.useBedrockAPI = options.useBedrockAPI || false;
  }

  /**
   * 文本向量化
   */
  async embed(text: string): Promise<number[]> {
    if (this.useBedrockAPI) {
      return await this.embedWithBedrock(text);
    } else {
      return this.embedWithTFIDF(text);
    }
  }

  /**
   * 批量向量化
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    if (this.useBedrockAPI) {
      return await this.embedBatchWithBedrock(texts);
    } else {
      return this.embedBatchWithTFIDF(texts);
    }
  }

  // ==================== Bedrock API 方式 ====================

  /**
   * 使用 AWS Bedrock Embeddings API
   */
  private async embedWithBedrock(text: string): Promise<number[]> {
    try {
      // TODO: 集成 AWS Bedrock API
      // const response = await bedrockClient.invokeModel({
      //   modelId: 'amazon.titan-embed-text-v1',
      //   body: JSON.stringify({ inputText: text }),
      // });
      // return response.embedding;

      // 暂时返回模拟数据
      console.warn('Bedrock API 未配置，使用 TF-IDF 替代');
      return this.embedWithTFIDF(text);
    } catch (error) {
      console.error('Bedrock 向量化失败，回退到 TF-IDF:', error);
      return this.embedWithTFIDF(text);
    }
  }

  /**
   * 批量调用 Bedrock API
   */
  private async embedBatchWithBedrock(texts: string[]): Promise<number[][]> {
    try {
      // TODO: 批量调用 Bedrock API
      return this.embedBatchWithTFIDF(texts);
    } catch (error) {
      console.error('Bedrock 批量向量化失败:', error);
      return this.embedBatchWithTFIDF(texts);
    }
  }

  // ==================== TF-IDF 方式(简化版)====================

  /**
   * 使用 TF-IDF 向量化(不依赖外部 API)
   */
  private embedWithTFIDF(text: string): number[] {
    // 如果词汇表为空，构建一个默认的
    if (this.vocabulary.length === 0) {
      this.vocabulary = this.getDefaultVocabulary();
    }

    return simpleTFIDF(text, this.vocabulary);
  }

  /**
   * 批量 TF-IDF 向量化
   */
  private embedBatchWithTFIDF(texts: string[]): number[][] {
    // 构建词汇表
    if (this.vocabulary.length === 0) {
      this.vocabulary = buildVocabulary(texts);
    }

    return texts.map(text => simpleTFIDF(text, this.vocabulary));
  }

  /**
   * 获取默认词汇表
   */
  private getDefaultVocabulary(): string[] {
    return [
      // 常用技术词汇
      'function', 'class', 'const', 'let', 'var', 'if', 'else', 'for', 'while',
      'return', 'import', 'export', 'async', 'await', 'promise',
      'component', 'props', 'state', 'hook', 'effect',
      'data', 'user', 'create', 'update', 'delete', 'get', 'set',
      'api', 'service', 'model', 'view', 'controller',
      'database', 'query', 'table', 'index', 'schema',
      'test', 'mock', 'expect', 'describe', 'it',
      // 中文常用词
      '项目', '文档', '记忆', '用户', '系统', '功能', '数据', '接口',
      '组件', '服务', '测试', '配置', '管理', '搜索', '查询',
    ];
  }

  /**
   * 训练词汇表(用于 TF-IDF)
   */
  trainVocabulary(texts: string[], maxWords: number = 500): void {
    this.vocabulary = buildVocabulary(texts, maxWords);
  }

  /**
   * 获取当前词汇表
   */
  getVocabulary(): string[] {
    return [...this.vocabulary];
  }

  /**
   * 获取向量维度
   */
  getDimension(): number {
    if (this.useBedrockAPI) {
      return 1536; // Bedrock Titan Embeddings 维度
    } else {
      return this.vocabulary.length;
    }
  }
}

