/**
 * Team Store - 团队状态管理
 * 
 * 使用 Zustand 管理团队相关的全局状态
 */

import { create } from 'zustand';
import {
  Team,
  TeamMember,
  Invitation,
  SharedResource,
  Activity,
  CreateTeamInput,
  UpdateTeamInput,
} from '../types';

interface TeamState {
  // 状态
  teams: Team[];
  currentTeam: Team | null;
  members: TeamMember[];
  invitations: Invitation[];
  sharedResources: SharedResource[];
  activities: Activity[];
  isLoading: boolean;

  // Actions - Teams
  setTeams: (teams: Team[]) => void;
  setCurrentTeam: (team: Team | null) => void;
  addTeam: (team: Team) => void;
  updateTeamInList: (id: string, data: Partial<Team>) => void;
  removeTeam: (id: string) => void;

  // Actions - Members
  setMembers: (members: TeamMember[]) => void;
  addMember: (member: TeamMember) => void;
  removeMember: (id: string) => void;
  updateMemberRole: (id: string, role: string) => void;

  // Actions - Invitations
  setInvitations: (invitations: Invitation[]) => void;
  addInvitation: (invitation: Invitation) => void;
  removeInvitation: (id: string) => void;

  // Actions - Shared Resources
  setSharedResources: (resources: SharedResource[]) => void;
  addSharedResource: (resource: SharedResource) => void;
  removeSharedResource: (id: string) => void;

  // Actions - Activities
  setActivities: (activities: Activity[]) => void;
  addActivity: (activity: Activity) => void;

  // Actions - Loading
  setLoading: (loading: boolean) => void;

  // Actions - Reset
  reset: () => void;
}

export const useTeamStore = create<TeamState>((set) => ({
  // ==================== 初始状态 ====================
  teams: [],
  currentTeam: null,
  members: [],
  invitations: [],
  sharedResources: [],
  activities: [],
  isLoading: false,

  // ==================== Teams Actions ====================
  setTeams: (teams) => set({ teams }),

  setCurrentTeam: (team) => set({ currentTeam: team }),

  addTeam: (team) =>
    set((state) => ({
      teams: [team, ...state.teams],
    })),

  updateTeamInList: (id, data) =>
    set((state) => ({
      teams: state.teams.map((t) => (t.id === id ? { ...t, ...data } : t)),
      currentTeam:
        state.currentTeam?.id === id
          ? { ...state.currentTeam, ...data }
          : state.currentTeam,
    })),

  removeTeam: (id) =>
    set((state) => ({
      teams: state.teams.filter((t) => t.id !== id),
      currentTeam: state.currentTeam?.id === id ? null : state.currentTeam,
    })),

  // ==================== Members Actions ====================
  setMembers: (members) => set({ members }),

  addMember: (member) =>
    set((state) => ({
      members: [...state.members, member],
    })),

  removeMember: (id) =>
    set((state) => ({
      members: state.members.filter((m) => m.id !== id),
    })),

  updateMemberRole: (id, role) =>
    set((state) => ({
      members: state.members.map((m) =>
        m.id === id ? { ...m, role: role as any } : m
      ),
    })),

  // ==================== Invitations Actions ====================
  setInvitations: (invitations) => set({ invitations }),

  addInvitation: (invitation) =>
    set((state) => ({
      invitations: [...state.invitations, invitation],
    })),

  removeInvitation: (id) =>
    set((state) => ({
      invitations: state.invitations.filter((i) => i.id !== id),
    })),

  // ==================== Shared Resources Actions ====================
  setSharedResources: (resources) => set({ sharedResources: resources }),

  addSharedResource: (resource) =>
    set((state) => ({
      sharedResources: [...state.sharedResources, resource],
    })),

  removeSharedResource: (id) =>
    set((state) => ({
      sharedResources: state.sharedResources.filter((r) => r.id !== id),
    })),

  // ==================== Activities Actions ====================
  setActivities: (activities) => set({ activities }),

  addActivity: (activity) =>
    set((state) => ({
      activities: [activity, ...state.activities],
    })),

  // ==================== Loading Actions ====================
  setLoading: (loading) => set({ isLoading: loading }),

  // ==================== Reset ====================
  reset: () =>
    set({
      teams: [],
      currentTeam: null,
      members: [],
      invitations: [],
      sharedResources: [],
      activities: [],
      isLoading: false,
    }),
}));

// ==================== Selectors ====================

/**
 * 获取当前团队的成员数量
 */
export const useCurrentTeamMemberCount = () => {
  return useTeamStore((state) => state.members.length);
};

/**
 * 获取当前团队的待处理邀请
 */
export const usePendingInvitations = () => {
  return useTeamStore((state) =>
    state.invitations.filter((i) => i.status === 'pending')
  );
};

/**
 * 获取当前用户在团队中的角色
 */
export const useCurrentUserRole = (userId: string) => {
  return useTeamStore((state) => {
    const member = state.members.find((m) => m.userId === userId);
    return member?.role || null;
  });
};

/**
 * 检查当前用户是否是管理员
 */
export const useIsAdmin = (userId: string) => {
  return useTeamStore((state) => {
    const member = state.members.find((m) => m.userId === userId);
    return member ? ['owner', 'admin'].includes(member.role) : false;
  });
};

