# 🚀 开始 Day 2: 自定义指令和 UI

**前置条件**: ✅ Day 1 已完成  
**预计时间**: 6-8 小时  
**目标**: 实现项目管理的 UI 和状态管理

---

## 📋 Day 2 任务清单

### 1️⃣ Services 增强 (1 小时)
- [ ] 在 ProjectService 中添加自定义指令方法
- [ ] 实现 `updateCustomInstructions()`
- [ ] 实现指令应用到对话的逻辑

### 2️⃣ 状态管理 (1.5 小时)
- [ ] 创建 `store/projectMemoryStore.ts`
- [ ] 定义项目状态
- [ ] 实现项目 Actions（CRUD）
- [ ] 集成 Electron IPC

### 3️⃣ UI 组件开发 (3 小时)
- [ ] 创建 `components/ProjectList.tsx`
- [ ] 创建 `components/ProjectCard.tsx`
- [ ] 创建 `components/ProjectDetail.tsx`
- [ ] 创建 `components/CustomInstructionsEditor.tsx`

### 4️⃣ 样式设计 (1 小时)
- [ ] 为项目组件添加 Tailwind CSS 样式
- [ ] 遵循 Eva 设计系统
- [ ] 响应式布局

### 5️⃣ 集成测试 (0.5 小时)
- [ ] 测试 UI 与状态管理的集成
- [ ] 测试 IPC 通信

---

## 🗂️ 需要创建的文件

```
modules/01-projects-memory/
├── store/
│   └── projectMemoryStore.ts          ⏳ 新建
├── components/
│   ├── ProjectList.tsx                ⏳ 新建
│   ├── ProjectCard.tsx                ⏳ 新建
│   ├── ProjectDetail.tsx              ⏳ 新建
│   └── CustomInstructionsEditor.tsx   ⏳ 新建
└── electron/
    └── ipc-handlers.ts                ⏳ 新建
```

---

## 📖 技术栈

### 前端框架
- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式

### 状态管理
- **Zustand** - 轻量级状态管理
- **Immer** - 不可变数据

### IPC 通信
- **Electron IPC** - 主进程/渲染进程通信

---

## 🎨 设计参考

### Eva 设计系统配色
```typescript
const colors = {
  primary: '#4ECDC4',    // 青色
  secondary: '#45B7D1',  // 蓝色
  success: '#96CEB4',    // 绿色
  warning: '#FFEAA7',    // 黄色
  danger: '#FF6B6B',     // 红色
  gold: '#D4AF37',       // 金色
  dark: '#2C3E50',       // 深色
  light: '#ECF0F1',      // 浅色
};
```

### 组件样式规范
- 卡片使用圆角 `rounded-lg`
- 阴影使用 `shadow-sm` 或 `shadow-md`
- 悬停效果 `hover:shadow-lg transition-shadow`
- 间距统一使用 4 的倍数

---

## 💡 实现建议

### 1. 从 Store 开始
先实现状态管理层，定义好数据流：

```typescript
interface ProjectMemoryState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchProjects: () => Promise<void>;
  selectProject: (id: string) => void;
  createProject: (input: CreateProjectInput) => Promise<void>;
  updateProject: (id: string, updates: UpdateProjectInput) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
}
```

### 2. 然后实现 IPC Handlers
在 Electron 主进程中注册 IPC 处理器：

```typescript
ipcMain.handle('project:list', async () => {
  return await projectService.getProjects();
});

ipcMain.handle('project:create', async (event, input) => {
  return await projectService.createProject(input);
});
```

### 3. 最后开发 UI 组件
组件开发顺序：
1. `ProjectCard` - 最小单元
2. `ProjectList` - 列表容器
3. `CustomInstructionsEditor` - 编辑器
4. `ProjectDetail` - 详情页

---

## 🧪 测试策略

### 单元测试
```typescript
describe('ProjectMemoryStore', () => {
  it('should fetch projects', async () => {
    const store = useProjectMemoryStore.getState();
    await store.fetchProjects();
    expect(store.projects.length).toBeGreaterThan(0);
  });
});
```

### 组件测试
```typescript
describe('ProjectCard', () => {
  it('should render project info', () => {
    const project = createMockProject();
    render(<ProjectCard project={project} />);
    expect(screen.getByText(project.name)).toBeInTheDocument();
  });
});
```

---

## 📚 参考资源

### 已有代码
- `src/store/chatStore.ts` - 状态管理参考
- `src/components/Sidebar.tsx` - 侧边栏布局
- `src/components/ModelSelector.tsx` - 选择器组件

### UI 设计参考
- Notion 的项目管理
- Claude Desktop 的 Projects
- Linear 的任务卡片

---

## ⚡ 快速开始

### 1. 安装依赖（如果还没有）
```bash
cd modules/01-projects-memory
npm install
```

### 2. 查看 Day 1 成果
```bash
npm run example
```

### 3. 开始开发 Store
```bash
# 创建 store 文件
touch store/projectMemoryStore.ts
```

### 4. 启动开发服务器
```bash
cd ../../  # 回到项目根目录
npm run dev
```

---

## 🎯 Day 2 完成标准

- [x] 可以在 UI 中查看项目列表
- [x] 可以创建新项目（带表单）
- [x] 可以编辑项目信息
- [x] 可以编辑自定义指令
- [x] 可以删除项目
- [x] 可以收藏/取消收藏项目
- [x] 界面美观，遵循设计系统

---

## 📞 遇到问题？

1. **状态不更新？** 检查 Zustand store 的 immer 配置
2. **IPC 不通？** 确保 preload.js 中暴露了 API
3. **样式不生效？** 确认 Tailwind 配置包含了模块路径
4. **类型错误？** 确保从 `types/index.ts` 正确导入

---

## 🚀 准备好了吗？

Day 1 已经打下了坚实的基础，现在是时候让它"活"起来了！

**让我们开始构建美观的 UI 吧！** 💪

---

**上一步**: [Day 1 完成报告](./DAY1_COMPLETION.md)  
**下一步**: [Day 2 完成报告](./DAY2_COMPLETION.md) (完成后创建)

