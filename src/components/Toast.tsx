/**
 * Toast 通知组件
 * 
 * Eva 奢侈品级设计 - 优雅的通知提示
 */

import { useEffect } from 'react';
import type { Toast as ToastType } from '../hooks/useToast';

interface ToastProps {
  toast: ToastType;
  onRemove: (id: string) => void;
}

export default function Toast({ toast, onRemove }: ToastProps) {
  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        onRemove(toast.id);
      }, toast.duration);

      return () => clearTimeout(timer);
    }
  }, [toast.id, toast.duration, onRemove]);

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
      default:
        return 'ℹ';
    }
  };

  const getColor = () => {
    switch (toast.type) {
      case 'success':
        return '#4CAF50';
      case 'error':
        return '#F44336';
      case 'warning':
        return '#FF9800';
      case 'info':
      default:
        return '#D4AF37';
    }
  };

  return (
    <div
      style={{
        ...styles.toast,
        borderLeft: `3px solid ${getColor()}`,
      }}
      className="glass animate-slideIn"
      onClick={() => onRemove(toast.id)}
    >
      <span style={{ ...styles.icon, color: getColor() }}>
        {getIcon()}
      </span>
      <span style={styles.message}>{toast.message}</span>
    </div>
  );
}

/**
 * Toast 容器组件
 */
interface ToastContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div style={styles.container}>
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'fixed',
    top: '24px',
    right: '24px',
    zIndex: 9999,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxWidth: '400px',
  },
  toast: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 24px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
    borderRadius: '4px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  icon: {
    fontSize: '20px',
    fontWeight: 'bold',
  },
  message: {
    flex: 1,
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
  },
};

