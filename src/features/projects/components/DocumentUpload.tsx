/**
 * DocumentUpload 组件
 * 
 * 文档上传组件，支持：
 * - 拖拽上传
 * - 点击选择文件
 * - 多文件上传
 * - 上传进度显示
 * - 文件类型和大小验证
 */

import React, { useState, useRef, DragEvent } from 'react';
import type { CreateDocumentInput, DocumentType } from '@/features/projects/types';

interface DocumentUploadProps {
  /** 项目 ID */
  projectId: string;
  
  /** 上传完成回调 */
  onUploadComplete?: (documents: CreateDocumentInput[]) => void;
  
  /** 上传错误回调 */
  onUploadError?: (error: string) => void;
  
  /** 允许的文件类型 */
  allowedTypes?: DocumentType[];
  
  /** 最大文件大小(字节) */
  maxFileSize?: number;
  
  /** 是否允许多文件上传 */
  multiple?: boolean;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  projectId,
  onUploadComplete,
  onUploadError,
  allowedTypes = ['markdown', 'pdf', 'text', 'code'],
  maxFileSize = 10 * 1024 * 1024, // 10MB
  multiple = true,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 文件类型映射
  const fileExtensionToType: Record<string, DocumentType> = {
    md: 'markdown',
    markdown: 'markdown',
    pdf: 'pdf',
    txt: 'text',
    text: 'text',
    js: 'code',
    ts: 'code',
    tsx: 'code',
    jsx: 'code',
    py: 'code',
    java: 'code',
    cpp: 'code',
    c: 'code',
    go: 'code',
    rs: 'code',
    json: 'json',
    html: 'html',
    htm: 'html',
    css: 'code',
    scss: 'code',
  };

  /**
   * 获取文件类型
   */
  const getFileType = (filename: string): DocumentType => {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    return fileExtensionToType[ext] || 'text';
  };

  /**
   * 验证文件
   */
  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // 检查文件大小
    if (file.size > maxFileSize) {
      return {
        valid: false,
        error: `文件 "${file.name}" 太大(${(file.size / 1024 / 1024).toFixed(2)}MB)，最大允许 ${(maxFileSize / 1024 / 1024).toFixed(2)}MB`,
      };
    }

    // 检查文件类型
    const type = getFileType(file.name);
    if (!allowedTypes.includes(type)) {
      return {
        valid: false,
        error: `不支持的文件类型: ${file.name}`,
      };
    }

    return { valid: true };
  };

  /**
   * 读取文件内容
   */
  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const content = e.target?.result as string;
        resolve(content);
      };
      
      reader.onerror = () => {
        reject(new Error(`读取文件失败: ${file.name}`));
      };
      
      reader.readAsText(file);
    });
  };

  /**
   * 处理文件上传
   */
  const handleFiles = async (files: FileList) => {
    const fileArray = Array.from(files);
    
    if (fileArray.length === 0) return;

    setIsUploading(true);
    setUploadProgress({});

    try {
      const documents: CreateDocumentInput[] = [];
      const errors: string[] = [];

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        
        // 更新进度
        setUploadProgress(prev => ({
          ...prev,
          [file.name]: 0,
        }));

        // 验证文件
        const validation = validateFile(file);
        if (!validation.valid) {
          errors.push(validation.error!);
          continue;
        }

        try {
          // 读取文件内容
          const content = await readFileContent(file);
          
          // 创建文档输入
          const docInput: CreateDocumentInput = {
            projectId,
            name: file.name,
            type: getFileType(file.name),
            content,
            fileSize: file.size,
            tags: [],
          };

          documents.push(docInput);

          // 更新进度
          setUploadProgress(prev => ({
            ...prev,
            [file.name]: 100,
          }));
        } catch (error: any) {
          errors.push(`${file.name}: ${error.message}`);
        }
      }

      if (errors.length > 0) {
        onUploadError?.(errors.join('\n'));
      }

      if (documents.length > 0) {
        onUploadComplete?.(documents);
      }
    } catch (error: any) {
      onUploadError?.(error.message || '上传失败');
    } finally {
      setIsUploading(false);
      setUploadProgress({});
    }
  };

  /**
   * 拖拽处理
   */
  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  /**
   * 点击选择文件
   */
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
    // 重置 input
    e.target.value = '';
  };

  return (
    <div>
      {/* 上传区域 */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`
          relative border-2 border-dashed rounded-lg p-8
          transition-all duration-200 cursor-pointer
          ${isDragging
            ? 'border-primary bg-primary/10 scale-105'
            : 'border-gray-300 hover:border-primary hover:bg-gray-50'
          }
          ${isUploading ? 'pointer-events-none opacity-60' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={allowedTypes.map(t => {
            switch (t) {
              case 'markdown': return '.md,.markdown';
              case 'pdf': return '.pdf';
              case 'text': return '.txt,.text';
              case 'code': return '.js,.ts,.tsx,.jsx,.py,.java,.cpp,.c,.go,.rs,.css,.scss';
              case 'json': return '.json';
              case 'html': return '.html,.htm';
              default: return '';
            }
          }).join(',')}
          onChange={handleFileInputChange}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          {/* 图标 */}
          <div className={`
            w-16 h-16 rounded-full flex items-center justify-center
            ${isDragging ? 'bg-primary/20' : 'bg-gray-100'}
          `}>
            <svg
              className={`w-8 h-8 ${isDragging ? 'text-primary' : 'text-gray-400'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </div>

          {/* 文本 */}
          <div className="text-center">
            <p className="text-lg font-medium text-gray-900">
              {isDragging ? '松开鼠标上传文件' : '拖拽文件到这里'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              或点击选择文件上传
            </p>
            <p className="text-xs text-gray-400 mt-2">
              支持: {allowedTypes.join(', ')} 格式
              <br />
              最大 {(maxFileSize / 1024 / 1024).toFixed(0)}MB
            </p>
          </div>
        </div>

        {/* 上传中遮罩 */}
        {isUploading && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-lg">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2" />
              <p className="text-sm text-gray-600">上传中...</p>
            </div>
          </div>
        )}
      </div>

      {/* 上传进度 */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="mt-4 space-y-2">
          {Object.entries(uploadProgress).map(([filename, progress]) => (
            <div key={filename} className="flex items-center space-x-3">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-700 truncate">{filename}</span>
                  <span className="text-sm text-gray-500">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              {progress === 100 && (
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 提示信息 */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-2">
          <svg
            className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">💡 上传提示</p>
            <ul className="list-disc list-inside space-y-1">
              <li>支持拖拽多个文件同时上传</li>
              <li>上传后的文档支持全文搜索</li>
              <li>文档内容会自动用于 RAG 增强</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

