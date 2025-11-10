# 🎯 Module 1: Projects + Memory System

## 项目和超级记忆系统

**负责**: Cursor #1  
**优先级**: ⭐⭐⭐⭐⭐  
**预计时间**: 7天  
**当前状态**: 📝 准备开始

---

## 🎯 模块目标

实现两大核心功能：
1. **Projects 项目系统** - 类似 Claude Desktop 的 Projects
2. **超级记忆系统** - 超越 Claude 的四层记忆架构

---

## 📋 功能清单

### Projects 项目系统

#### A. 项目管理
- [ ] 创建项目
- [ ] 编辑项目（名称、描述、图标、颜色）
- [ ] 删除项目
- [ ] 归档项目
- [ ] 收藏项目
- [ ] 项目列表展示
- [ ] 项目切换

#### B. 自定义指令
- [ ] 编辑系统提示词
- [ ] 设置 AI 角色
- [ ] 添加背景知识
- [ ] 定义输出格式
- [ ] 保存指令模板
- [ ] 应用指令到对话

#### C. 项目知识库
- [ ] 上传文档（Markdown, PDF, TXT, 代码）
- [ ] 文档列表展示
- [ ] 文档预览
- [ ] 文档搜索（全文搜索）
- [ ] 文档标签
- [ ] 文档删除

### 超级记忆系统

#### A. 四层记忆
- [ ] 工作记忆（Working Memory）- 当前对话上下文
- [ ] 语义记忆（Semantic Memory）- 向量检索
- [ ] 关系记忆（Relational Memory）- 知识图谱
- [ ] 时序记忆（Temporal Memory）- 演化追踪

#### B. RAG 检索
- [ ] 文档向量化（Embeddings）
- [ ] 相似度搜索
- [ ] 上下文增强生成
- [ ] 引用追踪

#### C. 高级功能
- [ ] 主动关联推荐
- [ ] 时间旅行查询
- [ ] 记忆去重
- [ ] 冲突检测
- [ ] 记忆精炼（定时任务）

---

## 🗄️ 数据库设计

### 表结构

```sql
-- Projects 表
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '📁',
  color TEXT DEFAULT '#D4AF37',
  owner_id TEXT NOT NULL,
  custom_instructions TEXT,  -- JSON: {systemPrompt, role, background, outputFormat}
  default_model TEXT,
  status TEXT DEFAULT 'active',  -- active, completed, archived
  is_favorite BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Project Documents 表
CREATE TABLE project_documents (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,  -- markdown, pdf, text, code
  content TEXT,
  file_path TEXT,
  file_size INTEGER,
  embedding_vector TEXT,  -- JSON array of float
  tags TEXT,  -- 逗号分隔
  created_at TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 文档全文搜索
CREATE VIRTUAL TABLE documents_fts USING fts5(
  document_id UNINDEXED,
  project_id UNINDEXED,
  name,
  content,
  tags
);

-- Memory 表（四层合一）
CREATE TABLE memories (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  conversation_id TEXT,
  project_id TEXT,
  layer TEXT NOT NULL,  -- working, semantic, relational, temporal
  content TEXT NOT NULL,
  embedding_vector TEXT,  -- for semantic layer
  entities TEXT,  -- for relational layer
  timestamp INTEGER NOT NULL,
  importance_score REAL DEFAULT 0.5,
  metadata TEXT,  -- JSON
  ttl INTEGER,  -- for working memory
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE INDEX idx_memories_layer ON memories(layer, user_id);
CREATE INDEX idx_memories_project ON memories(project_id);
CREATE INDEX idx_memories_timestamp ON memories(timestamp DESC);

-- Entity Relations 表（关系图谱）
CREATE TABLE entity_relations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  source_entity TEXT NOT NULL,
  target_entity TEXT NOT NULL,
  relation_type TEXT NOT NULL,
  strength REAL DEFAULT 0.5,
  source_conversation TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_relations_source ON entity_relations(source_entity);
CREATE INDEX idx_relations_target ON entity_relations(target_entity);
```

---

## 📁 文件结构

```
modules/01-projects-memory/
├── README.md                       ✅ 本文件
├── CHECKLIST.md                    ⏳ 开发检查清单
├── database/
│   ├── schema.sql                  ⏳ 数据库表结构
│   └── seed-data.sql               ⏳ 测试数据
├── models/
│   ├── Project.ts                  ⏳ 项目模型
│   ├── CustomInstructions.ts       ⏳ 自定义指令
│   ├── ProjectDocument.ts          ⏳ 文档模型
│   └── Memory.ts                   ⏳ 记忆模型
├── services/
│   ├── ProjectService.ts           ⏳ 项目 CRUD
│   ├── DocumentService.ts          ⏳ 文档管理
│   ├── WorkingMemoryService.ts     ⏳ 工作记忆
│   ├── SemanticMemoryService.ts    ⏳ 语义记忆
│   ├── RelationalMemoryService.ts  ⏳ 关系记忆
│   ├── TemporalMemoryService.ts    ⏳ 时序记忆
│   ├── MemoryOrchestrator.ts       ⏳ 记忆编排
│   ├── RAGService.ts               ⏳ RAG 服务
│   └── EmbeddingService.ts         ⏳ 向量化服务
├── components/
│   ├── ProjectList.tsx             ⏳ 项目列表
│   ├── ProjectCard.tsx             ⏳ 项目卡片
│   ├── ProjectDetail.tsx           ⏳ 项目详情
│   ├── CustomInstructionsEditor.tsx ⏳ 指令编辑器
│   ├── KnowledgeBase.tsx           ⏳ 知识库管理
│   ├── DocumentList.tsx            ⏳ 文档列表
│   ├── MemoryPanel.tsx             ⏳ 记忆面板
│   └── MemoryTimeline.tsx          ⏳ 记忆时间线
├── store/
│   └── projectMemoryStore.ts       ⏳ 状态管理
├── utils/
│   ├── vector-utils.ts             ⏳ 向量工具
│   ├── graph-utils.ts              ⏳ 图谱工具
│   └── rag-utils.ts                ⏳ RAG 工具
├── types/
│   └── index.ts                    ⏳ TypeScript 类型
├── tests/
│   └── *.test.ts                   ⏳ 测试文件
└── COMPLETION.md                   ⏳ 完成报告
```

