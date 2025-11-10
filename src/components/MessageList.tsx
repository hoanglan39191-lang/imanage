/**
 * MessageList 消息列表组件
 * 
 * Eva 奢侈品级设计 - Markdown 渲染 + 代码高亮
 */

import { useEffect, useRef } from 'react';
import { renderMarkdown, sanitizeStreamingMarkdown } from '../utils/markdown';
import { formatDateTime, copyToClipboard } from '../utils/helpers';
import type { MessageListProps, Message } from '../types';

export default function MessageList({ messages, streamingMessageId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 安全的消息列表
  const safeMessages = Array.isArray(messages) ? messages : [];

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [safeMessages, streamingMessageId]);

  if (safeMessages.length === 0) {
    return (
      <div style={styles.emptyState}>
        <p style={styles.emptyText}>开始你的对话吧...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {safeMessages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          isStreaming={message.id === streamingMessageId}
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}

/**
 * 单条消息组件
 */
interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

function MessageItem({ message, isStreaming }: MessageItemProps) {
  const isUser = message.role === 'user';
  
  // 处理流式消息的 Markdown
  const content = isStreaming 
    ? sanitizeStreamingMarkdown(message.content)
    : message.content;
  
  const htmlContent = renderMarkdown(content);

  /**
   * 复制消息内容
   */
  const handleCopy = async () => {
    const success = await copyToClipboard(message.content);
    if (success) {
      alert('已复制到剪贴板');
    }
  };

  return (
    <div
      style={{
        ...styles.messageItem,
        ...(isUser ? styles.userMessage : styles.assistantMessage),
      }}
      className="animate-slideIn"
    >
      {/* 头像 */}
      <div style={isUser ? styles.userAvatar : styles.assistantAvatar}>
        {isUser ? '👤' : '🤖'}
      </div>

      {/* 消息内容 */}
      <div style={styles.messageContent}>
        {/* 角色名称 */}
        <div style={styles.messageHeader}>
          <span style={styles.roleName}>
            {isUser ? '你' : 'AI 助手'}
          </span>
          <span style={styles.timestamp}>
            {formatDateTime(message.createdAt)}
          </span>
        </div>

        {/* 消息文本 */}
        <div
          className="markdown"
          style={styles.messageText}
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />

        {/* 流式加载指示器 */}
        {isStreaming && (
          <div style={styles.streamingIndicator}>
            <span style={styles.streamingDot}>●</span>
            正在生成...
          </div>
        )}

        {/* 操作按钮 */}
        {!isStreaming && (
          <div style={styles.messageActions}>
            <button
              onClick={handleCopy}
              style={styles.actionBtn}
              title="复制"
            >
              📋 复制
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  emptyText: {
    color: 'var(--text-tertiary)',
    fontSize: '0.833rem',
  },
  messageItem: {
    display: 'flex',
    gap: '16px',
    padding: '24px',
    borderRadius: '8px',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  userMessage: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
  },
  assistantMessage: {
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border-accent)',
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'var(--accent-gold)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    flexShrink: 0,
  },
  assistantAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'var(--bg-secondary)',
    border: '2px solid var(--accent-gold)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    flexShrink: 0,
  },
  messageContent: {
    flex: 1,
    minWidth: 0,
  },
  messageHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px',
  },
  roleName: {
    fontSize: '0.833rem',
    fontWeight: 600,
    color: 'var(--accent-gold)',
    letterSpacing: '0.05em',
  },
  timestamp: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
  messageText: {
    fontSize: '0.833rem',
    lineHeight: 1.8,
    color: 'var(--text-primary)',
    wordWrap: 'break-word',
  },
  streamingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '12px',
    fontSize: '0.694rem',
    color: 'var(--accent-gold)',
  },
  streamingDot: {
    animation: 'glow 1.5s var(--transition-elegant) infinite',
  },
  messageActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '12px',
    opacity: 0.7,
    transition: 'opacity 0.4s var(--transition-elegant)',
  },
  actionBtn: {
    background: 'transparent',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-secondary)',
    padding: '4px 12px',
    borderRadius: '4px',
    fontSize: '0.694rem',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
};

