const axios = require('axios');

/**
 * LibreChat API 客户端
 * 
 * 负责与 LibreChat 服务器的所有 HTTP 通信
 */
class APIClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
    this.token = null;
    
    // 创建 axios 实例
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 请求拦截器 - 自动添加 token
    this.client.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // 响应拦截器 - 统一错误处理
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token 过期，清除并要求重新登录
          this.token = null;
        }
        return Promise.reject(error);
      }
    );
  }

  // ==================== 认证相关 ====================

  /**
   * 用户登录
   */
  async login(email, password) {
    try {
      const response = await this.client.post('/auth/login', {
        email,
        password,
      });
      
      this.token = response.data.token;
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 用户注册
   */
  async register(name, email, password) {
    try {
      const response = await this.client.post('/auth/register', {
        name,
        email,
        password,
      });
      
      this.token = response.data.token;
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 登出
   */
  async logout() {
    try {
      await this.client.post('/auth/logout');
      this.token = null;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser() {
    try {
      const response = await this.client.get('/auth/user');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== 对话管理 ====================

  /**
   * 获取对话列表
   */
  async getConversations() {
    try {
      const response = await this.client.get('/api/convos');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 创建新对话
   */
  async createConversation(title = '新对话') {
    try {
      const response = await this.client.post('/api/convos', {
        title,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 获取单个对话详情
   */
  async getConversation(conversationId) {
    try {
      const response = await this.client.get(`/api/convos/${conversationId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 删除对话
   */
  async deleteConversation(conversationId) {
    try {
      await this.client.delete(`/api/convos/${conversationId}`);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 更新对话标题
   */
  async updateConversation(conversationId, title) {
    try {
      const response = await this.client.patch(`/api/convos/${conversationId}`, {
        title,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== 消息处理 ====================

  /**
   * 发送消息
   */
  async sendMessage(conversationId, content, model = null) {
    try {
      const response = await this.client.post('/api/ask', {
        conversationId,
        message: content,
        model: model || undefined,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 获取消息历史
   */
  async getMessages(conversationId) {
    try {
      const response = await this.client.get(`/api/messages/${conversationId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 删除消息
   */
  async deleteMessage(messageId) {
    try {
      await this.client.delete(`/api/messages/${messageId}`);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== 模型管理 ====================

  /**
   * 获取可用模型列表
   */
  async getModels() {
    try {
      // 尝试多个可能的端点
      const endpoints = ['/api/models', '/api/endpoints', '/models'];
      
      for (const endpoint of endpoints) {
        try {
          const response = await this.client.get(endpoint);
          
          // 规范化响应数据
          let models = response.data;
          
          if (Array.isArray(models)) {
            return models.map(model => this.normalizeModel(model));
          } else if (models.data && Array.isArray(models.data)) {
            return models.data.map(model => this.normalizeModel(model));
          }
        } catch (err) {
          // 继续尝试下一个端点
          continue;
        }
      }
      
      // 如果所有端点都失败，返回默认模型列表
      return this.getDefaultModels();
    } catch (error) {
      console.error('Failed to get models:', error);
      return this.getDefaultModels();
    }
  }

  /**
   * 规范化模型数据
   */
  normalizeModel(model) {
    return {
      id: model.id || model.model || model.name,
      name: model.name || model.id || model.model,
      provider: model.provider || this.extractProvider(model.id),
      description: model.description || '',
    };
  }

  /**
   * 从模型 ID 提取 provider
   */
  extractProvider(modelId) {
    if (modelId.includes('claude')) return 'Anthropic';
    if (modelId.includes('gpt')) return 'OpenAI';
    if (modelId.includes('nova')) return 'Amazon';
    if (modelId.includes('llama')) return 'Meta';
    return 'Other';
  }

  /**
   * 获取默认模型列表
   */
  getDefaultModels() {
    return [
      {
        id: 'claude-sonnet-4',
        name: 'Claude Sonnet 4',
        provider: 'Anthropic',
        description: 'Most intelligent model',
      },
      {
        id: 'claude-3.5-sonnet',
        name: 'Claude 3.5 Sonnet',
        provider: 'Anthropic',
        description: 'Fast and capable',
      },
      {
        id: 'gpt-4',
        name: 'GPT-4',
        provider: 'OpenAI',
        description: 'OpenAI most capable model',
      },
    ];
  }

  // ==================== 文件操作 ====================

  /**
   * 上传文件
   */
  async uploadFile(file) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await this.client.post('/api/files', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 获取文件
   */
  async getFile(fileId) {
    try {
      const response = await this.client.get(`/api/files/${fileId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== 工具方法 ====================

  /**
   * 统一错误处理
   */
  handleError(error) {
    if (error.response) {
      // 服务器返回错误响应
      const message = error.response.data?.message || 
                     error.response.data?.error || 
                     error.response.statusText;
      return new Error(message);
    } else if (error.request) {
      // 请求已发送但没有收到响应
      return new Error('无法连接到服务器，请检查网络连接');
    } else {
      // 其他错误
      return new Error(error.message || '未知错误');
    }
  }

  /**
   * 设置 token
   */
  setToken(token) {
    this.token = token;
  }

  /**
   * 获取 token
   */
  getToken() {
    return this.token;
  }

  /**
   * 清除 token
   */
  clearToken() {
    this.token = null;
  }
}

module.exports = APIClient;

