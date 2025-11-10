# 🎯 iManage Chat v2.0 - 简化开发计划

## 3大模块并行开发 + 1个整合模块

**策略**: 减少任务碎片化，降低集成复杂度  
**时间**: 2-3周  
**并行度**: 3个 Cursor 同时开发

---

## 📊 当前状态

### ✅ 已完成（v1.1.0）
- 基础对话功能
- Markdown 渲染
- 模型切换
- 文件上传
- 本地存储
- Eva UI 设计
- Toast/Loading/错误处理

### 📈 完成度
- 基础功能：100% ✅
- 总体功能：30% ⏳

---

## 📦 模块划分（3+1）

### 🎯 Module 1: Projects + Memory（项目和超级记忆）
**文件夹**: `modules/01-projects-memory/`  
**负责**: Cursor #1  
**预计时间**: 1-1.5周  
**优先级**: ⭐⭐⭐⭐⭐

#### 包含功能
1. **Projects 项目系统**
   - 项目 CRUD（创建、读取、更新、删除）
   - 自定义指令（Custom Instructions）
   - 项目知识库（文档上传和管理）
   - 项目对话（独立对话空间）
   - 项目切换和收藏

2. **超级记忆系统**
   - 四层记忆架构
     - 工作记忆（当前上下文）
     - 语义记忆（向量检索）
     - 关系记忆（知识图谱）
     - 时序记忆（演化追踪）
   - RAG 检索增强
   - 主动关联推荐
   - 记忆精炼（去重、冲突检测）

#### 输出文件
```
modules/01-projects-memory/
├── README.md                       # 模块说明
├── database/
│   ├── schema.sql                  # 数据库表结构
│   └── migrations/                 # 数据库迁移
├── models/
│   ├── Project.ts
│   ├── CustomInstructions.ts
│   ├── ProjectDocument.ts
│   └── Memory.ts
├── services/
│   ├── ProjectService.ts           # 项目管理
│   ├── DocumentService.ts          # 文档管理
│   ├── WorkingMemoryService.ts     # 工作记忆
│   ├── SemanticMemoryService.ts    # 语义记忆
│   ├── RelationalMemoryService.ts  # 关系记忆
│   ├── TemporalMemoryService.ts    # 时序记忆
│   ├── MemoryOrchestrator.ts       # 记忆编排
│   ├── RAGService.ts               # RAG 检索
│   └── EmbeddingService.ts         # 向量化服务
├── components/
│   ├── ProjectList.tsx
│   ├── ProjectCard.tsx
│   ├── ProjectDetail.tsx
│   ├── CustomInstructionsEditor.tsx
│   ├── KnowledgeBase.tsx
│   ├── DocumentManager.tsx
│   ├── MemoryPanel.tsx
│   └── MemoryTimeline.tsx
├── store/
│   └── projectMemoryStore.ts       # 统一状态管理
├── utils/
│   ├── vector-utils.ts
│   ├── graph-utils.ts
│   └── rag-utils.ts
├── tests/
│   └── *.test.ts
└── COMPLETION.md
```

#### 接口定义
```typescript
// 对外暴露的主要接口
export interface ProjectMemoryModule {
  // Projects API
  projects: {
    create(data: CreateProjectInput): Promise<Project>;
    list(userId: string): Promise<Project[]>;
    get(id: string): Promise<Project>;
    update(id: string, data: UpdateProjectInput): Promise<Project>;
    delete(id: string): Promise<void>;
  };
  
  // Documents API
  documents: {
    upload(projectId: string, file: File): Promise<Document>;
    list(projectId: string): Promise<Document[]>;
    search(projectId: string, query: string): Promise<Document[]>;
    delete(documentId: string): Promise<void>;
  };
  
  // Memory API
  memory: {
    store(content: string, context: MemoryContext): Promise<string>;
    retrieve(query: string, context: RetrievalContext): Promise<Memory[]>;
    suggest(topic: string, userId: string): Promise<Suggestion[]>;
    timeTravel(entity: string, daysAgo: number): Promise<MemoryState>;
  };
}
```

