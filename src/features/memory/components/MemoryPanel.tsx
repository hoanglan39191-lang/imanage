/**
 * MemoryPanel - 记忆面板组件
 * 
 * 显示和管理四层记忆系统
 * - Working Memory (工作记忆)
 * - Semantic Memory (语义记忆)
 * - Relational Memory (关系记忆)
 * - Temporal Memory (时序记忆)
 */

import { useState, useEffect } from 'react';
import type { Memory, MemoryLayer } from '@/types/memory';
import MemoryCard from './MemoryCard';
import { formatRelativeTime } from '@/utils/helpers';

interface MemoryPanelProps {
  projectId?: string;
}

export default function MemoryPanel({ projectId }: MemoryPanelProps) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<MemoryLayer | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 记忆层级配置
  const layers: Array<{ key: MemoryLayer | 'all'; label: string; icon: string; color: string }> = [
    { key: 'all', label: '全部', icon: '📚', color: '#D4AF37' },
    { key: 'working', label: '工作记忆', icon: '⚡', color: '#60A5FA' },
    { key: 'semantic', label: '语义记忆', icon: '🧠', color: '#34D399' },
    { key: 'relational', label: '关系记忆', icon: '🔗', color: '#F59E0B' },
    { key: 'temporal', label: '时序记忆', icon: '⏰', color: '#EC4899' },
  ];

  /**
   * 加载记忆数据
   */
  useEffect(() => {
    loadMemories();
  }, [projectId, selectedLayer]);

  const loadMemories = async () => {
    setIsLoading(true);
    try {
      // TODO: 调用实际的 API
      // const result = await window.electronAPI.memory.retrieve(searchQuery, {
      //   userId: 'default-user-id',
      //   projectId,
      //   layers: selectedLayer === 'all' ? undefined : [selectedLayer],
      // });
      
      // 模拟数据
      const mockMemories: Memory[] = [
        {
          id: 'mem1',
          userId: 'default-user-id',
          layer: 'working',
          content: '当前正在开发 iManage Chat v2.0 项目',
          timestamp: Date.now() - 1000 * 60 * 5, // 5分钟前
          importanceScore: 0.9,
        },
        {
          id: 'mem2',
          userId: 'default-user-id',
          layer: 'semantic',
          content: 'React 是一个用于构建用户界面的 JavaScript 库',
          timestamp: Date.now() - 1000 * 60 * 60 * 2, // 2小时前
          importanceScore: 0.7,
          embeddingVector: [0.1, 0.2, 0.3], // 示例向量
        },
        {
          id: 'mem3',
          userId: 'default-user-id',
          layer: 'relational',
          content: 'React 与 TypeScript 结合使用可以提供更好的类型安全',
          timestamp: Date.now() - 1000 * 60 * 60 * 24, // 1天前
          importanceScore: 0.6,
          entities: ['React', 'TypeScript'],
        },
      ];

      // 按层级过滤
      const filtered = selectedLayer === 'all'
        ? mockMemories
        : mockMemories.filter(m => m.layer === selectedLayer);

      setMemories(filtered);
    } catch (error) {
      console.error('加载记忆失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 搜索记忆
   */
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadMemories();
      return;
    }

    setIsLoading(true);
    try {
      // TODO: 调用实际的搜索 API
      // const result = await window.electronAPI.memory.search(searchQuery);
      
      // 模拟搜索
      const filtered = memories.filter(m =>
        m.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setMemories(filtered);
    } catch (error) {
      console.error('搜索失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* 标题栏 */}
      <div style={styles.header}>
        <h2 style={styles.title}>🧠 超级记忆系统</h2>
        <p style={styles.subtitle}>四层记忆架构 · 智能检索增强</p>
      </div>

      {/* 搜索栏 */}
      <div style={styles.searchBar}>
        <input
          type="text"
          placeholder="搜索记忆..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          style={styles.searchInput}
        />
        <button onClick={handleSearch} style={styles.searchButton}>
          🔍 搜索
        </button>
      </div>

      {/* 层级切换 */}
      <div style={styles.layerTabs}>
        {layers.map((layer) => (
          <button
            key={layer.key}
            onClick={() => setSelectedLayer(layer.key)}
            style={{
              ...styles.layerTab,
              ...(selectedLayer === layer.key ? styles.layerTabActive : {}),
              borderColor: layer.color,
            }}
          >
            <span style={{ fontSize: '20px' }}>{layer.icon}</span>
            <span style={{ marginLeft: '8px' }}>{layer.label}</span>
            {selectedLayer === layer.key && (
              <span style={{ marginLeft: '8px', color: layer.color }}>
                ({memories.length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 记忆列表 */}
      <div style={styles.memoryList}>
        {isLoading ? (
          <div style={styles.loading}>加载中...</div>
        ) : memories.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🌟</div>
            <p>暂无记忆</p>
            <p style={{ fontSize: '14px', color: '#78787A', marginTop: '8px' }}>
              {selectedLayer === 'all'
                ? '开始对话，系统将自动记录和学习'
                : `切换到其他层级或开始使用 ${layers.find(l => l.key === selectedLayer)?.label}`}
            </p>
          </div>
        ) : (
          memories.map((memory) => (
            <MemoryCard key={memory.id} memory={memory} />
          ))
        )}
      </div>
    </div>
  );
}

// ==================== 样式 ====================

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '24px',
    overflow: 'hidden',
  },

  header: {
    marginBottom: '24px',
  },

  title: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#FAFAF9',
    margin: 0,
    fontFamily: 'Didot, Georgia, serif',
  },

  subtitle: {
    fontSize: '14px',
    color: '#B8B8B0',
    margin: '8px 0 0 0',
  },

  searchBar: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
  },

  searchInput: {
    flex: 1,
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    borderRadius: '8px',
    color: '#FAFAF9',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)',
  },

  searchButton: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #D4AF37, #C19A2E)',
    border: 'none',
    borderRadius: '8px',
    color: '#0A0A0B',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)',
  },

  layerTabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    overflowX: 'auto',
    paddingBottom: '8px',
  },

  layerTab: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    borderRadius: '8px',
    color: '#B8B8B0',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)',
    whiteSpace: 'nowrap',
  },

  layerTabActive: {
    background: 'rgba(212, 175, 55, 0.1)',
    color: '#D4AF37',
    borderWidth: '2px',
  },

  memoryList: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },

  loading: {
    textAlign: 'center',
    padding: '48px',
    color: '#B8B8B0',
  },

  empty: {
    textAlign: 'center',
    padding: '48px',
    color: '#B8B8B0',
  },
};

