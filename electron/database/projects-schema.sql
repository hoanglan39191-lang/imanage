-- =====================================================
-- Module 1: Projects + Memory System - Database Schema
-- =====================================================
-- 创建时间: 2025-11-10
-- 数据库: SQLite 3
-- 特性: FTS5 全文搜索, JSON 支持, 外键约束
-- =====================================================

-- ==================== Projects 项目表 ====================

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '📁',
  color TEXT DEFAULT '#D4AF37',
  owner_id TEXT NOT NULL DEFAULT 'default-user',
  custom_instructions TEXT,  -- JSON: {systemPrompt, role, background, outputFormat}
  default_model TEXT,
  status TEXT DEFAULT 'active',  -- active, completed, archived
  is_favorite INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  
  CHECK (status IN ('active', 'completed', 'archived')),
  CHECK (is_favorite IN (0, 1))
);

-- Projects 索引
CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_favorite ON projects(is_favorite, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_updated ON projects(updated_at DESC);

-- ==================== Project Documents 文档表 ====================

CREATE TABLE IF NOT EXISTS project_documents (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,  -- markdown, pdf, text, code
  content TEXT,
  file_path TEXT,
  file_size INTEGER DEFAULT 0,
  embedding_vector TEXT,  -- JSON array of float [0.1, 0.2, ...]
  tags TEXT,  -- 逗号分隔: "tag1,tag2,tag3"
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CHECK (type IN ('markdown', 'pdf', 'text', 'code', 'json', 'html'))
);

-- Documents 索引
CREATE INDEX IF NOT EXISTS idx_documents_project ON project_documents(project_id);
CREATE INDEX IF NOT EXISTS idx_documents_type ON project_documents(type);
CREATE INDEX IF NOT EXISTS idx_documents_created ON project_documents(created_at DESC);

-- ==================== 文档全文搜索 (FTS5) ====================

CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5(
  document_id UNINDEXED,
  project_id UNINDEXED,
  name,
  content,
  tags,
  content='project_documents',
  content_rowid='rowid'
);

-- FTS5 同步触发器
CREATE TRIGGER IF NOT EXISTS documents_ai AFTER INSERT ON project_documents BEGIN
  INSERT INTO documents_fts(rowid, document_id, project_id, name, content, tags)
  VALUES (new.rowid, new.id, new.project_id, new.name, new.content, new.tags);
END;

CREATE TRIGGER IF NOT EXISTS documents_ad AFTER DELETE ON project_documents BEGIN
  DELETE FROM documents_fts WHERE rowid = old.rowid;
END;

CREATE TRIGGER IF NOT EXISTS documents_au AFTER UPDATE ON project_documents BEGIN
  DELETE FROM documents_fts WHERE rowid = old.rowid;
  INSERT INTO documents_fts(rowid, document_id, project_id, name, content, tags)
  VALUES (new.rowid, new.id, new.project_id, new.name, new.content, new.tags);
END;

-- ==================== Memories 四层记忆表 ====================

CREATE TABLE IF NOT EXISTS memories (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  conversation_id TEXT,
  project_id TEXT,
  layer TEXT NOT NULL,  -- working, semantic, relational, temporal
  content TEXT NOT NULL,
  embedding_vector TEXT,  -- JSON array for semantic layer
  entities TEXT,  -- JSON array for relational layer: ["entity1", "entity2"]
  timestamp INTEGER NOT NULL,  -- Unix timestamp in milliseconds
  importance_score REAL DEFAULT 0.5,  -- 0.0 - 1.0
  metadata TEXT,  -- JSON: additional context
  ttl INTEGER,  -- Time to live in milliseconds (for working memory)
  
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
  CHECK (layer IN ('working', 'semantic', 'relational', 'temporal')),
  CHECK (importance_score >= 0.0 AND importance_score <= 1.0)
);

-- Memories 索引
CREATE INDEX IF NOT EXISTS idx_memories_layer ON memories(layer, user_id);
CREATE INDEX IF NOT EXISTS idx_memories_project ON memories(project_id);
CREATE INDEX IF NOT EXISTS idx_memories_conversation ON memories(conversation_id);
CREATE INDEX IF NOT EXISTS idx_memories_timestamp ON memories(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_memories_importance ON memories(importance_score DESC);
CREATE INDEX IF NOT EXISTS idx_memories_ttl ON memories(ttl);

-- ==================== Entity Relations 实体关系图谱表 ====================

CREATE TABLE IF NOT EXISTS entity_relations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'default-user',
  source_entity TEXT NOT NULL,
  target_entity TEXT NOT NULL,
  relation_type TEXT NOT NULL,  -- is_a, has_a, related_to, causes, etc.
  strength REAL DEFAULT 0.5,  -- 关系强度 0.0 - 1.0
  source_conversation TEXT,
  source_memory_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  metadata TEXT,  -- JSON: additional context
  
  CHECK (strength >= 0.0 AND strength <= 1.0)
);

-- Entity Relations 索引
CREATE INDEX IF NOT EXISTS idx_relations_source ON entity_relations(source_entity);
CREATE INDEX IF NOT EXISTS idx_relations_target ON entity_relations(target_entity);
CREATE INDEX IF NOT EXISTS idx_relations_type ON entity_relations(relation_type);
CREATE INDEX IF NOT EXISTS idx_relations_user ON entity_relations(user_id);
CREATE INDEX IF NOT EXISTS idx_relations_strength ON entity_relations(strength DESC);

-- 复合索引：优化图遍历查询
CREATE INDEX IF NOT EXISTS idx_relations_graph ON entity_relations(source_entity, target_entity, strength DESC);

-- ==================== 数据库元信息表 ====================

CREATE TABLE IF NOT EXISTS schema_version (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL,
  description TEXT
);

-- 插入初始版本
INSERT OR IGNORE INTO schema_version (version, applied_at, description)
VALUES (1, datetime('now'), 'Initial schema: Projects + Memory System v1.0');

-- ==================== 视图: 便捷查询 ====================

-- 项目统计视图
CREATE VIEW IF NOT EXISTS project_stats AS
SELECT 
  p.id,
  p.name,
  COUNT(DISTINCT pd.id) as document_count,
  COUNT(DISTINCT m.id) as memory_count,
  MAX(p.updated_at) as last_updated
FROM projects p
LEFT JOIN project_documents pd ON p.id = pd.project_id
LEFT JOIN memories m ON p.id = m.project_id
GROUP BY p.id, p.name;

-- 最近活跃项目视图
CREATE VIEW IF NOT EXISTS recent_projects AS
SELECT 
  p.*,
  COUNT(m.id) as recent_memory_count
FROM projects p
LEFT JOIN memories m ON p.id = m.project_id 
  AND m.timestamp > (strftime('%s', 'now') - 7 * 24 * 60 * 60) * 1000  -- 最近7天
WHERE p.status = 'active'
GROUP BY p.id
ORDER BY p.updated_at DESC;

-- ==================== 维护任务 ====================

-- 清理过期工作记忆的触发器将在应用层实现
-- 定期任务：
-- 1. 清理 TTL 过期的工作记忆
-- 2. 精炼重复的语义记忆
-- 3. 优化数据库 (VACUUM, ANALYZE)

-- =====================================================
-- Schema 创建完成
-- =====================================================