---

### 👥 Module 2: Teams（团队协作）
**文件夹**: `modules/02-teams/`  
**负责**: Cursor #2  
**预计时间**: 1周  
**优先级**: ⭐⭐⭐⭐

#### 包含功能
1. **团队管理**
   - 团队 CRUD
   - 成员邀请和管理
   - 角色权限控制
   - 团队设置

2. **协作功能**
   - 共享项目
   - 共享对话
   - 实时在线状态
   - 活动日志

3. **团队资产**
   - 使用统计
   - 团队仪表盘
   - 数据导出

#### 输出文件
```
modules/02-teams/
├── README.md
├── database/
│   ├── schema.sql
│   └── migrations/
├── models/
│   ├── Team.ts
│   ├── TeamMember.ts
│   ├── Invitation.ts
│   └── SharedResource.ts
├── services/
│   ├── TeamService.ts
│   ├── MemberService.ts
│   ├── InvitationService.ts
│   ├── PermissionService.ts
│   └── SyncService.ts              # 云同步服务
├── components/
│   ├── TeamList.tsx
│   ├── TeamDetail.tsx
│   ├── TeamDashboard.tsx
│   ├── MemberManagement.tsx
│   ├── InviteModal.tsx
│   ├── SharedResourcesList.tsx
│   └── ActivityFeed.tsx
├── store/
│   └── teamStore.ts
├── utils/
│   └── permission-utils.ts
└── COMPLETION.md
```

#### 接口定义
```typescript
export interface TeamsModule {
  teams: {
    create(data: CreateTeamInput): Promise<Team>;
    list(userId: string): Promise<Team[]>;
    get(id: string): Promise<Team>;
    update(id: string, data: UpdateTeamInput): Promise<Team>;
    delete(id: string): Promise<void>;
  };
  
  members: {
    invite(teamId: string, email: string, role: string): Promise<Invitation>;
    list(teamId: string): Promise<TeamMember[]>;
    updateRole(teamId: string, userId: string, role: string): Promise<void>;
    remove(teamId: string, userId: string): Promise<void>;
  };
  
  sharing: {
    shareProject(projectId: string, teamId: string): Promise<void>;
    shareConversation(conversationId: string, teamId: string): Promise<void>;
    getSharedResources(teamId: string): Promise<SharedResource[]>;
  };
}
```

---

### 🎨 Module 3: UI/UX Enhancement（界面增强）
**文件夹**: `modules/03-ui-enhancement/`  
**负责**: Cursor #3  
**预计时间**: 1周  
**优先级**: ⭐⭐⭐⭐⭐

#### 包含功能
1. **全局功能**
   - 全局快捷键（Cmd+Shift+Space 唤醒）
   - 命令面板（Cmd+K）
   - 搜索功能（全局搜索）
   - 菜单栏图标（Tray）

2. **代码增强**
   - 代码块复制按钮
   - 代码语言标签
   - 代码行号
   - 多主题支持

3. **导出功能**
   - 导出为 Markdown
   - 导出为 PDF
   - 导出为文本

4. **设置面板**
   - 外观设置
   - 快捷键配置
   - API 配置
   - 数据管理

#### 输出文件
```
modules/03-ui-enhancement/
├── README.md
├── components/
│   ├── GlobalShortcuts.tsx         # 全局快捷键管理
│   ├── CommandPalette.tsx          # Cmd+K 命令面板
│   ├── SearchPanel.tsx             # 全局搜索
│   ├── CodeBlockEnhanced.tsx       # 增强代码块
│   ├── ExportDialog.tsx            # 导出对话框
│   ├── SettingsPanel.tsx           # 设置面板
│   └── TrayMenu.tsx                # 托盘菜单
├── features/
│   ├── global-shortcuts.ts         # 快捷键逻辑
│   ├── command-palette.ts          # 命令面板逻辑
│   ├── search-engine.ts            # 搜索引擎
│   ├── export-service.ts           # 导出服务
│   └── tray-manager.ts             # 托盘管理
├── styles/
│   ├── command-palette.css
│   ├── code-block.css
│   └── settings.css
└── COMPLETION.md
```

