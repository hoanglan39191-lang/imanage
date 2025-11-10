/**
 * ProjectCard 组件
 * 
 * 显示单个项目的卡片，包含：
 * - 项目图标和名称
 * - 项目描述
 * - 状态标签
 * - 操作按钮(收藏、编辑、删除等)
 */

import React from 'react';
import type { Project } from '@/features/projects/types';

interface ProjectCardProps {
  /** 项目数据 */
  project: Project;
  
  /** 是否选中 */
  selected?: boolean;
  
  /** 点击卡片回调 */
  onClick?: (project: Project) => void;
  
  /** 切换收藏回调 */
  onToggleFavorite?: (project: Project) => void;
  
  /** 编辑回调 */
  onEdit?: (project: Project) => void;
  
  /** 删除回调 */
  onDelete?: (project: Project) => void;
  
  /** 归档回调 */
  onArchive?: (project: Project) => void;
  
  /** 显示操作按钮 */
  showActions?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  selected = false,
  onClick,
  onToggleFavorite,
  onEdit,
  onDelete,
  onArchive,
  showActions = true,
}) => {
  const handleClick = () => {
    onClick?.(project);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.(project);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(project);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`确定要删除项目 "${project.name}" 吗？`)) {
      onDelete?.(project);
    }
  };

  const handleArchive = (e: React.MouseEvent) => {
    e.stopPropagation();
    onArchive?.(project);
  };

  // 状态样式映射
  const statusConfig = {
    active: {
      label: '进行中',
      className: 'bg-green-100 text-green-800 border-green-200',
    },
    completed: {
      label: '已完成',
      className: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    archived: {
      label: '已归档',
      className: 'bg-gray-100 text-gray-800 border-gray-200',
    },
  };

  const statusStyle = statusConfig[project.status];

  return (
    <div
      onClick={handleClick}
      className={`
        group relative p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer
        ${selected 
          ? 'border-primary bg-primary/5 shadow-md' 
          : 'border-gray-200 hover:border-primary/50 hover:shadow-sm'
        }
        ${project.status === 'archived' ? 'opacity-60' : ''}
      `}
      style={{
        borderColor: selected ? project.color : undefined,
      }}
    >
      {/* 顶部：图标、名称和收藏按钮 */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {/* 项目图标 */}
          <div
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg text-2xl"
            style={{ backgroundColor: `${project.color}20` }}
          >
            {project.icon}
          </div>
          
          {/* 项目名称 */}
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-gray-900 truncate">
              {project.name}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {new Date(project.updatedAt).toLocaleDateString('zh-CN')}
            </p>
          </div>
        </div>

        {/* 收藏按钮 */}
        <button
          onClick={handleToggleFavorite}
          className={`
            flex-shrink-0 p-1.5 rounded-md transition-colors
            ${project.isFavorite 
              ? 'text-yellow-500 hover:text-yellow-600' 
              : 'text-gray-300 hover:text-yellow-500'
            }
          `}
          title={project.isFavorite ? '取消收藏' : '收藏'}
        >
          <svg
            className="w-5 h-5"
            fill={project.isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
            />
          </svg>
        </button>
      </div>

      {/* 项目描述 */}
      {project.description && (
        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
          {project.description}
        </p>
      )}

      {/* 底部：状态标签和操作按钮 */}
      <div className="flex items-center justify-between">
        {/* 状态标签 */}
        <span
          className={`
            inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border
            ${statusStyle.className}
          `}
        >
          {statusStyle.label}
        </span>

        {/* 操作按钮(悬停时显示)*/}
        {showActions && (
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {/* 编辑按钮 */}
            {onEdit && (
              <button
                onClick={handleEdit}
                className="p-1.5 rounded-md text-gray-400 hover:text-primary hover:bg-primary/10 transition-colors"
                title="编辑"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </button>
            )}

            {/* 归档按钮 */}
            {onArchive && project.status === 'active' && (
              <button
                onClick={handleArchive}
                className="p-1.5 rounded-md text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
                title="归档"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                  />
                </svg>
              </button>
            )}

            {/* 删除按钮 */}
            {onDelete && (
              <button
                onClick={handleDelete}
                className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                title="删除"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 自定义指令指示器 */}
      {project.customInstructions && (
        <div className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" title="有自定义指令" />
      )}
    </div>
  );
};

/**
 * ProjectCardSkeleton - 加载骨架屏
 */
export const ProjectCardSkeleton: React.FC = () => {
  return (
    <div className="p-4 rounded-lg border-2 border-gray-200 animate-pulse">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-3 flex-1">
          <div className="w-10 h-10 bg-gray-200 rounded-lg" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
        <div className="w-5 h-5 bg-gray-200 rounded" />
      </div>
      <div className="space-y-2 mb-3">
        <div className="h-3 bg-gray-200 rounded" />
        <div className="h-3 bg-gray-200 rounded w-5/6" />
      </div>
      <div className="flex items-center justify-between">
        <div className="h-6 bg-gray-200 rounded w-16" />
        <div className="flex space-x-1">
          <div className="w-7 h-7 bg-gray-200 rounded" />
          <div className="w-7 h-7 bg-gray-200 rounded" />
          <div className="w-7 h-7 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );
};

