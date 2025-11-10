# 🔌 Module 2: Teams - 集成示例

## 如何将 Teams 模块集成到主项目

---

## 📋 集成步骤

### Step 1: 安装依赖

```bash
cd modules/02-teams
npm install
```

### Step 2: 复制文件到主项目

```bash
# 复制服务
cp -r modules/02-teams/services src/features/teams/services/
cp -r modules/02-teams/models src/features/teams/models/
cp -r modules/02-teams/types src/features/teams/types/

# 复制组件
cp -r modules/02-teams/components src/features/teams/components/
cp -r modules/02-teams/store src/features/teams/store/
cp -r modules/02-teams/utils src/features/teams/utils/

# 复制数据库
cp modules/02-teams/database/schema.sql electron/database/teams-schema.sql
```

### Step 3: 更新 Electron 主进程

```javascript
// electron/main.js

const { TeamService, MemberService, InvitationService, PermissionService, SharingService, ActivityService } = require('../src/features/teams');

// 全局变量
let teamService, memberService, invitationService, permissionService, sharingService, activityService;

// 初始化服务
function initializeTeamsServices() {
  const dbPath = path.join(app.getPath('userData'), 'teams.db');
  
  teamService = new TeamService(dbPath);
  const db = teamService.db;
  
  memberService = new MemberService(db);
  invitationService = new InvitationService(db, memberService);
  permissionService = new PermissionService(db, memberService);
  sharingService = new SharingService(db, permissionService);
  activityService = new ActivityService(db);
  
  console.log('✅ Teams services initialized');
}

// 在 app.whenReady() 中调用
app.whenReady().then(() => {
  createWindow();
  createMenu();
  initializeServices();
  initializeTeamsServices(); // 🆕
});

// ==================== Teams IPC Handlers ====================

// Teams CRUD
ipcMain.handle('teams:create', async (event, data, userId) => {
  try {
    const team = await teamService.createTeam(data, userId);
    return { success: true, data: team };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:list', async (event, userId) => {
  try {
    const teams = await teamService.getTeams(userId);
    return { success: true, data: teams };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:get', async (event, id) => {
  try {
    const team = await teamService.getTeam(id);
    return { success: true, data: team };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:update', async (event, id, data, userId) => {
  try {
    const team = await teamService.updateTeam(id, data, userId);
    return { success: true, data: team };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:delete', async (event, id, userId) => {
  try {
    await teamService.deleteTeam(id, userId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Members
ipcMain.handle('teams:members:list', async (event, teamId) => {
  try {
    const members = await memberService.getMembers(teamId);
    return { success: true, data: members };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:members:invite', async (event, teamId, email, role, message, invitedBy) => {
  try {
    const invitation = await invitationService.createInvitation({
      teamId,
      email,
      role,
      message,
      invitedBy,
    });
    return { success: true, data: invitation };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:members:updateRole', async (event, teamId, userId, role, requesterId) => {
  try {
    const member = await memberService.updateMemberRole(
      { teamId, userId, role },
      requesterId
    );
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:members:remove', async (event, teamId, userId, requesterId) => {
  try {
    await memberService.removeMember(teamId, userId, requesterId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Invitations
ipcMain.handle('teams:invitations:accept', async (event, token, userId) => {
  try {
    const member = await invitationService.acceptInvitation({ token, userId });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:invitations:list', async (event, teamId, status) => {
  try {
    const invitations = await invitationService.getTeamInvitations(teamId, status);
    return { success: true, data: invitations };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Sharing
ipcMain.handle('teams:sharing:share', async (event, data) => {
  try {
    const resource = await sharingService.shareResource(data);
    return { success: true, data: resource };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:sharing:unshare', async (event, resourceType, resourceId, teamId, userId) => {
  try {
    await sharingService.unshareResource(resourceType, resourceId, teamId, userId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:sharing:list', async (event, teamId, resourceType) => {
  try {
    const resources = await sharingService.getSharedResources(teamId, resourceType);
    return { success: true, data: resources };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Activities
ipcMain.handle('teams:activities:list', async (event, teamId, options) => {
  try {
    const activities = await activityService.getTeamActivities(teamId, options);
    return { success: true, data: activities };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:stats', async (event, teamId) => {
  try {
    const stats = await teamService.getTeamStats(teamId);
    return { success: true, data: stats };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
```

### Step 4: 更新 Electron Preload

