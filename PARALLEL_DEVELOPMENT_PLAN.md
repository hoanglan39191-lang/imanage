# 🚀 iManage Chat v2.0 - 并行开发计划

## 多 Cursor 同步开发任务分解

**目标**: 实现 Projects + Teams + 超级记忆系统  
**方式**: 10个独立任务，10个 Cursor 同时开发  
**预计时间**: 2周（并行开发）

---

## 📊 当前状态总结

### ✅ 已完成（v1.1.0）

#### 核心功能（15项）
1. ✅ 多对话管理（创建、删除、切换）
2. ✅ 消息收发（文本消息）
3. ✅ 流式响应（实时显示）
4. ✅ Markdown 渲染 + 代码高亮
5. ✅ 模型切换（多模型支持）
6. ✅ 文件上传（拖拽+选择）
7. ✅ 本地 SQLite 存储
8. ✅ 全文搜索（FTS5）
9. ✅ WebSocket 实时通讯
10. ✅ AWS Bedrock 集成
11. ✅ Toast 通知系统
12. ✅ Loading 动画
13. ✅ 错误边界处理
14. ✅ 基础键盘快捷键
15. ✅ Eva 奢侈品级 UI

#### 技术架构
- ✅ Electron 39 桌面应用
- ✅ React 19 + TypeScript 5.6
- ✅ Zustand 状态管理
- ✅ 4个核心服务（API、Bedrock、Memory、WebSocket）
- ✅ 10个 UI 组件
- ✅ 3个自定义 Hooks
- ✅ ~5,350 行代码

### ⏳ 待开发（v2.0.0）

#### 核心新功能（40项）
1. ⏳ Projects 项目系统（10项功能）
2. ⏳ Teams 团队协作（10项功能）
3. ⏳ 超级记忆系统（10项功能）
4. ⏳ 高级 UI/UX（10项功能）

---

## 📦 任务分解（10个独立任务）

### 🎯 Task 01: Projects 数据层
**文件夹**: `tasks/task-01-projects-database/`  
**负责**: Cursor #1  
**预计时间**: 1-2天

#### 输出文件
```
tasks/task-01-projects-database/
├── schema.sql                  # 数据库表结构
├── migrations/                 # 数据库迁移
├── models/                     # 数据模型
│   ├── Project.ts
│   ├── ProjectDocument.ts
│   └── CustomInstructions.ts
└── services/
    ├── ProjectService.ts       # 项目 CRUD
    └── ProjectDocumentService.ts # 文档管理
```

#### 核心任务
- [ ] 设计 Projects 数据库表
- [ ] 实现 Project CRUD 操作
- [ ] 实现文档上传和管理
- [ ] 添加全文搜索索引
- [ ] 编写单元测试

#### API 规范
```typescript
interface ProjectService {
  createProject(data: CreateProjectInput): Promise<Project>;
  getProjects(userId: string): Promise<Project[]>;
  updateProject(id: string, data: UpdateProjectInput): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  
  // 文档管理
  uploadDocument(projectId: string, file: File): Promise<Document>;
  getDocuments(projectId: string): Promise<Document[]>;
  searchDocuments(projectId: string, query: string): Promise<Document[]>;
}
```

---

### 🎯 Task 02: Projects UI 组件
**文件夹**: `tasks/task-02-projects-ui/`  
**负责**: Cursor #2  
**预计时间**: 2-3天

#### 输出文件
```
tasks/task-02-projects-ui/
├── components/
│   ├── ProjectList.tsx         # 项目列表
│   ├── ProjectCard.tsx         # 项目卡片
│   ├── ProjectDetail.tsx       # 项目详情
│   ├── ProjectSettings.tsx     # 项目设置
│   ├── CustomInstructions.tsx  # 自定义指令编辑器
│   ├── KnowledgeBase.tsx       # 知识库管理
│   └── DocumentList.tsx        # 文档列表
├── styles/
│   └── projects.css            # 项目相关样式
└── store/
    └── projectStore.ts         # 项目状态管理
```

#### 核心任务
- [ ] 设计项目列表和卡片 UI
- [ ] 实现自定义指令编辑器
- [ ] 实现知识库文档管理界面
- [ ] 添加拖拽上传功能
- [ ] 集成到主应用布局

