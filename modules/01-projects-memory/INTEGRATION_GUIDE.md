# 🔌 集成指南 - Projects + Memory System

**更新日期**: 2025-11-10  
**适用版本**: Day 2  
**状态**: ✅ 可用

---

## 📖 概述

本指南将帮助您将 Projects + Memory 系统集成到现有的 LibreChat 客户端中。

---

## 🚀 快速开始

### Step 1: 安装依赖

```bash
cd modules/01-projects-memory
npm install
```

主要依赖：
- `zustand` - 状态管理
- `immer` - 不可变数据
- `better-sqlite3` - 数据库

### Step 2: 在 Electron 主进程中注册 IPC Handlers

编辑 `electron/main.js`:

```typescript
import { app } from 'electron';
import path from 'path';
import { ProjectService } from './modules/01-projects-memory/services/ProjectService';
import { registerProjectIPCHandlers } from './modules/01-projects-memory/electron/ipc-handlers';

// 初始化 ProjectService
const dbPath = path.join(app.getPath('userData'), 'projects.db');
const projectService = new ProjectService(dbPath);

// 注册 IPC handlers
registerProjectIPCHandlers(projectService);

// 应用退出时清理
app.on('will-quit', () => {
  projectService.close();
});
```

### Step 3: 在 Preload 脚本中暴露 API

编辑 `electron/preload.js`:

```typescript
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // ... 现有 API
  
  // 添加 Project API
  project: {
    list: (options) => ipcRenderer.invoke('project:list', options),
    get: (id) => ipcRenderer.invoke('project:get', id),
    listActive: (userId) => ipcRenderer.invoke('project:list-active', userId),
    listFavorites: (userId) => ipcRenderer.invoke('project:list-favorites', userId),
    search: (query, userId) => ipcRenderer.invoke('project:search', query, userId),
    create: (input, userId) => ipcRenderer.invoke('project:create', input, userId),
    update: (id, updates) => ipcRenderer.invoke('project:update', id, updates),
    delete: (id) => ipcRenderer.invoke('project:delete', id),
    deleteBatch: (ids) => ipcRenderer.invoke('project:delete-batch', ids),
    archive: (id) => ipcRenderer.invoke('project:archive', id),
    unarchive: (id) => ipcRenderer.invoke('project:unarchive', id),
    complete: (id) => ipcRenderer.invoke('project:complete', id),
    toggleFavorite: (id) => ipcRenderer.invoke('project:toggle-favorite', id),
    getStats: (id) => ipcRenderer.invoke('project:get-stats', id),
    getAllStats: (userId) => ipcRenderer.invoke('project:get-all-stats', userId),
  },
});
```

### Step 4: 在 React 应用中使用组件

编辑 `src/App.tsx`:

```typescript
import React, { useState } from 'react';
import { ProjectList, ProjectDetail } from './modules/01-projects-memory/components';
import type { Project } from './modules/01-projects-memory/types';

function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <div className="flex h-screen">
      {/* 侧边栏 - 项目列表 */}
      <div className="w-80 border-r border-gray-200 overflow-y-auto">
        <ProjectList
          selectedProjectId={selectedProject?.id}
          onProjectSelect={setSelectedProject}
          onCreateProject={() => {
            // 打开创建项目对话框
          }}
        />
      </div>

      {/* 主内容区 - 项目详情 */}
      <div className="flex-1 overflow-y-auto">
        {selectedProject ? (
          <ProjectDetail
            projectId={selectedProject.id}
            onClose={() => setSelectedProject(null)}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            选择一个项目查看详情
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
```

---

## 🎨 组件使用指南

### ProjectList 组件

完整的项目列表，包含搜索、筛选功能。

```typescript
import { ProjectList } from './modules/01-projects-memory/components';

<ProjectList
  userId="user-123"
  selectedProjectId="proj_xxx"
  onProjectSelect={(project) => console.log('Selected:', project)}
  onCreateProject={() => console.log('Create project')}
  showSearch={true}
  showFilters={true}
  showCreateButton={true}
/>
```

### ProjectCard 组件

单个项目卡片。

```typescript
import { ProjectCard } from './modules/01-projects-memory/components';

<ProjectCard
  project={project}
  selected={false}
  onClick={(p) => console.log('Clicked:', p)}
  onToggleFavorite={(p) => console.log('Toggle favorite:', p)}
  onEdit={(p) => console.log('Edit:', p)}
  onDelete={(p) => console.log('Delete:', p)}
  onArchive={(p) => console.log('Archive:', p)}
  showActions={true}
/>
```

### ProjectDetail 组件

项目详情页，包含编辑功能。

```typescript
import { ProjectDetail } from './modules/01-projects-memory/components';

<ProjectDetail
  projectId="proj_xxx"
  onClose={() => console.log('Closed')}
/>
```

### CustomInstructionsEditor 组件

自定义指令编辑器。

```typescript
import { CustomInstructionsEditor } from './modules/01-projects-memory/components';

<CustomInstructionsEditor
  value={instructions}
  onChange={(instructions) => console.log('Changed:', instructions)}
  readOnly={false}
  showPreview={true}
/>
```

---

## 🔧 使用 Store（Zustand）

### 直接使用 Store

