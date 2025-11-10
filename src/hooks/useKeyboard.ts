/**
 * 键盘快捷键 Hook
 * 
 * 统一管理应用的键盘快捷键
 */

import { useEffect } from 'react';

export type KeyboardHandler = (event: KeyboardEvent) => void;

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  cmd?: boolean;
  shift?: boolean;
  alt?: boolean;
  handler: KeyboardHandler;
  description?: string;
}

/**
 * 注册键盘快捷键
 */
export function useKeyboard(shortcuts: KeyboardShortcut[]) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const {
          key,
          ctrl = false,
          cmd = false,
          shift = false,
          alt = false,
          handler,
        } = shortcut;

        // 检查修饰键
        const ctrlPressed = ctrl ? event.ctrlKey : !event.ctrlKey;
        const cmdPressed = cmd ? event.metaKey : !event.metaKey;
        const shiftPressed = shift ? event.shiftKey : !event.shiftKey;
        const altPressed = alt ? event.altKey : !event.altKey;

        // 检查按键
        const keyPressed = event.key.toLowerCase() === key.toLowerCase();

        if (
          keyPressed &&
          (ctrlPressed || cmdPressed) &&
          shiftPressed &&
          altPressed
        ) {
          event.preventDefault();
          handler(event);
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}

/**
 * 应用全局快捷键
 */
export function useGlobalShortcuts() {
  const shortcuts: KeyboardShortcut[] = [
    {
      key: 'k',
      cmd: true,
      description: '聚焦搜索框',
      handler: () => {
        // TODO: 实现搜索功能
        console.log('搜索快捷键');
      },
    },
    {
      key: 'n',
      cmd: true,
      description: '新建对话',
      handler: () => {
        // TODO: 创建新对话
        console.log('新建对话快捷键');
      },
    },
    {
      key: ',',
      cmd: true,
      description: '打开设置',
      handler: () => {
        // TODO: 打开设置
        console.log('设置快捷键');
      },
    },
  ];

  useKeyboard(shortcuts);
}