---

### 🎯 Task 03: Teams 数据层
**文件夹**: `tasks/task-03-teams-database/`  
**负责**: Cursor #3  
**预计时间**: 1-2天

#### 输出文件
```
tasks/task-03-teams-database/
├── schema.sql                  # 团队数据库表
├── models/
│   ├── Team.ts
│   ├── TeamMember.ts
│   └── TeamInvitation.ts
└── services/
    ├── TeamService.ts          # 团队 CRUD
    ├── MemberService.ts        # 成员管理
    └── InvitationService.ts    # 邀请系统
```

#### 核心任务
- [ ] 设计 Teams 数据库表
- [ ] 实现团队 CRUD 操作
- [ ] 实现成员邀请系统
- [ ] 实现权限管理
- [ ] 编写测试

---

### 🎯 Task 04: Teams UI 组件
**文件夹**: `tasks/task-04-teams-ui/`  
**负责**: Cursor #4  
**预计时间**: 2-3天

#### 输出文件
```
tasks/task-04-teams-ui/
├── components/
│   ├── TeamList.tsx            # 团队列表
│   ├── TeamDetail.tsx          # 团队详情
│   ├── TeamDashboard.tsx       # 团队仪表盘
│   ├── MemberManagement.tsx    # 成员管理
│   ├── InviteModal.tsx         # 邀请弹窗
│   └── TeamSettings.tsx        # 团队设置
├── styles/
│   └── teams.css
└── store/
    └── teamStore.ts
```

#### 核心任务
- [ ] 设计团队管理界面
- [ ] 实现成员邀请和管理 UI
- [ ] 实现团队仪表盘
- [ ] 添加团队切换功能
- [ ] 集成到主应用

---

### 🎯 Task 05: 记忆系统 - 工作记忆层
**文件夹**: `tasks/task-05-memory-working/`  
**负责**: Cursor #5  
**预计时间**: 2天

#### 输出文件
```
tasks/task-05-memory-working/
├── services/
│   └── WorkingMemoryService.ts # 工作记忆服务
├── models/
│   └── WorkingMemory.ts
└── storage/
    └── dynamodb-adapter.ts     # DynamoDB 适配器
```

#### 核心任务
- [ ] 实现工作记忆存储（SQLite 本地版）
- [ ] 实现精确匹配检索
- [ ] 添加 TTL 自动清理
- [ ] 实现上下文窗口管理
- [ ] 性能测试

---

### 🎯 Task 06: 记忆系统 - 语义记忆层
**文件夹**: `tasks/task-06-memory-semantic/`  
**负责**: Cursor #6  
**预计时间**: 3天

#### 输出文件
```
tasks/task-06-memory-semantic/
├── services/
│   ├── SemanticMemoryService.ts    # 语义记忆服务
│   ├── EmbeddingService.ts         # 向量化服务
│   └── VectorSearchService.ts      # 向量检索
├── models/
│   └── SemanticMemory.ts
└── storage/
    └── vector-db-adapter.ts        # 向量数据库（SQLite with extension）
```

#### 核心任务
- [ ] 集成 Bedrock Titan Embeddings
- [ ] 实现向量数据库（sqlite-vss 扩展）
- [ ] 实现余弦相似度检索
- [ ] 添加缓存机制
- [ ] 性能优化

---

### 🎯 Task 07: 记忆系统 - 关系记忆层
**文件夹**: `tasks/task-07-memory-relational/`  
**负责**: Cursor #7  
**预计时间**: 2-3天

#### 输出文件
```
tasks/task-07-memory-relational/
├── services/
│   ├── RelationalMemoryService.ts  # 关系记忆服务
│   ├── EntityExtractor.ts          # 实体提取
│   └── GraphQuery.ts               # 图查询
├── models/
│   ├── Entity.ts
│   └── Relation.ts
└── algorithms/
    └── multi-hop-inference.ts      # 多跳推理
```

#### 核心任务
- [ ] 实现实体-关系图谱
- [ ] 实现多跳推理算法
- [ ] 添加关系强度计算
- [ ] 实现图可视化数据
- [ ] 测试推理准确度

---

