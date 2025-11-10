# 🔄 模块集成指南

## 如何将3个模块整合到主项目

---

## 📊 集成时间表

### Week 2 Mon-Tue: 自测和 API 对接
- 每个模块自测通过
- 确认接口兼容性
- 编写集成测试

### Week 3 Mon-Tue: 合并代码
- 运行集成脚本
- 解决冲突
- 统一测试

### Week 3 Wed-Thu: 优化和测试
- 性能优化
- E2E 测试
- Bug 修复

### Week 3 Fri: 发布
- 最终测试
- 构建应用
- 发布 v2.0

---

## 🔄 集成步骤

### Step 1: 准备阶段

#### 检查清单
- [ ] Module 1 完成度 100%
- [ ] Module 2 完成度 100%
- [ ] Module 3 完成度 100%
- [ ] 所有测试通过
- [ ] API 接口文档完整

#### 备份主项目
```bash
cd "/Users/yalinwang/Desktop/claude新工作盤/Claude_Code客戶端/独立LibreChat客户端"

# 创建备份
cp -r src src.backup.$(date +%Y%m%d)
cp -r electron electron.backup.$(date +%Y%m%d)

# Git 提交当前状态
git add .
git commit -m "backup before integration"
git tag v1.1.0-final
```

---

### Step 2: 合并文件

#### 目标结构
```
src/
├── features/                   # 🆕 新增功能模块
│   ├── projects/              # from Module 1
│   │   ├── components/
│   │   ├── services/
│   │   ├── models/
│   │   └── store/
│   ├── memory/                # from Module 1
│   │   ├── services/
│   │   ├── components/
│   │   └── utils/
│   ├── teams/                 # from Module 2
│   │   ├── components/
│   │   ├── services/
│   │   └── store/
│   └── enhancement/           # from Module 3
│       ├── components/
│       ├── features/
│       └── styles/
├── components/                 # 现有通用组件
├── store/                      # 合并所有 stores
├── types/                      # 合并所有 types
└── utils/                      # 合并所有 utils
```

#### 合并脚本
```bash
#!/bin/bash
# modules/merge-modules.sh

echo "🔄 开始合并模块..."

# 1. 合并 Module 1
cp -r modules/01-projects-memory/services/* src/features/projects/services/
cp -r modules/01-projects-memory/components/* src/features/projects/components/
cp -r modules/01-projects-memory/models/* src/features/projects/models/
cp -r modules/01-projects-memory/store/* src/features/projects/store/

# Memory 部分
cp -r modules/01-projects-memory/services/*Memory* src/features/memory/services/
cp -r modules/01-projects-memory/utils/* src/features/memory/utils/

# 2. 合并 Module 2
cp -r modules/02-teams/services/* src/features/teams/services/
cp -r modules/02-teams/components/* src/features/teams/components/
cp -r modules/02-teams/models/* src/features/teams/models/
cp -r modules/02-teams/store/* src/features/teams/store/

# 3. 合并 Module 3
cp -r modules/03-ui-enhancement/components/* src/features/enhancement/components/
cp -r modules/03-ui-enhancement/features/* src/features/enhancement/features/
cp -r modules/03-ui-enhancement/styles/* src/features/enhancement/styles/

echo "✅ 模块合并完成"
```

---

### Step 3: 更新主文件

#### 1. 更新 App.tsx
```typescript
// src/App.tsx

import { useEffect } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Loading from './components/Loading';
import Layout from './components/Layout';
import { ToastContainer } from './components/Toast';

// 🆕 新增导入
import GlobalShortcuts from './features/enhancement/components/GlobalShortcuts';
import CommandPalette from './features/enhancement/components/CommandPalette';
import TrayMenu from './features/enhancement/components/TrayMenu';

// 🆕 新增 Store
import { useChatStore } from './store/chatStore';
import { useProjectStore } from './features/projects/store/projectMemoryStore';
import { useTeamStore } from './features/teams/store/teamStore';

function App() {
  const { setModels, isLoading, setLoading } = useChatStore();
  const { loadProjects } = useProjectStore();
  const { loadTeams } = useTeamStore();
  const toast = useToast();

  // 初始化
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadModels(),
        loadProjects(),      // 🆕
        loadTeams(),         // 🆕
      ]);
      toast.success('初始化完成');
    } catch (error) {
      toast.error('初始化失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      {/* 🆕 全局组件 */}
      <GlobalShortcuts />
      <CommandPalette />
      <TrayMenu />
      
      <div className="app" style={{ width: '100%', height: '100%' }}>
        {isLoading ? (
          <Loading fullscreen message="初始化应用中..." />
        ) : (
          <Layout />
        )}
        
        <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      </div>
    </ErrorBoundary>
  );
}

export default App;
```