```javascript
// electron/preload.js

contextBridge.exposeInMainWorld('electronAPI', {
  // 现有 API...
  
  // 🆕 Teams API
  teams: {
    create: (data, userId) => ipcRenderer.invoke('teams:create', data, userId),
    list: (userId) => ipcRenderer.invoke('teams:list', userId),
    get: (id) => ipcRenderer.invoke('teams:get', id),
    update: (id, data, userId) => ipcRenderer.invoke('teams:update', id, data, userId),
    delete: (id, userId) => ipcRenderer.invoke('teams:delete', id, userId),
    
    members: {
      list: (teamId) => ipcRenderer.invoke('teams:members:list', teamId),
      invite: (teamId, email, role, message, invitedBy) => 
        ipcRenderer.invoke('teams:members:invite', teamId, email, role, message, invitedBy),
      updateRole: (teamId, userId, role, requesterId) =>
        ipcRenderer.invoke('teams:members:updateRole', teamId, userId, role, requesterId),
      remove: (teamId, userId, requesterId) =>
        ipcRenderer.invoke('teams:members:remove', teamId, userId, requesterId),
    },
    
    invitations: {
      accept: (token, userId) => ipcRenderer.invoke('teams:invitations:accept', token, userId),
      list: (teamId, status) => ipcRenderer.invoke('teams:invitations:list', teamId, status),
    },
    
    sharing: {
      share: (data) => ipcRenderer.invoke('teams:sharing:share', data),
      unshare: (resourceType, resourceId, teamId, userId) =>
        ipcRenderer.invoke('teams:sharing:unshare', resourceType, resourceId, teamId, userId),
      list: (teamId, resourceType) => ipcRenderer.invoke('teams:sharing:list', teamId, resourceType),
    },
    
    activities: {
      list: (teamId, options) => ipcRenderer.invoke('teams:activities:list', teamId, options),
    },
    
    stats: (teamId) => ipcRenderer.invoke('teams:stats', teamId),
  },
});
```

### Step 5: 更新主应用布局

```typescript
// src/App.tsx

import { useEffect } from 'react';
import { useTeamStore } from './features/teams/store/teamStore';

function App() {
  const { loadTeams } = useTeamStore();
  
  useEffect(() => {
    // 初始化时加载团队
    initializeApp();
  }, []);
  
  const initializeApp = async () => {
    await Promise.all([
      loadModels(),
      loadProjects(),
      loadTeams(),  // 🆕
    ]);
  };
  
  // ...
}
```

```typescript
// src/components/Layout.tsx

import { TeamList, TeamDashboard } from '../features/teams/components';

export default function Layout() {
  const [activeView, setActiveView] = useState('chat');
  
  return (
    <div className="layout">
      {/* 导航栏 */}
      <nav>
        <button onClick={() => setActiveView('chat')}>💬 对话</button>
        <button onClick={() => setActiveView('projects')}>📁 项目</button>
        <button onClick={() => setActiveView('teams')}>👥 团队</button>  {/* 🆕 */}
      </nav>
      
      {/* 内容区 */}
      {activeView === 'teams' && <TeamList />}  {/* 🆕 */}
    </div>
  );
}
```

---

## 💡 使用示例

### 创建团队并邀请成员

```typescript
import { useTeamStore } from '@/features/teams/store/teamStore';

function MyComponent() {
  const { teams, addTeam } = useTeamStore();
  
  const handleCreateTeam = async () => {
    // 1. 创建团队
    const response = await window.electronAPI.teams.create(
      {
        name: 'My Team',
        description: 'A great team',
        logo: '🚀',
      },
      currentUserId
    );
    
    if (response.success) {
      const team = response.data;
      addTeam(team);
      
      // 2. 邀请成员
      await window.electronAPI.teams.members.invite(
        team.id,
        'colleague@example.com',
        'member',
        '欢迎加入！',
        currentUserId
      );
    }
  };
  
  return <button onClick={handleCreateTeam}>创建团队</button>;
}
```

### 共享项目到团队

```typescript
// 在项目详情页添加共享按钮
const handleShareProject = async (projectId: string, teamId: string) => {
  const response = await window.electronAPI.teams.sharing.share({
    resourceType: 'project',
    resourceId: projectId,
    teamId,
    sharedBy: currentUserId,
    permission: 'edit', // 或 'view'
  });
  
  if (response.success) {
    alert('项目已共享到团队！');
  }
};
```

### 检查权限

