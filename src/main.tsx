/**
 * React 应用入口
 * Eva 奢侈品级设计系统
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';

// 在浏览器/Vite 环境下提供 Electron API 的安全占位实现
// 这样即使未通过 Electron 启动，应用也不会因 window.electronAPI 为 undefined 而报错
if (typeof (window as any).electronAPI === 'undefined') {
  const nowIso = () => new Date().toISOString();
  (window as any).electronAPI = {
    model: {
      list: async () => ({
        success: true,
        data: [
          { id: 'gpt-4o', name: 'GPT-4o' },
          { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet' },
        ],
      }),
    },
    teams: {
      list: async (_userId: string) => ({
        success: true,
        data: [],
      }),
    },
    conversation: {
      list: async () => ({
        success: true,
        data: [],
      }),
      create: async (title: string) => ({
        success: true,
        data: {
          id: String(Date.now()),
          title: title || '新对话',
          createdAt: nowIso(),
          updatedAt: nowIso(),
        },
      }),
      delete: async (_id: string) => ({ success: true }),
    },
    message: {
      // 流式发送在浏览器模式下做成立即成功的占位
      stream: async (_conversationId: string, _content: string, _model?: string) => ({
        success: true,
      }),
      onStreamChunk: (_cb: (chunk: any) => void) => {},
      onStreamComplete: (_cb: () => void) => {},
      removeStreamListeners: () => {},
    },
  };
  // 提示仅用于开发浏览器预览
  // eslint-disable-next-line no-console
  console.log('ℹ️ Electron API shim 已启用（浏览器模式）');
}

// 开发模式日志
if (import.meta.env.DEV) {
  console.log('🚀 LibreChat 独立客户端启动');
  console.log('🎨 Eva 奢侈品级设计系统');
  console.log('📦 React 19 + TypeScript + Vite');
}

// 渲染应用
const root = document.getElementById('root');

if (!root) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

