-- ============================================
-- iManage Chat - Teams System Database Schema
-- Module 2: Teams 团队协作系统
-- ============================================

-- ============================================
-- Teams 主表
-- ============================================
CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  logo TEXT,                          -- Logo URL 或 emoji
  owner_id TEXT NOT NULL,
  settings TEXT,                      -- JSON 格式的团队设置
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT                     -- 软删除
);

CREATE INDEX idx_teams_owner ON teams(owner_id);
CREATE INDEX idx_teams_created ON teams(created_at DESC);

-- ============================================
-- Team Members 成员表
-- ============================================
CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,                 -- owner, admin, member, guest
  status TEXT DEFAULT 'active',       -- active, inactive, suspended
  joined_at TEXT NOT NULL,
  last_active_at TEXT,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  UNIQUE(team_id, user_id)
);

CREATE INDEX idx_team_members_team ON team_members(team_id);
CREATE INDEX idx_team_members_user ON team_members(user_id);
CREATE INDEX idx_team_members_role ON team_members(team_id, role);

-- ============================================
-- Team Invitations 邀请表
-- ============================================
CREATE TABLE IF NOT EXISTS team_invitations (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,                 -- admin, member, guest
  token TEXT UNIQUE NOT NULL,         -- 邀请令牌
  status TEXT DEFAULT 'pending',      -- pending, accepted, rejected, expired
  invited_by TEXT NOT NULL,           -- user_id
  message TEXT,                       -- 邀请留言
  expires_at TEXT NOT NULL,           -- 过期时间（7天）
  accepted_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

CREATE INDEX idx_invitations_team ON team_invitations(team_id);
CREATE INDEX idx_invitations_email ON team_invitations(email);
CREATE INDEX idx_invitations_token ON team_invitations(token);
CREATE INDEX idx_invitations_status ON team_invitations(status);

-- ============================================
-- Shared Resources 共享资源表
-- ============================================
CREATE TABLE IF NOT EXISTS shared_resources (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL,        -- project, conversation, document
  resource_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  shared_by TEXT NOT NULL,            -- user_id
  permission TEXT DEFAULT 'view',     -- view, edit, admin
  shared_at TEXT NOT NULL,
  expires_at TEXT,                    -- 可选的过期时间
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  UNIQUE(resource_type, resource_id, team_id)
);

CREATE INDEX idx_shared_resources_team ON shared_resources(team_id);
CREATE INDEX idx_shared_resources_type ON shared_resources(resource_type, resource_id);

-- ============================================
-- Team Activity 活动日志表
-- ============================================
CREATE TABLE IF NOT EXISTS team_activity (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,               -- created, updated, deleted, shared, invited, etc.
  resource_type TEXT,                 -- team, project, conversation, member
  resource_id TEXT,
  resource_name TEXT,                 -- 资源名称（用于显示）
  details TEXT,                       -- JSON 格式的详细信息
  created_at TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

CREATE INDEX idx_activity_team ON team_activity(team_id, created_at DESC);
CREATE INDEX idx_activity_user ON team_activity(user_id, created_at DESC);

-- ============================================
-- Team Usage Stats 使用统计表
-- ============================================
CREATE TABLE IF NOT EXISTS team_usage_stats (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  date TEXT NOT NULL,                 -- YYYY-MM-DD
  messages_count INTEGER DEFAULT 0,
  tokens_used INTEGER DEFAULT 0,
  api_calls INTEGER DEFAULT 0,
  documents_uploaded INTEGER DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  UNIQUE(team_id, date)
);

CREATE INDEX idx_usage_stats_team ON team_usage_stats(team_id, date DESC);

-- ============================================
-- Triggers 触发器
-- ============================================

-- 自动更新 teams 的 updated_at
CREATE TRIGGER IF NOT EXISTS update_teams_timestamp 
AFTER UPDATE ON teams
BEGIN
  UPDATE teams SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- 自动记录团队活动
CREATE TRIGGER IF NOT EXISTS log_team_creation 
AFTER INSERT ON teams
BEGIN
  INSERT INTO team_activity (
    id, team_id, user_id, action, resource_type, resource_id, resource_name, created_at
  ) VALUES (
    'activity_' || substr(hex(randomblob(16)), 1, 16),
    NEW.id,
    NEW.owner_id,
    'created',
    'team',
    NEW.id,
    NEW.name,
    datetime('now')
  );
END;

-- 自动记录成员加入
CREATE TRIGGER IF NOT EXISTS log_member_joined 
AFTER INSERT ON team_members
BEGIN
  INSERT INTO team_activity (
    id, team_id, user_id, action, resource_type, resource_id, details, created_at
  ) VALUES (
    'activity_' || substr(hex(randomblob(16)), 1, 16),
    NEW.team_id,
    NEW.user_id,
    'joined',
    'member',
    NEW.id,
    json_object('role', NEW.role, 'email', NEW.email),
    datetime('now')
  );
END;

-- ============================================
-- Views 视图（便于查询）
-- ============================================

-- 团队成员详情视图
CREATE VIEW IF NOT EXISTS team_members_detail AS
SELECT 
  tm.id,
  tm.team_id,
  tm.user_id,
  tm.email,
  tm.role,
  tm.status,
  tm.joined_at,
  tm.last_active_at,
  t.name as team_name
FROM team_members tm
JOIN teams t ON tm.team_id = t.id
WHERE tm.status = 'active';

-- 团队统计视图
CREATE VIEW IF NOT EXISTS team_stats AS
SELECT 
  t.id as team_id,
  t.name,
  COUNT(DISTINCT tm.user_id) as member_count,
  COUNT(DISTINCT sr.id) as shared_resources_count,
  MAX(ta.created_at) as last_activity_at
FROM teams t
LEFT JOIN team_members tm ON t.id = tm.team_id AND tm.status = 'active'
LEFT JOIN shared_resources sr ON t.id = sr.team_id
LEFT JOIN team_activity ta ON t.id = ta.team_id
WHERE t.deleted_at IS NULL
GROUP BY t.id;

-- ============================================
-- 初始化完成
-- ============================================
-- Schema Version: 1.0.0
-- Created: 2025-11-10