#### 接口定义
```typescript
export interface UIEnhancementModule {
  shortcuts: {
    register(key: string, handler: Function): void;
    unregister(key: string): void;
    listAll(): ShortcutInfo[];
  };
  
  commandPalette: {
    show(): void;
    hide(): void;
    registerCommand(command: Command): void;
  };
  
  search: {
    searchGlobal(query: string): Promise<SearchResult[]>;
    searchInConversation(conversationId: string, query: string): Promise<SearchResult[]>;
  };
  
  export: {
    exportAsMarkdown(conversationId: string): Promise<string>;
    exportAsPDF(conversationId: string): Promise<Blob>;
    exportAsText(conversationId: string): Promise<string>;
  };
}
```

---

### 🔄 Module 4: Integration（集成和测试）
**文件夹**: `modules/04-integration/`  
**负责**: 主开发者 / 所有 Cursor 协作  
**预计时间**: 3-5天  
**优先级**: ⭐⭐⭐⭐⭐

#### 包含功能
1. **模块集成**
   - 合并所有模块到主项目
   - API 对接
   - 状态管理整合
   - UI 路由整合

2. **测试**
   - 单元测试
   - 集成测试
   - E2E 测试
   - 性能测试

3. **优化**
   - 性能优化
   - 内存优化
   - 打包优化

4. **文档**
   - API 文档
   - 用户手册
   - 开发文档

#### 输出文件
```
modules/04-integration/
├── README.md
├── scripts/
│   ├── merge-modules.sh            # 合并脚本
│   ├── run-tests.sh                # 测试脚本
│   └── build-app.sh                # 构建脚本
├── tests/
│   ├── integration/                # 集成测试
│   └── e2e/                        # E2E 测试
├── docs/
│   ├── API.md                      # 完整 API 文档
│   ├── USER_GUIDE.md               # 用户手册
│   └── DEVELOPER_GUIDE.md          # 开发手册
└── FINAL_REPORT.md                 # 最终报告
```

---

## 🗺️ 简化后的架构

```
iManage Chat v2.0
│
├── Module 1: Projects + Memory ⭐⭐⭐⭐⭐
│   ├── 项目系统
│   ├── 自定义指令
│   ├── 知识库
│   └── 四层记忆
│
├── Module 2: Teams ⭐⭐⭐⭐
│   ├── 团队管理
│   ├── 成员协作
│   └── 权限控制
│
├── Module 3: UI/UX Enhancement ⭐⭐⭐⭐⭐
│   ├── 全局快捷键
│   ├── 命令面板
│   ├── 代码增强
│   └── 导出功能
│
└── Module 4: Integration ⭐⭐⭐⭐⭐
    ├── 模块合并
    ├── 测试
    └── 优化
```

---

## 📅 开发时间表

### Week 1: 并行开发三大模块
| Day | Module 1 | Module 2 | Module 3 |
|-----|----------|----------|----------|
| Mon | 🟢 Projects DB + UI | 🟢 Teams DB + UI | 🟢 快捷键 + 命令面板 |
| Tue | 🟢 知识库 + 文档管理 | 🟢 成员管理 | 🟢 代码块增强 |
| Wed | 🟢 工作记忆 + 语义记忆 | 🟢 权限系统 | 🟢 搜索功能 |
| Thu | 🟢 关系记忆 + 时序记忆 | 🟢 共享功能 | 🟢 导出功能 |
| Fri | 🟢 RAG + 记忆编排 | 🟢 团队仪表盘 | 🟢 设置面板 |

### Week 2: 自测和完善
| Day | Module 1 | Module 2 | Module 3 |
|-----|----------|----------|----------|
| Mon | ✅ 自测 + 文档 | ✅ 自测 + 文档 | ✅ 自测 + 文档 |
| Tue | ✅ Bug 修复 | ✅ Bug 修复 | ✅ Bug 修复 |
| Wed | 🔄 代码审查 | 🔄 代码审查 | 🔄 代码审查 |

