const { contextBridge, ipcRenderer } = require('electron');

/**
 * 预加载脚本 - 安全地暴露 API 给渲染进程
 * 
 * 所有 API 都通过 contextBridge 暴露到 window.electronAPI
 * 确保安全性：不直接暴露 Node.js 模块
 */

contextBridge.exposeInMainWorld('electronAPI', {
  // ==================== 窗口控制 ====================
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
  },

  // ==================== 认证 ====================
  auth: {
    login: (email, password) => 
      ipcRenderer.invoke('auth:login', { email, password }),
    
    register: (name, email, password) => 
      ipcRenderer.invoke('auth:register', { name, email, password }),
    
    logout: () => 
      ipcRenderer.invoke('auth:logout'),
  },

  // ==================== 对话管理 ====================
  conversation: {
    list: () => 
      ipcRenderer.invoke('conversation:list'),
    
    create: (title) => 
      ipcRenderer.invoke('conversation:create', { title }),
    
    delete: (conversationId) => 
      ipcRenderer.invoke('conversation:delete', { conversationId }),
  },

  // ==================== 消息处理 ====================
  message: {
    send: (conversationId, content, model) => 
      ipcRenderer.invoke('message:send', { conversationId, content, model }),
    
    stream: (conversationId, content, model) => 
      ipcRenderer.invoke('message:stream', { conversationId, content, model }),
    
    // 监听流式响应
    onStreamChunk: (callback) => {
      ipcRenderer.on('message:stream:chunk', (event, chunk) => callback(chunk));
    },
    
    onStreamComplete: (callback) => {
      ipcRenderer.on('message:stream:complete', (event, message) => callback(message));
    },
    
    // 移除监听器
    removeStreamListeners: () => {
      ipcRenderer.removeAllListeners('message:stream:chunk');
      ipcRenderer.removeAllListeners('message:stream:complete');
    },
  },

  // ==================== 模型管理 ====================
  model: {
    list: () => 
      ipcRenderer.invoke('model:list'),
  },

  // ==================== 文件操作 ====================
  file: {
    upload: (file) => 
      ipcRenderer.invoke('file:upload', { file }),
    
    select: () => 
      ipcRenderer.invoke('file:select'),
  },

  // ==================== 记忆系统 (统一 API) ====================
  // 🔧 修复: 合并 memory 和 memory2 API，统一接口
  memory: {
    // 基础存储功能
    search: (query, limit = 10) => 
      ipcRenderer.invoke('memory:search', { query, limit }),
    
    save: (key, value) => 
      ipcRenderer.invoke('memory:save', { key, value }),
    
    get: (key) => 
      ipcRenderer.invoke('memory:get', { key }),
    
    // 高级记忆系统
    store: (content, context) =>
      ipcRenderer.invoke('memory:store', content, context),
    
    retrieve: (query, context) =>
      ipcRenderer.invoke('memory:retrieve', query, context),
    
    suggest: (topic, userId) =>
      ipcRenderer.invoke('memory:suggest', topic, userId),
    
    timeTravel: (entity, daysAgo, userId) =>
      ipcRenderer.invoke('memory:timeTravel', entity, daysAgo, userId),
    
    // RAG 增强
    enhanceWithRAG: (query, projectId, customInstructions) =>
      ipcRenderer.invoke('rag:enhance', query, projectId, customInstructions),
  },

  // ==================== 系统操作 ====================
  system: {
    openExternal: (url) => 
      ipcRenderer.invoke('system:openExternal', { url }),
  },

  // ==================== 应用信息 ====================
  app: {
    getVersion: () => 
      ipcRenderer.invoke('app:getVersion'),
    
    getPath: (name) => 
      ipcRenderer.invoke('app:getPath', name),
  },

  // ==================== 🆕 Projects 项目系统 ====================
  projects: {
    list: (userId) =>
      ipcRenderer.invoke('project:list', userId),
    
    get: (id) =>
      ipcRenderer.invoke('project:get', id),
    
    create: (data, userId) =>
      ipcRenderer.invoke('project:create', data, userId),
    
    update: (id, data) =>
      ipcRenderer.invoke('project:update', id, data),
    
    delete: (id) =>
      ipcRenderer.invoke('project:delete', id),
    
    documents: {
      upload: (projectId, file) =>
        ipcRenderer.invoke('document:upload', projectId, file),
      
      list: (projectId) =>
        ipcRenderer.invoke('document:list', projectId),
      
      search: (projectId, query) =>
        ipcRenderer.invoke('document:search', projectId, query),
      
      delete: (documentId) =>
        ipcRenderer.invoke('document:delete', documentId),
    },
  },


  // ==================== 🆕 Teams 团队协作 ====================
  teams: {
    create: (data, userId) =>
      ipcRenderer.invoke('teams:create', data, userId),
    
    list: (userId) =>
      ipcRenderer.invoke('teams:list', userId),
    
    get: (id) =>
      ipcRenderer.invoke('teams:get', id),
    
    update: (id, data, userId) =>
      ipcRenderer.invoke('teams:update', id, data, userId),
    
    delete: (id, userId) =>
      ipcRenderer.invoke('teams:delete', id, userId),
    
    stats: (teamId) =>
      ipcRenderer.invoke('teams:stats', teamId),
    
    members: {
      list: (teamId) =>
        ipcRenderer.invoke('teams:members:list', teamId),
      
      invite: (teamId, email, role, message, invitedBy) =>
        ipcRenderer.invoke('teams:members:invite', teamId, email, role, message, invitedBy),
      
      updateRole: (teamId, userId, role, requesterId) =>
        ipcRenderer.invoke('teams:members:updateRole', teamId, userId, role, requesterId),
      
      remove: (teamId, userId, requesterId) =>
        ipcRenderer.invoke('teams:members:remove', teamId, userId, requesterId),
    },
    
    invitations: {
      accept: (token, userId) =>
        ipcRenderer.invoke('teams:invitations:accept', token, userId),
      
      list: (teamId, status) =>
        ipcRenderer.invoke('teams:invitations:list', teamId, status),
    },
    
    sharing: {
      share: (data) =>
        ipcRenderer.invoke('teams:sharing:share', data),
      
      unshare: (resourceType, resourceId, teamId, userId) =>
        ipcRenderer.invoke('teams:sharing:unshare', resourceType, resourceId, teamId, userId),
      
      list: (teamId, resourceType) =>
        ipcRenderer.invoke('teams:sharing:list', teamId, resourceType),
    },
    
    activities: {
      list: (teamId, options) =>
        ipcRenderer.invoke('teams:activities:list', teamId, options),
    },
  },

  // ==================== 事件监听 ====================
  /**
   * 通用事件监听器
   * @param {string} channel - 事件频道
   * @param {function} callback - 回调函数
   * @returns {function} 返回清理函数
   */
  on: (channel, callback) => {
    const listener = (event, ...args) => callback(...args);
    ipcRenderer.on(channel, listener);
    
    // 返回清理函数
    return () => {
      ipcRenderer.removeListener(channel, listener);
    };
  },

  /**
   * 监听一次性事件
   * @param {string} channel - 事件频道
   * @param {function} callback - 回调函数
   */
  once: (channel, callback) => {
    ipcRenderer.once(channel, (event, ...args) => callback(...args));
  },

  /**
   * 向主进程发送事件
   * @param {string} channel - 事件频道
   * @param {any} data - 数据
   */
  send: (channel, data) => {
    ipcRenderer.send(channel, data);
  },
});

console.log('✅ Preload script loaded - electronAPI exposed (with Projects + Memory + Teams)');

