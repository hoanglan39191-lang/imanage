/**
 * Zustand 状态管理
 * 
 * 管理应用的全局状态：用户、对话、消息、模型等
 */

import { create } from 'zustand';
import { ChatState, User, Conversation, Message, Model } from '../types';
import { saveToStorage, loadFromStorage, STORAGE_KEYS } from '../utils/helpers';

/**
 * 聊天状态 Store
 */
export const useChatStore = create<ChatState>((set) => ({
  // ==================== 状态 ====================
  
  // 当前用户
  currentUser: loadFromStorage<User>(STORAGE_KEYS.USER) || null,
  
  // 对话列表（确保始终是数组）
  conversations: [] as Conversation[],
  currentConversationId: null,
  
  // 消息列表（确保始终是数组）
  messages: [] as Message[],
  
  // 模型（确保始终是数组）
  models: [] as Model[],
  selectedModel: loadFromStorage<string>(STORAGE_KEYS.SELECTED_MODEL) || null,
  
  // UI 状态
  isSidebarOpen: loadFromStorage<boolean>(STORAGE_KEYS.SIDEBAR_STATE) ?? true,
  isLoading: false,
  streamingMessageId: null,
  
  // ==================== Actions ====================
  
  /**
   * 设置当前用户
   */
  setCurrentUser: (user: User | null) => {
    set({ currentUser: user });
    if (user) {
      saveToStorage(STORAGE_KEYS.USER, user);
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  },
  
  /**
   * 设置对话列表
   */
  setConversations: (conversations: Conversation[]) => {
    set({ conversations });
  },
  
  /**
   * 设置当前对话 ID
   */
  setCurrentConversationId: (id: string | null) => {
    set({ currentConversationId: id, messages: [] });
  },
  
  /**
   * 添加对话
   */
  addConversation: (conversation: Conversation) => {
    set(state => ({
      conversations: [conversation, ...state.conversations],
      currentConversationId: conversation.id,
    }));
  },
  
  /**
   * 删除对话
   */
  removeConversation: (id: string) => {
    set(state => {
      const conversations = state.conversations.filter(c => c.id !== id);
      const currentConversationId = state.currentConversationId === id 
        ? (conversations[0]?.id || null)
        : state.currentConversationId;
      
      return {
        conversations,
        currentConversationId,
        messages: currentConversationId === id ? [] : state.messages,
      };
    });
  },
  
  /**
   * 设置消息列表
   */
  setMessages: (messages: Message[]) => {
    set({ messages });
  },
  
  /**
   * 添加消息
   */
  addMessage: (message: Message) => {
    set(state => ({
      messages: [...state.messages, message],
    }));
  },
  
  /**
   * 更新消息（用于流式响应）
   */
  updateMessage: (id: string, content: string) => {
    set(state => ({
      messages: state.messages.map(msg =>
        msg.id === id ? { ...msg, content } : msg
      ),
    }));
  },
  
  /**
   * 设置模型列表
   */
  setModels: (models: Model[]) => {
    set({ models });
  },
  
  /**
   * 设置选中的模型
   */
  setSelectedModel: (modelId: string | null) => {
    set({ selectedModel: modelId });
    if (modelId) {
      saveToStorage(STORAGE_KEYS.SELECTED_MODEL, modelId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SELECTED_MODEL);
    }
  },
  
  /**
   * 切换侧边栏
   */
  toggleSidebar: () => {
    set(state => {
      const newState = !state.isSidebarOpen;
      saveToStorage(STORAGE_KEYS.SIDEBAR_STATE, newState);
      return { isSidebarOpen: newState };
    });
  },
  
  /**
   * 设置加载状态
   */
  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },
  
  /**
   * 设置流式消息 ID
   */
  setStreamingMessageId: (id: string | null) => {
    set({ streamingMessageId: id });
  },
  
  /**
   * 重置状态
   */
  reset: () => {
    set({
      currentUser: null,
      conversations: [],
      currentConversationId: null,
      messages: [],
      models: [],
      selectedModel: null,
      isSidebarOpen: true,
      isLoading: false,
      streamingMessageId: null,
    });
    
    // 清空本地存储
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },
  
  // ==================== 别名方法（为了兼容性）====================
  
  /**
   * 创建新对话（别名）
   */
  createNewConversation: async () => {
    const result = await window.electronAPI.conversation.create('新对话');
    if (result.success && result.data) {
      set(state => ({
        conversations: [result.data!, ...state.conversations],
        currentConversationId: result.data!.id,
      }));
    }
    return result;
  },
  
  /**
   * 删除对话（别名）
   */
  deleteConversation: async (id: string) => {
    const result = await window.electronAPI.conversation.delete(id);
    if (result.success) {
      set(state => {
        const conversations = state.conversations.filter(c => c.id !== id);
        const currentConversationId = state.currentConversationId === id 
          ? (conversations[0]?.id || null)
          : state.currentConversationId;
        
        return {
          conversations,
          currentConversationId,
          messages: currentConversationId === id ? [] : state.messages,
        };
      });
    }
    return result;
  },
  
  /**
   * 设置当前对话（别名）
   */
  setCurrentConversation: (id: string | null) => {
    set({ currentConversationId: id, messages: [] });
  },
}));

// ==================== Selectors（选择器）====================

/**
 * 获取当前对话
 */
export const useCurrentConversation = () => {
  return useChatStore(state => 
    state.conversations.find(c => c.id === state.currentConversationId) || null
  );
};

/**
 * 获取当前选中的模型对象
 */
export const useSelectedModelObject = () => {
  return useChatStore(state =>
    state.models.find(m => m.id === state.selectedModel) || null
  );
};

/**
 * 获取是否有消息
 */
export const useHasMessages = () => {
  return useChatStore(state => state.messages.length > 0);
};

/**
 * 获取是否正在流式输出
 */
export const useIsStreaming = () => {
  return useChatStore(state => state.streamingMessageId !== null);
};

/**
 * 获取最后一条消息
 */
export const useLastMessage = () => {
  return useChatStore(state => {
    const messages = state.messages;
    return messages.length > 0 ? messages[messages.length - 1] : null;
  });
};

