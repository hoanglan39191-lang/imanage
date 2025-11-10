/**
 * ProjectDocument Model
 * 
 * 项目文档模型，包含验证和工厂方法
 */

import type { ProjectDocument, CreateDocumentInput, DocumentType } from '../types';

/**
 * 生成文档 ID
 */
export function generateDocumentId(): string {
  return `doc_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * 根据文件名推断文档类型
 */
export function inferDocumentType(filename: string): DocumentType {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  
  const typeMap: Record<string, DocumentType> = {
    md: 'markdown',
    markdown: 'markdown',
    pdf: 'pdf',
    txt: 'text',
    text: 'text',
    js: 'code',
    ts: 'code',
    tsx: 'code',
    jsx: 'code',
    py: 'code',
    java: 'code',
    cpp: 'code',
    c: 'code',
    go: 'code',
    rs: 'code',
    json: 'json',
    html: 'html',
    htm: 'html',
  };
  
  return typeMap[ext] || 'text';
}

/**
 * 验证文档大小
 */
export function validateDocumentSize(size: number): { valid: boolean; error?: string } {
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  
  if (size > MAX_SIZE) {
    return { valid: false, error: `文档大小不能超过 ${MAX_SIZE / 1024 / 1024}MB` };
  }
  
  return { valid: true };
}

/**
 * 验证文档名称
 */
export function validateDocumentName(name: string): { valid: boolean; error?: string } {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: '文档名称不能为空' };
  }
  
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: '文档名称不能为空' };
  }
  
  if (trimmed.length > 255) {
    return { valid: false, error: '文档名称不能超过 255 个字符' };
  }
  
  return { valid: true };
}

/**
 * 解析标签字符串
 */
export function parseTags(tagsString?: string): string[] {
  if (!tagsString) return [];
  return tagsString
    .split(',')
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0);
}

/**
 * 格式化标签为字符串
 */
export function formatTags(tags?: string[]): string {
  if (!tags || tags.length === 0) return '';
  return tags.join(',');
}

/**
 * 创建新文档
 */
export function createDocument(input: CreateDocumentInput): ProjectDocument {
  const now = new Date().toISOString();
  
  return {
    id: generateDocumentId(),
    projectId: input.projectId,
    name: input.name.trim(),
    type: input.type,
    content: input.content,
    filePath: input.filePath,
    fileSize: input.fileSize || input.content.length,
    tags: input.tags || [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * 序列化文档为数据库存储格式
 */
export function serializeDocument(doc: ProjectDocument): Record<string, any> {
  return {
    id: doc.id,
    project_id: doc.projectId,
    name: doc.name,
    type: doc.type,
    content: doc.content,
    file_path: doc.filePath || null,
    file_size: doc.fileSize,
    embedding_vector: doc.embeddingVector ? JSON.stringify(doc.embeddingVector) : null,
    tags: formatTags(doc.tags),
    created_at: doc.createdAt,
    updated_at: doc.updatedAt,
  };
}

/**
 * 从数据库行反序列化为文档对象
 */
export function deserializeDocument(row: Record<string, any>): ProjectDocument {
  return {
    id: row.id,
    projectId: row.project_id,
    name: row.name,
    type: row.type as DocumentType,
    content: row.content,
    filePath: row.file_path,
    fileSize: row.file_size,
    embeddingVector: row.embedding_vector ? JSON.parse(row.embedding_vector) : undefined,
    tags: parseTags(row.tags),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * 文档内容分块(用于 RAG)
 */
export function chunkDocument(
  content: string,
  options: { chunkSize?: number; overlap?: number } = {}
): string[] {
  const { chunkSize = 1000, overlap = 200 } = options;
  const chunks: string[] = [];
  
  // 按段落分割
  const paragraphs = content.split(/\n\n+/);
  
  let currentChunk = '';
  
  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length < chunkSize) {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk);
      }
      
      // 如果段落本身就很长，强制分割
      if (paragraph.length > chunkSize) {
        let start = 0;
        while (start < paragraph.length) {
          const end = Math.min(start + chunkSize, paragraph.length);
          chunks.push(paragraph.substring(start, end));
          start = end - overlap;
        }
        currentChunk = '';
      } else {
        currentChunk = paragraph;
      }
    }
  }
  
  if (currentChunk) {
    chunks.push(currentChunk);
  }
  
  return chunks;
}

/**
 * 提取文档摘要(前 N 个字符)
 */
export function extractSummary(content: string, maxLength: number = 200): string {
  const cleaned = content.trim().replace(/\s+/g, ' ');
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength) + '...';
}

/**
 * 计算文档的字数统计
 */
export function getDocumentStats(doc: ProjectDocument) {
  const charCount = doc.content.length;
  const wordCount = doc.content.split(/\s+/).filter(w => w.length > 0).length;
  const lineCount = doc.content.split('\n').length;
  
  return {
    charCount,
    wordCount,
    lineCount,
    fileSize: doc.fileSize,
  };
}

/**
 * 检查文档类型是否有效
 */
export function isValidDocumentType(type: string): type is DocumentType {
  return ['markdown', 'pdf', 'text', 'code', 'json', 'html'].includes(type);
}