```typescript
import { useProjectMemoryStore } from './modules/01-projects-memory/store/projectMemoryStore';

function MyComponent() {
  const projects = useProjectMemoryStore(state => state.projects);
  const fetchProjects = useProjectMemoryStore(state => state.fetchProjects);
  const loading = useProjectMemoryStore(state => state.loading);

  useEffect(() => {
    fetchProjects({ userId: 'user-123' });
  }, []);

  return (
    <div>
      {loading ? 'Loading...' : `${projects.length} projects`}
    </div>
  );
}
```

### 使用便捷 Hooks

```typescript
import {
  useProjects,
  useCurrentProject,
  useProjectActions,
} from './modules/01-projects-memory/store/projectMemoryStore';

function MyComponent() {
  // 项目列表
  const { projects, loading, fetchProjects } = useProjects();

  // 当前项目
  const { currentProject, selectProject, stats } = useCurrentProject();

  // 操作方法
  const {
    createProject,
    updateProject,
    deleteProject,
    archiveProject,
    toggleFavorite,
  } = useProjectActions();

  // 使用
  const handleCreate = async () => {
    const result = await createProject({
      name: 'New Project',
      description: 'Description',
    });
    if (result.success) {
      console.log('Created:', result.data);
    }
  };

  return <button onClick={handleCreate}>Create Project</button>;
}
```

---

## 🎯 在现有布局中集成

### 选项 1: 作为独立页面

在路由中添加项目页面：

```typescript
import { ProjectList, ProjectDetail } from './modules/01-projects-memory/components';

const routes = [
  {
    path: '/projects',
    component: ProjectsPage,
  },
  // ... 其他路由
];

function ProjectsPage() {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <div className="flex h-screen">
      <div className="w-1/3">
        <ProjectList onProjectSelect={setSelectedProject} />
      </div>
      <div className="w-2/3">
        <ProjectDetail projectId={selectedProject?.id} />
      </div>
    </div>
  );
}
```

### 选项 2: 集成到 Sidebar

在现有侧边栏中添加项目部分：

```typescript
import { useProjects } from './modules/01-projects-memory/store/projectMemoryStore';

function Sidebar() {
  const { projects, loading } = useProjects();

  return (
    <div className="sidebar">
      {/* 现有内容 */}
      
      {/* 项目部分 */}
      <div className="projects-section">
        <h3>我的项目</h3>
        {projects.map(project => (
          <div key={project.id} className="project-item">
            {project.icon} {project.name}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 选项 3: 模态对话框

作为模态对话框打开：

```typescript
import { ProjectList } from './modules/01-projects-memory/components';
import { Dialog } from '@headlessui/react'; // 或其他 UI 库

function App() {
  const [showProjects, setShowProjects] = useState(false);

  return (
    <>
      <button onClick={() => setShowProjects(true)}>
        打开项目
      </button>

      <Dialog open={showProjects} onClose={() => setShowProjects(false)}>
        <div className="modal-content">
          <ProjectList
            onProjectSelect={(project) => {
              // 处理项目选择
              setShowProjects(false);
            }}
          />
        </div>
      </Dialog>
    </>
  );
}
```

---

## 🎨 样式定制

所有组件使用 Tailwind CSS，您可以通过以下方式自定义：

### 修改主题色

在 `tailwind.config.js` 中设置：

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#4ECDC4', // 修改为您的主题色
      },
    },
  },
};
```

### 覆盖组件样式

```css
/* 在您的全局 CSS 中 */
.project-card {
  /* 自定义样式 */
}
```

---

## 🔐 类型安全

确保在 TypeScript 项目中声明全局类型：

创建 `src/types/electron.d.ts`:

```typescript
import type { ProjectElectronAPI } from './modules/01-projects-memory/electron/ipc-handlers';

declare global {
  interface Window {
    electronAPI: {
      project: ProjectElectronAPI;
      // ... 其他 API
    };
  }
}
```

---

## 🐛 常见问题

### Q: IPC 调用返回 undefined

**A:** 确保：
1. IPC handlers 已在主进程中注册
2. Preload 脚本正确配置
3. contextBridge 正确暴露 API

### Q: Store 状态不更新

**A:** 检查：
1. 是否正确调用了 action
2. IPC 调用是否返回成功
3. 使用 Zustand devtools 调试

### Q: 样式不生效

**A:** 确保：
1. Tailwind CSS 已配置
2. 组件路径包含在 Tailwind 的 `content` 中
3. 运行了 `npm run build:css`

---

## 📊 性能优化建议

1. **懒加载组件**
   ```typescript
   const ProjectList = lazy(() => import('./modules/01-projects-memory/components/ProjectList'));
   ```

2. **使用选择器优化渲染**
   ```typescript
   const projects = useProjectMemoryStore(
     state => state.projects,
     shallow // 浅比较
   );
   ```

3. **分页加载项目**
   ```typescript
   fetchProjects({
     pagination: { page: 1, pageSize: 20 }
   });
   ```

---

## 🚀 下一步

集成完成后，您可以：

1. **Day 3-4**: 添加文档上传和管理功能
2. **Day 5-6**: 实现记忆系统
3. **Day 7**: 集成 RAG 增强生成

---

## 📞 获取帮助

- 查看示例：`examples/basic-usage.ts`
- 阅读 API 文档：各组件内的 JSDoc 注释
- 查看测试：`tests/ProjectService.test.ts`

---

**集成完成后，请运行测试确保一切正常！** ✅

