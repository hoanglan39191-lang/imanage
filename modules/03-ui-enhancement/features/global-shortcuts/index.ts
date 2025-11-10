/**
 * 全局快捷键管理器
 * 
 * 在 Electron main 进程中使用
 */

import { globalShortcut, BrowserWindow } from 'electron';
import type { Shortcut } from '../../types';
import { DEFAULT_SHORTCUTS } from './shortcuts-config';

export class GlobalShortcutsManager {
  private shortcuts: Map<string, Shortcut> = new Map();
  private mainWindow: BrowserWindow | null = null;

  constructor(mainWindow: BrowserWindow) {
    this.mainWindow = mainWindow;
    this.initializeDefaultShortcuts();
  }

  /**
   * 初始化默认快捷键
   */
  private initializeDefaultShortcuts(): void {
    Object.values(DEFAULT_SHORTCUTS).forEach(shortcut => {
      this.shortcuts.set(shortcut.id, shortcut);
    });
  }

  /**
   * 注册所有全局快捷键
   */
  public registerAll(): void {
    this.shortcuts.forEach(shortcut => {
      if (shortcut.global && shortcut.enabled) {
        this.register(shortcut);
      }
    });
    
    console.log(`✅ 已注册 ${this.shortcuts.size} 个全局快捷键`);
  }

  /**
   * 注册单个快捷键
   */
  public register(shortcut: Shortcut): boolean {
    try {
      if (!shortcut.global) {
        console.warn(`快捷键 ${shortcut.id} 不是全局快捷键，跳过注册`);
        return false;
      }

      const success = globalShortcut.register(shortcut.accelerator, () => {
        this.handleShortcut(shortcut);
      });

      if (success) {
        console.log(`✅ 注册快捷键: ${shortcut.id} (${shortcut.accelerator})`);
        return true;
      } else {
        console.error(`❌ 快捷键已被占用: ${shortcut.accelerator}`);
        return false;
      }
    } catch (error) {
      console.error(`❌ 注册快捷键失败: ${shortcut.id}`, error);
      return false;
    }
  }

  /**
   * 注销单个快捷键
   */
  public unregister(shortcutId: string): void {
    const shortcut = this.shortcuts.get(shortcutId);
    if (shortcut && shortcut.global) {
      globalShortcut.unregister(shortcut.accelerator);
      console.log(`🔓 注销快捷键: ${shortcutId}`);
    }
  }

  /**
   * 注销所有快捷键
   */
  public unregisterAll(): void {
    globalShortcut.unregisterAll();
    console.log('🔓 已注销所有全局快捷键');
  }

  /**
   * 处理快捷键触发
   */
  private handleShortcut(shortcut: Shortcut): void {
    console.log(`⚡ 触发快捷键: ${shortcut.id}`);

    // 根据快捷键 ID 执行相应操作
    switch (shortcut.id) {
      case 'global-activate':
        this.activateApp();
        break;
      
      default:
        // 通知渲染进程处理
        if (this.mainWindow && !this.mainWindow.isDestroyed()) {
          this.mainWindow.webContents.send('shortcut:triggered', {
            id: shortcut.id,
            accelerator: shortcut.accelerator,
          });
        }
    }

    // 执行自定义处理函数
    if (shortcut.handler) {
      shortcut.handler();
    }
  }

  /**
   * 激活应用窗口
   */
  private activateApp(): void {
    if (!this.mainWindow || this.mainWindow.isDestroyed()) {
      return;
    }

    // 如果窗口最小化，恢复窗口
    if (this.mainWindow.isMinimized()) {
      this.mainWindow.restore();
    }

    // 如果窗口不可见，显示窗口
    if (!this.mainWindow.isVisible()) {
      this.mainWindow.show();
    }

    // 聚焦窗口
    this.mainWindow.focus();

    // macOS 特殊处理
    if (process.platform === 'darwin') {
      const { app } = require('electron');
      app.dock.show();
    }

    console.log('📱 应用已激活');
  }

  /**
   * 更新快捷键
   */
  public updateShortcut(shortcutId: string, newAccelerator: string): boolean {
    const shortcut = this.shortcuts.get(shortcutId);
    if (!shortcut) {
      console.error(`快捷键不存在: ${shortcutId}`);
      return false;
    }

    // 如果是全局快捷键，先注销旧的
    if (shortcut.global) {
      this.unregister(shortcutId);
    }

    // 更新快捷键
    shortcut.accelerator = newAccelerator;

    // 如果是全局快捷键，注册新的
    if (shortcut.global) {
      return this.register(shortcut);
    }

    return true;
  }

  /**
   * 获取所有快捷键
   */
  public getAll(): Shortcut[] {
    return Array.from(this.shortcuts.values());
  }

  /**
   * 获取单个快捷键
   */
  public get(shortcutId: string): Shortcut | undefined {
    return this.shortcuts.get(shortcutId);
  }

  /**
   * 检查快捷键是否已注册
   */
  public isRegistered(accelerator: string): boolean {
    return globalShortcut.isRegistered(accelerator);
  }
}

export default GlobalShortcutsManager;

