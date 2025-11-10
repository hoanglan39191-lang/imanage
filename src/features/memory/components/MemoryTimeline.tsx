/**
 * MemoryTimeline - 记忆时间线组件
 * 
 * 按时间顺序显示记忆演化
 */

import type { Memory } from '@/types/memory';
import { formatDateTime } from '@/utils/helpers';

interface MemoryTimelineProps {
  memories: Memory[];
  entity?: string; // 特定实体的时间线
}

export default function MemoryTimeline({ memories, entity }: MemoryTimelineProps) {
  // 按时间排序
  const sortedMemories = [...memories].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>
        ⏰ 时间线
        {entity && <span style={styles.entityName}>· {entity}</span>}
      </h3>

      <div style={styles.timeline}>
        {sortedMemories.map((memory, index) => (
          <div key={memory.id} style={styles.timelineItem}>
            {/* 时间点 */}
            <div style={styles.timePoint}>
              <div style={styles.dot} />
              {index < sortedMemories.length - 1 && <div style={styles.line} />}
            </div>

            {/* 内容 */}
            <div style={styles.timelineContent}>
              <div style={styles.time}>{formatDateTime(new Date(memory.timestamp))}</div>
              <div style={styles.content}>{memory.content}</div>
              
              {/* 重要性 */}
              <div style={styles.importance}>
                重要性: {Math.round(memory.importanceScore * 100)}%
              </div>
            </div>
          </div>
        ))}

        {sortedMemories.length === 0 && (
          <div style={styles.empty}>暂无时间线数据</div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
  },

  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#FAFAF9',
    marginBottom: '24px',
  },

  entityName: {
    color: '#D4AF37',
    fontWeight: 'normal',
  },

  timeline: {
    position: 'relative',
  },

  timelineItem: {
    display: 'flex',
    marginBottom: '24px',
  },

  timePoint: {
    position: 'relative',
    width: '40px',
    flexShrink: 0,
  },

  dot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    background: '#D4AF37',
    border: '2px solid #0A0A0B',
    position: 'absolute',
    left: '14px',
    top: '6px',
  },

  line: {
    width: '2px',
    background: 'rgba(212, 175, 55, 0.3)',
    position: 'absolute',
    left: '19px',
    top: '24px',
    bottom: '-24px',
  },

  timelineContent: {
    flex: 1,
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '8px',
    border: '1px solid rgba(212, 175, 55, 0.1)',
  },

  time: {
    fontSize: '12px',
    color: '#78787A',
    marginBottom: '8px',
  },

  content: {
    color: '#FAFAF9',
    fontSize: '14px',
    lineHeight: '1.6',
    marginBottom: '8px',
  },

  importance: {
    fontSize: '11px',
    color: '#D4AF37',
  },

  empty: {
    textAlign: 'center',
    padding: '48px',
    color: '#78787A',
  },
};

