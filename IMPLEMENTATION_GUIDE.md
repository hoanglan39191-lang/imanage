# 🛠️ Eva Chat v2.0 技术实现指南

## Projects + Team Collaboration 详细实现方案

---

## 📋 目录

1. [数据库设计](#数据库设计)
2. [API 设计](#api-设计)
3. [前端组件](#前端组件)
4. [状态管理](#状态管理)
5. [关键算法](#关键算法)

---

## 🗄️ 数据库设计

### 完整的数据库架构

```sql
-- ============================================
-- 用户系统
-- ============================================

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- ============================================
-- 项目系统（Projects）
-- ============================================

-- 项目主表
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '📁',
  color TEXT DEFAULT '#D4AF37',
  owner_id TEXT NOT NULL,
  team_id TEXT,                         -- 所属团队（NULL 表示个人项目）
  custom_instructions TEXT,             -- JSON 格式的自定义指令
  default_model TEXT,
  status TEXT DEFAULT 'active',         -- active, completed, archived
  is_favorite BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  archived_at TEXT,
  FOREIGN KEY (owner_id) REFERENCES users(id),
  FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- 项目成员（用于共享项目）
CREATE TABLE project_members (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,                   -- owner, admin, editor, viewer
  joined_at TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(project_id, user_id)
);

-- 项目文档（知识库）
CREATE TABLE project_documents (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,                   -- markdown, pdf, text, code, image
  content TEXT,                         -- 文本内容
  file_path TEXT,                       -- 文件路径
  file_size INTEGER,
  mime_type TEXT,
  embedding_vector TEXT,                -- 向量嵌入（用于 RAG）
  metadata TEXT,                        -- JSON 格式的元数据
  tags TEXT,                            -- 逗号分隔的标签
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 文档全文搜索索引
CREATE VIRTUAL TABLE project_documents_fts USING fts5(
  document_id UNINDEXED,
  project_id UNINDEXED,
  name,
  content,
  tags
);

-- 项目标签
CREATE TABLE project_tags (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  UNIQUE(project_id, name)
);

-- ============================================
-- 对话系统（增强）
-- ============================================

-- 对话表（添加项目关联）
ALTER TABLE conversations ADD COLUMN project_id TEXT;
ALTER TABLE conversations ADD COLUMN is_pinned BOOLEAN DEFAULT 0;
ALTER TABLE conversations ADD COLUMN tags TEXT;

-- ============================================
-- 团队系统（Teams）
-- ============================================

-- 团队主表
CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  logo TEXT,
  owner_id TEXT NOT NULL,
  settings TEXT,                        -- JSON 格式的团队设置
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- 团队成员
CREATE TABLE team_members (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,                   -- owner, admin, member, guest
  email TEXT,
  invitation_status TEXT DEFAULT 'accepted', -- pending, accepted, rejected
  joined_at TEXT NOT NULL,
  invited_by TEXT,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (invited_by) REFERENCES users(id),
  UNIQUE(team_id, user_id)
);

-- 团队邀请
CREATE TABLE team_invitations (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  invited_by TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'pending',        -- pending, accepted, expired
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  FOREIGN KEY (invited_by) REFERENCES users(id)
);

-- ============================================
-- 共享和权限
-- ============================================

-- 共享资源
CREATE TABLE shared_resources (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL,          -- conversation, project, document
  resource_id TEXT NOT NULL,
  shared_with_type TEXT NOT NULL,       -- team, user, public
  shared_with_id TEXT,                  -- team_id 或 user_id
  permission TEXT NOT NULL,             -- view, edit, admin
  shared_by TEXT NOT NULL,
  shared_at TEXT NOT NULL,
  expires_at TEXT,
  FOREIGN KEY (shared_by) REFERENCES users(id)
);

-- ============================================
-- 协作功能
-- ============================================

-- 评论系统
CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL,          -- conversation, document, project
  resource_id TEXT NOT NULL,
  parent_id TEXT,                       -- 回复评论
  user_id TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (parent_id) REFERENCES comments(id)
);

-- 活动日志
CREATE TABLE activity_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,                 -- create, update, delete, share
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  details TEXT,                         -- JSON 格式的详情
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 在线状态
CREATE TABLE user_presence (
  user_id TEXT PRIMARY KEY,
  status TEXT NOT NULL,                 -- online, away, busy, offline
  last_seen TEXT NOT NULL,
  current_project TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- 工作流系统
-- ============================================

CREATE TABLE workflows (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  project_id TEXT,
  team_id TEXT,
  trigger_type TEXT NOT NULL,           -- schedule, event, webhook, manual
  trigger_config TEXT NOT NULL,         -- JSON 配置
  actions TEXT NOT NULL,                -- JSON 数组的动作
  enabled BOOLEAN DEFAULT 1,
  last_run_at TEXT,
  next_run_at TEXT,
  run_count INTEGER DEFAULT 0,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (team_id) REFERENCES teams(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 工作流执行历史
CREATE TABLE workflow_runs (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL,
  status TEXT NOT NULL,                 -- success, failure, running
  trigger_data TEXT,
  result TEXT,
  error TEXT,
  duration INTEGER,                     -- 毫秒
  started_at TEXT NOT NULL,
  completed_at TEXT,
  FOREIGN KEY (workflow_id) REFERENCES workflows(id)
);

-- ============================================
-- 使用统计
-- ============================================

CREATE TABLE usage_stats (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  team_id TEXT,
  date TEXT NOT NULL,                   -- YYYY-MM-DD
  tokens_used INTEGER DEFAULT 0,
  messages_sent INTEGER DEFAULT 0,
  api_calls INTEGER DEFAULT 0,
  documents_uploaded INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (team_id) REFERENCES teams(id),
  UNIQUE(user_id, team_id, date)
);

-- ============================================
-- 索引优化
-- ============================================

CREATE INDEX idx_projects_owner ON projects(owner_id);
CREATE INDEX idx_projects_team ON projects(team_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_project_documents_project ON project_documents(project_id);
CREATE INDEX idx_conversations_project ON conversations(project_id);
CREATE INDEX idx_team_members_team ON team_members(team_id);
CREATE INDEX idx_team_members_user ON team_members(user_id);
CREATE INDEX idx_shared_resources_type ON shared_resources(resource_type, resource_id);
CREATE INDEX idx_comments_resource ON comments(resource_type, resource_id);
CREATE INDEX idx_activity_log_user ON activity_log(user_id, created_at);
CREATE INDEX idx_workflows_project ON workflows(project_id);
CREATE INDEX idx_workflows_team ON workflows(team_id);
```

---

## 🔌 API 设计

### Projects API

```typescript
// ============================================
// Projects API
// ============================================

// 创建项目
POST /api/projects
Body: {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  customInstructions?: CustomInstructions;
  teamId?: string;
}
Response: { project: Project }

// 获取项目列表
GET /api/projects
Query: {
  teamId?: string;
  status?: 'active' | 'completed' | 'archived';
  favorite?: boolean;
}
Response: { projects: Project[] }

// 获取项目详情
GET /api/projects/:id
Response: { project: Project }

// 更新项目
PATCH /api/projects/:id
Body: Partial<Project>
Response: { project: Project }

// 删除项目
DELETE /api/projects/:id
Response: { success: boolean }

// 归档项目
POST /api/projects/:id/archive
Response: { project: Project }

// ============================================
// Project Documents API
// ============================================

// 上传文档
POST /api/projects/:projectId/documents
Body: FormData {
  file: File;
  tags?: string[];
}
Response: { document: Document }

// 获取文档列表
GET /api/projects/:projectId/documents
Query: {
  tags?: string[];
  type?: string;
}
Response: { documents: Document[] }

// 搜索文档
GET /api/projects/:projectId/documents/search
Query: { q: string }
Response: { documents: Document[] }

// 删除文档
DELETE /api/projects/:projectId/documents/:documentId
Response: { success: boolean }

// ============================================
// Project Members API
// ============================================

// 添加成员
POST /api/projects/:projectId/members
Body: {
  userId: string;
  role: 'admin' | 'editor' | 'viewer';
}
Response: { member: ProjectMember }

// 获取成员列表
GET /api/projects/:projectId/members
Response: { members: ProjectMember[] }

// 更新成员角色
PATCH /api/projects/:projectId/members/:userId
Body: { role: string }
Response: { member: ProjectMember }

// 移除成员
DELETE /api/projects/:projectId/members/:userId
Response: { success: boolean }
```

### Teams API

```typescript
// ============================================
// Teams API
// ============================================

// 创建团队
POST /api/teams
Body: {
  name: string;
  description?: string;
  logo?: string;
}
Response: { team: Team }

// 获取团队列表
GET /api/teams
Response: { teams: Team[] }

// 获取团队详情
GET /api/teams/:id
Response: { team: Team }

// 更新团队
PATCH /api/teams/:id
Body: Partial<Team>
Response: { team: Team }

// 删除团队
DELETE /api/teams/:id
Response: { success: boolean }

// ============================================
// Team Members API
// ============================================

// 邀请成员
POST /api/teams/:teamId/invitations
Body: {
  email: string;
  role: 'admin' | 'member' | 'guest';
}
Response: { invitation: Invitation }

// 接受邀请
POST /api/teams/invitations/:token/accept
Response: { team: Team }

// 获取成员列表
GET /api/teams/:teamId/members
Response: { members: TeamMember[] }

// 更新成员角色
PATCH /api/teams/:teamId/members/:userId
Body: { role: string }
Response: { member: TeamMember }

// 移除成员
DELETE /api/teams/:teamId/members/:userId
Response: { success: boolean }

// ============================================
// Team Resources API
// ============================================

// 获取团队项目
GET /api/teams/:teamId/projects
Response: { projects: Project[] }

// 获取团队使用统计
GET /api/teams/:teamId/stats
Query: { startDate?: string; endDate?: string }
Response: { stats: UsageStats }

// 获取团队活动日志
GET /api/teams/:teamId/activity
Query: { limit?: number; offset?: number }
Response: { activities: Activity[] }
```

---

## 🎨 前端组件设计

### 项目相关组件

```typescript
// ============================================
// Projects/ProjectList.tsx
// ============================================

import React from 'react';
import { useProjectStore } from '../store/projectStore';

export default function ProjectList() {
  const { projects, currentProject, setCurrentProject } = useProjectStore();
  
  return (
    <div className="project-list">
      <div className="project-list-header">
        <h2>项目</h2>
        <button onClick={createProject}>+ 新建</button>
      </div>
      
      <div className="project-grid">
        {projects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            isActive={project.id === currentProject?.id}
            onClick={() => setCurrentProject(project)}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// Projects/ProjectCard.tsx
// ============================================

interface ProjectCardProps {
  project: Project;
  isActive: boolean;
  onClick: () => void;
}

export function ProjectCard({ project, isActive, onClick }: ProjectCardProps) {
  return (
    <div
      className={`project-card ${isActive ? 'active' : ''}`}
      onClick={onClick}
      style={{ borderLeft: `4px solid ${project.color}` }}
    >
      <div className="project-icon">{project.icon}</div>
      <div className="project-info">
        <h3>{project.name}</h3>
        <p>{project.description}</p>
        <div className="project-meta">
          <span>{project.conversations?.length || 0} 对话</span>
          <span>{project.documents?.length || 0} 文档</span>
        </div>
      </div>
      {project.isFavorite && <span className="favorite-badge">⭐</span>}
    </div>
  );
}

// ============================================
// Projects/CustomInstructions.tsx
// ============================================

export function CustomInstructions({ project }: { project: Project }) {
  const [instructions, setInstructions] = useState(project.customInstructions);
  
  return (
    <div className="custom-instructions">
      <h3>自定义指令</h3>
      
      <div className="instruction-field">
        <label>系统提示词</label>
        <textarea
          value={instructions.systemPrompt}
          onChange={(e) => updateField('systemPrompt', e.target.value)}
          placeholder="定义 AI 的行为和目标..."
          rows={5}
        />
      </div>
      
      <div className="instruction-field">
        <label>AI 角色</label>
        <input
          value={instructions.role}
          onChange={(e) => updateField('role', e.target.value)}
          placeholder="例如：资深 Python 开发工程师"
        />
      </div>
      
      <div className="instruction-field">
        <label>背景知识</label>
        <textarea
          value={instructions.background}
          onChange={(e) => updateField('background', e.target.value)}
          placeholder="提供项目相关的背景信息..."
          rows={3}
        />
      </div>
      
      <div className="instruction-field">
        <label>输出格式</label>
        <textarea
          value={instructions.outputFormat}
          onChange={(e) => updateField('outputFormat', e.target.value)}
          placeholder="定义回答的格式..."
          rows={3}
        />
      </div>
      
      <button onClick={saveInstructions}>保存指令</button>
    </div>
  );
}

// ============================================
// Projects/KnowledgeBase.tsx
// ============================================

export function KnowledgeBase({ project }: { project: Project }) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploading, setUploading] = useState(false);
  
  const handleFileUpload = async (files: FileList) => {
    setUploading(true);
    for (const file of Array.from(files)) {
      await uploadDocument(project.id, file);
    }
    setUploading(false);
    refreshDocuments();
  };
  
  return (
    <div className="knowledge-base">
      <div className="kb-header">
        <h3>知识库</h3>
        <FileUploadButton onUpload={handleFileUpload} />
      </div>
      
      <div className="kb-stats">
        <span>{documents.length} 个文档</span>
        <span>{formatBytes(totalSize)} 总大小</span>
      </div>
      
      <div className="kb-search">
        <input
          type="search"
          placeholder="搜索文档..."
          onChange={(e) => searchDocuments(e.target.value)}
        />
      </div>
      
      <div className="document-list">
        {documents.map(doc => (
          <DocumentItem
            key={doc.id}
            document={doc}
            onDelete={() => deleteDocument(doc.id)}
          />
        ))}
      </div>
      
      {uploading && <LoadingOverlay message="上传中..." />}
    </div>
  );
}
```

### 团队协作组件

```typescript
// ============================================
// Teams/TeamDashboard.tsx
// ============================================

export function TeamDashboard({ team }: { team: Team }) {
  const { stats, members, activity } = useTeamData(team.id);
  
  return (
    <div className="team-dashboard">
      <TeamHeader team={team} />
      
      <div className="dashboard-grid">
        {/* 使用统计 */}
        <StatsCard
          title="本月使用"
          stats={[
            { label: 'Messages', value: stats.messagesCount },
            { label: 'Tokens', value: formatNumber(stats.tokensUsed) },
            { label: 'API Calls', value: stats.apiCalls }
          ]}
        />
        
        {/* 团队成员 */}
        <MembersCard members={members} />
        
        {/* 最近活动 */}
        <ActivityFeed activities={activity} />
        
        {/* 团队项目 */}
        <ProjectsCard teamId={team.id} />
      </div>
    </div>
  );
}

// ============================================
// Collaboration/RealtimeChat.tsx
// ============================================

export function RealtimeChat({ conversationId }: { conversationId: string }) {
  const { messages, onlineMembers } = useRealtimeCollaboration(conversationId);
  
  return (
    <div className="realtime-chat">
      {/* 在线成员列表 */}
      <div className="online-members">
        {onlineMembers.map(member => (
          <MemberAvatar key={member.id} member={member} />
        ))}
      </div>
      
      {/* 消息列表 */}
      <div className="messages">
        {messages.map(msg => (
          <CollaborativeMessage
            key={msg.id}
            message={msg}
            showAuthor={true}
          />
        ))}
      </div>
      
      {/* 正在输入指示器 */}
      <TypingIndicator members={typingMembers} />
    </div>
  );
}
```

---

## 🏪 状态管理

### Project Store

```typescript
// src/store/projectStore.ts

import { create } from 'zustand';
import { Project, CustomInstructions, Document } from '../types';

interface ProjectState {
  // 状态
  projects: Project[];
  currentProject: Project | null;
  documents: Document[];
  
  // Actions
  loadProjects: () => Promise<void>;
  createProject: (data: Partial<Project>) => Promise<Project>;
  updateProject: (id: string, data: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  setCurrentProject: (project: Project | null) => void;
  
  // Documents
  loadDocuments: (projectId: string) => Promise<void>;
  uploadDocument: (projectId: string, file: File) => Promise<Document>;
  deleteDocument: (documentId: string) => Promise<void>;
  searchDocuments: (query: string) => Promise<Document[]>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  currentProject: null,
  documents: [],
  
  loadProjects: async () => {
    const response = await window.electronAPI.projects.list();
    if (response.success) {
      set({ projects: response.data });
    }
  },
  
  createProject: async (data) => {
    const response = await window.electronAPI.projects.create(data);
    if (response.success) {
      set(state => ({
        projects: [...state.projects, response.data]
      }));
      return response.data;
    }
  },
  
  setCurrentProject: (project) => {
    set({ currentProject: project });
    if (project) {
      get().loadDocuments(project.id);
    }
  },
  
  // ... 其他方法
}));
```

### Team Store

```typescript
// src/store/teamStore.ts

interface TeamState {
  teams: Team[];
  currentTeam: Team | null;
  members: TeamMember[];
  
  loadTeams: () => Promise<void>;
  createTeam: (data: Partial<Team>) => Promise<Team>;
  inviteMember: (teamId: string, email: string, role: string) => Promise<void>;
  removeMember: (teamId: string, userId: string) => Promise<void>;
}

export const useTeamStore = create<TeamState>((set) => ({
  // 实现类似 projectStore
}));
```

---

## 🧮 关键算法

### RAG 检索算法

```typescript
// src/services/rag-service.ts

class RAGService {
  /**
   * 1. 文档向量化
   */
  async vectorizeDocument(document: Document): Promise<void> {
    // 分块
    const chunks = this.chunkDocument(document.content, 500);
    
    // 为每个块生成嵌入向量
    const embeddings = await Promise.all(
      chunks.map(chunk => this.getEmbedding(chunk))
    );
    
    // 存储向量
    await this.storeVectors(document.id, embeddings);
  }
  
  /**
   * 2. 相似度搜索
   */
  async searchSimilar(
    query: string,
    projectId: string,
    k: number = 5
  ): Promise<Document[]> {
    // 查询向量化
    const queryEmbedding = await this.getEmbedding(query);
    
    // 余弦相似度搜索
    const similarDocs = await this.cosineSimilaritySearch(
      queryEmbedding,
      projectId,
      k
    );
    
    return similarDocs;
  }
  
  /**
   * 3. 增强生成
   */
  async generateWithContext(
    query: string,
    projectId: string,
    customInstructions: CustomInstructions
  ): Promise<string> {
    // 检索相关文档
    const relevantDocs = await this.searchSimilar(query, projectId);
    
    // 构建上下文
    const context = relevantDocs
      .map(doc => doc.content)
      .join('\n\n---\n\n');
    
    // 构建最终 Prompt
    const finalPrompt = `
${customInstructions.systemPrompt}

角色: ${customInstructions.role}

背景知识:
${customInstructions.background}

相关文档:
${context}

用户问题: ${query}

请根据以上信息回答问题。${customInstructions.outputFormat}
    `;
    
    // 调用 AI
    return await this.callAI(finalPrompt);
  }
  
  /**
   * 辅助方法：文档分块
   */
  private chunkDocument(content: string, chunkSize: number): string[] {
    // 按段落分块，保证语义完整性
    const paragraphs = content.split('\n\n');
    const chunks: string[] = [];
    let currentChunk = '';
    
    for (const para of paragraphs) {
      if ((currentChunk + para).length > chunkSize) {
        if (currentChunk) chunks.push(currentChunk);
        currentChunk = para;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + para;
      }
    }
    
    if (currentChunk) chunks.push(currentChunk);
    return chunks;
  }
  
  /**
   * 辅助方法：获取嵌入向量
   */
  private async getEmbedding(text: string): Promise<number[]> {
    // 可以使用 OpenAI Embeddings API
    // 或本地模型如 sentence-transformers
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        input: text,
        model: 'text-embedding-ada-002'
      })
    });
    
    const data = await response.json();
    return data.data[0].embedding;
  }
  
  /**
   * 辅助方法：余弦相似度
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    const dotProduct = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
    return dotProduct / (magnitudeA * magnitudeB);
  }
}
```

### 实时协作算法（CRDT）

```typescript
// src/services/collaboration-service.ts

/**
 * 使用 CRDT (Conflict-free Replicated Data Type)
 * 实现无冲突的实时协作
 */
class CollaborationService {
  /**
   * 操作类型
   */
  type Operation = {
    type: 'insert' | 'delete';
    position: number;
    content?: string;
    timestamp: number;
    userId: string;
  };
  
  /**
   * 应用操作
   */
  applyOperation(text: string, op: Operation): string {
    if (op.type === 'insert') {
      return text.slice(0, op.position) + op.content + text.slice(op.position);
    } else {
      return text.slice(0, op.position) + text.slice(op.position + 1);
    }
  }
  
  /**
   * 操作转换（OT Algorithm）
   */
  transformOperation(op1: Operation, op2: Operation): Operation {
    // 如果 op2 在 op1 之前插入，调整 op1 的位置
    if (op2.type === 'insert' && op2.position <= op1.position) {
      return { ...op1, position: op1.position + op2.content!.length };
    }
    
    // 如果 op2 在 op1 之前删除，调整 op1 的位置
    if (op2.type === 'delete' && op2.position < op1.position) {
      return { ...op1, position: op1.position - 1 };
    }
    
    return op1;
  }
  
  /**
   * 合并冲突操作
   */
  mergeOperations(ops: Operation[]): Operation[] {
    // 按时间戳排序
    ops.sort((a, b) => a.timestamp - b.timestamp);
    
    // 应用操作转换
    const transformed: Operation[] = [];
    for (let i = 0; i < ops.length; i++) {
      let op = ops[i];
      for (let j = 0; j < i; j++) {
        op = this.transformOperation(op, transformed[j]);
      }
      transformed.push(op);
    }
    
    return transformed;
  }
}
```

---

## 🚀 下一步实施

### 立即开始
1. 创建数据库 migration 脚本
2. 实现项目基础 API
3. 创建项目 UI 组件
4. 集成到主应用

### 本周目标
1. 完成项目 CRUD 功能
2. 实现自定义指令
3. 开始知识库功能

---

*详细的技术实现指南 - Ready to Code!* 🚀

