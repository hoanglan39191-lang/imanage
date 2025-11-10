/**
 * TagManager 组件
 * 
 * 标签管理器，支持：
 * - 添加和删除标签
 * - 标签自动完成
 * - 标签颜色显示
 * - 标签统计
 */

import React, { useState, useRef, useEffect } from 'react';

interface TagManagerProps {
  /** 当前标签 */
  tags: string[];
  
  /** 所有可用标签(用于自动完成) */
  availableTags?: string[];
  
  /** 标签变化回调 */
  onChange?: (tags: string[]) => void;
  
  /** 是否只读 */
  readOnly?: boolean;
  
  /** 最大标签数 */
  maxTags?: number;
  
  /** 占位符 */
  placeholder?: string;
}

export const TagManager: React.FC<TagManagerProps> = ({
  tags,
  availableTags = [],
  onChange,
  readOnly = false,
  maxTags = 10,
  placeholder = '添加标签...',
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // 更新建议列表
  useEffect(() => {
    if (inputValue && availableTags.length > 0) {
      const filtered = availableTags
        .filter(tag => 
          tag.toLowerCase().includes(inputValue.toLowerCase()) &&
          !tags.includes(tag)
        )
        .slice(0, 5);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [inputValue, availableTags, tags]);

  /**
   * 添加标签
   */
  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    if (tags.includes(trimmed)) return;
    if (tags.length >= maxTags) return;

    const newTags = [...tags, trimmed];
    onChange?.(newTags);
    setInputValue('');
    setShowSuggestions(false);
  };

  /**
   * 删除标签
   */
  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    onChange?.(newTags);
  };

  /**
   * 处理输入
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        addTag(suggestions[0]);
      } else {
        addTag(inputValue);
      }
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  /**
   * 选择建议
   */
  const selectSuggestion = (tag: string) => {
    addTag(tag);
    inputRef.current?.focus();
  };

  return (
    <div className="relative">
      {/* 标签容器 */}
      <div
        className={`
          flex flex-wrap items-center gap-2 p-2 border border-gray-300 rounded-lg
          min-h-[42px] transition-colors
          ${readOnly ? 'bg-gray-50' : 'bg-white focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent'}
        `}
      >
        {/* 已有标签 */}
        {tags.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center space-x-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-sm"
          >
            <span>#{tag}</span>
            {!readOnly && (
              <button
                onClick={() => removeTag(tag)}
                className="hover:text-primary/70 transition-colors"
                type="button"
              >
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </span>
        ))}

        {/* 输入框 */}
        {!readOnly && tags.length < maxTags && (
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={tags.length === 0 ? placeholder : ''}
            className="flex-1 min-w-[120px] outline-none bg-transparent text-sm"
          />
        )}
      </div>

      {/* 自动完成建议 */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => selectSuggestion(suggestion)}
              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors flex items-center space-x-2"
              type="button"
            >
              <span className="text-gray-400">#</span>
              <span className="text-gray-700">{suggestion}</span>
            </button>
          ))}
        </div>
      )}

      {/* 标签数量提示 */}
      {!readOnly && (
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-500">
            按 Enter 添加标签
          </span>
          <span className="text-xs text-gray-400">
            {tags.length} / {maxTags}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * TagCloud 组件 - 标签云展示
 */
interface TagCloudProps {
  /** 标签列表 */
  tags: Array<{ name: string; count: number }>;
  
  /** 选中的标签 */
  selectedTag?: string;
  
  /** 标签点击回调 */
  onTagClick?: (tag: string) => void;
}

export const TagCloud: React.FC<TagCloudProps> = ({
  tags,
  selectedTag,
  onTagClick,
}) => {
  // 计算标签大小(基于数量)
  const getTagSize = (count: number): string => {
    const maxCount = Math.max(...tags.map(t => t.count));
    const ratio = count / maxCount;
    
    if (ratio > 0.7) return 'text-lg';
    if (ratio > 0.4) return 'text-base';
    return 'text-sm';
  };

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map(({ name, count }) => (
        <button
          key={name}
          onClick={() => onTagClick?.(name)}
          className={`
            inline-flex items-center space-x-1 px-3 py-1.5 rounded-full
            transition-all ${getTagSize(count)}
            ${selectedTag === name
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }
          `}
        >
          <span>#{name}</span>
          <span className="text-xs opacity-70">({count})</span>
        </button>
      ))}
    </div>
  );
};

