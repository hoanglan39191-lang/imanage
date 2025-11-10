/**
 * TypeScript 类型定义
 * 
 * 定义应用中使用的所有核心类型
 */

// ==================== 用户相关 ====================

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}

// ==================== 对话相关 ====================

export interface Conversation {
  id: string;
  title: string;
  model?: string;
  createdAt: string;
  updatedAt: string;
  messageCount?: number;
  lastMessage?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  model?: string;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  tokens?: number;
  latency?: number;
  error?: string;
  [key: string]: any;
}

// ==================== 模型相关 ====================

export interface Model {
  id: string;
  name: string;
  provider: 'librechat' | 'bedrock' | 'openai' | 'anthropic';
  description?: string;
  contextLength?: number;
  pricing?: {
    input: number;
    output: number;
  };
  capabilities?: string[];
}

export type ModelProvider = 'librechat' | 'bedrock' | 'openai' | 'anthropic';

// ==================== 文件相关 ====================

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  uploadedAt: string;
}

export interface FileSelectResult {
  success: boolean;
  data?: {
    name: string;
    path: string;
    buffer: number[];
  };
  error?: string;
}

// ==================== WebSocket 相关 ====================

export interface StreamChunk {
  conversationId: string;
  messageId: string;
  content: string;
  delta?: string;
  done: boolean;
}

export interface StreamCompleteMessage {
  conversationId: string;
  messageId: string;
  content: string;
  metadata?: MessageMetadata;
}

// ==================== API 响应 ====================

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ==================== Teams 相关类型（导入）====================

// 导入 Teams 模块的类型
import type { 
  Team, 
  TeamMember, 
  Invitation, 
  SharedResource, 
  Activity,
  CreateTeamInput,
  UpdateTeamInput,
  ShareResourceInput,
} from '../features/teams/types';

export type { Team, TeamMember, Invitation, SharedResource, Activity };

// ==================== Electron API ====================

