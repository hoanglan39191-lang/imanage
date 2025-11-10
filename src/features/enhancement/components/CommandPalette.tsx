/**
 * 命令面板组件
 * 
 * Cmd+K 快速命令面板
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Command } from '../types';
import type { SearchResultItem } from '../features/command-palette';
import { commandRegistry } from '../features/command-palette/commands';
import { searchEngine } from '../features/command-palette/fuzzy-search';
import { recentCommandsManager } from '../features/command-palette/recent-commands';
import '../styles/command-palette.css';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [showRecent, setShowRecent] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // 初始化搜索引擎
  useEffect(() => {
    const allCommands = commandRegistry.getAll();
    searchEngine.setCommands(allCommands);
  }, []);

  // 搜索命令
  useEffect(() => {
    if (query.trim() === '') {
      // 空查询时显示最近使用
      const allCommands = commandRegistry.getAll();
      const recentCommands = recentCommandsManager.getRecentCommands(allCommands, 8);
      
      if (recentCommands.length > 0) {
        setResults(recentCommands.map((cmd: Command) => ({
          command: cmd,
          score: 1,
          matches: [],
        })));
        setShowRecent(true);
      } else {
        // 没有最近使用，显示所有命令
        setResults(allCommands.slice(0, 10).map(cmd => ({
          command: cmd,
          score: 1,
          matches: [],
        })));
        setShowRecent(false);
      }
    } else {
      // 执行搜索
      const searchResults = searchEngine.search(query, 15);
      setResults(searchResults);
      setShowRecent(false);
    }
    
    setSelectedIndex(0);
  }, [query]);

  // 自动聚焦输入框
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isOpen]);

  // 键盘导航
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      
      case 'Enter':
        e.preventDefault();
        executeSelectedCommand();
        break;
      
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
      
      default:
        break;
    }
  }, [results, selectedIndex, onClose]);

  // 执行选中的命令
  const executeSelectedCommand = useCallback(() => {
    if (results.length > 0 && selectedIndex < results.length) {
      const command = results[selectedIndex].command;
      executeCommand(command);
    }
  }, [results, selectedIndex]);

  // 执行命令
  const executeCommand = (command: Command) => {
    console.log(`⚡ 执行命令: ${command.name}`);
    
    // 记录使用
    recentCommandsManager.recordUsage(command.id);
    
    // 执行命令
    command.execute();
    
    // 关闭面板
    onClose();
    
    // 清空搜索
    setQuery('');
  };

  // 滚动到选中项
  useEffect(() => {
    if (resultsRef.current) {
      const selectedElement = resultsRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth',
        });
      }
    }
  }, [selectedIndex]);

  // 按类别分组命令
  const groupedResults = useCallback(() => {
    if (showRecent) {
      return {
        '最近使用': results,
      };
    }

    if (query.trim() === '') {
      // 空查询时按类别分组
      const groups: Record<string, SearchResultItem[]> = {};
      
      results.forEach(item => {
        const category = item.command.category || '其他';
        if (!groups[category]) {
          groups[category] = [];
        }
        groups[category].push(item);
      });
      
      return groups;
    }

    // 搜索结果不分组
    return {
      '搜索结果': results,
    };
  }, [results, showRecent, query]);

  if (!isOpen) return null;

  const groups = groupedResults();

  return (
    <div 
      className="command-palette-overlay"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div 
        className="command-palette"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 搜索框 */}
        <div className="command-palette-search">
          <input
            ref={inputRef}
            type="text"
            className="command-palette-input"
            placeholder="搜索命令或功能..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* 命令列表 */}
        <div className="command-palette-results" ref={resultsRef}>
          {results.length === 0 ? (
            <div className="command-empty">
              <div className="command-empty-icon">🔍</div>
              <div className="command-empty-text">
                没有找到匹配的命令<br />
                尝试其他关键词
              </div>
            </div>
          ) : (
            Object.entries(groups).map(([category, items], groupIndex) => (
              <div key={category} className="command-group">
                <div className="command-group-title">{category}</div>
                {items.map((item, itemIndex) => {
                  const globalIndex = Object.entries(groups)
                    .slice(0, groupIndex)
                    .reduce((sum, [, g]) => sum + g.length, 0) + itemIndex;
                  
                  const isSelected = globalIndex === selectedIndex;
                  const { command } = item;

                  return (
                    <div
                      key={command.id}
                      className={`command-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => executeCommand(command)}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                    >
                      {/* 图标 */}
                      <div className="command-icon">
                        {command.icon || '⚡'}
                      </div>

                      {/* 内容 */}
                      <div className="command-content">
                        <div className="command-name">
                          <span dangerouslySetInnerHTML={{ 
                            __html: query ? searchEngine.highlightText(command.name, query) : command.name 
                          }} />
                          {showRecent && (
                            <span className="command-recent-badge">
                              ⏱️ 最近使用
                            </span>
                          )}
                        </div>
                        <div className="command-description">
                          {command.description}
                        </div>
                      </div>

                      {/* 快捷键 */}
                      {command.shortcut && (
                        <div className="command-shortcut">
                          {command.shortcut}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* 页脚提示 */}
        <div className="command-palette-footer">
          <div className="command-footer-hint">
            <span>
              <span className="command-footer-key">↑↓</span> 导航
            </span>
            <span>
              <span className="command-footer-key">↵</span> 选择
            </span>
            <span>
              <span className="command-footer-key">esc</span> 关闭
            </span>
          </div>
          <div>
            {results.length} 个命令
          </div>
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;

