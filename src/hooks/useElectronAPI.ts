/**
 * Electron API Hook
 * 
 * 安全访问 Electron API 的自定义 Hook
 */

import { useEffect, useState } from 'react';
import type { ElectronAPI } from '../types';

/**
 * 获取 Electron API
 */
export function useElectronAPI(): ElectronAPI | null {
  const [api, setApi] = useState<ElectronAPI | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.electronAPI) {
      setApi(window.electronAPI);
    }
  }, []);

  return api;
}

/**
 * 检查是否在 Electron 环境中
 */
export function useIsElectron(): boolean {
  return typeof window !== 'undefined' && !!window.electronAPI;
}

/**
 * 获取应用版本
 */
export function useAppVersion() {
  const [version, setVersion] = useState<string>('');
  const api = useElectronAPI();

  useEffect(() => {
    if (api) {
      api.app.getVersion().then(setVersion);
    }
  }, [api]);

  return version;
}

