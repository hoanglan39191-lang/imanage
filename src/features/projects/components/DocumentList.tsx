/**
 * DocumentList 组件
 * 
 * 文档列表容器，包含：
 * - 文档上传区域
 * - 文档列表展示
 * - 搜索和筛选
 * - 标签过滤
 */

import React, { useState, useEffect } from 'react';
import { DocumentUpload } from './DocumentUpload';
import { DocumentItem, DocumentItemSkeleton } from './DocumentItem';
import type { ProjectDocument, CreateDocumentInput } from '@/features/projects/types';

interface DocumentListProps {
  /** 项目 ID */
  projectId: string;
  
  /** 选中的文档 ID */
  selectedDocumentId?: string;
  
  /** 文档选中回调 */
  onDocumentSelect?: (document: ProjectDocument) => void;
  
  /** 显示上传区域 */
  showUpload?: boolean;
  
  /** 显示搜索 */
  showSearch?: boolean;
  
  /** 显示标签过滤 */
  showTagFilter?: boolean;
}

export const DocumentList: React.FC<DocumentListProps> = ({
  projectId,
  selectedDocumentId,
  onDocumentSelect,
  showUpload = true,
  showSearch = true,
  showTagFilter = true,
}) => {
  // 状态
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [showUploadArea, setShowUploadArea] = useState(false);

  // 加载文档
  const fetchDocuments = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await window.electronAPI?.document?.list(projectId);

      if (result?.success && result.data) {
        setDocuments(result.data);
        
        // 提取所有标签
        const tagSet = new Set<string>();
        result.data.forEach((doc: ProjectDocument) => {
          doc.tags?.forEach(tag => tagSet.add(tag));
        });
        setAllTags(Array.from(tagSet).sort());
      } else {
        setError(result?.error || '获取文档列表失败');
      }
    } catch (error: any) {
      setError(error.message || '获取文档列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    if (projectId) {
      fetchDocuments();
    }
  }, [projectId]);

  // 搜索处理
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchDocuments();
      return;
    }

    setLoading(true);
    try {
      const result = await window.electronAPI?.document?.search(searchQuery, projectId);

      if (result?.success && result.data) {
        setDocuments(result.data.map((r: any) => r.document));
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // 上传完成处理
  const handleUploadComplete = async (inputs: CreateDocumentInput[]) => {
    try {
      const result = await window.electronAPI?.document?.uploadBatch(inputs);

      if (result?.success) {
        setShowUploadArea(false);
        fetchDocuments();
      } else {
        setError(result?.error || '上传失败');
      }
    } catch (error: any) {
      setError(error.message || '上传失败');
    }
  };

  // 删除文档
  const handleDelete = async (document: ProjectDocument) => {
    try {
      const result = await window.electronAPI?.document?.delete(document.id);

      if (result?.success) {
        setDocuments(prev => prev.filter(d => d.id !== document.id));
      } else {
        setError(result?.error || '删除失败');
      }
    } catch (error: any) {
      setError(error.message || '删除失败');
    }
  };

  // 过滤文档
  const filteredDocuments = documents.filter(doc => {
    if (selectedTag && !doc.tags?.includes(selectedTag)) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col h-full">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">知识库</h3>
          <p className="text-sm text-gray-500 mt-1">
            共 {documents.length} 个文档
          </p>
        </div>

        {showUpload && (
          <button
            onClick={() => setShowUploadArea(!showUploadArea)}
            className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <span>{showUploadArea ? '关闭上传' : '上传文档'}</span>
          </button>
        )}
      </div>

      {/* 上传区域 */}
      {showUploadArea && (
        <div className="mb-6">
          <DocumentUpload
            projectId={projectId}
            onUploadComplete={handleUploadComplete}
            onUploadError={setError}
          />
        </div>
      )}

      {/* 搜索栏 */}
      {showSearch && (
        <div className="mb-4">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="搜索文档内容..."
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  fetchDocuments();
                }}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 标签过滤 */}
      {showTagFilter && allTags.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            <span className="text-sm text-gray-600 flex-shrink-0">标签:</span>
            <button
              onClick={() => setSelectedTag(null)}
              className={`
                px-3 py-1 text-sm rounded-full transition-colors flex-shrink-0
                ${!selectedTag
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              全部
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`
                  px-3 py-1 text-sm rounded-full transition-colors flex-shrink-0
                  ${selectedTag === tag
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm text-red-700">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      )}

      {/* 文档列表 */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <DocumentItemSkeleton key={i} />
            ))}
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <svg
              className="w-20 h-20 text-gray-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery || selectedTag ? '未找到匹配的文档' : '还没有文档'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchQuery || selectedTag
                ? '尝试修改搜索条件或标签'
                : '上传文档来构建项目知识库'}
            </p>
            {!showUploadArea && showUpload && (
              <button
                onClick={() => setShowUploadArea(true)}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                上传文档
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocuments.map((document) => (
              <DocumentItem
                key={document.id}
                document={document}
                selected={document.id === selectedDocumentId}
                onClick={onDocumentSelect}
                onPreview={(doc) => console.log('Preview:', doc.name)}
                onEdit={(doc) => console.log('Edit:', doc.name)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