export interface ElectronAPI {
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    close: () => Promise<void>;
  };
  
  auth: {
    login: (email: string, password: string) => Promise<APIResponse<User>>;
    register: (name: string, email: string, password: string) => Promise<APIResponse<User>>;
    logout: () => Promise<APIResponse>;
  };
  
  conversation: {
    list: () => Promise<APIResponse<Conversation[]>>;
    create: (title: string) => Promise<APIResponse<Conversation>>;
    delete: (conversationId: string) => Promise<APIResponse>;
  };
  
  message: {
    send: (conversationId: string, content: string, model?: string) => Promise<APIResponse<Message>>;
    stream: (conversationId: string, content: string, model?: string) => Promise<APIResponse>;
    onStreamChunk: (callback: (chunk: StreamChunk) => void) => void;
    onStreamComplete: (callback: (message: StreamCompleteMessage) => void) => void;
    removeStreamListeners: () => void;
  };
  
  model: {
    list: () => Promise<APIResponse<Model[]>>;
  };
  
  file: {
    upload: (file: File) => Promise<APIResponse<UploadedFile>>;
    select: () => Promise<FileSelectResult>;
  };
  
  memory: {
    search: (query: string, limit?: number) => Promise<APIResponse<any[]>>;
    save: (key: string, value: any) => Promise<APIResponse>;
    get: (key: string) => Promise<APIResponse<any>>;
  };
  
  system: {
    openExternal: (url: string) => Promise<APIResponse>;
  };
  
  app: {
    getVersion: () => Promise<string>;
    getPath: (name: string) => Promise<string>;
  };
  
  // 🆕 Teams API
  teams: {
    create: (data: CreateTeamInput, userId: string) => Promise<APIResponse<Team>>;
    list: (userId: string) => Promise<APIResponse<Team[]>>;
    get: (id: string) => Promise<APIResponse<Team>>;
    update: (id: string, data: UpdateTeamInput, userId: string) => Promise<APIResponse<Team>>;
    delete: (id: string, userId: string) => Promise<APIResponse>;
    stats: (teamId: string) => Promise<APIResponse<any>>;
    
    members: {
      list: (teamId: string) => Promise<APIResponse<TeamMember[]>>;
      invite: (teamId: string, email: string, role: string, message: string, invitedBy: string) => Promise<APIResponse<Invitation>>;
      updateRole: (teamId: string, userId: string, role: string, requesterId: string) => Promise<APIResponse<TeamMember>>;
      remove: (teamId: string, userId: string, requesterId: string) => Promise<APIResponse>;
    };
    
    invitations: {
      accept: (token: string, userId: string) => Promise<APIResponse<TeamMember>>;
      list: (teamId: string, status?: string) => Promise<APIResponse<Invitation[]>>;
    };
    
    sharing: {
      share: (data: ShareResourceInput) => Promise<APIResponse<SharedResource>>;
      unshare: (resourceType: string, resourceId: string, teamId: string, userId: string) => Promise<APIResponse>;
      list: (teamId: string, resourceType?: string) => Promise<APIResponse<SharedResource[]>>;
    };
    
    activities: {
      list: (teamId: string, options?: any) => Promise<APIResponse<Activity[]>>;
    };
  };

  // 🆕 Projects API
  projects: {
    list: (userId: string) => Promise<APIResponse<any[]>>;
    get: (id: string) => Promise<APIResponse<any>>;
    create: (data: any, userId: string) => Promise<APIResponse<any>>;
    update: (id: string, data: any) => Promise<APIResponse<any>>;
    delete: (id: string) => Promise<APIResponse>;
    
    documents: {
      upload: (projectId: string, file: any) => Promise<APIResponse<any>>;
      list: (projectId: string) => Promise<APIResponse<any[]>>;
      search: (projectId: string, query: string) => Promise<APIResponse<any[]>>;
      delete: (documentId: string) => Promise<APIResponse>;
    };
  };
  
  // 事件监听（IPC 事件）
  on: (channel: string, callback: (...args: any[]) => void) => () => void;
  off: (channel: string, callback: (...args: any[]) => void) => void;
  once: (channel: string, callback: (...args: any[]) => void) => void;
}

// ==================== 状态管理相关 ====================

export interface ChatState {
  // 当前用户
  currentUser: User | null;
  
  // 对话列表
  conversations: Conversation[];
  currentConversationId: string | null;
  
  // 消息列表
  messages: Message[];
  
  // 模型
  models: Model[];
  selectedModel: string | null;
  
  // UI 状态
  isSidebarOpen: boolean;
  isLoading: boolean;
  streamingMessageId: string | null;
  
  // Actions
  setCurrentUser: (user: User | null) => void;
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversationId: (id: string | null) => void;
  addConversation: (conversation: Conversation) => void;
  removeConversation: (id: string) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, content: string) => void;
  setModels: (models: Model[]) => void;
  setSelectedModel: (modelId: string | null) => void;
  toggleSidebar: () => void;
  setLoading: (loading: boolean) => void;
  setStreamingMessageId: (id: string | null) => void;
  reset: () => void;
  
  // 别名方法（为了兼容性）
  createNewConversation: () => Promise<APIResponse<Conversation>>;
  deleteConversation: (id: string) => Promise<APIResponse>;
  setCurrentConversation: (id: string | null) => void;
}

// ==================== 组件 Props ====================

export interface LayoutProps {
  children?: React.ReactNode;
}

export interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export interface ChatAreaProps {
  conversationId: string | null;
}

export interface MessageListProps {
  messages: Message[];
  streamingMessageId: string | null;
}

export interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

export interface MessageInputProps {
  conversationId: string | null;
  onSend: (content: string, model?: string) => Promise<void>;
  disabled?: boolean;
}

export interface ModelSelectorProps {
  models: Model[];
  selectedModel: string | null;
  onSelect: (modelId: string) => void;
}

export interface FileUploadProps {
  onUpload: (file: File) => Promise<void>;
  disabled?: boolean;
}

// ==================== 全局类型扩展 ====================

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};

