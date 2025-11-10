/**
 * useAuth Hook - 用户认证管理
 * 
 * 提供用户登录、登出、状态管理等功能
 * 替换硬编码的 'default-user-id'
 */

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { saveToStorage, loadFromStorage } from '@/utils/helpers';

const STORAGE_KEY = 'imanage_user';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export function useAuth() {
  const { user, setUser, clearUser, isAuthenticated } = useAuthStore();

  /**
   * 初始化 - 从本地存储恢复用户信息
   */
  useEffect(() => {
    const savedUser = loadFromStorage<User>(STORAGE_KEY);
    if (savedUser) {
      setUser(savedUser);
    } else {
      // 如果没有保存的用户，创建默认用户
      const defaultUser: User = {
        id: generateUserId(),
        name: '默认用户',
        email: 'user@imanage.chat',
        createdAt: new Date().toISOString(),
      };
      setUser(defaultUser);
      saveToStorage(STORAGE_KEY, defaultUser);
    }
  }, [setUser]);

  /**
   * 登录
   */
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // TODO: 调用实际的登录 API
      // const result = await window.electronAPI.auth.login(email, password);
      
      // 模拟登录成功
      const user: User = {
        id: generateUserId(),
        name: email.split('@')[0],
        email,
        createdAt: new Date().toISOString(),
      };
      
      setUser(user);
      saveToStorage(STORAGE_KEY, user);
      return true;
    } catch (error) {
      console.error('登录失败:', error);
      return false;
    }
  };

  /**
   * 注册
   */
  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      // TODO: 调用实际的注册 API
      // const result = await window.electronAPI.auth.register(name, email, password);
      
      // 模拟注册成功
      const user: User = {
        id: generateUserId(),
        name,
        email,
        createdAt: new Date().toISOString(),
      };
      
      setUser(user);
      saveToStorage(STORAGE_KEY, user);
      return true;
    } catch (error) {
      console.error('注册失败:', error);
      return false;
    }
  };

  /**
   * 登出
   */
  const logout = () => {
    clearUser();
    saveToStorage(STORAGE_KEY, null);
  };

  /**
   * 更新用户信息
   */
  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    saveToStorage(STORAGE_KEY, updatedUser);
  };

  return {
    user,
    userId: user?.id || null,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
  };
}

/**
 * 生成唯一的用户 ID
 */
function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

