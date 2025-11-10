/**
 * Sidebar 侧边栏组件
 * 
 * Eva 奢侈品级设计 - 对话列表 + 新建对话
 */

import { useEffect } from 'react';
import { useChatStore } from '../store/chatStore';
import { formatRelativeTime, truncateText } from '../utils/helpers';
import { DEFAULT_CONVERSATION_TITLE } from '../utils/constants';
import type { SidebarProps, Conversation } from '../types';

export default function Sidebar({ isOpen }: SidebarProps) {
  const {
    conversations,
    currentConversationId,
    setConversations,
    setCurrentConversationId,
    addConversation,
    removeConversation,
    toggleSidebar,
  } = useChatStore();

  // 加载对话列表
  useEffect(() => {
    loadConversations();
  }, []);

  /**
   * 加载对话列表
   */
  const loadConversations = async () => {
    try {
      const response = await window.electronAPI.conversation.list();
      if (response.success && response.data) {
        setConversations(response.data);
      }
    } catch (error) {
      console.error('❌ 加载对话列表失败:', error);
    }
  };

  /**
   * 创建新对话
   */
  const handleCreateConversation = async () => {
    try {
      const title = DEFAULT_CONVERSATION_TITLE;
      const response = await window.electronAPI.conversation.create(title);
      
      if (response.success && response.data) {
        addConversation(response.data);
      }
    } catch (error) {
      console.error('❌ 创建对话失败:', error);
    }
  };

  /**
   * 删除对话
   */
  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('确定要删除这个对话吗？')) return;
    
    try {
      const response = await window.electronAPI.conversation.delete(id);
      if (response.success) {
        removeConversation(id);
      }
    } catch (error) {
      console.error('❌ 删除对话失败:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <aside className="sidebar glass" style={styles.sidebar}>
      {/* 顶部：Logo + 关闭按钮 */}
      <div style={styles.header}>
        <h1 style={styles.logo}>iManage</h1>
        <button 
          onClick={toggleSidebar}
          style={styles.toggleBtn}
          title="收起侧边栏"
        >
          ←
        </button>
      </div>

      {/* 新建对话按钮 */}
      <button
        onClick={handleCreateConversation}
        className="btn-primary"
        style={styles.newChatBtn}
      >
        + 新对话
      </button>

      {/* 对话列表 */}
      <div style={styles.conversationList}>
        {conversations.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>暂无对话</p>
            <p style={styles.emptyHint}>点击「新对话」开始</p>
          </div>
        ) : (
          conversations.map(conv => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === currentConversationId}
              onClick={() => setCurrentConversationId(conv.id)}
              onDelete={(e) => handleDeleteConversation(conv.id, e)}
            />
          ))
        )}
      </div>

      {/* 底部：版本信息 */}
      <div style={styles.footer}>
        <p style={styles.version}>v2.0.0</p>
        <p style={styles.credit}>iManage Chat</p>
      </div>
    </aside>
  );
}

/**
 * 对话项组件
 */
interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}

function ConversationItem({ conversation, isActive, onClick, onDelete }: ConversationItemProps) {
  return (
    <div
      onClick={onClick}
      style={{
        ...styles.conversationItem,
        ...(isActive ? styles.conversationItemActive : {}),
      }}
      className="conversation-item"
    >
      <div style={styles.conversationContent}>
        <h4 style={styles.conversationTitle}>
          {truncateText(conversation.title, 30)}
        </h4>
        <p style={styles.conversationMeta}>
          {formatRelativeTime(conversation.updatedAt)}
        </p>
      </div>
      
      <button
        onClick={onDelete}
        style={styles.deleteBtn}
        title="删除对话"
      >
        🗑️
      </button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    width: '280px',
    background: 'var(--bg-secondary)',
    borderRight: '1px solid var(--border-subtle)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    zIndex: 100,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  logo: {
    fontSize: '1.44rem',
    fontFamily: 'Didot, Georgia, serif',
    color: 'var(--accent-gold)',
    letterSpacing: '0.1em',
    margin: 0,
  },
  toggleBtn: {
    background: 'transparent',
    border: '1px solid var(--border-subtle)',
    color: 'var(--text-secondary)',
    width: '32px',
    height: '32px',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
    fontSize: '16px',
  },
  newChatBtn: {
    width: '100%',
    marginBottom: '16px',
    fontSize: '0.833rem',
    padding: '12px 24px',
  },
  conversationList: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '32px 16px',
  },
  emptyText: {
    color: 'var(--text-secondary)',
    fontSize: '0.833rem',
    marginBottom: '8px',
  },
  emptyHint: {
    color: 'var(--text-tertiary)',
    fontSize: '0.694rem',
  },
  conversationItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    marginBottom: '8px',
    borderRadius: '4px',
    border: '1px solid var(--border-subtle)',
    background: 'transparent',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  conversationItemActive: {
    background: 'var(--bg-tertiary)',
    borderColor: 'var(--border-accent)',
  },
  conversationContent: {
    flex: 1,
    minWidth: 0,
  },
  conversationTitle: {
    fontSize: '0.833rem',
    color: 'var(--text-primary)',
    marginBottom: '4px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  conversationMeta: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
  },
  deleteBtn: {
    background: 'transparent',
    border: 'none',
    fontSize: '16px',
    cursor: 'pointer',
    opacity: 0.5,
    transition: 'opacity 0.4s var(--transition-elegant)',
    padding: '4px',
  },
  footer: {
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid var(--border-subtle)',
    textAlign: 'center',
  },
  version: {
    fontSize: '0.694rem',
    color: 'var(--text-tertiary)',
    marginBottom: '4px',
  },
  credit: {
    fontSize: '0.694rem',
    color: 'var(--accent-gold)',
    fontFamily: 'Didot, Georgia, serif',
    letterSpacing: '0.05em',
  },
};

