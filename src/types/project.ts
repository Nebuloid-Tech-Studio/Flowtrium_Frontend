export interface ProjectMember {
  id: number;
  name: string;
  email: string;
}

export type ProjectStatus =
  | "DRAFT"
  | "ACTIVE"
  | "ON_HOLD"
  | "DELAYED"
  | "COMPLETED"
  | "ARCHIVED";

export type ProjectPriority = "HIGH" | "MEDIUM" | "LOW";

export interface BackendProject {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  managerId: number;
  startDate: string | null;
  endDate: string | null;
  deadline: string | null;
  progress: number;
  /** The files this project has in Files & Assets, as far as the viewer may see them. */
  fileCount?: number;
  createdBy: number;
  manager: ProjectMember;
  creator: ProjectMember;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSummary {
  activeProjects: number;
  delayedProjects: number;
  pendingApprovals: number;
  upcomingDeadlines: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProjectDetail {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  managerId: number;
  startDate: string | null;
  endDate: string | null;
  deadline: string | null;
  projectType: string | null;
  departmentId: number | null;
  templateId: string | null;
  visibility: string;
  estimatedDuration: number | null;
  projectCode: string;
  progress: number;
  approvalState: string;
  statusId: string;
  manager: ProjectMember;
  creator: ProjectMember;
  department: { id: number; name: string } | null;
  template: { id: string; name: string } | null;
  projectStatus: { id: string; name: string; color: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectsListResponse {
  projects: BackendProject[];
  pagination: PaginationInfo;
}
