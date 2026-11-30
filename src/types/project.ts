import type { ProjectLifecycle } from "@/lib/project-lifecycle";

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
  /** Which tab the project belongs to; a custom status can complete it while "status" says otherwise. */
  lifecycle?: ProjectLifecycle;
  createdBy: number;
  manager: ProjectMember;
  creator: ProjectMember;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSummary {
  activeProjects: number;
  delayedProjects: number;
  /** Task and subtask reviews. */
  pendingApprovals: number;
  /** Designs the viewer can decide now. */
  designsAwaitingMyReview?: number;
  upcomingDeadlines: number;
  /** How many projects each tab holds, across every project the viewer may open. */
  tabs?: Record<ProjectLifecycle, number>;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProjectDetail {
  lifecycle?: ProjectLifecycle;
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