### 🎯 Task 08: 记忆系统 - 时序记忆层
**文件夹**: `tasks/task-08-memory-temporal/`  
**负责**: Cursor #8  
**预计时间**: 2天

#### 输出文件
```
tasks/task-08-memory-temporal/
├── services/
│   └── TemporalMemoryService.ts    # 时序记忆服务
├── models/
│   └── TemporalMemory.ts
└── algorithms/
    ├── time-travel.ts              # 时间旅行
    └── evolution-analysis.ts       # 演化分析
```

#### 核心任务
- [ ] 实现时间序列存储
- [ ] 实现时间旅行查询
- [ ] 添加记忆演化追踪
- [ ] 可视化时间线
- [ ] 性能测试

---

### 🎯 Task 09: 记忆编排和精炼
**文件夹**: `tasks/task-09-memory-orchestrator/`  
**负责**: Cursor #9  
**预计时间**: 3天

#### 输出文件
```
tasks/task-09-memory-orchestrator/
├── core/
│   ├── MemoryOrchestrator.ts       # 记忆编排核心
│   ├── MemoryRouter.ts             # 记忆路由
│   └── ConflictResolver.ts         # 冲突解决
├── processors/
│   ├── MemoryRefiner.ts            # 记忆精炼
│   ├── DuplicateDetector.ts        # 去重检测
│   └── ImportanceScorer.ts         # 重要性评分
└── algorithms/
    ├── fusion-ranking.ts           # 融合排序（RRF）
    └── association-inference.ts    # 关联推理
```

#### 核心任务
- [ ] 实现多路召回算法
- [ ] 实现 RRF 融合排序
- [ ] 实现记忆去重算法
- [ ] 实现冲突检测和解决
- [ ] 添加定时精炼任务

---

### 🎯 Task 10: UI/UX 增强和整合
**文件夹**: `tasks/task-10-ui-enhancement/`  
**负责**: Cursor #10  
**预计时间**: 2-3天

#### 输出文件
```
tasks/task-10-ui-enhancement/
├── components/
│   ├── GlobalShortcuts.tsx         # 全局快捷键
│   ├── CommandPalette.tsx          # 命令面板（Cmd+K）
│   ├── SearchPanel.tsx             # 搜索面板
│   ├── CodeBlockEnhanced.tsx       # 增强代码块
│   ├── MemoryPanel.tsx             # 记忆面板
│   ├── TrayMenu.tsx                # 托盘菜单
│   └── SettingsPanel.tsx           # 设置面板
├── features/
│   ├── export-conversation.ts      # 对话导出
│   └── system-integration.ts       # 系统集成
└── styles/
    └── enhancements.css
```

#### 核心任务
- [ ] 实现全局快捷键（Cmd+Shift+Space）
- [ ] 添加代码块复制按钮
- [ ] 实现命令面板（Cmd+K）
- [ ] 添加菜单栏图标
- [ ] 实现对话导出功能

---

## 📁 任务文件夹结构

```
iManage Chat 项目根目录/
├── src/                    # 现有代码
├── electron/               # 现有代码
├── tasks/                  # 🆕 并行开发任务
│   ├── task-01-projects-database/
│   ├── task-02-projects-ui/
│   ├── task-03-teams-database/
│   ├── task-04-teams-ui/
│   ├── task-05-memory-working/
│   ├── task-06-memory-semantic/
│   ├── task-07-memory-relational/
│   ├── task-08-memory-temporal/
│   ├── task-09-memory-orchestrator/
│   └── task-10-ui-enhancement/
└── integration/            # 🆕 最终整合
    ├── integration-plan.md
    └── merge-tasks.sh
```

---

## 🔧 每个任务的标准结构

### 任务文件夹模板

```
tasks/task-XX-name/
├── README.md               # 任务说明
├── CHECKLIST.md            # 检查清单
├── src/                    # 源代码
│   ├── components/         # React 组件
│   ├── services/           # 服务层
│   ├── models/             # 数据模型
│   ├── utils/              # 工具函数
│   └── types/              # TypeScript 类型
├── tests/                  # 测试代码
│   └── *.test.ts
├── docs/                   # 文档
│   ├── API.md              # API 文档
│   └── DESIGN.md           # 设计文档
└── COMPLETION.md           # 完成报告
```

