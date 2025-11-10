/**
 * ProjectMemoryStore - 项目和记忆系统的状态管理
 * 
 * 使用 Zustand 进行状态管理，支持：
 * - 项目 CRUD 操作
 * - 当前项目切换
 * - 加载状态管理
 * - 错误处理
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectStats,
  PaginationParams,
  OperationResult,
} from '../types';

// ==================== 类型定义 ====================

interface ProjectMemoryState {
  // ========== 状态 ==========
  
  /** 项目列表 */
  projects: Project[];
  
  /** 当前选中的项目 */
  currentProject: Project | null;
  
  /** 当前项目的统计信息 */
  currentProjectStats: ProjectStats | null;
  
  /** 收藏的项目 */
  favoriteProjects: Project[];
  
  /** 加载状态 */
  loading: boolean;
  
  /** 错误信息 */
  error: string | null;
  
  /** 分页信息 */
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  
  /** 搜索查询 */
  searchQuery: string;
  
  /** 筛选器 */
  filters: {
    status?: 'active' | 'completed' | 'archived';
    isFavorite?: boolean;
  };
  
  // ========== Actions ==========
  
  /** 获取项目列表 */
  fetchProjects: (options?: {
    userId?: string;
    pagination?: PaginationParams;
    status?: string;
    isFavorite?: boolean;
  }) => Promise<void>;
  
  /** 获取单个项目 */
  fetchProject: (id: string) => Promise<void>;
  
  /** 获取收藏项目 */
  fetchFavoriteProjects: (userId?: string) => Promise<void>;
  
  /** 搜索项目 */
  searchProjects: (query: string, userId?: string) => Promise<void>;
  
  /** 创建项目 */
  createProject: (input: CreateProjectInput, userId?: string) => Promise<OperationResult<Project>>;
  
  /** 更新项目 */
  updateProject: (id: string, updates: UpdateProjectInput) => Promise<OperationResult<Project>>;
  
  /** 删除项目 */
  deleteProject: (id: string) => Promise<OperationResult<void>>;
  
  /** 归档项目 */
  archiveProject: (id: string) => Promise<OperationResult<Project>>;
  
  /** 恢复项目 */
  unarchiveProject: (id: string) => Promise<OperationResult<Project>>;
  
  /** 切换收藏状态 */
  toggleFavorite: (id: string) => Promise<OperationResult<Project>>;
  
  /** 选择项目 */
  selectProject: (project: Project | null) => void;
  
  /** 获取项目统计 */
  fetchProjectStats: (id: string) => Promise<void>;
  
  /** 设置搜索查询 */
  setSearchQuery: (query: string) => void;
  
  /** 设置筛选器 */
  setFilters: (filters: Partial<ProjectMemoryState['filters']>) => void;
  
  /** 清除错误 */
  clearError: () => void;
  
  /** 重置状态 */
  reset: () => void;
}

// ==================== 初始状态 ====================

const initialState = {
  projects: [],
  currentProject: null,
  currentProjectStats: null,
  favoriteProjects: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
  },
  searchQuery: '',
  filters: {},
};

// ==================== Store 创建 ====================

