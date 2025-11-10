/**
 * TeamDetail - 团队详情组件
 * 
 * 显示团队的详细信息和设置
 */

import { useState } from 'react';
import { Team, UpdateTeamInput } from '../types';
import { useTeamStore } from '../store/teamStore';

interface TeamDetailProps {
  team: Team;
  onUpdate: () => void;
}

export default function TeamDetail({ team, onUpdate }: TeamDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UpdateTeamInput>({
    name: team.name,
    description: team.description,
    logo: team.logo,
  });

  const handleSave = async () => {
    try {
      const response = await window.electronAPI.teams.update(
        team.id, 
        formData, 
        'default-user-id' // TODO: 实际用户ID
      );
      
      if (response.success) {
        useTeamStore.getState().updateTeamInList(team.id, formData);
        setIsEditing(false);
        onUpdate();
      }
    } catch (error) {
      alert('更新失败: ' + error);
    }
  };

  const handleDelete = async () => {
    if (confirm(`确定要删除团队「${team.name}」吗？此操作无法撤销！`)) {
      try {
        await window.electronAPI.teams.delete(team.id, 'default-user-id'); // TODO: 实际用户ID
        useTeamStore.getState().removeTeam(team.id);
      } catch (error) {
        alert('删除失败: ' + error);
      }
    }
  };

  return (
    <div style={styles.container} className="glass">
      <div style={styles.header}>
        <h3 style={styles.title}>团队设置</h3>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="btn-secondary"
            style={styles.btn}
          >
            编辑
          </button>
        ) : (
          <div style={styles.headerActions}>
            <button
              onClick={() => setIsEditing(false)}
              className="btn-secondary"
              style={styles.btn}
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="btn-primary"
              style={styles.btn}
            >
              保存
            </button>
          </div>
        )}
      </div>

      <div style={styles.content}>
        {/* Logo */}
        <div style={styles.field}>
          <label style={styles.label}>团队图标</label>
          {isEditing ? (
            <input
              type="text"
              value={formData.logo || ''}
              onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
              placeholder="输入 emoji，如 👥"
              className="input"
              maxLength={2}
            />
          ) : (
            <div style={styles.logoDisplay}>{team.logo || '👥'}</div>
          )}
        </div>

        {/* 名称 */}
        <div style={styles.field}>
          <label style={styles.label}>团队名称</label>
          {isEditing ? (
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
            />
          ) : (
            <p style={styles.value}>{team.name}</p>
          )}
        </div>

        {/* 描述 */}
        <div style={styles.field}>
          <label style={styles.label}>团队描述</label>
          {isEditing ? (
            <textarea
              value={formData.description || ''}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="textarea"
              rows={3}
            />
          ) : (
            <p style={styles.value}>{team.description || '无描述'}</p>
          )}
        </div>

        {/* 团队信息 */}
        <div style={styles.infoSection}>
          <h4 style={styles.sectionTitle}>团队信息</h4>
          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>创建时间</span>
              <span style={styles.infoValue}>
                {new Date(team.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>团队 ID</span>
              <span style={styles.infoValue}>{team.id}</span>
            </div>
          </div>
        </div>

        {/* 危险区域 */}
        <div style={styles.dangerZone}>
          <h4 style={styles.dangerTitle}>危险操作</h4>
          <p style={styles.dangerHint}>删除团队将无法恢复</p>
          <button
            onClick={handleDelete}
            style={styles.deleteBtn}
          >
            删除团队
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    borderRadius: '8px',
    maxWidth: '600px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '1.44rem',
    color: 'var(--accent-gold)',
    fontFamily: 'Didot, Georgia, serif',
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
  },
  btn: {
    padding: '8px 24px',
    fontSize: '0.833rem',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '0.833rem',
    color: 'var(--text-secondary)',
    fontWeight: 500,
  },
  value: {
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
  },
  logoDisplay: {
    fontSize: '48px',
  },
  infoSection: {
    marginTop: '16px',
  },
  sectionTitle: {
    fontSize: '1rem',
    color: 'var(--text-primary)',
    marginBottom: '16px',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  infoLabel: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
  infoValue: {
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
    fontFamily: 'monospace',
  },
  dangerZone: {
    marginTop: '32px',
    padding: '24px',
    background: 'rgba(244, 67, 54, 0.05)',
    border: '1px solid rgba(244, 67, 54, 0.2)',
    borderRadius: '4px',
  },
  dangerTitle: {
    fontSize: '1rem',
    color: '#F44336',
    marginBottom: '8px',
  },
  dangerHint: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
    marginBottom: '16px',
  },
  deleteBtn: {
    padding: '8px 24px',
    background: '#F44336',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '0.833rem',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
};

