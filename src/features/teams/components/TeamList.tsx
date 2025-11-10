/**
 * TeamList - 团队列表组件
 * 
 * 显示用户所属的所有团队
 */

import { useEffect, useState } from 'react';
import { useTeamStore } from '../store/teamStore';
import TeamCard from './TeamCard';

export default function TeamList() {
  const { teams, currentTeam, setCurrentTeam, setTeams, setLoading } = useTeamStore();
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      setLoading(true);
      const response = await window.electronAPI.teams.list('default-user-id'); // TODO: 实际用户ID
      
      if (response.success && response.data) {
        setTeams(response.data);
      }
    } catch (error) {
      console.error('加载团队失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (name: string, description: string) => {
    try {
      const response = await window.electronAPI.teams.create(
        { name, description },
        'default-user-id' // TODO: 实际用户ID
      );

      if (response.success && response.data) {
        useTeamStore.getState().addTeam(response.data);
        setShowCreateModal(false);
      }
    } catch (error) {
      console.error('创建团队失败:', error);
    }
  };

  return (
    <div style={styles.container}>
      {/* 顶部操作栏 */}
      <div style={styles.header}>
        <h2 style={styles.title}>我的团队</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
          style={styles.createBtn}
        >
          + 创建团队
        </button>
      </div>

      {/* 团队列表 */}
      <div style={styles.teamGrid}>
        {teams.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>暂无团队</p>
            <p style={styles.emptyHint}>点击「创建团队」开始</p>
          </div>
        ) : (
          teams.map((team) => (
            <TeamCard
              key={team.id}
              team={team}
              isActive={team.id === currentTeam?.id}
              onClick={() => setCurrentTeam(team)}
            />
          ))
        )}
      </div>

      {/* 创建团队模态框 */}
      {showCreateModal && (
        <CreateTeamModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateTeam}
        />
      )}
    </div>
  );
}

/**
 * 创建团队模态框
 */
interface CreateTeamModalProps {
  onClose: () => void;
  onCreate: (name: string, description: string) => void;
}

function CreateTeamModal({ onClose, onCreate }: CreateTeamModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name, description);
    }
  };

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div
        style={styles.modal}
        className="glass"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={styles.modalTitle}>创建新团队</h3>

        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label}>团队名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="输入团队名称..."
              className="input"
              autoFocus
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>团队描述(可选)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="描述团队的用途..."
              className="textarea"
              rows={3}
            />
          </div>

          <div style={styles.modalActions}>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              style={styles.btn}
            >
              取消
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={styles.btn}
              disabled={!name.trim()}
            >
              创建
            </button>
          </div>
        </form>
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '1.728rem',
    color: 'var(--accent-gold)',
    fontFamily: 'Didot, Georgia, serif',
  },
  createBtn: {
    padding: '12px 24px',
    fontSize: '0.833rem',
  },
  teamGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '64px 24px',
    gridColumn: '1 / -1',
  },
  emptyText: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    marginBottom: '8px',
  },
  emptyHint: {
    fontSize: '0.833rem',
    color: 'var(--text-tertiary)',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'var(--bg-overlay)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    width: '90%',
    maxWidth: '500px',
    padding: '32px',
    borderRadius: '8px',
  },
  modalTitle: {
    fontSize: '1.44rem',
    color: 'var(--accent-gold)',
    marginBottom: '24px',
    fontFamily: 'Didot, Georgia, serif',
  },
  formGroup: {
    marginBottom: '24px',
  },
  label: {
    display: 'block',
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
    marginBottom: '8px',
    fontWeight: 500,
  },
  modalActions: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'flex-end',
    marginTop: '32px',
  },
  btn: {
    padding: '12px 32px',
    fontSize: '0.833rem',
  },
};

