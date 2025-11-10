/**
 * Loading 加载组件
 * 
 * Eva 奢侈品级设计 - 优雅的加载动画
 */

interface LoadingProps {
  fullscreen?: boolean;
  message?: string;
  size?: 'small' | 'medium' | 'large';
}

export default function Loading({ 
  fullscreen = false, 
  message = '加载中...',
  size = 'medium'
}: LoadingProps) {
  const spinnerSize = size === 'small' ? 24 : size === 'large' ? 64 : 40;

  const containerStyle = fullscreen
    ? { ...styles.container, ...styles.fullscreen }
    : styles.container;

  return (
    <div style={containerStyle}>
      <div style={{ ...styles.spinner, width: spinnerSize, height: spinnerSize }}>
        <svg
          viewBox="0 0 50 50"
          style={styles.svg}
        >
          <circle
            cx="25"
            cy="25"
            r="20"
            fill="none"
            stroke="var(--accent-gold)"
            strokeWidth="3"
            strokeDasharray="31.4 31.4"
            strokeLinecap="round"
            style={styles.circle}
          />
        </svg>
      </div>
      {message && <p style={styles.message}>{message}</p>}
    </div>
  );
}

/**
 * 内联 Loading(用于按钮等)
 */
export function InlineLoading({ size = 16 }: { size?: number }) {
  return (
    <div style={{ ...styles.spinner, width: size, height: size }}>
      <svg viewBox="0 0 50 50" style={styles.svg}>
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray="31.4 31.4"
          strokeLinecap="round"
          style={styles.circle}
        />
      </svg>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    padding: '32px',
  },
  fullscreen: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'var(--bg-primary)',
    zIndex: 9999,
  },
  spinner: {
    display: 'inline-block',
  },
  svg: {
    width: '100%',
    height: '100%',
  },
  circle: {
    animation: 'spin 1.5s linear infinite',
    transformOrigin: 'center',
  },
  message: {
    fontSize: '0.833rem',
    color: 'var(--text-secondary)',
    margin: 0,
  },
};

// 添加 CSS 动画
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
  `;
  document.head.appendChild(style);
}

