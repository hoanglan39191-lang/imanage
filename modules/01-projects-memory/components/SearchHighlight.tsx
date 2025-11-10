/**
 * SearchHighlight 组件
 * 
 * 搜索结果高亮显示，包含：
 * - 关键词高亮
 * - 上下文片段
 * - 匹配计数
 */

import React from 'react';

interface SearchHighlightProps {
  /** 文本内容 */
  text: string;
  
  /** 搜索关键词 */
  query: string;
  
  /** 高亮颜色类名 */
  highlightClassName?: string;
  
  /** 最大显示长度 */
  maxLength?: number;
}

export const SearchHighlight: React.FC<SearchHighlightProps> = ({
  text,
  query,
  highlightClassName = 'bg-yellow-200 font-semibold',
  maxLength = 200,
}) => {
  /**
   * 高亮文本
   */
  const highlightText = (text: string, query: string): JSX.Element => {
    if (!query) {
      return <span>{text}</span>;
    }

    const parts = text.split(new RegExp(`(${query})`, 'gi'));

    return (
      <span>
        {parts.map((part, index) => {
          if (part.toLowerCase() === query.toLowerCase()) {
            return (
              <mark key={index} className={highlightClassName}>
                {part}
              </mark>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </span>
    );
  };

  /**
   * 提取上下文片段
   */
  const extractContext = (text: string, query: string, maxLength: number): string => {
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const index = lowerText.indexOf(lowerQuery);

    if (index === -1) return text.substring(0, maxLength);

    const start = Math.max(0, index - 50);
    const end = Math.min(text.length, index + query.length + 50);
    
    let snippet = text.substring(start, end);
    
    if (start > 0) snippet = '...' + snippet;
    if (end < text.length) snippet = snippet + '...';

    return snippet;
  };

  const contextSnippet = extractContext(text, query, maxLength);

  return (
    <div className="text-sm text-gray-700">
      {highlightText(contextSnippet, query)}
    </div>
  );
};

/**
 * SearchResult 组件 - 搜索结果项
 */
interface SearchResultProps {
  /** 文档名称 */
  documentName: string;
  
  /** 高亮片段 */
  highlights: string[];
  
  /** 相似度得分 */
  score: number;
  
  /** 点击回调 */
  onClick?: () => void;
}

export const SearchResult: React.FC<SearchResultProps> = ({
  documentName,
  highlights,
  score,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:shadow-sm transition-all cursor-pointer"
    >
      {/* 文档名称和得分 */}
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-gray-900">{documentName}</h4>
        <span className="text-xs text-gray-500">
          相关度: {(score * 100).toFixed(0)}%
        </span>
      </div>

      {/* 高亮片段 */}
      {highlights.length > 0 && (
        <div className="space-y-2">
          {highlights.map((highlight, index) => (
            <div key={index} className="text-sm text-gray-600 line-clamp-2">
              {highlight}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

