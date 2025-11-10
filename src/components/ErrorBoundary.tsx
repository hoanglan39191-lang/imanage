/**
 * ErrorBoundary 错误边界组件
 * 
 * 捕获并优雅地处理 React 错误
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(_error: Error): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div style={styles.container}>
          <div style={styles.card} className="glass">
            <h1 style={styles.title}>😔 出错了</h1>
            <p style={styles.message}>
              应用遇到了一个错误。请尝试刷新页面。
            </p>

            {this.state.error && (
              <details style={styles.details}>
                <summary style={styles.summary}>错误详情</summary>
                <pre style={styles.errorText}>
                  {this.state.error.toString()}
                  {this.state.errorInfo && this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}

            <div style={styles.actions}>
              <button
                onClick={this.handleReset}
                style={styles.button}
                className="btn-secondary"
              >
                重试
              </button>
              <button
                onClick={() => window.location.reload()}
                style={styles.button}
                className="btn-primary"
              >
                刷新页面
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    padding: '24px',
    background: 'var(--bg-primary)',
  },
  card: {
    maxWidth: '600px',
    width: '100%',
    padding: '48px',
    borderRadius: '8px',
    textAlign: 'center',
  },
  title: {
    fontSize: '2.074rem',
    color: 'var(--accent-gold)',
    marginBottom: '16px',
    fontFamily: 'Didot, Georgia, serif',
  },
  message: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    marginBottom: '32px',
    lineHeight: 1.6,
  },
  details: {
    marginTop: '24px',
    textAlign: 'left',
    background: 'var(--bg-secondary)',
    padding: '16px',
    borderRadius: '4px',
    border: '1px solid var(--border-subtle)',
  },
  summary: {
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    fontWeight: 500,
    marginBottom: '12px',
  },
  errorText: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    fontFamily: 'monospace',
    margin: 0,
  },
  actions: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
    marginTop: '32px',
  },
  button: {
    padding: '12px 32px',
    fontSize: '0.833rem',
  },
};

