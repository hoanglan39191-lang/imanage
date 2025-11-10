/**
 * Tray 菜单管理器
 * 
 * 管理 macOS/Windows/Linux 系统托盘图标和菜单
 */

import { app, Tray, Menu, BrowserWindow, nativeImage } from 'electron';
import path from 'path';
import type { TrayMenuItem } from '../../types';

export class TrayManager {
  private tray: Tray | null = null;
  private mainWindow: BrowserWindow | null = null;

  constructor(mainWindow: BrowserWindow) {
    this.mainWindow = mainWindow;
  }

  /**
   * 创建托盘图标
   */
  public create(): void {
    try {
      // 创建托盘图标
      const iconPath = this.getTrayIconPath();
      
      // 对于 macOS，使用 Template 图标
      let icon;
      if (process.platform === 'darwin') {
        icon = nativeImage.createFromPath(iconPath);
        icon.setTemplateImage(true); // 自动适配浅色/深色模式
      } else {
        icon = iconPath;
      }

      this.tray = new Tray(icon);
      
      // 设置工具提示
      this.tray.setToolTip('iManage Chat - 智能项目管理助手');

      // 设置托盘菜单
      this.updateMenu();

      // 点击托盘图标显示/隐藏窗口
      this.tray.on('click', () => {
        this.toggleWindow();
      });

      // 右键点击显示菜单(Windows/Linux)
      if (process.platform !== 'darwin') {
        this.tray.on('right-click', () => {
          this.tray?.popUpContextMenu();
        });
      }

      console.log('✅ 托盘图标已创建');
    } catch (error) {
      console.error('❌ 创建托盘图标失败:', error);
    }
  }

  /**
   * 获取托盘图标路径
   */
  private getTrayIconPath(): string {
    // 根据平台返回不同的图标
    const iconName = process.platform === 'darwin' 
      ? 'tray-icon-mac-template.png' // macOS Template 图标
      : process.platform === 'win32'
      ? 'tray-icon-win.ico'
      : 'tray-icon-linux.png';

    // 首先尝试从 public 目录读取
    const publicPath = path.join(__dirname, '../../../public', iconName);
    const fs = require('fs');
    
    if (fs.existsSync(publicPath)) {
      return publicPath;
    }

    // 如果不存在，使用应用默认图标
    // 这里我们创建一个简单的临时图标
    return this.createDefaultIcon();
  }

  /**
   * 创建默认图标
   */
  private createDefaultIcon(): string {
    // 创建一个简单的 16x16 的图标
    const size = 16;
    const canvas = require('canvas').createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // 绘制一个圆形
    ctx.fillStyle = '#7C3AED'; // Eva 紫色
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    // 保存到临时文件
    const tmpPath = path.join(app.getPath('temp'), 'tray-icon.png');
    const fs = require('fs');
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(tmpPath, buffer);

    return tmpPath;
  }

  /**
   * 更新托盘菜单
   */
  public updateMenu(customItems?: TrayMenuItem[]): void {
    if (!this.tray) {
      console.warn('托盘图标未创建');
      return;
    }

    const menuItems = customItems || this.getDefaultMenuItems();
    const menu = this.buildMenu(menuItems);
    
    this.tray.setContextMenu(menu);
    console.log('✅ 托盘菜单已更新');
  }

  /**
   * 获取默认菜单项
   */
  private getDefaultMenuItems(): TrayMenuItem[] {
    return [
      {
        id: 'show',
        label: '显示窗口',
        click: () => this.showWindow(),
      },
      {
        id: 'new-conversation',
        label: '新建对话',
        accelerator: 'CommandOrControl+N',
        click: () => this.sendAction('new-conversation'),
      },
      {
        id: 'separator-1',
        type: 'separator',
      },
      {
        id: 'recent',
        label: '最近对话',
        type: 'submenu',
        submenu: [
          {
            id: 'recent-1',
            label: '今天的讨论',
            click: () => this.sendAction('open-conversation', 'recent-1'),
          },
          {
            id: 'recent-2',
            label: 'AWS 部署项目',
            click: () => this.sendAction('open-conversation', 'recent-2'),
          },
          {
            id: 'recent-separator',
            type: 'separator',
          },
          {
            id: 'view-all',
            label: '查看全部...',
            click: () => this.showWindow(),
          },
        ],
      },
      {
        id: 'separator-2',
        type: 'separator',
      },
      {
        id: 'settings',
        label: '设置',
        accelerator: 'CommandOrControl+,',
        click: () => this.sendAction('open-settings'),
      },
      {
        id: 'separator-3',
        type: 'separator',
      },
      {
        id: 'quit',
        label: '退出 iManage Chat',
        accelerator: 'CommandOrControl+Q',
        click: () => {
          app.quit();
        },
      },
    ];
  }