### Week 3: 集成和发布
| Day | 所有人 |
|-----|--------|
| Mon | 🔄 Module 4: 开始集成 |
| Tue | 🔄 集成测试 |
| Wed | 🔄 性能优化 |
| Thu | 🔄 最终测试 |
| Fri | 🎉 发布 v2.0 |

---

## 📋 Module 1: Projects + Memory 详细规划

### 子任务分解

#### Phase 1: Projects 基础（2天）
- [ ] **Day 1**: 数据库设计 + 项目 CRUD
  - 创建 projects 表
  - 实现 ProjectService
  - 实现 ProjectList/ProjectCard 组件
  - 基础测试

- [ ] **Day 2**: 自定义指令 + UI
  - 创建 custom_instructions 字段
  - 实现 CustomInstructionsEditor 组件
  - 集成到项目设置
  - 测试指令应用到对话

#### Phase 2: 知识库（2天）
- [ ] **Day 3**: 文档上传和管理
  - 创建 project_documents 表
  - 实现文件上传服务
  - 实现 DocumentManager 组件
  - 支持多种文件格式

- [ ] **Day 4**: 文档索引和搜索
  - 添加全文搜索（FTS5）
  - 实现文档预览
  - 添加标签系统
  - 测试搜索功能

#### Phase 3: 记忆系统（3天）
- [ ] **Day 5**: 工作记忆 + 语义记忆
  - 实现 WorkingMemoryService
  - 集成 Bedrock Embeddings
  - 实现 SemanticMemoryService
  - 向量检索测试

- [ ] **Day 6**: 关系记忆 + 时序记忆
  - 实现实体提取
  - 实现关系图谱
  - 实现时间序列存储
  - 测试多跳推理

- [ ] **Day 7**: RAG + 记忆编排
  - 实现 RAGService
  - 实现 MemoryOrchestrator
  - 实现融合排序算法
  - 端到端测试

---

## 📋 Module 2: Teams 详细规划

### 子任务分解

#### Phase 1: 团队基础（2天）
- [ ] **Day 1**: 数据库 + 团队 CRUD
  - 创建 teams, team_members 表
  - 实现 TeamService
  - 实现 TeamList 组件
  - 基础测试

- [ ] **Day 2**: 成员管理
  - 实现邀请系统
  - 实现 MemberManagement 组件
  - 角色权限设计
  - 测试邀请流程

#### Phase 2: 协作功能（2天）
- [ ] **Day 3**: 共享和权限
  - 实现资源共享
  - 实现权限检查
  - 测试权限控制

- [ ] **Day 4**: 仪表盘和统计
  - 实现 TeamDashboard
  - 添加使用统计
  - 活动日志
  - 完整测试

---

## 📋 Module 3: UI/UX Enhancement 详细规划

### 子任务分解

#### Phase 1: 核心 UI（3天）
- [ ] **Day 1**: 全局快捷键 + 托盘
  - 实现全局快捷键注册
  - 实现 Tray 菜单
  - 测试系统集成

- [ ] **Day 2**: 命令面板 + 搜索
  - 实现 CommandPalette 组件
  - 实现全局搜索
  - 快捷键集成

- [ ] **Day 3**: 代码块增强
  - 添加复制按钮
  - 添加语言标签
  - 添加行号
  - 多主题支持

#### Phase 2: 辅助功能（2天）
- [ ] **Day 4**: 导出 + 设置
  - 实现 Markdown 导出
  - 实现 PDF 导出
  - 实现设置面板
  - 测试导出功能

- [ ] **Day 5**: 优化和完善
  - UI 细节优化
  - 动画优化
  - 响应式优化
  - 完整测试

---

## 🔄 集成策略

### 步骤 1: 标准化接口（Week 2 Mon）
每个模块暴露标准的 API 接口，确保：
```typescript
// 每个模块都导出标准接口
export interface ModuleInterface {
  initialize(): Promise<void>;
  getServices(): any;
  getComponents(): any;
  getStore(): any;
}
```

