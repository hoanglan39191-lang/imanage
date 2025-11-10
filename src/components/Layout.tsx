/**
 * Layout 主布局组件
 * 
 * Eva 奢侈品级设计 - 侧边栏 + 聊天区域 + 团队 + 项目
 */

import { useState } from 'react';
import { useChatStore } from '../store/chatStore';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import { TeamList } from '../features/teams/components';
import { ProjectList } from '../features/projects/components';
import { MemoryPanel } from '../features/memory/components';

type ViewType = 'chat' | 'teams' | 'projects' | 'memory';

export default function Layout() {
  const { isSidebarOpen, currentConversationId } = useChatStore();
  const [activeView, setActiveView] = useState<ViewType>('chat');

  return (
    <div className="layout" style={styles.container}>
      {/* 🆕 顶部导航栏 */}
      <nav style={styles.nav}>
        <button
          onClick={() => setActiveView('chat')}
          style={{
            ...styles.navBtn,
            ...(activeView === 'chat' ? styles.navBtnActive : {}),
          }}
        >
          💬 对话
        </button>
        <button
          onClick={() => setActiveView('projects')}
          style={{
            ...styles.navBtn,
            ...(activeView === 'projects' ? styles.navBtnActive : {}),
          }}
        >
          📁 项目
        </button>
        <button
          onClick={() => setActiveView('teams')}
          style={{
            ...styles.navBtn,
            ...(activeView === 'teams' ? styles.navBtnActive : {}),
          }}
        >
          👥 团队
        </button>
        <button
          onClick={() => setActiveView('memory')}
          style={{
            ...styles.navBtn,
            ...(activeView === 'memory' ? styles.navBtnActive : {}),
          }}
        >
          🧠 记忆
        </button>
      </nav>
      
      {/* 侧边栏(仅在对话视图显示) */}
      {activeView === 'chat' && <Sidebar isOpen={isSidebarOpen} />}
      
      {/* 主区域 */}
      <div 
        className="main-area" 
        style={{
          ...styles.mainArea,
          marginLeft: (activeView === 'chat' && isSidebarOpen) ? '280px' : '0',
          marginTop: '60px', // 为导航栏留出空间
        }}
      >
        {activeView === 'chat' ? (
          <ChatArea conversationId={currentConversationId} />
        ) : activeView === 'projects' ? (
          <ProjectList
            userId="default-user"
            showSearch={true}
            showFilters={true}
            showCreateButton={true}
            onCreateProject={() => {
              console.log('创建项目功能待实现');
              // TODO: 打开创建项目对话框
            }}
            onProjectSelect={(project) => {
              console.log('选中项目:', project.name);
              // TODO: 显示项目详情
            }}
          />
        ) : activeView === 'teams' ? (
          <TeamList />
        ) : activeView === 'memory' ? (
          <MemoryPanel />
        ) : null}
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
    overflow: 'hidden',
  },
  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '60px',
    display: 'flex',
    gap: '8px',
    padding: '12px 24px',
    background: 'var(--bg-secondary)',
    borderBottom: '1px solid var(--border-subtle)',
    zIndex: 100,
  },
  navBtn: {
    padding: '8px 24px',
    background: 'transparent',
    border: '1px solid var(--border-subtle)',
    borderRadius: '4px',
    color: 'var(--text-secondary)',
    fontSize: '0.833rem',
    cursor: 'pointer',
    transition: 'all 0.4s var(--transition-elegant)',
  },
  navBtnActive: {
    background: 'var(--accent-gold)',
    color: 'var(--bg-primary)',
    borderColor: 'var(--accent-gold)',
    fontWeight: 600,
  },
  mainArea: {
    flex: 1,
    height: 'calc(100% - 60px)',
    transition: 'margin-left 0.4s var(--transition-elegant)',
  },
};

