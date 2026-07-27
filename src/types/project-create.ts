export interface ProjectCreateManager {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  avatar: string | null;
  designation: string | null;
  role: { id: number; name: string };
}

export interface ProjectCreateDepartment {
  id: number;
  name: string;
  code: string;
  status: string;
}

export interface ProjectCreateTemplate {
  id: string;
  name: string;
  description: string | null;
  category: string;
  defaultTaskCount: number;
}

export interface ProjectCreateDefaults {
  priority: string | null;
  visibility: string | null;
  projectManager: { id: number; firstName: string; lastName: string; email: string; avatar: string | null } | null;
  department: { id: number; name: string; code: string } | null;
}

export interface ProjectCreateData {
  defaults: ProjectCreateDefaults;
  templates: ProjectCreateTemplate[];
  departments: ProjectCreateDepartment[];
  projectManagers: ProjectCreateManager[];
  statuses: { id: string; name: string; color: string; sortOrder: number; isDefault: boolean }[] | null;
  approvalWorkflow: unknown;
  workingSchedule: unknown;
}

export interface ProjectCreatePayload {
  name: string;
  description?: string;
  managerId?: number;
  priority?: string;
  projectType?: string;
  departmentId?: number;
  startDate?: string;
  endDate?: string;
  estimatedDuration?: number;
  visibility?: string;
  templateId?: string;
}

export interface ProjectCreateResponse {
  id: string;
  name: string;
  projectCode: string;
}
