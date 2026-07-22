export interface ProjectTemplate {
  id: string;
  name: string;
  description: string | null;
  category: string;
  defaultStatus: string;
  defaultDepartment: {
    id: number;
    name: string;
  } | null;
  taskCount: number;
  creator: {
    id: number;
    name: string;
  } | null;
  updatedAt: string;
}

export interface ProjectTemplateTask {
  id: string;
  templateId: string;
  taskName: string;
  description: string | null;
  defaultRole: {
    id: number;
    name: string;
  } | null;
  priority: string;
  sortOrder: number;
}

export interface ProjectTemplateDetail {
  id: string;
  name: string;
  description: string | null;
  category: string;
  defaultStatus: string;
  defaultDepartment: {
    id: number;
    name: string;
  } | null;
  tasks: ProjectTemplateTask[];
  creator: {
    id: number;
    name: string;
  } | null;
  updater: {
    id: number;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectTemplatesResponse {
  data: ProjectTemplate[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TemplateTaskPayload {
  taskName: string;
  description?: string;
  defaultRoleId?: number | null;
  priority: string;
  sortOrder?: number;
}

export interface CreateTemplatePayload {
  name: string;
  description?: string;
  category: string;
  defaultDepartmentId?: number | null;
  defaultStatus: string;
  tasks?: TemplateTaskPayload[];
}

export interface UpdateTemplatePayload {
  name?: string;
  description?: string;
  category?: string;
  defaultDepartmentId?: number | null;
  defaultStatus?: string;
  tasks?: TemplateTaskPayload[];
}

export interface DepartmentOption {
  id: number;
  name: string;
  code: string;
}

export interface RoleOption {
  id: number;
  name: string;
  description: string | null;
}
