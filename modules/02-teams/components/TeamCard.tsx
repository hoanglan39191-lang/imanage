/**
 * TeamCard - 团队卡片组件
 * 
 * 展示单个团队的信息卡片
 */

import { Team } from '../types';
import { formatRelativeTime } from '../utils/date-utils';

interface TeamCardProps {
  team: Team;
  isActive: boolean;
  onClick: () => void;
}

export default function TeamCard({ team, isActive, onClick }: TeamCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        ...styles.card,
        ...(isActive ? styles.activeCard : {}),
      }}
      className="glass"
    >
      {/* 团队图标 */}
      <div style={styles.icon}>{team.logo || '👥'}</div>

      {/* 团队信息 */}
      <div style={styles.content}>
        <h3 style={styles.name}>{team.name}</h3>
        {team.description && (
          <p style={styles.description}>{team.description}</p>
        )}

        {/* 统计信息 */}
        <div style={styles.stats}>
          {team.memberCount !== undefined && (
            <span style={styles.stat}>
              👥 {team.memberCount} 成员
            </span>
          )}
          {team.sharedResourcesCount !== undefined && (
            <span style={styles.stat}>
              📁 {team.sharedResourcesCount} 资源
            </span>
          )}
        </div>

        {/* 最后活动时间 */}
        {team.lastActivityAt && (
          <p style={styles.lastActive}>
            最后活动: {formatRelativeTime(team.lastActivityAt)}
          </p>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    padding: '24px',
    borderRadius: '8px',
    border: '1px solid var(--border-subtle)',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  activeCard: {
    borderColor: 'var(--accent-gold)',
    background: 'var(--bg-tertiary)',
  },
  icon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: '1.2rem',
    color: 'var(--text-primary)',
    marginBottom: '8px',
    fontWeight: 600,
  },
  description: {
    fontSize: '0.833rem',
    color: 'var(--text-secondary)',
    marginBottom: '16px',
    lineHeight: 1.6,
  },
  stats: {
    display: 'flex',
    gap: '16px',
    marginBottom: '12px',
  },
  stat: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
  lastActive: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
};

