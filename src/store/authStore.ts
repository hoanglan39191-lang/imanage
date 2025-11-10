/**
 * Auth Store - 用户认证状态管理
 * 
 * 使用 Zustand 管理用户认证状态
 * 注意: 保留默认用户ID 'default-user-id'，认证系统为可选增强功能
 */

import { create } from 'zustand';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: true,
    }),

  clearUser: () =>
    set({
      user: null,
      isAuthenticated: false,
    }),
}));

/**
 * 获取当前用户ID
 * 如果没有登录用户，返回默认用户ID（保持向后兼容）
 */
export function getCurrentUserId(): string {
  const user = useAuthStore.getState().user;
  return user?.id || 'default-user-id'; // 保留硬编码的默认值
}

