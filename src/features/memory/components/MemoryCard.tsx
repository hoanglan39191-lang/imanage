/**
 * MemoryCard - 记忆卡片组件
 * 
 * 显示单个记忆的详细信息
 */

import type { Memory } from '@/types/memory';
import { formatRelativeTime } from '@/utils/helpers';

interface MemoryCardProps {
  memory: Memory;
  onClick?: () => void;
}

export default function MemoryCard({ memory, onClick }: MemoryCardProps) {
  // 层级配置
  const layerConfig = {
    working: { label: '工作记忆', icon: '⚡', color: '#60A5FA' },
    semantic: { label: '语义记忆', icon: '🧠', color: '#34D399' },
    relational: { label: '关系记忆', icon: '🔗', color: '#F59E0B' },
    temporal: { label: '时序记忆', icon: '⏰', color: '#EC4899' },
  };

  const layer = layerConfig[memory.layer];

  // 计算重要性星级 (0-5星)
  const stars = Math.round(memory.importanceScore * 5);

  return (
    <div
      onClick={onClick}
      style={{
        ...styles.card,
        borderLeft: `3px solid ${layer.color}`,
      }}
      className="glass"
    >
      {/* 头部 */}
      <div style={styles.header}>
        {/* 层级标签 */}
        <div style={{ ...styles.layerBadge, background: `${layer.color}20`, color: layer.color }}>
          <span style={{ marginRight: '6px' }}>{layer.icon}</span>
          <span style={{ fontSize: '12px', fontWeight: '500' }}>{layer.label}</span>
        </div>

        {/* 重要性评分 */}
        <div style={styles.importance}>
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              style={{
                color: i < stars ? '#D4AF37' : '#3333',
                fontSize: '12px',
              }}
            >
              ★
            </span>
          ))}
        </div>
      </div>

      {/* 内容 */}
      <div style={styles.content}>
        {memory.content}
      </div>

      {/* 底部信息 */}
      <div style={styles.footer}>
        {/* 实体标签 (关系记忆) */}
        {memory.entities && memory.entities.length > 0 && (
          <div style={styles.entities}>
            {memory.entities.slice(0, 3).map((entity, i) => (
              <span key={i} style={styles.entityTag}>
                {entity}
              </span>
            ))}
            {memory.entities.length > 3 && (
              <span style={{ ...styles.entityTag, opacity: 0.5 }}>
                +{memory.entities.length - 3}
              </span>
            )}
          </div>
        )}

        {/* 向量标识 (语义记忆) */}
        {memory.embeddingVector && (
          <div style={styles.vectorBadge}>
            📊 {memory.embeddingVector.length}维向量
          </div>
        )}

        {/* 时间 */}
        <div style={styles.time}>
          {formatRelativeTime(new Date(memory.timestamp))}
        </div>
      </div>

      {/* 元数据 (如果有) */}
      {memory.metadata && Object.keys(memory.metadata).length > 0 && (
        <div style={styles.metadata}>
          {Object.entries(memory.metadata).slice(0, 2).map(([key, value]) => (
            <span key={key} style={styles.metadataItem}>
              {key}: {String(value)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== 样式 ====================

const styles: Record<string, React.CSSProperties> = {
  card: {
    padding: '16px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(212, 175, 55, 0.1)',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)',
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },

  layerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '4px 12px',
    borderRadius: '6px',
    fontSize: '12px',
  },

  importance: {
    display: 'flex',
    gap: '2px',
  },

  content: {
    color: '#FAFAF9',
    fontSize: '14px',
    lineHeight: '1.6',
    marginBottom: '12px',
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },

  entities: {
    display: 'flex',
    gap: '6px',
    flex: 1,
  },

  entityTag: {
    padding: '4px 8px',
    background: 'rgba(212, 175, 55, 0.1)',
    borderRadius: '4px',
    fontSize: '11px',
    color: '#D4AF37',
  },

  vectorBadge: {
    fontSize: '11px',
    color: '#34D399',
    padding: '4px 8px',
    background: 'rgba(52, 211, 153, 0.1)',
    borderRadius: '4px',
  },

  time: {
    fontSize: '11px',
    color: '#78787A',
    marginLeft: 'auto',
  },

  metadata: {
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid rgba(212, 175, 55, 0.1)',
    display: 'flex',
    gap: '12px',
    fontSize: '11px',
    color: '#78787A',
  },

  metadataItem: {
    padding: '2px 8px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
  },
};

