const { io } = require('socket.io-client');
const EventEmitter = require('events');

/**
 * WebSocket 客户端
 * 
 * 负责与 LibreChat 服务器的实时通信
 * 支持流式响应
 */
class WebSocketClient extends EventEmitter {
  constructor(wsURL) {
    super();
    this.wsURL = wsURL;
    this.socket = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  /**
   * 连接到 WebSocket 服务器
   */
  connect(token = null) {
    const options = {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: this.maxReconnectAttempts,
    };

    if (token) {
      options.auth = { token };
    }

    this.socket = io(this.wsURL, options);

    // 连接成功
    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected');
      this.connected = true;
      this.reconnectAttempts = 0;
      this.emit('connected');
    });

    // 连接断开
    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
      this.connected = false;
      this.emit('disconnected', reason);
    });

    // 重连尝试
    this.socket.on('reconnect_attempt', () => {
      this.reconnectAttempts++;
      console.log(`🔄 Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      this.emit('reconnecting', this.reconnectAttempts);
    });

    // 连接错误
    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.emit('error', error);
    });

    // 监听流式消息
    this.socket.on('stream:chunk', (chunk) => {
      this.emit('stream:chunk', chunk);
    });

    this.socket.on('stream:complete', (message) => {
      this.emit('stream:complete', message);
    });

    this.socket.on('stream:error', (error) => {
      this.emit('stream:error', error);
    });

    // 监听普通消息
    this.socket.on('message', (message) => {
      this.emit('message', message);
    });

    // 监听状态更新
    this.socket.on('status', (status) => {
      this.emit('status', status);
    });
  }

  /**
   * 断开连接
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      console.log('WebSocket disconnected manually');
    }
  }

  /**
   * 发送流式消息
   */
  async sendStreamMessage(conversationId, content, model = null) {
    if (!this.connected || !this.socket) {
      throw new Error('WebSocket not connected');
    }

    return new Promise((resolve, reject) => {
      this.socket.emit('stream:message', {
        conversationId,
        content,
        model,
      }, (response) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(new Error(response.error || 'Stream message failed'));
        }
      });
    });
  }

  /**
   * 发送普通消息
   */
  async sendMessage(event, data) {
    if (!this.connected || !this.socket) {
      throw new Error('WebSocket not connected');
    }

    return new Promise((resolve, reject) => {
      this.socket.emit(event, data, (response) => {
        if (response?.success !== false) {
          resolve(response);
        } else {
          reject(new Error(response.error || 'Message send failed'));
        }
      });
    });
  }

  /**
   * 检查连接状态
   */
  isConnected() {
    return this.connected && this.socket?.connected;
  }

  /**
   * 设置认证 token
   */
  setAuth(token) {
    if (this.socket) {
      this.socket.auth = { token };
    }
  }
}

module.exports = WebSocketClient;

