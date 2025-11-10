/**
 * MemberManagement - 成员管理组件
 * 
 * 管理团队成员，包括邀请、移除、角色变更
 */

import { useState } from 'react';
import { Team, TeamMember, TeamRole } from '../types';
import InviteModal from './InviteModal';

interface MemberManagementProps {
  team: Team;
  members: TeamMember[];
  onUpdate: () => void;
}

export default function MemberManagement({ team, members, onUpdate }: MemberManagementProps) {
  const [showInviteModal, setShowInviteModal] = useState(false);

  const handleUpdateRole = async (member: TeamMember, newRole: TeamRole) => {
    if (confirm(`确定要将 ${member.email} 的角色改为 ${newRole} 吗？`)) {
      try {
        await window.electronAPI.teams.members.updateRole(
          team.id, 
          member.userId, 
          newRole, 
          'default-user-id' // TODO: 实际请求者ID
        );
        onUpdate();
      } catch (error) {
        alert('更新角色失败: ' + error);
      }
    }
  };

  const handleRemoveMember = async (member: TeamMember) => {
    if (confirm(`确定要移除成员 ${member.email} 吗？`)) {
      try {
        await window.electronAPI.teams.members.remove(
          team.id, 
          member.userId, 
          'default-user-id' // TODO: 实际请求者ID
        );
        onUpdate();
      } catch (error) {
        alert('移除成员失败: ' + error);
      }
    }
  };

  return (
    <div style={styles.container} className="glass">
      <div style={styles.header}>
        <h3 style={styles.title}>团队成员 ({members.length})</h3>
        <button
          onClick={() => setShowInviteModal(true)}
          className="btn-primary"
          style={styles.inviteBtn}
        >
          + 邀请成员
        </button>
      </div>

      <div style={styles.memberList}>
        {members.map((member) => (
          <MemberItem
            key={member.id}
            member={member}
            onUpdateRole={(role) => handleUpdateRole(member, role)}
            onRemove={() => handleRemoveMember(member)}
          />
        ))}
      </div>

      {showInviteModal && (
        <InviteModal
          team={team}
          onClose={() => setShowInviteModal(false)}
          onSuccess={onUpdate}
        />
      )}
    </div>
  );
}

/**
 * 成员项组件
 */
interface MemberItemProps {
  member: TeamMember;
  onUpdateRole: (role: TeamRole) => void;
  onRemove: () => void;
}

function MemberItem({ member, onUpdateRole, onRemove }: MemberItemProps) {
  const getRoleBadgeColor = (role: TeamRole) => {
    const colors = {
      owner: '#D4AF37',
      admin: '#E5C158',
      member: '#B8B8B0',
      guest: '#78787A',
    };
    return colors[role];
  };

  const getRoleLabel = (role: TeamRole) => {
    const labels = {
      owner: '所有者',
      admin: '管理员',
      member: '成员',
      guest: '访客',
    };
    return labels[role];
  };

  return (
    <div style={styles.memberItem}>
      <div style={styles.memberInfo}>
        <div style={styles.avatar}>
          {member.email.charAt(0).toUpperCase()}
        </div>
        <div>
          <p style={styles.memberEmail}>{member.email}</p>
          <p style={styles.memberMeta}>
            加入于 {new Date(member.joinedAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div style={styles.memberActions}>
        <span
          style={{
            ...styles.roleBadge,
            background: getRoleBadgeColor(member.role),
          }}
        >
          {getRoleLabel(member.role)}
        </span>

        {member.role !== 'owner' && (
          <div style={styles.actions}>
            <select
              value={member.role}
              onChange={(e) => onUpdateRole(e.target.value as TeamRole)}
              style={styles.roleSelect}
            >
              <option value="admin">管理员</option>
              <option value="member">成员</option>
              <option value="guest">访客</option>
            </select>

            <button
              onClick={onRemove}
              style={styles.removeBtn}
              title="移除成员"
            >
              🗑️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    borderRadius: '8px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '1.2rem',
    color: 'var(--text-primary)',
  },
  inviteBtn: {
    padding: '8px 16px',
    fontSize: '0.833rem',
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  memberItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    background: 'var(--bg-secondary)',
    borderRadius: '4px',
    border: '1px solid var(--border-subtle)',
  },
  memberInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'var(--accent-gold)',
    color: 'var(--bg-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: 'bold',
  },
  memberEmail: {
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
    marginBottom: '4px',
  },
  memberMeta: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
  memberActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  roleBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '0.694rem',
    color: 'var(--bg-primary)',
    fontWeight: 500,
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  roleSelect: {
    padding: '6px 12px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: '4px',
    color: 'var(--text-primary)',
    fontSize: '0.694rem',
  },
  removeBtn: {
    background: 'transparent',
    border: 'none',
    fontSize: '16px',
    cursor: 'pointer',
    opacity: 0.6,
    transition: 'opacity 0.3s',
  },
};

