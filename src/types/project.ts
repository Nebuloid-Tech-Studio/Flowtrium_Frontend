export interface ProjectMember {
  id: number;
  name: string;
  email: string;
}

export type ProjectStatus = "ACTIVE" | "ON_HOLD" | "DELAYED" | "COMPLETED";

export type ProjectPriority = "HIGH" | "MEDIUM" | "LOW";

export interface BackendProject {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  managerId: number;
  startDate: string | null;
  deadline: string | null;
  createdBy: number;
  manager: ProjectMember;
  creator: ProjectMember;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProjectsListResponse {
  projects: BackendProject[];
  pagination: PaginationInfo;
}
