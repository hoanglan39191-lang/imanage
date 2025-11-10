/**
 * FileUpload 文件上传组件
 * 
 * Eva 奢侈品级设计 - 拖拽上传 + 文件选择
 */

import { useRef, DragEvent } from 'react';
import { validateFileSize, validateFileType } from '../utils/helpers';
import { ACCEPTED_FILE_TYPES, ERROR_MESSAGES } from '../utils/constants';
import type { FileUploadProps } from '../types';

export default function FileUpload({ onUpload, disabled }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * 点击选择文件
   */
  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  /**
   * 文件选择处理
   */
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
    
    // 清空 input，允许重复上传同一文件
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  /**
   * 拖拽放置处理
   */
  const handleDrop = async (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (disabled) return;
    
    const file = e.dataTransfer.files[0];
    if (file) {
      await processFile(file);
    }
  };

  /**
   * 拖拽悬停处理
   */
  const handleDragOver = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  /**
   * 处理文件
   */
  const processFile = async (file: File) => {
    // 验证文件大小
    if (!validateFileSize(file)) {
      alert(ERROR_MESSAGES.FILE_TOO_LARGE);
      return;
    }

    // 验证文件类型
    if (!validateFileType(file)) {
      alert(ERROR_MESSAGES.UNSUPPORTED_FILE);
      return;
    }

    // 上传文件
    try {
      await onUpload(file);
    } catch (error) {
      console.error('❌ 文件上传失败:', error);
      alert('文件上传失败');
    }
  };

  return (
    <>
      {/* 隐藏的文件输入 */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_FILE_TYPES}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* 上传按钮 */}
      <button
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        disabled={disabled}
        style={{
          ...styles.uploadBtn,
          ...(disabled ? styles.uploadBtnDisabled : {}),
        }}
        title="上传文件"
      >
        📎
      </button>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  uploadBtn: {
    background: 'transparent',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-secondary)',
    width: '32px',
    height: '32px',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBtnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
};