  /**
   * 构建 Electron 菜单
   */
  private buildMenu(items: TrayMenuItem[]): Menu {
    const template = items.map(item => {
      const menuItem: Electron.MenuItemConstructorOptions = {
        id: item.id,
        label: item.label,
        type: item.type as any || 'normal',
        accelerator: item.accelerator,
        enabled: item.enabled !== false,
        visible: true,
      };

      if (item.click) {
        menuItem.click = item.click;
      }

      if (item.type === 'checkbox' || item.type === 'radio') {
        menuItem.checked = item.checked || false;
      }

      if (item.submenu) {
        menuItem.submenu = this.buildMenu(item.submenu);
      }

      return menuItem;
    });

    return Menu.buildFromTemplate(template);
  }

  /**
   * 显示主窗口
   */
  private showWindow(): void {
    if (!this.mainWindow || this.mainWindow.isDestroyed()) {
      return;
    }

    if (this.mainWindow.isMinimized()) {
      this.mainWindow.restore();
    }

    this.mainWindow.show();
    this.mainWindow.focus();

    // macOS 特殊处理
    if (process.platform === 'darwin') {
      app.dock.show();
    }
  }

  /**
   * 隐藏主窗口
   */
  private hideWindow(): void {
    if (!this.mainWindow || this.mainWindow.isDestroyed()) {
      return;
    }

    this.mainWindow.hide();

    // macOS 特殊处理：隐藏 Dock 图标
    if (process.platform === 'darwin') {
      app.dock?.hide();
    }
  }

  /**
   * 切换窗口显示/隐藏
   */
  private toggleWindow(): void {
    if (!this.mainWindow || this.mainWindow.isDestroyed()) {
      return;
    }

    if (this.mainWindow.isVisible()) {
      this.hideWindow();
    } else {
      this.showWindow();
    }
  }

  /**
   * 向渲染进程发送动作
   */
  private sendAction(action: string, data?: any): void {
    if (!this.mainWindow || this.mainWindow.isDestroyed()) {
      return;
    }

    // 先显示窗口
    this.showWindow();

    // 发送动作
    this.mainWindow.webContents.send('tray:action', { action, data });
  }

  /**
   * 销毁托盘图标
   */
  public destroy(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
      console.log('🗑️  托盘图标已销毁');
    }
  }

  /**
   * 更新托盘图标
   */
  public updateIcon(iconPath: string): void {
    if (!this.tray) {
      return;
    }

    const icon = nativeImage.createFromPath(iconPath);
    if (process.platform === 'darwin') {
      icon.setTemplateImage(true);
    }

    this.tray.setImage(icon);
  }

  /**
   * 更新工具提示
   */
  public updateTooltip(text: string): void {
    if (!this.tray) {
      return;
    }

    this.tray.setToolTip(text);
  }

  /**
   * 显示气泡通知(仅 Windows)
   */
  public displayBalloon(title: string, content: string): void {
    if (!this.tray || process.platform !== 'win32') {
      return;
    }

    this.tray.displayBalloon({
      title,
      content,
      icon: this.getTrayIconPath(),
    });
  }

  /**
   * 闪烁托盘图标(引起注意)
   */
  public flashIcon(duration: number = 3000): void {
    if (!this.tray) {
      return;
    }

    // 仅 Windows 支持
    if (process.platform === 'win32' && this.mainWindow) {
      this.mainWindow.flashFrame(true);
      setTimeout(() => {
        if (this.mainWindow) {
          this.mainWindow.flashFrame(false);
        }
      }, duration);
    }
  }
}

export default TrayManager;