---

## 🔌 API 接口定义

### ProjectService API

```typescript
export class ProjectService {
  /**
   * 创建项目
   */
  async createProject(data: {
    name: string;
    description?: string;
    icon?: string;
    color?: string;
    customInstructions?: CustomInstructions;
  }): Promise<Project>;
  
  /**
   * 获取项目列表
   */
  async getProjects(userId: string): Promise<Project[]>;
  
  /**
   * 获取项目详情
   */
  async getProject(id: string): Promise<Project>;
  
  /**
   * 更新项目
   */
  async updateProject(id: string, data: Partial<Project>): Promise<Project>;
  
  /**
   * 删除项目
   */
  async deleteProject(id: string): Promise<void>;
  
  /**
   * 归档项目
   */
  async archiveProject(id: string): Promise<void>;
}
```

### MemoryOrchestrator API

```typescript
export class MemoryOrchestrator {
  /**
   * 存储记忆
   */
  async storeMemory(input: {
    content: string;
    userId: string;
    conversationId: string;
    projectId?: string;
  }): Promise<{ memoryId: string; layers: string[] }>;
  
  /**
   * 检索记忆（多维度融合）
   */
  async retrieveMemories(context: {
    query: string;
    userId: string;
    projectId?: string;
    topK?: number;
  }): Promise<Memory[]>;
  
  /**
   * RAG 增强生成
   */
  async enhanceWithRAG(input: {
    query: string;
    projectId: string;
    customInstructions?: CustomInstructions;
  }): Promise<{
    enhancedPrompt: string;
    sourceDocuments: Document[];
  }>;
  
  /**
   * 主动推荐
   */
  async suggestRelatedMemories(input: {
    currentTopic: string;
    userId: string;
  }): Promise<Array<{ memory: Memory; score: number; reason: string }>>;
  
  /**
   * 时间旅行
   */
  async timeTravelQuery(input: {
    entity: string;
    daysAgo: number;
    userId: string;
  }): Promise<{ time: Date; state: string }>;
}
```

---

## 🧪 测试要求

### 单元测试
```typescript
// ProjectService.test.ts
describe('ProjectService', () => {
  test('should create project', async () => {
    const project = await projectService.createProject({
      name: 'Test Project',
      description: 'Test Description'
    });
    expect(project.id).toBeDefined();
    expect(project.name).toBe('Test Project');
  });
  
  // ... 更多测试
});

// MemoryOrchestrator.test.ts
describe('MemoryOrchestrator', () => {
  test('should store and retrieve memory', async () => {
    const { memoryId } = await orchestrator.storeMemory({
      content: 'Test memory',
      userId: 'user-1',
      conversationId: 'conv-1'
    });
    
    const memories = await orchestrator.retrieveMemories({
      query: 'Test',
      userId: 'user-1'
    });
    
    expect(memories.length).toBeGreaterThan(0);
  });
});
```

### 性能测试
- 项目列表加载 < 100ms
- 文档搜索 < 200ms
- 记忆检索 < 150ms
- RAG 增强 < 500ms

---

## 📚 参考资源

### 已有代码
- `/超越Claude桌面版的记忆系统/` - 完整的记忆系统实现
- `src/components/` - 现有 UI 组件风格
- `src/store/chatStore.ts` - 状态管理参考
- `electron/services/memory-manager.js` - 现有记忆管理

### 技术文档
- Bedrock Embeddings API
- SQLite FTS5 文档
- 向量相似度算法
- CRDT 协作算法

---

## ✅ 验收标准

### 功能完整性
- [ ] 可以创建和管理项目
- [ ] 自定义指令可以应用到对话
- [ ] 可以上传文档并搜索
- [ ] RAG 检索能找到相关文档
- [ ] 记忆系统能主动推荐

### 技术指标
- [ ] TypeScript 无错误
- [ ] 测试覆盖率 > 80%
- [ ] 所有 API 有文档
- [ ] 性能达标

### 用户体验
- [ ] UI 遵循 Eva 设计系统
- [ ] 操作流畅（无卡顿）
- [ ] 错误提示友好
- [ ] 功能直观易用

---

## 🚀 开始开发

### Step 1: 环境准备
```bash
cd modules/01-projects-memory
npm init -y
npm install @aws-sdk/client-bedrock-runtime better-sqlite3 
```

### Step 2: 创建基础代码
1. 先实现数据库 schema
2. 然后实现 Services
3. 再实现 Components
4. 最后集成测试

### Step 3: 每日检查
- 每天提交代码到 git
- 更新 CHECKLIST.md
- 记录遇到的问题

---

## 💡 开发提示

### Projects 开发技巧
- 先做简单的 CRUD，再做复杂的知识库
- UI 可以参考 Notion 的项目管理
- 自定义指令就是一个大文本框，不要搞太复杂

### Memory 开发技巧
- 四层记忆可以先做前两层（工作+语义）
- 向量化可以先用简单的 TF-IDF，后期再换 Embeddings
- RAG 的核心就是：检索文档 + 拼接 Prompt
- 性能优化：多用缓存

---

**准备好了吗？开始编码吧！** 💻

