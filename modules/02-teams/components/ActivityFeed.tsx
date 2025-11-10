/**
 * ActivityFeed - 活动流组件
 * 
 * 显示团队的最近活动
 */

import { Activity } from '../types';
import { formatRelativeTime } from '../utils/date-utils';

interface ActivityFeedProps {
  activities: Activity[];
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div style={styles.container} className="glass">
      <h3 style={styles.title}>最近活动</h3>

      <div style={styles.feed}>
        {activities.length === 0 ? (
          <p style={styles.empty}>暂无活动记录</p>
        ) : (
          activities.map((activity) => (
            <ActivityItem key={activity.id} activity={activity} />
          ))
        )}
      </div>
    </div>
  );
}

/**
 * 活动项组件
 */
interface ActivityItemProps {
  activity: Activity;
}

function ActivityItem({ activity }: ActivityItemProps) {
  const getActionIcon = (action: string) => {
    const icons: Record<string, string> = {
      created: '✨',
      updated: '✏️',
      deleted: '🗑️',
      shared: '🔗',
      invited: '📧',
      joined: '👋',
      left: '👋',
      role_changed: '🔄',
    };
    return icons[action] || '•';
  };

  const getActionText = (activity: Activity) => {
    const actions: Record<string, string> = {
      created: '创建了',
      updated: '更新了',
      deleted: '删除了',
      shared: '共享了',
      invited: '邀请了新成员',
      joined: '加入了团队',
      left: '离开了团队',
      role_changed: '修改了角色',
    };

    const actionText = actions[activity.action] || activity.action;
    const resourceName = activity.resourceName || activity.resourceType || '资源';

    return `${actionText} ${resourceName}`;
  };

  return (
    <div style={styles.item}>
      <div style={styles.itemIcon}>{getActionIcon(activity.action)}</div>
      <div style={styles.itemContent}>
        <p style={styles.itemText}>{getActionText(activity)}</p>
        <p style={styles.itemTime}>
          {formatRelativeTime(activity.createdAt)}
        </p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    borderRadius: '8px',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  title: {
    fontSize: '1.2rem',
    color: 'var(--text-primary)',
    marginBottom: '24px',
  },
  feed: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  empty: {
    textAlign: 'center',
    padding: '32px',
    color: 'var(--text-tertiary)',
    fontSize: '0.833rem',
  },
  item: {
    display: 'flex',
    gap: '12px',
    padding: '12px',
    background: 'var(--bg-secondary)',
    borderRadius: '4px',
    border: '1px solid var(--border-subtle)',
  },
  itemIcon: {
    fontSize: '20px',
    flexShrink: 0,
  },
  itemContent: {
    flex: 1,
  },
  itemText: {
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
    marginBottom: '4px',
  },
  itemTime: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
};

