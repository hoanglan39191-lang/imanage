/**
 * KnowledgeBase 组件
 * 
 * 知识库主组件，整合：
 * - 文档列表
 * - 文档上传
 * - 文档预览
 * - 搜索和筛选
 */

import React, { useState } from 'react';
import { DocumentList } from './DocumentList';
import { DocumentPreview } from './DocumentPreview';
import type { ProjectDocument } from '@/features/projects/types';

interface KnowledgeBaseProps {
  /** 项目 ID */
  projectId: string;
  
  /** 初始显示模式 */
  initialView?: 'list' | 'preview';
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({
  projectId,
  initialView = 'list',
}) => {
  const [selectedDocument, setSelectedDocument] = useState<ProjectDocument | null>(null);
  const [view, setView] = useState<'list' | 'preview'>(initialView);

  const handleDocumentSelect = (document: ProjectDocument) => {
    setSelectedDocument(document);
    setView('preview');
  };

  const handleClosePreview = () => {
    setSelectedDocument(null);
    setView('list');
  };

  return (
    <div className="flex h-full">
      {/* 左侧：文档列表(始终显示) */}
      <div className={`
        ${view === 'preview' ? 'w-1/3' : 'w-full'}
        border-r border-gray-200 transition-all duration-300
      `}>
        <DocumentList
          projectId={projectId}
          selectedDocumentId={selectedDocument?.id}
          onDocumentSelect={handleDocumentSelect}
        />
      </div>

      {/* 右侧：文档预览 */}
      {view === 'preview' && selectedDocument && (
        <div className="w-2/3">
          <DocumentPreview
            document={selectedDocument}
            onClose={handleClosePreview}
            onEdit={() => {
              console.log('编辑文档:', selectedDocument.name);
            }}
          />
        </div>
      )}
    </div>
  );
};