#### 2. 更新 Layout.tsx
```typescript
// src/components/Layout.tsx

import { useState } from 'react';
import { useChatStore } from '../store/chatStore';
import { useProjectStore } from '../features/projects/store/projectMemoryStore';

import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import ProjectList from '../features/projects/components/ProjectList';  // 🆕
import TeamPanel from '../features/teams/components/TeamPanel';        // 🆕

export default function Layout() {
  const { isSidebarOpen, currentConversationId } = useChatStore();
  const { currentProject } = useProjectStore();
  const [activeView, setActiveView] = useState<'chat' | 'projects' | 'teams'>('chat');

  return (
    <div className="layout" style={styles.container}>
      {/* 左侧：导航栏 */}
      <nav style={styles.nav}>
        <button onClick={() => setActiveView('chat')}>💬 对话</button>
        <button onClick={() => setActiveView('projects')}>📁 项目</button>  {/* 🆕 */}
        <button onClick={() => setActiveView('teams')}>👥 团队</button>     {/* 🆕 */}
      </nav>
      
      {/* 中间：侧边栏 */}
      {isSidebarOpen && (
        activeView === 'chat' ? <Sidebar isOpen={true} /> :
        activeView === 'projects' ? <ProjectList /> :              {/* 🆕 */}
        activeView === 'teams' ? <TeamPanel /> :                   {/* 🆕 */}
        null
      )}
      
      {/* 右侧：主区域 */}
      <div className="main-area" style={styles.mainArea}>
        <ChatArea conversationId={currentConversationId} />
      </div>
    </div>
  );
}
```

#### 3. 更新 electron/main.js
```javascript
// electron/main.js

// 🆕 导入新服务
const ProjectService = require('../src/features/projects/services/ProjectService');
const TeamService = require('../src/features/teams/services/TeamService');
const MemoryOrchestrator = require('../src/features/memory/services/MemoryOrchestrator');

// 🆕 初始化新服务
let projectService = null;
let teamService = null;
let memoryOrchestrator = null;

function initializeServices() {
  // 现有服务...
  
  // 🆕 新增服务
  projectService = new ProjectService(dbPath);
  teamService = new TeamService(dbPath);
  memoryOrchestrator = new MemoryOrchestrator(dbPath);
}

// 🆕 新增 IPC 处理
ipcMain.handle('projects:create', async (event, data) => {
  return await projectService.createProject(data);
});

ipcMain.handle('projects:list', async (event, userId) => {
  return await projectService.getProjects(userId);
});

// ... 更多 IPC 处理
```

---

### Step 4: 测试集成

#### 集成测试脚本
```typescript
// tests/integration/full-flow.test.ts

describe('完整流程测试', () => {
  test('创建项目 → 上传文档 → RAG 对话', async () => {
    // 1. 创建项目
    const project = await window.electronAPI.projects.create({
      name: 'Test Project',
      customInstructions: {
        systemPrompt: 'You are a helpful assistant'
      }
    });
    
    // 2. 上传文档
    const doc = await window.electronAPI.documents.upload(
      project.id,
      new File(['Test content'], 'test.md')
    );
    
    // 3. 发送消息（应该使用 RAG）
    const response = await window.electronAPI.message.send(
      conversationId,
      'What did I upload?',
      { projectId: project.id }
    );
    
    // 4. 验证 RAG 工作
    expect(response.metadata.usedRAG).toBe(true);
    expect(response.metadata.sourceDocuments).toContain(doc.id);
  });
  
  test('创建团队 → 共享项目 → 协作', async () => {
    // 测试团队功能
  });
});
```

---

## 🐛 常见集成问题

### 问题 1: 类型冲突
```typescript
// 解决方案：统一类型定义
// src/types/unified.ts
export * from '../features/projects/types';
export * from '../features/teams/types';
export * from '../features/memory/types';
```

### 问题 2: Store 冲突
```typescript
// 解决方案：使用 combine
import { create } from 'zustand';
import { projectMemorySlice } from '../features/projects/store/projectMemoryStore';
import { teamSlice } from '../features/teams/store/teamStore';

export const useAppStore = create((set, get) => ({
  ...projectMemorySlice(set, get),
  ...teamSlice(set, get),
}));
```

### 问题 3: 样式冲突
```css
/* 解决方案：使用命名空间 */
.project-list { /* Module 1 */ }
.team-list { /* Module 2 */ }
.command-palette { /* Module 3 */ }
```

---

## 📊 集成后的项目结构

```
iManage Chat v2.0/
├── electron/
│   ├── main.js                     # 更新：新增 IPC 处理
│   ├── preload.js                  # 更新：新增 API 暴露
│   └── services/                   # 现有服务
├── src/
│   ├── features/                   # 🆕 功能模块
│   │   ├── projects/
│   │   ├── memory/
│   │   ├── teams/
│   │   └── enhancement/
│   ├── components/                 # 现有通用组件
│   ├── store/                      # 合并后的 store
│   ├── types/                      # 合并后的 types
│   ├── utils/                      # 合并后的 utils
│   ├── App.tsx                     # 更新：集成新功能
│   └── main.tsx                    # 保持不变
├── modules/                        # 保留作为历史记录
│   ├── 01-projects-memory/
│   ├── 02-teams/
│   └── 03-ui-enhancement/
└── tests/
    └── integration/                # 🆕 集成测试
```

---

## 🎯 验收标准

### 功能整合
- [ ] Projects 在主应用中可用
- [ ] Teams 在主应用中可用
- [ ] 所有 UI 增强功能可用
- [ ] 记忆系统工作正常

### 性能
- [ ] 启动时间 < 3秒
- [ ] 内存占用 < 500MB
- [ ] 响应延迟 < 200ms

### 测试
- [ ] 所有单元测试通过
- [ ] 集成测试通过
- [ ] E2E 测试通过

---

## 🚀 发布 v2.0

### 发布流程
```bash
# 1. 最终测试
npm run test:all

# 2. 更新版本号
npm version 2.0.0

# 3. 构建应用
npm run build:mac
npm run build:win
npm run build:linux

# 4. Git 标签
git tag v2.0.0
git push --tags

# 5. 发布说明
# 编写 RELEASE_NOTES.md
```

---

**准备好集成了吗？** 🎉

