/**
 * InviteModal - 邀请成员模态框
 * 
 * 用于邀请新成员加入团队
 */

import { useState } from 'react';
import { Team, TeamRole } from '../types';

interface InviteModalProps {
  team: Team;
  onClose: () => void;
  onSuccess: () => void;
}

export default function InviteModal({ team, onClose, onSuccess }: InviteModalProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<TeamRole>('member');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      alert('请输入邮箱地址');
      return;
    }

    // 简单的邮箱验证
    if (!email.includes('@')) {
      alert('请输入有效的邮箱地址');
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await window.electronAPI.teams.members.invite(
        team.id,
        email,
        role,
        message,
        'default-user-id' // TODO: 实际邀请者ID
      );

      if (response.success) {
        alert(`邀请已发送到 ${email}`);
        onSuccess();
        onClose();
      } else {
        alert('邀请失败: ' + response.error);
      }
    } catch (error) {
      alert('邀请失败: ' + error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div
        style={styles.modal}
        className="glass"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={styles.title}>邀请成员加入团队</h3>

        <form onSubmit={handleSubmit}>
          {/* 邮箱输入 */}
          <div style={styles.formGroup}>
            <label style={styles.label}>邮箱地址</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@example.com"
              className="input"
              autoFocus
            />
          </div>

          {/* 角色选择 */}
          <div style={styles.formGroup}>
            <label style={styles.label}>角色</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as TeamRole)}
              className="input"
              style={styles.select}
            >
              <option value="admin">管理员 - 可以管理团队</option>
              <option value="member">成员 - 可以创建和编辑</option>
              <option value="guest">访客 - 仅查看</option>
            </select>
          </div>

          {/* 邀请留言 */}
          <div style={styles.formGroup}>
            <label style={styles.label}>邀请留言(可选)</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="欢迎加入我们的团队..."
              className="textarea"
              rows={3}
            />
          </div>

          {/* 按钮 */}
          <div style={styles.actions}>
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
              disabled={isSubmitting}
            >
              {isSubmitting ? '发送中...' : '发送邀请'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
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
  title: {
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
  select: {
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23D4AF37' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 12px center',
  },
  actions: {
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

