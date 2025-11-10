/**
 * ChatArea 聊天区域组件
 * 
 * Eva 奢侈品级设计 - 消息列表 + 输入框 + 模型选择
 */

import { useEffect } from 'react';
import { useChatStore } from '../store/chatStore';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import ModelSelector from './ModelSelector';
import { generateId } from '../utils/helpers';
import type { ChatAreaProps, Message } from '../types';

export default function ChatArea({ conversationId }: ChatAreaProps) {
  const {
    messages = [],
    selectedModel,
    models = [],
    streamingMessageId,
    setMessages,
    addMessage,
    updateMessage,
    setStreamingMessageId,
    toggleSidebar,
  } = useChatStore();

  // 加载对话消息
  useEffect(() => {
    if (conversationId) {
      loadMessages(conversationId);
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  // 设置流式响应监听器
  useEffect(() => {
    // 监听流式响应片段
    window.electronAPI.message.onStreamChunk((chunk) => {
      if (chunk.messageId === streamingMessageId) {
        updateMessage(chunk.messageId, chunk.content);
      }
    });

    // 监听流式响应完成
    window.electronAPI.message.onStreamComplete(() => {
      setStreamingMessageId(null);
    });

    // 清理监听器
    return () => {
      window.electronAPI.message.removeStreamListeners();
    };
  }, [streamingMessageId]);

  /**
   * 加载消息
   */
  const loadMessages = async (_convId: string) => {
    try {
      // TODO: 从 API 加载历史消息
      // 目前先清空消息列表
      setMessages([]);
    } catch (error) {
      console.error('❌ 加载消息失败:', error);
    }
  };

  /**
   * 发送消息
   */
  const handleSendMessage = async (content: string) => {
    if (!conversationId) {
      alert('请先选择或创建一个对话');
      return;
    }

    try {
      // 1. 添加用户消息
      const userMessage: Message = {
        id: generateId(),
        conversationId,
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
        model: selectedModel || undefined,
      };
      addMessage(userMessage);

      // 2. 创建助手消息占位符
      const assistantMessageId = generateId();
      const assistantMessage: Message = {
        id: assistantMessageId,
        conversationId,
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
        model: selectedModel || undefined,
      };
      addMessage(assistantMessage);

      // 3. 设置流式消息 ID
      setStreamingMessageId(assistantMessageId);

      // 4. 发送流式请求
      const response = await window.electronAPI.message.stream(
        conversationId,
        content,
        selectedModel || undefined
      );

      if (!response.success) {
        console.error('❌ 发送消息失败:', response.error);
        updateMessage(assistantMessageId, '抱歉，消息发送失败。请重试。');
        setStreamingMessageId(null);
      }
    } catch (error) {
      console.error('❌ 发送消息异常:', error);
      setStreamingMessageId(null);
    }
  };

  return (
    <div style={styles.container}>
      {/* 顶部栏：模型选择器 + 侧边栏切换 */}
      <div style={styles.topBar} className="glass">
        <button
          onClick={toggleSidebar}
          style={styles.menuBtn}
          title="展开侧边栏"
        >
          ☰
        </button>
        
        <ModelSelector
          models={models}
          selectedModel={selectedModel}
          onSelect={(modelId) => useChatStore.getState().setSelectedModel(modelId)}
        />
      </div>

      {/* 中间：消息列表 */}
      <div style={styles.messageArea}>
        {conversationId ? (
          <MessageList
            messages={messages}
            streamingMessageId={streamingMessageId}
          />
        ) : (
          <div style={styles.welcome}>
            <h2 style={styles.welcomeTitle}>欢迎使用 iManage Chat</h2>
            <p style={styles.welcomeSubtitle}>智能项目管理与团队协作</p>
            <p style={styles.welcomeHint}>请从左侧选择或创建一个对话开始</p>
          </div>
        )}
      </div>

      {/* 底部：输入框 */}
      <div style={styles.inputArea}>
        <MessageInput
          conversationId={conversationId}
          onSend={handleSendMessage}
          disabled={!conversationId || !!streamingMessageId}
        />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    height: '100%',
    background: 'var(--bg-primary)',
  },
  topBar: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px 24px',
    borderBottom: '1px solid var(--border-subtle)',
    gap: '16px',
  },
  menuBtn: {
    background: 'transparent',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-secondary)',
    width: '40px',
    height: '40px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '20px',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  messageArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
  },
  welcome: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
  },
  welcomeTitle: {
    fontSize: '2.074rem',
    color: 'var(--accent-gold)',
    marginBottom: '16px',
    fontFamily: 'Didot, Georgia, serif',
    letterSpacing: '0.1em',
  },
  welcomeSubtitle: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    marginBottom: '32px',
  },
  welcomeHint: {
    fontSize: '0.833rem',
    color: 'var(--text-tertiary)',
  },
  inputArea: {
    padding: '16px 24px 24px',
    borderTop: '1px solid var(--border-subtle)',
  },
};

