/**
 * 全局快捷键组件
 * 
 * 监听来自 Electron 主进程的快捷键事件并执行相应动作
 */

import { useEffect } from 'react';
import { useChatStore } from '@/store/chatStore';

interface ShortcutEvent {
  id: string;
  accelerator: string;
}

/**
 * 全局快捷键处理器组件
 */
export function GlobalShortcuts() {
  const {
    createNewConversation,
    deleteConversation,
    conversations,
    currentConversationId,
    setCurrentConversation
  } = useChatStore() as any; // Type assertion to bypass ChatState interface limitations

  useEffect(() => {
    // 监听命令面板触发的命令
    const handleCommand = (event: Event) => {
      const customEvent = event as CustomEvent;
      const commandId = customEvent.type.replace('command:', '');
      
      console.log('📋 收到命令:', commandId);
      
      switch (commandId) {
        case 'new-conversation':
          handleNewConversation();
          break;
        case 'close-conversation':
          handleCloseConversation();
          break;
        case 'next-conversation':
          handleNextConversation();
          break;
        case 'previous-conversation':
          handlePreviousConversation();
          break;
        case 'toggle-sidebar':
          handleToggleSidebar();
          break;
        case 'search':
          handleFind();
          break;
        case 'open-settings':
          handleOpenSettings();
          break;
        case 'export-conversation':
          handleExportConversation();
          break;
        case 'focus-input':
          handleFocusInput();
          break;
        default:
          console.log('未处理的命令:', commandId);
      }
    };

    // 注册命令监听器
    const commandEvents = [
      'command:new-conversation',
      'command:close-conversation',
      'command:next-conversation',
      'command:previous-conversation',
      'command:toggle-sidebar',
      'command:search',
      'command:open-settings',
      'command:export-conversation',
      'command:focus-input',
    ];

    commandEvents.forEach(eventName => {
      window.addEventListener(eventName, handleCommand);
    });

    // 检查是否在 Electron 环境
    if (!window.electronAPI) {
      console.warn('不在 Electron 环境中，快捷键功能不可用');
      
      // 清理命令监听器
      return () => {
        commandEvents.forEach(eventName => {
          window.removeEventListener(eventName, handleCommand);
        });
      };
    }

    // 监听菜单命令
    const handleMenuCommand = (channel: string) => {
      console.log('📋 收到菜单命令:', channel);
      
      switch (channel) {
        case 'menu:new-conversation':
        case 'tray:new-conversation':
          handleNewConversation();
          break;
        
        case 'menu:close-conversation':
          handleCloseConversation();
          break;
        
        case 'menu:previous-conversation':
          handlePreviousConversation();
          break;
        
        case 'menu:next-conversation':
          handleNextConversation();
          break;
        
        case 'menu:toggle-sidebar':
          handleToggleSidebar();
          break;
        
        case 'menu:find':
          handleFind();
          break;
        
        case 'menu:open-settings':
        case 'tray:open-settings':
          handleOpenSettings();
          break;
        
        case 'menu:export-conversation':
          handleExportConversation();
          break;
        
        default:
          console.log('未处理的菜单命令:', channel);
      }
    };

    // 监听快捷键事件
    const handleShortcut = (event: ShortcutEvent) => {
      console.log('⚡ 触发快捷键:', event.id);
      
      switch (event.id) {
        case 'command-palette':
          handleCommandPalette();
          break;
        
        case 'new-conversation':
          handleNewConversation();
          break;
        
        case 'close-conversation':
          handleCloseConversation();
          break;
        
        case 'previous-conversation':
          handlePreviousConversation();
          break;
        
        case 'next-conversation':
          handleNextConversation();
          break;
        
        case 'toggle-sidebar':
          handleToggleSidebar();
          break;
        
        case 'global-search':
          handleFind();
          break;
        
        case 'open-settings':
          handleOpenSettings();
          break;
        
        default:
          console.log('未处理的快捷键:', event.id);
      }
    };

    // 注册监听器
    const menuChannels = [
      'menu:new-conversation',
      'menu:close-conversation',
      'menu:previous-conversation',
      'menu:next-conversation',
      'menu:toggle-sidebar',
      'menu:find',
      'menu:open-settings',
      'menu:export-conversation',
      'tray:new-conversation',
      'tray:open-settings',
    ];

    const removeListeners: Array<() => void> = [];

    menuChannels.forEach(channel => {
      const remove = (window.electronAPI as any).on(channel, () => handleMenuCommand(channel));
      removeListeners.push(remove);
    });

    // 监听快捷键
    const removeShortcutListener = (window.electronAPI as any).on('shortcut:triggered', handleShortcut);
    removeListeners.push(removeShortcutListener);

    console.log('✅ 全局快捷键监听器已注册');

    // 清理
    return () => {
      removeListeners.forEach(remove => remove());
      commandEvents.forEach(eventName => {
        window.removeEventListener(eventName, handleCommand);
      });
      console.log('🧹 全局快捷键监听器已清理');
    };
  }, [conversations, currentConversationId]);

  // ==================== 处理函数 ====================

  /**
   * 新建对话
   */
  const handleNewConversation = () => {
    console.log('📝 创建新对话');
    createNewConversation();
  };

  /**
   * 关闭当前对话
   */
  const handleCloseConversation = () => {
    if (!currentConversationId) {
      console.warn('没有当前对话可关闭');
      return;
    }
    
    console.log('❌ 关闭对话:', currentConversationId);
    deleteConversation(currentConversationId);
  };

  /**
   * 切换到上一个对话
   */
  const handlePreviousConversation = () => {
    if (conversations.length === 0) return;
    
    const currentIndex = conversations.findIndex(c => c.id === currentConversationId);
    const previousIndex = currentIndex > 0 ? currentIndex - 1 : conversations.length - 1;
    
    console.log('⬅️ 切换到上一个对话');
    setCurrentConversation(conversations[previousIndex].id);
  };

  /**
   * 切换到下一个对话
   */
  const handleNextConversation = () => {
    if (conversations.length === 0) return;
    
    const currentIndex = conversations.findIndex(c => c.id === currentConversationId);
    const nextIndex = (currentIndex + 1) % conversations.length;
    
    console.log('➡️ 切换到下一个对话');
    setCurrentConversation(conversations[nextIndex].id);
  };

  /**
   * 切换侧边栏
   */
  const handleToggleSidebar = () => {
    console.log('📂 切换侧边栏');
    // 这里可以通过全局状态或事件来控制侧边栏
    // 暂时用自定义事件实现
    const event = new CustomEvent('toggle-sidebar');
    window.dispatchEvent(event);
  };

  /**
   * 打开命令面板
   */
  const handleCommandPalette = () => {
    console.log('🎯 打开命令面板');
    // TODO: 实现命令面板
    const event = new CustomEvent('open-command-palette');
    window.dispatchEvent(event);
  };

  /**
   * 打开搜索
   */
  const handleFind = () => {
    console.log('🔍 打开搜索');
    // TODO: 实现搜索功能
    const event = new CustomEvent('open-search');
    window.dispatchEvent(event);
  };

  /**
   * 打开设置
   */
  const handleOpenSettings = () => {
    console.log('⚙️ 打开设置');
    // TODO: 实现设置面板
    const event = new CustomEvent('open-settings');
    window.dispatchEvent(event);
  };

  /**
   * 导出对话
   */
  const handleExportConversation = () => {
    if (!currentConversationId) {
      console.warn('没有当前对话可导出');
      return;
    }
    
    console.log('📤 导出对话:', currentConversationId);
    // TODO: 实现导出功能
    const event = new CustomEvent('export-conversation', { 
      detail: { conversationId: currentConversationId } 
    });
    window.dispatchEvent(event);
  };

  /**
   * 聚焦输入框
   */
  const handleFocusInput = () => {
    console.log('✍️ 聚焦输入框');
    // 触发事件让输入框组件处理
    const event = new CustomEvent('focus-message-input');
    window.dispatchEvent(event);
  };

  // 这个组件不渲染任何内容
  return null;
}

export default GlobalShortcuts;