### README.md 模板

```markdown
# Task XX: [任务名称]

## 目标
[任务目标描述]

## 输入
- 依赖的其他任务
- 需要的数据接口

## 输出
- 生成的文件列表
- 提供的 API 接口

## 验收标准
- [ ] 功能测试通过
- [ ] TypeScript 无错误
- [ ] 文档完整
- [ ] 代码审查通过

## 集成说明
[如何与主项目集成]
```

---

## 🔄 任务依赖关系

```mermaid
graph TD
    A[Task 01: Projects DB] --> B[Task 02: Projects UI]
    C[Task 03: Teams DB] --> D[Task 04: Teams UI]
    E[Task 05: Working Memory] --> I[Task 09: Orchestrator]
    F[Task 06: Semantic Memory] --> I
    G[Task 07: Relational Memory] --> I
    H[Task 08: Temporal Memory] --> I
    B --> J[Task 10: UI Enhancement]
    D --> J
    I --> J
    
    style A fill:#D4AF37
    style C fill:#D4AF37
    style E fill:#D4AF37
    style F fill:#D4AF37
    style G fill:#D4AF37
    style H fill:#D4AF37
```

### 依赖说明
- **无依赖（可立即开始）**: Task 01, 03, 05, 06, 07, 08
- **依赖1个任务**: Task 02, 04, 09
- **依赖多个任务**: Task 10（最后整合）

---

## 📅 开发时间表

### Week 1: 并行开发

| Day | Task 01 | Task 02 | Task 03 | Task 04 | Task 05 | Task 06 | Task 07 | Task 08 | Task 09 | Task 10 |
|-----|---------|---------|---------|---------|---------|---------|---------|---------|---------|---------|
| Mon | 🟢 Start | 🔴 Wait | 🟢 Start | 🔴 Wait | 🟢 Start | 🟢 Start | 🟢 Start | 🟢 Start | 🔴 Wait | 🔴 Wait |
| Tue | 🟢 Dev | 🔴 Wait | 🟢 Dev | 🔴 Wait | 🟢 Dev | 🟢 Dev | 🟢 Dev | 🟢 Dev | 🔴 Wait | 🔴 Wait |
| Wed | ✅ Done | 🟢 Start | ✅ Done | 🟢 Start | ✅ Done | 🟢 Dev | 🟢 Dev | ✅ Done | 🟢 Start | 🔴 Wait |
| Thu | - | 🟢 Dev | - | 🟢 Dev | - | 🟢 Dev | ✅ Done | - | 🟢 Dev | 🔴 Wait |
| Fri | - | 🟢 Dev | - | 🟢 Dev | - | ✅ Done | - | - | 🟢 Dev | 🟢 Start |

### Week 2: 完善和整合

| Day | Task 02 | Task 04 | Task 09 | Task 10 |
|-----|---------|---------|---------|---------|
| Mon | ✅ Done | ✅ Done | ✅ Done | 🟢 Dev |
| Tue | - | - | - | 🟢 Dev |
| Wed | - | - | - | 🟢 Dev |
| Thu | - | - | - | ✅ Done |
| Fri | 🎉 **整合测试** | 🎉 **整合测试** | 🎉 **整合测试** | 🎉 **发布 v2.0** |

---

## 📝 每个任务的 CHECKLIST 模板

```markdown
# Task XX Checklist

## 开发阶段
- [ ] 创建文件夹结构
- [ ] 定义 TypeScript 类型
- [ ] 实现核心功能
- [ ] 编写单元测试
- [ ] 添加错误处理

## 测试阶段
- [ ] 功能测试通过
- [ ] 边界情况测试
- [ ] 性能测试（延迟 < 100ms）
- [ ] 内存泄漏检查

## 文档阶段
- [ ] API 文档完整
- [ ] 代码注释清晰
- [ ] 使用示例
- [ ] 集成说明

## 集成阶段
- [ ] 与主项目 API 对接
- [ ] 代码合并无冲突
- [ ] UI 样式一致
- [ ] 整体测试通过
```

---

## 🚀 启动并行开发

### 初始化所有任务文件夹

