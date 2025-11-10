/**
 * ModelSelector 模型选择器组件
 * 
 * Eva 奢侈品级设计 - 下拉菜单选择模型
 */

import { useState, useRef, useEffect } from 'react';
import type { ModelSelectorProps } from '../types';

export default function ModelSelector({ models, selectedModel, onSelect }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedModelObj = models.find(m => m.id === selectedModel);
  const displayName = selectedModelObj?.name || '选择模型';

  /**
   * 选择模型
   */
  const handleSelectModel = (modelId: string) => {
    onSelect(modelId);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} style={styles.container}>
      {/* 选择按钮 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={styles.selectBtn}
        className="btn-secondary"
      >
        <span style={styles.modelName}>{displayName}</span>
        <span style={styles.arrow}>{isOpen ? '▲' : '▼'}</span>
      </button>

      {/* 下拉菜单 */}
      {isOpen && (
        <div style={styles.dropdown} className="glass animate-slideIn">
          {models.length === 0 ? (
            <div style={styles.emptyState}>暂无可用模型</div>
          ) : (
            models.map((model) => (
              <div
                key={model.id}
                onClick={() => handleSelectModel(model.id)}
                style={{
                  ...styles.modelItem,
                  ...(model.id === selectedModel ? styles.modelItemActive : {}),
                }}
              >
                <div style={styles.modelInfo}>
                  <div style={styles.modelItemName}>{model.name}</div>
                  {model.description && (
                    <div style={styles.modelDescription}>{model.description}</div>
                  )}
                </div>
                
                <div style={styles.modelProvider}>
                  {getProviderIcon(model.provider)}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/**
 * 获取提供商图标
 */
function getProviderIcon(provider: string): string {
  switch (provider) {
    case 'openai':
      return '🟢';
    case 'anthropic':
      return '🔵';
    case 'bedrock':
      return '🟠';
    case 'librechat':
      return '⚪';
    default:
      return '⚫';
  }
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    flex: 1,
    maxWidth: '400px',
  },
  selectBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: '4px',
    color: 'var(--text-primary)',
    fontSize: '0.833rem',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  modelName: {
    fontWeight: 500,
  },
  arrow: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    left: 0,
    right: 0,
    maxHeight: '400px',
    overflowY: 'auto',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border-accent)',
    borderRadius: '4px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
  },
  emptyState: {
    padding: '24px',
    textAlign: 'center',
    color: 'var(--text-tertiary)',
    fontSize: '0.833rem',
  },
  modelItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-subtle)',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  modelItemActive: {
    background: 'var(--bg-secondary)',
    borderLeft: '3px solid var(--accent-gold)',
  },
  modelInfo: {
    flex: 1,
    minWidth: 0,
  },
  modelItemName: {
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
    fontWeight: 500,
    marginBottom: '4px',
  },
  modelDescription: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  modelProvider: {
    fontSize: '16px',
    marginLeft: '12px',
  },
};