export const useProjectMemoryStore = create<ProjectMemoryState>()(
  immer((set, get) => ({
    ...initialState,

    // ==================== Actions 实现 ====================

    fetchProjects: async (options = {}) => {
      set({ loading: true, error: null });
      
      try {
        const { userId = 'default-user', pagination, status, isFavorite } = options;
        
        // 调用 Electron IPC
        const result = await window.electronAPI?.project?.list({
          userId,
          pagination: pagination || get().pagination,
          status,
          isFavorite,
        });

        if (result?.success && result.data) {
          set((state) => {
            state.projects = result.data.items;
            state.pagination = {
              page: result.data.page,
              pageSize: result.data.pageSize,
              total: result.data.total,
              totalPages: result.data.totalPages,
            };
            state.loading = false;
          });
        } else {
          set({ error: result?.error || '获取项目列表失败', loading: false });
        }
      } catch (error: any) {
        set({ error: error.message || '获取项目列表失败', loading: false });
      }
    },

    fetchProject: async (id: string) => {
      set({ loading: true, error: null });
      
      try {
        const result = await window.electronAPI?.project?.get(id);

        if (result?.success && result.data) {
          set({ currentProject: result.data, loading: false });
        } else {
          set({ error: result?.error || '获取项目失败', loading: false });
        }
      } catch (error: any) {
        set({ error: error.message || '获取项目失败', loading: false });
      }
    },

    fetchFavoriteProjects: async (userId = 'default-user') => {
      try {
        const result = await window.electronAPI?.project?.listFavorites(userId);

        if (result?.success && result.data) {
          set({ favoriteProjects: result.data });
        }
      } catch (error: any) {
        console.error('获取收藏项目失败:', error);
      }
    },

    searchProjects: async (query: string, userId = 'default-user') => {
      set({ loading: true, error: null, searchQuery: query });
      
      try {
        const result = await window.electronAPI?.project?.search(query, userId);

        if (result?.success && result.data) {
          set({ projects: result.data, loading: false });
        } else {
          set({ error: result?.error || '搜索失败', loading: false });
        }
      } catch (error: any) {
        set({ error: error.message || '搜索失败', loading: false });
      }
    },

    createProject: async (input: CreateProjectInput, userId = 'default-user') => {
      set({ loading: true, error: null });
      
      try {
        const result = await window.electronAPI?.project?.create(input, userId);

        if (result?.success && result.data) {
          set((state) => {
            state.projects.unshift(result.data!);
            state.loading = false;
          });
          
          // 刷新列表
          await get().fetchProjects({ userId });
        } else {
          set({ error: result?.error || '创建项目失败', loading: false });
        }
        
        return result;
      } catch (error: any) {
        const errorResult = { success: false, error: error.message || '创建项目失败' };
        set({ error: errorResult.error, loading: false });
        return errorResult;
      }
    },

    updateProject: async (id: string, updates: UpdateProjectInput) => {
      set({ loading: true, error: null });
      
      try {
        const result = await window.electronAPI?.project?.update(id, updates);

        if (result?.success && result.data) {
          set((state) => {
            // 更新列表中的项目
            const index = state.projects.findIndex(p => p.id === id);
            if (index !== -1) {
              state.projects[index] = result.data!;
            }
            
            // 更新当前项目
            if (state.currentProject?.id === id) {
              state.currentProject = result.data!;
            }
            
            state.loading = false;
          });
        } else {
          set({ error: result?.error || '更新项目失败', loading: false });
        }
        
        return result;
      } catch (error: any) {
        const errorResult = { success: false, error: error.message || '更新项目失败' };
        set({ error: errorResult.error, loading: false });
        return errorResult;
      }
    },

    deleteProject: async (id: string) => {
      set({ loading: true, error: null });
      
      try {
        const result = await window.electronAPI?.project?.delete(id);

        if (result?.success) {
          set((state) => {
            // 从列表中移除
            state.projects = state.projects.filter(p => p.id !== id);
            
            // 清除当前项目
            if (state.currentProject?.id === id) {
              state.currentProject = null;
              state.currentProjectStats = null;
            }
            
            state.loading = false;
          });
        } else {
          set({ error: result?.error || '删除项目失败', loading: false });
        }
        
        return result;
      } catch (error: any) {
        const errorResult = { success: false, error: error.message || '删除项目失败' };
        set({ error: errorResult.error, loading: false });
        return errorResult;
      }
    },

    archiveProject: async (id: string) => {
      return await get().updateProject(id, { status: 'archived' });
    },

    unarchiveProject: async (id: string) => {
      return await get().updateProject(id, { status: 'active' });
    },

    toggleFavorite: async (id: string) => {
      try {
        const result = await window.electronAPI?.project?.toggleFavorite(id);

        if (result?.success && result.data) {
          set((state) => {
            // 更新列表中的项目
            const index = state.projects.findIndex(p => p.id === id);
            if (index !== -1) {
              state.projects[index] = result.data!;
            }
            
            // 更新当前项目
            if (state.currentProject?.id === id) {
              state.currentProject = result.data!;
            }
            
            // 更新收藏列表
            if (result.data.isFavorite) {
              if (!state.favoriteProjects.find(p => p.id === id)) {
                state.favoriteProjects.push(result.data);
              }
            } else {
              state.favoriteProjects = state.favoriteProjects.filter(p => p.id !== id);
            }
          });
        }
        
        return result;
      } catch (error: any) {
        return { success: false, error: error.message || '切换收藏失败' };
      }
    },

    selectProject: (project: Project | null) => {
      set({ currentProject: project });
      
      // 如果选择了项目，获取其统计信息
      if (project) {
        get().fetchProjectStats(project.id);
      } else {
        set({ currentProjectStats: null });
      }
    },

    fetchProjectStats: async (id: string) => {
      try {
        const result = await window.electronAPI?.project?.getStats(id);

        if (result?.success && result.data) {
          set({ currentProjectStats: result.data });
        }
      } catch (error: any) {
        console.error('获取项目统计失败:', error);
      }
    },

    setSearchQuery: (query: string) => {
      set({ searchQuery: query });
    },

    setFilters: (filters: Partial<ProjectMemoryState['filters']>) => {
      set((state) => {
        state.filters = { ...state.filters, ...filters };
      });
    },

    clearError: () => {
      set({ error: null });
    },

    reset: () => {
      set(initialState);
    },
  }))
);

// ==================== 选择器（Selectors）====================

/**
 * 获取活跃项目
 */
export const selectActiveProjects = (state: ProjectMemoryState) =>
  state.projects.filter(p => p.status === 'active');

/**
 * 获取已归档项目
 */
export const selectArchivedProjects = (state: ProjectMemoryState) =>
  state.projects.filter(p => p.status === 'archived');

/**
 * 获取已完成项目
 */
export const selectCompletedProjects = (state: ProjectMemoryState) =>
  state.projects.filter(p => p.status === 'completed');

/**
 * 根据名称搜索项目（客户端过滤）
 */
export const selectProjectsByName = (name: string) => (state: ProjectMemoryState) =>
  state.projects.filter(p => 
    p.name.toLowerCase().includes(name.toLowerCase())
  );

// ==================== Hooks ====================

/**
 * 使用项目列表
 */
export const useProjects = () => {
  const projects = useProjectMemoryStore(state => state.projects);
  const loading = useProjectMemoryStore(state => state.loading);
  const fetchProjects = useProjectMemoryStore(state => state.fetchProjects);
  
  return { projects, loading, fetchProjects };
};

/**
 * 使用当前项目
 */
export const useCurrentProject = () => {
  const currentProject = useProjectMemoryStore(state => state.currentProject);
  const selectProject = useProjectMemoryStore(state => state.selectProject);
  const stats = useProjectMemoryStore(state => state.currentProjectStats);
  
  return { currentProject, selectProject, stats };
};

/**
 * 使用项目操作
 */
export const useProjectActions = () => {
  const createProject = useProjectMemoryStore(state => state.createProject);
  const updateProject = useProjectMemoryStore(state => state.updateProject);
  const deleteProject = useProjectMemoryStore(state => state.deleteProject);
  const archiveProject = useProjectMemoryStore(state => state.archiveProject);
  const toggleFavorite = useProjectMemoryStore(state => state.toggleFavorite);
  
  return {
    createProject,
    updateProject,
    deleteProject,
    archiveProject,
    toggleFavorite,
  };
};