```bash
cd "/Users/yalinwang/Desktop/claude新工作盤/Claude_Code客戶端/独立LibreChat客户端"

# 创建任务目录
mkdir -p tasks/{task-{01..10}-{projects-database,projects-ui,teams-database,teams-ui,memory-working,memory-semantic,memory-relational,memory-temporal,memory-orchestrator,ui-enhancement}}

# 为每个任务创建标准结构
for i in {01..10}; do
  mkdir -p tasks/task-$i-*/src/{components,services,models,utils,types}
  mkdir -p tasks/task-$i-*/tests
  mkdir -p tasks/task-$i-*/docs
  touch tasks/task-$i-*/README.md
  touch tasks/task-$i-*/CHECKLIST.md
  touch tasks/task-$i-*/COMPLETION.md
done
```

### 为每个 Cursor 分配任务

打开 10 个 Cursor 实例，每个打开不同的任务文件夹：

```bash
# Cursor 1
cursor tasks/task-01-projects-database/

# Cursor 2
cursor tasks/task-02-projects-ui/

# ... 以此类推
```

---

## 🎯 集成策略

### 阶段 1: 独立开发（Week 1）
每个任务在自己的文件夹内独立开发，不干扰主项目。

### 阶段 2: API 对接（Week 1 末）
各任务暴露标准 API，互相对接测试。

### 阶段 3: 合并到主项目（Week 2）
```bash
# 合并脚本
./integration/merge-tasks.sh

# 运行整合测试
npm run test:integration

# 构建最终版本
npm run build
```

---

## 📊 功能完成度追踪

| 功能模块 | 子任务 | 状态 | 负责 | 进度 |
|---------|--------|------|------|------|
| Projects DB | Task 01 | ⏳ | Cursor #1 | 0% |
| Projects UI | Task 02 | ⏳ | Cursor #2 | 0% |
| Teams DB | Task 03 | ⏳ | Cursor #3 | 0% |
| Teams UI | Task 04 | ⏳ | Cursor #4 | 0% |
| Working Memory | Task 05 | ⏳ | Cursor #5 | 0% |
| Semantic Memory | Task 06 | ⏳ | Cursor #6 | 0% |
| Relational Memory | Task 07 | ⏳ | Cursor #7 | 0% |
| Temporal Memory | Task 08 | ⏳ | Cursor #8 | 0% |
| Orchestrator | Task 09 | ⏳ | Cursor #9 | 0% |
| UI Enhancement | Task 10 | ⏳ | Cursor #10 | 0% |

---

## 🎉 最终目标

### iManage Chat v2.0 功能清单

#### ✅ 基础功能（v1.1 已完成）
- 多对话管理
- 消息收发
- Markdown 渲染
- 模型切换
- 文件上传
- 本地存储

#### 🆕 Projects 功能（v2.0 新增）
- 项目创建和管理
- 自定义指令
- 项目知识库
- RAG 检索
- 项目协作

#### 🆕 Teams 功能（v2.0 新增）
- 团队空间
- 成员管理
- 权限控制
- 共享资源
- 团队仪表盘

#### 🆕 超级记忆（v2.0 新增）
- 四层记忆架构
- 多维度检索
- 主动关联推荐
- 时间旅行
- 记忆精炼

#### 🆕 高级 UI（v2.0 新增）
- 全局快捷键
- 命令面板
- 菜单栏图标
- 对话导出
- 代码块增强

---

## 📞 协作规范

### Git 分支策略
```bash
main              # 稳定版本
├── develop       # 开发分支
│   ├── task-01-projects-database
│   ├── task-02-projects-ui
│   ├── task-03-teams-database
│   └── ...
```

### 代码规范
- TypeScript strict mode
- ESLint + Prettier
- 100% 类型覆盖
- 必须有测试

### 提交规范
```
feat(task-01): 实现项目创建功能
fix(task-02): 修复项目卡片样式
docs(task-03): 更新 API 文档
```

---

## 🎊 预期成果

### v2.0.0 发布时
- ✅ 40+ 新功能
- ✅ Projects 完整实现
- ✅ Teams 完整实现
- ✅ 超级记忆系统
- ✅ 10,000+ 行新代码
- ✅ 超越 Claude 桌面版

---

**准备好开始并行开发了吗？** 🚀

*Let's build the best AI desktop app together!*