### 步骤 2: API 对接测试（Week 2 Tue）
```bash
# 运行各模块的接口测试
npm run test:module-01
npm run test:module-02
npm run test:module-03

# 运行模块间对接测试
npm run test:integration
```

### 步骤 3: 合并代码（Week 3 Mon-Tue）
```bash
# 使用集成脚本
./modules/04-integration/scripts/merge-modules.sh

# 目标结构
src/
├── features/
│   ├── projects/           # from Module 1
│   ├── memory/             # from Module 1
│   ├── teams/              # from Module 2
│   └── enhancement/        # from Module 3
├── components/             # 合并所有组件
├── store/                  # 合并所有 store
└── services/               # 合并所有服务
```

### 步骤 4: 整合测试（Week 3 Wed-Thu）
- [ ] 功能测试
- [ ] 性能测试
- [ ] 用户体验测试
- [ ] 跨平台测试

---

## 📝 开发规范

### 文件命名
- TypeScript: PascalCase（`ProjectService.ts`）
- 组件: PascalCase（`ProjectCard.tsx`）
- 工具: camelCase（`vector-utils.ts`）

### 代码规范
```typescript
// 1. 所有函数必须有 JSDoc 注释
/**
 * 创建新项目
 * @param data - 项目数据
 * @returns 创建的项目对象
 */
async createProject(data: CreateProjectInput): Promise<Project>

// 2. 错误处理
try {
  const result = await operation();
  return result;
} catch (error) {
  logger.error('Operation failed:', error);
  throw new AppError('USER_FRIENDLY_MESSAGE', error);
}

// 3. 类型安全
// 禁止使用 any，必须定义具体类型
```

### Git 提交规范
```bash
# 格式
<type>(module): <description>

# 示例
feat(module-01): 实现项目创建功能
fix(module-02): 修复成员邀请bug
docs(module-03): 更新命令面板文档
test(module-01): 添加 RAG 测试
```

---

## 🎯 验收标准

### 每个模块必须满足

#### 功能完整性
- [ ] 所有计划功能已实现
- [ ] 功能测试全部通过
- [ ] 边界情况已处理

#### 代码质量
- [ ] TypeScript 0 错误
- [ ] ESLint 0 警告
- [ ] 测试覆盖率 > 80%
- [ ] 代码审查通过

#### 文档完整性
- [ ] README.md 完整
- [ ] API 文档完整
- [ ] 使用示例充分
- [ ] COMPLETION.md 总结

#### 性能指标
- [ ] 响应延迟 < 200ms
- [ ] 内存占用 < 500MB
- [ ] 启动时间 < 3s

---

## 📊 最终功能清单

### iManage Chat v2.0 完整功能

#### 基础功能（v1.1 已有）
- [x] 多对话管理
- [x] 消息收发
- [x] Markdown 渲染
- [x] 模型切换
- [x] 文件上传
- [x] 本地存储

#### Projects 功能（Module 1）
- [ ] 项目创建和管理
- [ ] 自定义指令
- [ ] 项目知识库
- [ ] 文档上传和管理
- [ ] 全文搜索
- [ ] 项目对话

#### 超级记忆（Module 1）
- [ ] 四层记忆架构
- [ ] RAG 检索增强
- [ ] 主动关联推荐
- [ ] 时间旅行查询
- [ ] 记忆精炼
- [ ] 冲突检测

#### Teams 功能（Module 2）
- [ ] 团队创建和管理
- [ ] 成员邀请
- [ ] 角色权限
- [ ] 共享项目
- [ ] 团队仪表盘
- [ ] 活动日志

#### UI 增强（Module 3）
- [ ] 全局快捷键
- [ ] 命令面板（Cmd+K）
- [ ] 全局搜索
- [ ] 代码块复制
- [ ] 对话导出
- [ ] 菜单栏图标
- [ ] 设置面板

