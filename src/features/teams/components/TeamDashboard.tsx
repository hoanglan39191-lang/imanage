/**
 * TeamDashboard - 团队仪表盘
 * 
 * 显示团队的概览信息和统计数据
 */

import { useEffect, useState } from 'react';
import { Team, TeamMember, Activity } from '../types';
import MemberManagement from './MemberManagement';
import ActivityFeed from './ActivityFeed';

interface TeamDashboardProps {
  team: Team;
}

export default function TeamDashboard({ team }: TeamDashboardProps) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadDashboardData();
  }, [team.id]);

  const loadDashboardData = async () => {
    try {
      // 加载成员列表
      const membersRes = await window.electronAPI.teams.members.list(team.id);
      if (membersRes.success && membersRes.data) {
        setMembers(membersRes.data);
      }

      // 加载活动日志
      const activitiesRes = await window.electronAPI.teams.activities.list(team.id, { limit: 20 });
      if (activitiesRes.success && activitiesRes.data) {
        setActivities(activitiesRes.data);
      }

      // 加载统计数据
      const statsRes = await window.electronAPI.teams.stats(team.id);
      if (statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.error('加载仪表盘数据失败:', error);
    }
  };

  return (
    <div style={styles.container}>
      {/* 顶部信息 */}
      <div style={styles.header} className="glass">
        <div style={styles.teamInfo}>
          <div style={styles.teamIcon}>{team.logo || '👥'}</div>
          <div>
            <h1 style={styles.teamName}>{team.name}</h1>
            {team.description && (
              <p style={styles.teamDescription}>{team.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div style={styles.statsGrid}>
        <StatsCard
          title="团队成员"
          value={members.length}
          icon="👥"
        />
        <StatsCard
          title="共享资源"
          value={team.sharedResourcesCount || 0}
          icon="📁"
        />
        <StatsCard
          title="本月消息"
          value={stats?.messagesCount || 0}
          icon="💬"
        />
        <StatsCard
          title="活跃用户"
          value={stats?.activeUsers || 0}
          icon="⚡"
        />
      </div>

      {/* 主内容区 */}
      <div style={styles.mainContent}>
        {/* 左侧：成员管理 */}
        <div style={styles.section}>
          <MemberManagement team={team} members={members} onUpdate={loadDashboardData} />
        </div>

        {/* 右侧：活动流 */}
        <div style={styles.section}>
          <ActivityFeed activities={activities} />
        </div>
      </div>
    </div>
  );
}

/**
 * 统计卡片组件
 */
interface StatsCardProps {
  title: string;
  value: number;
  icon: string;
}

function StatsCard({ title, value, icon }: StatsCardProps) {
  return (
    <div style={styles.statsCard} className="glass">
      <div style={styles.statsIcon}>{icon}</div>
      <div>
        <p style={styles.statsTitle}>{title}</p>
        <p style={styles.statsValue}>{value}</p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    height: '100%',
    overflowY: 'auto',
  },
  header: {
    padding: '32px',
    borderRadius: '8px',
    marginBottom: '24px',
  },
  teamInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  teamIcon: {
    fontSize: '64px',
  },
  teamName: {
    fontSize: '2.074rem',
    color: 'var(--accent-gold)',
    fontFamily: 'Didot, Georgia, serif',
    marginBottom: '8px',
  },
  teamDescription: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statsCard: {
    padding: '24px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statsIcon: {
    fontSize: '32px',
  },
  statsTitle: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
    marginBottom: '4px',
  },
  statsValue: {
    fontSize: '1.728rem',
    color: 'var(--accent-gold)',
    fontWeight: 600,
  },
  mainContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
  },
  section: {
    minHeight: '400px',
  },
};

