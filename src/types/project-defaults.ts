export interface ProjectDefaultManager {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
}

export interface ProjectDefaultDepartment {
  id: number;
  name: string;
  code: string;
}

export interface ProjectDefaults {
  id: string;
  defaultPriority: string;
  defaultProjectManager: ProjectDefaultManager | null;
  defaultDepartment: ProjectDefaultDepartment | null;
  defaultVisibility: string;
  allowMemberInvite: boolean;
  allowFileSharing: boolean;
  autoAssignProjectManager: boolean;
  inheritApprovalWorkflow: boolean;
  inheritWorkingSchedule: boolean;
  inheritProjectStatuses: boolean;
}