**总计**: 15项已完成 + 25项新功能 = **40项完整功能**

---

## 🚀 开始开发

### 为每个模块创建独立 Cursor 会话

#### Cursor #1 - Module 1
```bash
cd "/Users/yalinwang/Desktop/claude新工作盤/Claude_Code客戶端/独立LibreChat客户端"
mkdir -p modules/01-projects-memory
cursor modules/01-projects-memory
```

#### Cursor #2 - Module 2
```bash
cd "/Users/yalinwang/Desktop/claude新工作盤/Claude_Code客戶端/独立LibreChat客户端"
mkdir -p modules/02-teams
cursor modules/02-teams
```

#### Cursor #3 - Module 3
```bash
cd "/Users/yalinwang/Desktop/claude新工作盤/Claude_Code客戶端/独立LibreChat客户端"
mkdir -p modules/03-ui-enhancement
cursor modules/03-ui-enhancement
```

---

## 📦 给每个 Cursor 的提示词

### Cursor #1 提示词
```
你负责开发 iManage Chat 的 Module 1: Projects + Memory 系统。

任务：
1. 实现完整的 Projects 项目管理系统
2. 集成超越 Claude 的四层记忆架构
3. 实现 RAG 检索增强生成

参考文档：
- /超越Claude桌面版的记忆系统/
- PARALLEL_DEVELOPMENT_PLAN.md
- IMPLEMENTATION_GUIDE.md

输出目录：modules/01-projects-memory/

要求：
- 完整的 TypeScript 类型定义
- 所有服务都有单元测试
- 遵循 Eva 设计系统
- 性能：检索延迟 < 150ms

开始吧！
```

### Cursor #2 提示词
```
你负责开发 iManage Chat 的 Module 2: Teams 团队协作系统。

任务：
1. 实现团队创建和管理
2. 实现成员邀请和权限控制
3. 实现资源共享和协作功能

参考文档：
- PARALLEL_DEVELOPMENT_PLAN.md
- IMPLEMENTATION_GUIDE.md

输出目录：modules/02-teams/

要求：
- 完整的权限控制逻辑
- 安全的邀请机制
- 优雅的 UI 设计
- 完整的测试覆盖

开始吧！
```

### Cursor #3 提示词
```
你负责开发 iManage Chat 的 Module 3: UI/UX Enhancement。

任务：
1. 实现全局快捷键和命令面板
2. 增强代码块展示（复制、行号、主题）
3. 实现全局搜索和导出功能
4. 创建完整的设置面板

参考文档：
- PARALLEL_DEVELOPMENT_PLAN.md
- 现有的 Eva 设计系统

输出目录：modules/03-ui-enhancement/

要求：
- 遵循 Eva 奢侈品级设计
- 流畅的动画效果
- 直观的用户体验
- 键盘优先操作

开始吧！
```

---

## 🎯 成功指标

### v2.0.0 发布标准
- [ ] 所有 40 项功能实现
- [ ] 3个模块全部完成
- [ ] 集成测试通过
- [ ] 性能达标
- [ ] 文档完整
- [ ] 跨平台测试通过

### 超越 Claude 桌面版
- [ ] ✅ 多模型支持（已有）
- [ ] ✅ Projects 功能
- [ ] ✅ Teams 协作
- [ ] ✅ 四层记忆系统
- [ ] ✅ RAG 检索
- [ ] ✅ 主动推荐

---

## 💡 最后的建议

### 开发原则
1. **模块独立**: 每个模块在自己的文件夹内完整开发
2. **接口先行**: 先定义接口，再实现功能
3. **持续测试**: 每天都要跑测试
4. **文档同步**: 代码和文档同步更新

### 沟通机制
- 每天同步进度
- API 变更立即通知其他模块
- 遇到阻碍及时讨论
- Code Review 互相审查

---

## 🎉 Let's Go!

**3个模块，3个 Cursor，2周时间，打造最强 AI 桌面客户端！** 🚀

---

*Simplified for Success - iManage Chat v2.0*  
*2025-11-10*

