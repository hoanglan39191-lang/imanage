/**
 * DocumentItem 组件
 * 
 * 单个文档项展示，包含：
 * - 文档图标和名称
 * - 文档类型和大小
 * - 标签展示
 * - 操作按钮(预览、编辑、删除)
 */

import React from 'react';
import type { ProjectDocument, DocumentType } from '@/features/projects/types';

interface DocumentItemProps {
  /** 文档数据 */
  document: ProjectDocument;
  
  /** 是否选中 */
  selected?: boolean;
  
  /** 点击回调 */
  onClick?: (document: ProjectDocument) => void;
  
  /** 预览回调 */
  onPreview?: (document: ProjectDocument) => void;
  
  /** 编辑回调 */
  onEdit?: (document: ProjectDocument) => void;
  
  /** 删除回调 */
  onDelete?: (document: ProjectDocument) => void;
  
  /** 显示操作按钮 */
  showActions?: boolean;
}

/**
 * 获取文件类型图标
 */
const getFileTypeIcon = (type: DocumentType): string => {
  const iconMap: Record<DocumentType, string> = {
    markdown: '📝',
    pdf: '📕',
    text: '📄',
    code: '💻',
    json: '📋',
    html: '🌐',
  };
  return iconMap[type] || '📄';
};

/**
 * 获取文件类型颜色
 */
const getFileTypeColor = (type: DocumentType): string => {
  const colorMap: Record<DocumentType, string> = {
    markdown: 'bg-blue-100 text-blue-800 border-blue-200',
    pdf: 'bg-red-100 text-red-800 border-red-200',
    text: 'bg-gray-100 text-gray-800 border-gray-200',
    code: 'bg-green-100 text-green-800 border-green-200',
    json: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    html: 'bg-purple-100 text-purple-800 border-purple-200',
  };
  return colorMap[type] || 'bg-gray-100 text-gray-800';
};

/**
 * 格式化文件大小
 */
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

export const DocumentItem: React.FC<DocumentItemProps> = ({
  document,
  selected = false,
  onClick,
  onPreview,
  onEdit,
  onDelete,
  showActions = true,
}) => {
  const handleClick = () => {
    onClick?.(document);
  };

  const handlePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPreview?.(document);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(document);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`确定要删除文档 "${document.name}" 吗？`)) {
      onDelete?.(document);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`
        group flex items-center justify-between p-4 rounded-lg border-2
        transition-all duration-200 cursor-pointer
        ${selected
          ? 'border-primary bg-primary/5 shadow-md'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
        }
      `}
    >
      {/* 左侧：文档信息 */}
      <div className="flex items-center space-x-3 flex-1 min-w-0">
        {/* 文件图标 */}
        <div className="flex-shrink-0 text-3xl">
          {getFileTypeIcon(document.type)}
        </div>

        {/* 文档信息 */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-gray-900 truncate">
            {document.name}
          </h4>
          <div className="flex items-center space-x-2 mt-1">
            {/* 类型标签 */}
            <span
              className={`
                inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                ${getFileTypeColor(document.type)}
              `}
            >
              {document.type}
            </span>

            {/* 文件大小 */}
            <span className="text-xs text-gray-500">
              {formatFileSize(document.fileSize)}
            </span>

            {/* 上传时间 */}
            <span className="text-xs text-gray-400">
              {new Date(document.createdAt).toLocaleDateString('zh-CN')}
            </span>
          </div>

          {/* 标签 */}
          {document.tags && document.tags.length > 0 && (
            <div className="flex items-center space-x-1 mt-2">
              {document.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600"
                >
                  #{tag}
                </span>
              ))}
              {document.tags.length > 3 && (
                <span className="text-xs text-gray-400">
                  +{document.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 右侧：操作按钮 */}
      {showActions && (
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {/* 预览按钮 */}
          {onPreview && (
            <button
              onClick={handlePreview}
              className="p-2 rounded-md text-gray-400 hover:text-primary hover:bg-primary/10 transition-colors"
              title="预览"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            </button>
          )}

          {/* 编辑按钮 */}
          {onEdit && (
            <button
              onClick={handleEdit}
              className="p-2 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
              title="编辑"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
          )}

          {/* 删除按钮 */}
          {onDelete && (
            <button
              onClick={handleDelete}
              className="p-2 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="删除"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * DocumentItemSkeleton - 加载骨架屏
 */
export const DocumentItemSkeleton: React.FC = () => {
  return (
    <div className="flex items-center justify-between p-4 rounded-lg border-2 border-gray-200 animate-pulse">
      <div className="flex items-center space-x-3 flex-1">
        <div className="w-12 h-12 bg-gray-200 rounded" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
      <div className="flex space-x-1">
        <div className="w-8 h-8 bg-gray-200 rounded" />
        <div className="w-8 h-8 bg-gray-200 rounded" />
        <div className="w-8 h-8 bg-gray-200 rounded" />
      </div>
    </div>
  );
};

