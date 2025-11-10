/**
 * MessageInput 消息输入框组件
 * 
 * Eva 奢侈品级设计 - 多行输入 + 文件上传
 */

import { useState, useRef, KeyboardEvent } from 'react';
import FileUpload from './FileUpload';
import { MAX_MESSAGE_LENGTH } from '../utils/constants';
import type { MessageInputProps } from '../types';

export default function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * 发送消息
   */
  const handleSend = async () => {
    const trimmed = message.trim();
    
    if (!trimmed || disabled) return;
    
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      alert(`消息过长，最多 ${MAX_MESSAGE_LENGTH} 字符`);
      return;
    }

    try {
      await onSend(trimmed);
      setMessage('');
      
      // 重置文本框高度
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (error) {
      console.error('❌ 发送消息失败:', error);
    }
  };

  /**
   * 键盘事件处理
   */
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Cmd/Ctrl + Enter 发送
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  /**
   * 自动调整文本框高度
   */
  const handleInput = (value: string) => {
    setMessage(value);
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  /**
   * 文件上传处理
   */
  const handleFileUpload = async (file: File) => {
    try {
      setIsUploading(true);
      const response = await window.electronAPI.file.upload(file);
      
      if (response.success && response.data) {
        // 在消息中插入文件引用
        const fileRef = `[文件: ${response.data.name}]`;
        handleInput(message + fileRef);
        alert('文件上传成功');
      } else {
        alert('文件上传失败: ' + response.error);
      }
    } catch (error) {
      console.error('❌ 文件上传异常:', error);
      alert('文件上传失败');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={styles.container} className="glass">
      {/* 输入框 */}
      <textarea
        ref={textareaRef}
        value={message}
        onChange={(e) => handleInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={disabled ? '正在生成回复...' : '输入消息... (Cmd/Ctrl+Enter 发送)'}
        disabled={disabled}
        style={{
          ...styles.textarea,
          ...(disabled ? styles.textareaDisabled : {}),
        }}
        rows={1}
      />

      {/* 底部工具栏 */}
      <div style={styles.toolbar}>
        {/* 左侧：文件上传 */}
        <div style={styles.toolbarLeft}>
          <FileUpload
            onUpload={handleFileUpload}
            disabled={disabled || isUploading}
          />
          
          {isUploading && (
            <span style={styles.uploadingText}>上传中...</span>
          )}
        </div>

        {/* 右侧：字数统计 + 发送按钮 */}
        <div style={styles.toolbarRight}>
          <span style={styles.charCount}>
            {message.length} / {MAX_MESSAGE_LENGTH}
          </span>
          
          <button
            onClick={handleSend}
            disabled={disabled || !message.trim()}
            className="btn-primary"
            style={{
              ...styles.sendBtn,
              ...(disabled || !message.trim() ? styles.sendBtnDisabled : {}),
            }}
          >
            发送 ↑
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    borderRadius: '8px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-subtle)',
  },
  textarea: {
    width: '100%',
    minHeight: '48px',
    maxHeight: '200px',
    padding: '12px 16px',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'var(--text-primary)',
    fontSize: '0.833rem',
    fontFamily: 'inherit',
    lineHeight: 1.6,
    resize: 'none',
    overflow: 'auto',
  },
  textareaDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolbarLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  uploadingText: {
    fontSize: '0.694rem',
    color: 'var(--accent-gold)',
  },
  toolbarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  charCount: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
  sendBtn: {
    padding: '8px 24px',
    fontSize: '0.833rem',
  },
  sendBtnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
};

