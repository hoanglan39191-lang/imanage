/**
 * App 根组件
 * iManage Chat v2.0 - 集成 Teams 功能
 */

import { useEffect } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Loading from './components/Loading';
import Layout from './components/Layout';
import { ToastContainer } from './components/Toast';
import { useChatStore } from './store/chatStore';
import { useTeamStore } from './features/teams/store/teamStore';
import { useToast } from './hooks/useToast';
import { useGlobalShortcuts } from './hooks/useKeyboard';

function App() {
  const { setModels, isLoading, setLoading } = useChatStore();
  const { setTeams } = useTeamStore();
  const toast = useToast();

  // 注册全局快捷键
  useGlobalShortcuts();

  // 初始化：加载模型列表和团队
  useEffect(() => {
    initializeApp();
  }, []);

  /**
   * 初始化应用
   */
  const initializeApp = async () => {
    try {
      setLoading(true);
      
      // 并行加载模型和团队
      const [modelsRes, teamsRes] = await Promise.all([
        window.electronAPI.model.list(),
        window.electronAPI.teams.list('default-user-id'), // TODO: 使用实际的用户ID
      ]);
      
      // 加载模型
      if (modelsRes.success && modelsRes.data) {
        setModels(modelsRes.data);
        console.log('✅ 模型列表加载成功:', modelsRes.data.length);
      }
      
      // 🆕 加载团队
      if (teamsRes.success && teamsRes.data) {
        setTeams(teamsRes.data);
        console.log('✅ 团队列表加载成功:', teamsRes.data.length);
        toast.success(`应用初始化完成 - ${modelsRes.data?.length || 0} 个模型, ${teamsRes.data.length} 个团队`);
      } else {
        toast.success(`应用初始化完成`);
      }
    } catch (error) {
      console.error('❌ 初始化异常:', error);
      toast.error('初始化失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="app" style={{ width: '100%', height: '100%' }}>
        {isLoading ? (
          <Loading fullscreen message="初始化 iManage Chat..." />
        ) : (
          <Layout />
        )}
        
        {/* Toast 通知容器 */}
        <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      </div>
    </ErrorBoundary>
  );
}

export default App;