```typescript
// 在执行操作前检查权限
const canEditTeam = async (teamId: string) => {
  const permissions = await window.electronAPI.teams.permissions.check({
    userId: currentUserId,
    teamId,
    action: 'edit',
  });
  
  return permissions.allowed;
};
```

---

## 🎯 集成到主应用的关键点

### 1. 类型定义扩展

```typescript
// src/types/index.ts

// 导入 Teams 类型
export * from '../features/teams/types';
```

### 2. ElectronAPI 类型扩展

```typescript
// src/types/index.ts

export interface ElectronAPI {
  // 现有 API...
  
  // 🆕 Teams API
  teams: {
    create(data: CreateTeamInput, userId: string): Promise<APIResponse<Team>>;
    list(userId: string): Promise<APIResponse<Team[]>>;
    get(id: string): Promise<APIResponse<Team>>;
    update(id: string, data: UpdateTeamInput, userId: string): Promise<APIResponse<Team>>;
    delete(id: string, userId: string): Promise<APIResponse>;
    
    members: {
      list(teamId: string): Promise<APIResponse<TeamMember[]>>;
      invite(teamId: string, email: string, role: string, message: string, invitedBy: string): Promise<APIResponse<Invitation>>;
      updateRole(teamId: string, userId: string, role: string, requesterId: string): Promise<APIResponse<TeamMember>>;
      remove(teamId: string, userId: string, requesterId: string): Promise<APIResponse>;
    };
    
    invitations: {
      accept(token: string, userId: string): Promise<APIResponse<TeamMember>>;
      list(teamId: string, status?: string): Promise<APIResponse<Invitation[]>>;
    };
    
    sharing: {
      share(data: ShareResourceInput): Promise<APIResponse<SharedResource>>;
      unshare(resourceType: string, resourceId: string, teamId: string, userId: string): Promise<APIResponse>;
      list(teamId: string, resourceType?: string): Promise<APIResponse<SharedResource[]>>;
    };
    
    activities: {
      list(teamId: string, options?: any): Promise<APIResponse<Activity[]>>;
    };
    
    stats(teamId: string): Promise<APIResponse<any>>;
  };
}
```

---

## ✅ 集成检查清单

### 文件复制
- [ ] 复制 services 到 src/features/teams/services/
- [ ] 复制 components 到 src/features/teams/components/
- [ ] 复制 store 到 src/features/teams/store/
- [ ] 复制 types 到 src/features/teams/types/
- [ ] 复制 utils 到 src/features/teams/utils/

### Electron 集成
- [ ] 添加 Teams 服务初始化
- [ ] 添加所有 IPC handlers
- [ ] 更新 preload.js API
- [ ] 测试 IPC 通信

### UI 集成
- [ ] 在 Layout 中添加 Teams 入口
- [ ] 添加团队切换功能
- [ ] 测试所有组件显示正常

### 类型集成
- [ ] 更新 ElectronAPI 类型
- [ ] 导入 Teams 类型到主项目
- [ ] TypeScript 编译通过

---

## 🧪 集成测试

```typescript
// tests/integration/teams.test.ts

describe('Teams Integration', () => {
  test('完整流程：创建团队 → 邀请成员 → 共享项目', async () => {
    // 1. 创建团队
    const teamRes = await window.electronAPI.teams.create(
      { name: 'Test Team' },
      userId
    );
    const team = teamRes.data;
    
    // 2. 邀请成员
    const inviteRes = await window.electronAPI.teams.members.invite(
      team.id,
      'member@test.com',
      'member',
      'Welcome!',
      userId
    );
    
    expect(inviteRes.success).toBe(true);
    
    // 3. 共享项目
    const shareRes = await window.electronAPI.teams.sharing.share({
      resourceType: 'project',
      resourceId: projectId,
      teamId: team.id,
      sharedBy: userId,
    });
    
    expect(shareRes.success).toBe(true);
    
    // 4. 验证共享成功
    const resourcesRes = await window.electronAPI.teams.sharing.list(team.id);
    expect(resourcesRes.data.length).toBe(1);
  });
});
```

---

## 🎉 集成完成后

你将拥有一个完整的团队协作系统：
- ✅ 创建和管理团队
- ✅ 邀请和管理成员
- ✅ 细粒度权限控制
- ✅ 灵活的资源共享
- ✅ 完整的活动追踪
- ✅ 优雅的 UI 界面

**Module 2: Teams 已准备好集成！** 🚀

