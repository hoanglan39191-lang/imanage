/**
 * Module 2: Teams - 统一导出
 * 
 * 团队协作系统的所有对外接口
 */

// Services
export { TeamService } from './services/TeamService';
export { MemberService } from './services/MemberService';
export { InvitationService } from './services/InvitationService';
export { PermissionService } from './services/PermissionService';
export { SharingService } from './services/SharingService';
export { ActivityService } from './services/ActivityService';

// Types
export * from './types';

// Store
export { useTeamStore } from './store/teamStore';
export * from './store/teamStore';

// Components
export * from './components';

// Models
export { TeamModel } from './models/Team';

/**
 * Teams Module 主接口
 */
export interface TeamsModule {
  services: {
    team: TeamService;
    member: MemberService;
    invitation: InvitationService;
  };
  
  initialize(dbPath: string): Promise<void>;
  getServices(): any;
}

/**
 * 初始化 Teams 模块
 */
export async function initializeTeamsModule(dbPath: string): Promise<TeamsModule> {
  const teamService = new TeamService(dbPath);
  const db = (teamService as any).db;
  const memberService = new MemberService(db);
  const invitationService = new InvitationService(db, memberService);
  const permissionService = new PermissionService(db, memberService);
  const sharingService = new SharingService(db, permissionService);
  const activityService = new ActivityService(db);

  return {
    services: {
      team: teamService,
      member: memberService,
      invitation: invitationService,
      permission: permissionService,
      sharing: sharingService,
      activity: activityService,
    },
    
    async initialize() {
      console.log('✅ Teams module initialized with all services');
    },
    
    getServices() {
      return {
        team: teamService,
        member: memberService,
        invitation: invitationService,
        permission: permissionService,
        sharing: sharingService,
        activity: activityService,
      };
    },
  };
}

export default initializeTeamsModule;

