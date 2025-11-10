/**
 * ProjectList 组件
 * 
 * 项目列表容器，包含：
 * - 搜索和筛选功能
 * - 项目卡片网格
 * - 创建项目按钮
 * - 加载状态和空状态
 */

import React, { useEffect, useState } from 'react';
import { ProjectCard, ProjectCardSkeleton } from './ProjectCard';
import { useProjectMemoryStore, useProjectActions } from '../store/projectMemoryStore';
import type { Project, CreateProjectInput } from '../types';

interface ProjectListProps {
  /** 用户 ID */
  userId?: string;
  
  /** 选中的项目 ID */
  selectedProjectId?: string;
  
  /** 项目选中回调 */
  onProjectSelect?: (project: Project) => void;
  
  /** 创建项目回调 */
  onCreateProject?: () => void;
  
  /** 显示搜索栏 */
  showSearch?: boolean;
  
  /** 显示筛选器 */
  showFilters?: boolean;
  
  /** 显示创建按钮 */
  showCreateButton?: boolean;
}

export const ProjectList: React.FC<ProjectListProps> = ({
  userId = 'default-user',
  selectedProjectId,
  onProjectSelect,
  onCreateProject,
  showSearch = true,
  showFilters = true,
  showCreateButton = true,
}) => {
  // Store 状态
  const projects = useProjectMemoryStore(state => state.projects);
  const loading = useProjectMemoryStore(state => state.loading);
  const error = useProjectMemoryStore(state => state.error);
  const searchQuery = useProjectMemoryStore(state => state.searchQuery);
  const filters = useProjectMemoryStore(state => state.filters);
  
  // Store 操作
  const fetchProjects = useProjectMemoryStore(state => state.fetchProjects);
  const searchProjects = useProjectMemoryStore(state => state.searchProjects);
  const setSearchQuery = useProjectMemoryStore(state => state.setSearchQuery);
  const setFilters = useProjectMemoryStore(state => state.setFilters);
  const clearError = useProjectMemoryStore(state => state.clearError);
  
  const { updateProject, deleteProject, archiveProject, toggleFavorite } = useProjectActions();

  // 本地状态
  const [searchInput, setSearchInput] = useState('');

  // 初始加载
  useEffect(() => {
    fetchProjects({ userId, status: filters.status, isFavorite: filters.isFavorite });
  }, [userId, filters.status, filters.isFavorite]);

  // 搜索处理
  const handleSearch = () => {
    if (searchInput.trim()) {
      searchProjects(searchInput, userId);
    } else {
      setSearchQuery('');
      fetchProjects({ userId });
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // 清除搜索
  const handleClearSearch = () => {
    setSearchInput('');
    setSearchQuery('');
    fetchProjects({ userId });
  };

  // 筛选器处理
  const handleStatusFilter = (status?: 'active' | 'completed' | 'archived') => {
    setFilters({ status });
  };

  const handleFavoriteFilter = (isFavorite?: boolean) => {
    setFilters({ isFavorite });
  };

  // 项目操作
  const handleProjectClick = (project: Project) => {
    onProjectSelect?.(project);
  };

  const handleToggleFavorite = async (project: Project) => {
    await toggleFavorite(project.id);
  };

  const handleEdit = (project: Project) => {
    // TODO: 打开编辑对话框
    console.log('编辑项目:', project.name);
  };

  const handleDelete = async (project: Project) => {
    await deleteProject(project.id);
  };

  const handleArchive = async (project: Project) => {
    await archiveProject(project.id);
  };

  // 筛选按钮样式
  const filterButtonClass = (active: boolean) =>
    `px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
      active
        ? 'bg-primary text-white'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }`;

  return (
    <div className="flex flex-col h-full">
      {/* 头部：标题和创建按钮 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">我的项目</h2>
          <p className="text-sm text-gray-500 mt-1">
            共 {projects.length} 个项目
          </p>
        </div>

        {showCreateButton && (
          <button
            onClick={onCreateProject}
            className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span>新建项目</span>
          </button>
        )}
      </div>

      {/* 搜索栏 */}
      {showSearch && (
        <div className="mb-4">
          <div className="relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="搜索项目..."
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            {/* 搜索图标 */}
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {/* 清除按钮 */}
            {searchInput && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 筛选器 */}
      {showFilters && (
        <div className="flex items-center space-x-4 mb-6">
          <span className="text-sm text-gray-600">筛选:</span>
          
          {/* 状态筛选 */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleStatusFilter(undefined)}
              className={filterButtonClass(!filters.status)}
            >
              全部
            </button>
            <button
              onClick={() => handleStatusFilter('active')}
              className={filterButtonClass(filters.status === 'active')}
            >
              进行中
            </button>
            <button
              onClick={() => handleStatusFilter('completed')}
              className={filterButtonClass(filters.status === 'completed')}
            >
              已完成
            </button>
            <button
              onClick={() => handleStatusFilter('archived')}
              className={filterButtonClass(filters.status === 'archived')}
            >
              已归档
            </button>
          </div>

          {/* 收藏筛选 */}
          <div className="flex items-center space-x-2 ml-4 pl-4 border-l border-gray-300">
            <button
              onClick={() => handleFavoriteFilter(undefined)}
              className={filterButtonClass(filters.isFavorite === undefined)}
            >
              全部
            </button>
            <button
              onClick={() => handleFavoriteFilter(true)}
              className={filterButtonClass(filters.isFavorite === true)}
            >
              ⭐ 收藏
            </button>
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg
              className="w-5 h-5 text-red-500"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm text-red-700">{error}</span>
          </div>
          <button
            onClick={clearError}
            className="text-red-500 hover:text-red-700"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      )}

      {/* 项目网格 */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          // 加载骨架屏
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        ) : projects.length === 0 ? (
          // 空状态
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <svg
              className="w-24 h-24 text-gray-300 mb-4"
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? '未找到匹配的项目' : '还没有项目'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchQuery
                ? '尝试修改搜索条件'
                : '创建您的第一个项目开始使用'}
            </p>
            {showCreateButton && !searchQuery && (
              <button
                onClick={onCreateProject}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                创建项目
              </button>
            )}
          </div>
        ) : (
          // 项目列表
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                selected={project.id === selectedProjectId}
                onClick={handleProjectClick}
                onToggleFavorite={handleToggleFavorite}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onArchive={handleArchive}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

