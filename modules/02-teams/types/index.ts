/**
 * Module 2: Teams - TypeScript 类型定义
 * 
 * 团队协作系统的所有类型定义
 */

// ==================== Team 团队相关 ====================

export interface Team {
  id: string;
  name: string;
  description?: string;
  logo?: string;                    // emoji 或 URL
  ownerId: string;
  settings?: TeamSettings;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  
  // 扩展字段（从视图或join获取）
  memberCount?: number;
  sharedResourcesCount?: number;
  lastActivityAt?: string;
}

export interface TeamSettings {
  defaultModel?: string;
  allowGuestInvite?: boolean;
  maxMembers?: number;
  features?: {
    projects?: boolean;
    documents?: boolean;
    aiChat?: boolean;
  };
}

export interface CreateTeamInput {
  name: string;
  description?: string;
  logo?: string;
  settings?: TeamSettings;
}

export interface UpdateTeamInput {
  name?: string;
  description?: string;
  logo?: string;
  settings?: TeamSettings;
}

// ==================== Team Member 成员相关 ====================

export type TeamRole = 'owner' | 'admin' | 'member' | 'guest';
export type MemberStatus = 'active' | 'inactive' | 'suspended';

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  email: string;
  role: TeamRole;
  status: MemberStatus;
  joinedAt: string;
  lastActiveAt?: string;
  
  // 扩展字段
  teamName?: string;
  userName?: string;
  avatar?: string;
}

export interface AddMemberInput {
  teamId: string;
  userId: string;
  email: string;
  role: TeamRole;
}

export interface UpdateMemberRoleInput {
  teamId: string;
  userId: string;
  role: TeamRole;
}

// ==================== Invitation 邀请相关 ====================

export type InvitationStatus = 'pending' | 'accepted' | 'rejected' | 'expired';

export interface Invitation {
  id: string;
  teamId: string;
  email: string;
  role: TeamRole;
  token: string;
  status: InvitationStatus;
  invitedBy: string;
  message?: string;
  expiresAt: string;
  acceptedAt?: string;
  createdAt: string;
  
  // 扩展字段
  teamName?: string;
  inviterName?: string;
}

export interface CreateInvitationInput {
  teamId: string;
  email: string;
  role: TeamRole;
  message?: string;
  invitedBy: string;
}

export interface AcceptInvitationInput {
  token: string;
  userId: string;
}

// ==================== Shared Resource 共享资源相关 ====================

export type ResourceType = 'project' | 'conversation' | 'document';
export type Permission = 'view' | 'edit' | 'admin';

export interface SharedResource {
  id: string;
  resourceType: ResourceType;
  resourceId: string;
  teamId: string;
  sharedBy: string;
  permission: Permission;
  sharedAt: string;
  expiresAt?: string;
  
  // 扩展字段（通过 join 获取）
  resourceName?: string;
  sharedByName?: string;
  teamName?: string;
}

export interface ShareResourceInput {
  resourceType: ResourceType;
  resourceId: string;
  teamId: string;
  sharedBy: string;
  permission?: Permission;
  expiresAt?: string;
}

// ==================== Activity 活动日志相关 ====================

export type ActivityAction = 
  | 'created' | 'updated' | 'deleted' 
  | 'shared' | 'unshared'
  | 'invited' | 'joined' | 'left'
  | 'role_changed';

export interface Activity {
  id: string;
  teamId: string;
  userId: string;
  action: ActivityAction;
  resourceType?: string;
  resourceId?: string;
  resourceName?: string;
  details?: Record<string, any>;
  createdAt: string;
  
  // 扩展字段
  userName?: string;
  userAvatar?: string;
}

export interface CreateActivityInput {
  teamId: string;
  userId: string;
  action: ActivityAction;
  resourceType?: string;
  resourceId?: string;
  resourceName?: string;
  details?: Record<string, any>;
}

// ==================== Usage Stats 使用统计相关 ====================

export interface UsageStats {
  id: string;
  teamId: string;
  date: string;                       // YYYY-MM-DD
  messagesCount: number;
  tokensUsed: number;
  apiCalls: number;
  documentsUploaded: number;
  activeUsers: number;
}

export interface TeamDashboardStats {
  team: Team;
  members: TeamMember[];
  recentActivity: Activity[];
  usageStats: {
    today: UsageStats;
    thisWeek: UsageStats;
    thisMonth: UsageStats;
  };
  sharedResources: SharedResource[];
}

// ==================== Permission 权限相关 ====================

export type Action = 'view' | 'create' | 'edit' | 'delete' | 'share' | 'manage';

export interface PermissionCheck {
  userId: string;
  teamId: string;
  resource?: {
    type: ResourceType;
    id: string;
  };
  action: Action;
}

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
  userRole?: TeamRole;
}

// ==================== API Response 相关 ====================

export interface TeamResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ==================== Database 相关 ====================

export interface DatabaseTeam {
  id: string;
  name: string;
  description: string | null;
  logo: string | null;
  owner_id: string;
  settings: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface DatabaseTeamMember {
  id: string;
  team_id: string;
  user_id: string;
  email: string;
  role: string;
  status: string;
  joined_at: string;
  last_active_at: string | null;
}

export interface DatabaseInvitation {
  id: string;
  team_id: string;
  email: string;
  role: string;
  token: string;
  status: string;
  invited_by: string;
  message: string | null;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

