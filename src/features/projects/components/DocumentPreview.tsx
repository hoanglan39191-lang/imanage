/**
 * DocumentPreview 组件
 * 
 * 文档预览组件，支持：
 * - Markdown 渲染
 * - 代码高亮
 * - PDF 预览
 * - 纯文本显示
 */

import React, { useState, useEffect } from 'react';
import type { ProjectDocument } from '@/features/projects/types';

interface DocumentPreviewProps {
  /** 文档数据 */
  document: ProjectDocument;
  
  /** 搜索关键词(用于高亮) */
  searchQuery?: string;
  
  /** 关闭回调 */
  onClose?: () => void;
  
  /** 编辑回调 */
  onEdit?: () => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document,
  onClose,
  onEdit,
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'raw'>('preview');

  // 渲染 Markdown(简单版本)
  const renderMarkdown = (content: string): string => {
    let html = content;
    
    // 标题
    html = html.replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>');
    html = html.replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold mt-6 mb-3">$1</h2>');
    html = html.replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-8 mb-4">$1</h1>');
    
    // 粗体和斜体
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold">$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');
    
    // 代码块
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-gray-100 p-4 rounded-lg overflow-x-auto my-4"><code class="text-sm">$2</code></pre>');
    
    // 行内代码
    html = html.replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-2 py-0.5 rounded text-sm font-mono">$1</code>');
    
    // 链接
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>');
    
    // 段落
    html = html.replace(/\n\n/g, '</p><p class="my-2">');
    html = '<p class="my-2">' + html + '</p>';
    
    return html;
  };

  // 渲染代码(语法高亮)
  const renderCode = (content: string): JSX.Element => {
    // 简单的语法高亮(可以后续集成 Prism.js 或 Highlight.js)
    const lines = content.split('\n');
    
    return (
      <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
        <code className="text-sm font-mono">
          {lines.map((line, index) => (
            <div key={index} className="flex">
              <span className="inline-block w-12 text-gray-500 select-none text-right pr-4">
                {index + 1}
              </span>
              <span className="flex-1">{line || '\n'}</span>
            </div>
          ))}
        </code>
      </pre>
    );
  };

  // 渲染内容
  const renderContent = (): JSX.Element => {
    if (activeTab === 'raw') {
      return (
        <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
          {document.content}
        </pre>
      );
    }

    switch (document.type) {
      case 'markdown':
        return (
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(document.content) }}
          />
        );

      case 'code':
        return renderCode(document.content);

      case 'pdf':
        return (
          <div className="text-center py-12">
            <svg
              className="w-24 h-24 mx-auto mb-4 text-gray-300"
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
            <p className="text-gray-600 mb-4">PDF 预览功能即将推出</p>
            {document.filePath && (
              <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90">
                打开 PDF 文件
              </button>
            )}
          </div>
        );

      default:
        return (
          <pre className="whitespace-pre-wrap text-sm text-gray-800">
            {document.content}
          </pre>
        );
    }
  };

  const tabClass = (tab: typeof activeTab) =>
    `px-4 py-2 text-sm font-medium transition-colors ${
      activeTab === tab
        ? 'text-primary border-b-2 border-primary'
        : 'text-gray-500 hover:text-gray-700'
    }`;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {/* 文件图标 */}
          <div className="text-3xl">
            {document.type === 'markdown' && '📝'}
            {document.type === 'pdf' && '📕'}
            {document.type === 'text' && '📄'}
            {document.type === 'code' && '💻'}
            {document.type === 'json' && '📋'}
            {document.type === 'html' && '🌐'}
          </div>

          {/* 文档信息 */}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-gray-900 truncate">
              {document.name}
            </h2>
            <p className="text-sm text-gray-500">
              {document.type} • {(document.fileSize / 1024).toFixed(1)} KB • 
              {new Date(document.createdAt).toLocaleString('zh-CN')}
            </p>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center space-x-2">
          {onEdit && (
            <button
              onClick={onEdit}
              className="px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span>编辑</span>
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* 标签页 */}
      <div className="flex items-center border-b border-gray-200 px-4">
        <button onClick={() => setActiveTab('preview')} className={tabClass('preview')}>
          预览
        </button>
        <button onClick={() => setActiveTab('raw')} className={tabClass('raw')}>
          原始内容
        </button>
      </div>

      {/* 标签(如果有) */}
      {document.tags && document.tags.length > 0 && (
        <div className="px-4 py-2 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500">标签:</span>
            {document.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-6">
        {renderContent()}
      </div>
    </div>
  );
};

