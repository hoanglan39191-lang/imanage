# 👥 Module 2: Teams System

## 团队协作系统

**负责**: Cursor #2  
**优先级**: ⭐⭐⭐⭐  
**预计时间**: 5天  
**当前状态**: 📝 准备开始

---

## 🎯 模块目标

实现完整的团队协作功能，让多人可以共享项目和对话。

---

## 📋 功能清单

### A. 团队管理
- [ ] 创建团队
- [ ] 编辑团队（名称、Logo、描述）
- [ ] 删除团队
- [ ] 团队列表
- [ ] 团队切换

### B. 成员管理
- [ ] 邀请成员（通过邮箱）
- [ ] 接受/拒绝邀请
- [ ] 成员列表
- [ ] 修改成员角色
- [ ] 移除成员

### C. 权限控制
- [ ] Owner 权限（所有者）
- [ ] Admin 权限（管理员）
- [ ] Member 权限（成员）
- [ ] Guest 权限（访客）
- [ ] 权限检查中间件

### D. 共享功能
- [ ] 共享项目到团队
- [ ] 共享对话到团队
- [ ] 共享文档到团队
- [ ] 取消共享
- [ ] 查看共享资源列表

### E. 团队协作
- [ ] 在线状态显示
- [ ] 活动日志
- [ ] 使用统计
- [ ] 团队仪表盘

---

## 🗄️ 数据库设计

```sql
-- Teams 表
CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  logo TEXT,
  owner_id TEXT NOT NULL,
  settings TEXT,  -- JSON
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Team Members 表
CREATE TABLE team_members (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,  -- owner, admin, member, guest
  email TEXT,
  status TEXT DEFAULT 'active',
  joined_at TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  UNIQUE(team_id, user_id)
);

-- Invitations 表
CREATE TABLE team_invitations (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'pending',
  invited_by TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- Shared Resources 表
CREATE TABLE shared_resources (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL,  -- project, conversation, document
  resource_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  shared_by TEXT NOT NULL,
  permission TEXT DEFAULT 'view',  -- view, edit
  shared_at TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- Activity Log 表
CREATE TABLE team_activity (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id TEXT,
  details TEXT,  -- JSON
  created_at TEXT NOT NULL,
  FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);
```

---

## 📁 文件结构

```
modules/02-teams/
├── README.md                       ✅ 本文件
├── CHECKLIST.md                    ⏳ 开发检查清单
├── database/
│   ├── schema.sql                  ⏳
│   └── seed-data.sql               ⏳
├── models/
│   ├── Team.ts                     ⏳
│   ├── TeamMember.ts               ⏳
│   ├── Invitation.ts               ⏳
│   └── SharedResource.ts           ⏳
├── services/
│   ├── TeamService.ts              ⏳ 团队 CRUD
│   ├── MemberService.ts            ⏳ 成员管理
│   ├── InvitationService.ts        ⏳ 邀请系统
│   ├── PermissionService.ts        ⏳ 权限控制
│   └── ActivityService.ts          ⏳ 活动日志
├── components/
│   ├── TeamList.tsx                ⏳
│   ├── TeamCard.tsx                ⏳
│   ├── TeamDetail.tsx              ⏳
│   ├── TeamDashboard.tsx           ⏳
│   ├── MemberManagement.tsx        ⏳
│   ├── InviteModal.tsx             ⏳
│   └── ActivityFeed.tsx            ⏳
├── store/
│   └── teamStore.ts                ⏳
├── utils/
│   └── permission-utils.ts         ⏳
├── types/
│   └── index.ts                    ⏳
└── COMPLETION.md                   ⏳
```

---

## 🔌 API 接口定义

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
    acceptInvite(token: string): Promise<Team>;
    list(teamId: string): Promise<TeamMember[]>;
    updateRole(teamId: string, userId: string, role: string): Promise<void>;
    remove(teamId: string, userId: string): Promise<void>;
  };
  
  permissions: {
    check(userId: string, resource: Resource, action: Action): Promise<boolean>;
    grant(userId: string, resource: Resource, permission: Permission): Promise<void>;
  };
  
  sharing: {
    shareResource(resourceId: string, teamId: string): Promise<void>;
    unshare(resourceId: string, teamId: string): Promise<void>;
    listShared(teamId: string): Promise<SharedResource[]>;
  };
}
```

---

## ✅ 验收标准

- [ ] 可以创建和管理团队
- [ ] 可以邀请成员并分配角色
- [ ] 权限控制正常工作
- [ ] 可以共享资源
- [ ] UI 美观易用
- [ ] 测试覆盖率 > 80%

---

**准备好了吗？开始编码吧！** 💻

