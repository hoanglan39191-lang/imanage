/**
 * ProjectDetail 组件
 * 
 * 项目详情页面，包含：
 * - 项目基本信息编辑
 * - 自定义指令编辑器
 * - 项目统计信息
 * - 文档列表(待实现)
 */

import React, { useState, useEffect } from 'react';
import { CustomInstructionsEditor } from './CustomInstructionsEditor';
import { KnowledgeBase } from './KnowledgeBase';
import { useCurrentProject, useProjectActions } from '@/features/projects/store/projectMemoryStore';
import type { Project, CustomInstructions, UpdateProjectInput } from '@/features/projects/types';

interface ProjectDetailProps {
  /** 项目 ID */
  projectId?: string;
  
  /** 关闭回调 */
  onClose?: () => void;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({
  projectId,
  onClose,
}) => {
  const { currentProject, selectProject, stats } = useCurrentProject();
  const { updateProject } = useProjectActions();

  // 本地编辑状态
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UpdateProjectInput>({});
  const [activeTab, setActiveTab] = useState<'info' | 'instructions' | 'documents'>('info');
  const [saving, setSaving] = useState(false);

  // 加载项目
  useEffect(() => {
    if (projectId && (!currentProject || currentProject.id !== projectId)) {
      // 从 store 获取项目(应该已经加载)
      // 如果需要，可以调用 fetchProject
    }
  }, [projectId, currentProject]);

  // 初始化编辑表单
  useEffect(() => {
    if (currentProject) {
      setEditForm({
        name: currentProject.name,
        description: currentProject.description,
        icon: currentProject.icon,
        color: currentProject.color,
        customInstructions: currentProject.customInstructions,
        defaultModel: currentProject.defaultModel,
      });
    }
  }, [currentProject]);

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"
            />
          </svg>
          <p className="text-gray-500">请选择一个项目</p>
        </div>
      </div>
    );
  }

  // 保存更新
  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateProject(currentProject.id, editForm);
      if (result.success) {
        setIsEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  // 取消编辑
  const handleCancel = () => {
    setEditForm({
      name: currentProject.name,
      description: currentProject.description,
      icon: currentProject.icon,
      color: currentProject.color,
      customInstructions: currentProject.customInstructions,
      defaultModel: currentProject.defaultModel,
    });
    setIsEditing(false);
  };

  // 标签页样式
  const tabClass = (tab: typeof activeTab) =>
    `px-4 py-2 text-sm font-medium transition-colors ${
      activeTab === tab
        ? 'text-primary border-b-2 border-primary'
        : 'text-gray-500 hover:text-gray-700'
    }`;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 头部 */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          {/* 项目图标 */}
          <div
            className="w-12 h-12 flex items-center justify-center rounded-lg text-3xl"
            style={{ backgroundColor: `${currentProject.color}20` }}
          >
            {currentProject.icon}
          </div>

          {/* 项目信息 */}
          <div>
            {isEditing ? (
              <input
                type="text"
                value={editForm.name || ''}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="text-xl font-bold text-gray-900 border-b-2 border-primary focus:outline-none"
                placeholder="项目名称"
              />
            ) : (
              <h2 className="text-xl font-bold text-gray-900">{currentProject.name}</h2>
            )}
            <p className="text-sm text-gray-500 mt-1">
              创建于 {new Date(currentProject.createdAt).toLocaleString('zh-CN')}
            </p>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center space-x-2">
          {isEditing ? (
            <>
              <button
                onClick={handleCancel}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={saving}
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                disabled={saving}
              >
                {saving ? '保存中...' : '保存'}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span>编辑</span>
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* 标签页 */}
      <div className="flex items-center border-b border-gray-200 px-6">
        <button
          onClick={() => setActiveTab('info')}
          className={tabClass('info')}
        >
          基本信息
        </button>
        <button
          onClick={() => setActiveTab('instructions')}
          className={tabClass('instructions')}
        >
          自定义指令
        </button>
        <button
          onClick={() => setActiveTab('documents')}
          className={tabClass('documents')}
        >
          知识库
          {stats && stats.documentCount > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full">
              {stats.documentCount}
            </span>
          )}
        </button>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* 基本信息 */}
        {activeTab === 'info' && (
          <div className="max-w-2xl space-y-6">
            {/* 项目描述 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                项目描述
              </label>
              {isEditing ? (
                <textarea
                  value={editForm.description || ''}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="简要描述这个项目..."
                  className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                />
              ) : (
                <p className="text-gray-600">
                  {currentProject.description || '(未设置描述)'}
                </p>
              )}
            </div>

            {/* 图标和颜色 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  项目图标
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.icon || ''}
                    onChange={(e) => setEditForm({ ...editForm, icon: e.target.value })}
                    placeholder="输入 emoji"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                ) : (
                  <div className="text-4xl">{currentProject.icon}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  主题颜色
                </label>
                {isEditing ? (
                  <input
                    type="color"
                    value={editForm.color || ''}
                    onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                    className="w-20 h-10 border border-gray-300 rounded-lg cursor-pointer"
                  />
                ) : (
                  <div
                    className="w-20 h-10 rounded-lg border-2 border-gray-300"
                    style={{ backgroundColor: currentProject.color }}
                  />
                )}
              </div>
            </div>

            {/* 项目状态 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                项目状态
              </label>
              <div className="flex items-center space-x-2">
                {isEditing ? (
                  <select
                    value={editForm.status || currentProject.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="active">进行中</option>
                    <option value="completed">已完成</option>
                    <option value="archived">已归档</option>
                  </select>
                ) : (
                  <span className="px-3 py-1.5 bg-green-100 text-green-800 rounded-md text-sm font-medium">
                    {currentProject.status === 'active' && '进行中'}
                    {currentProject.status === 'completed' && '已完成'}
                    {currentProject.status === 'archived' && '已归档'}
                  </span>
                )}
              </div>
            </div>

            {/* 统计信息 */}
            {stats && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">统计信息</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">文档数量：</span>
                    <span className="font-medium">{stats.documentCount}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">记忆数量：</span>
                    <span className="font-medium">{stats.memoryCount}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">最后更新：</span>
                    <span className="font-medium">
                      {new Date(stats.lastUpdated).toLocaleString('zh-CN')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 自定义指令 */}
        {activeTab === 'instructions' && (
          <div className="max-w-3xl">
            <CustomInstructionsEditor
              value={isEditing ? editForm.customInstructions : currentProject.customInstructions}
              onChange={(instructions) =>
                setEditForm({ ...editForm, customInstructions: instructions })
              }
              readOnly={!isEditing}
              showPreview
            />
          </div>
        )}

        {/* 知识库 */}
        {activeTab === 'documents' && (
          <div className="h-full">
            <KnowledgeBase projectId={currentProject.id} />
          </div>
        )}
      </div>
    </div>
  );
};

