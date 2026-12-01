import type { TaskPriority } from "./task";
import type { ProjectPriority } from "./project";

export type DashboardProjectStatus = "ACTIVE" | "ON_HOLD" | "DELAYED" | "COMPLETED";

export interface DashboardUser {
  id: number;
  name: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  avatar: string | null;
}

export interface DashboardSummary {
  activeProjects: number;
  delayedProjects: number;
  /** Everything the viewer must decide now: task reviews and design approvals, each counted once. The sidebar's number. */
  awaitingMyReview?: number;
  /** Task and subtask reviews the viewer may decide now. */
  pendingApprovals: number;
  /** Designs the viewer can decide now: the Approvals page's "Awaiting my review". */
  designsAwaitingMyReview?: number;
  upcomingDeadlines: number;
}

export interface DashboardOperationalSummary {
  tasksDueToday: number;
  tasksOverdue: number;
  approvalsPending: number;
  projectsDueToday: number;
  tasksInReview: number;
  deliverablesAwaitingApproval: number;
}

export interface HealthMetric {
  total: number;
  completed: number;
  percentage: number;
}

export interface DashboardHealth {
  productivity: HealthMetric;
  projectHealth: number | null;
  onTimeDelivery: number | null;
}

export type AlertSeverity = "CRITICAL" | "HIGH" | "MEDIUM";

export interface DashboardAlert {
  id: string;
  severity: AlertSeverity;
  kind?: string;
  title: string;
  message: string;
  projectId?: string;
  projectName?: string;
  taskId?: string;
  taskTitle?: string;
  projectIds?: string[];
  taskIds?: string[];
  href: string | null;
}

export interface DashboardAlerts {
  items: DashboardAlert[];
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  hasAlerts: boolean;
  primary: DashboardAlert | null;
}

export interface DashboardProject {
  id: string;
  name: string;
  projectCode: string | null;
  description: string | null;
  status: DashboardProjectStatus;
  statusName: string | null;
  statusColor: string | null;
  priority: ProjectPriority;
  manager: { id: number; name: string; email: string } | null;
  department: { id: string; name: string } | null;
  progress: number;
  deadline: string | null;
  startDate: string | null;
  endDate: string | null;
  actualCompletionDate: string | null;
  files: number;
}

export interface UpcomingDeadlineItem {
  id: string;
  kind: "PROJECT" | "TASK";
  title: string;
  projectId: string;
  projectName: string | null;
  deadline: string;
  daysLeft: number;
  priority: TaskPriority;
  href: string;
}

export interface DashboardPendingApprovalItem {
  /** "TASK:<id>" or "DESIGN:<id>", stable across refreshes. */
  id: string;
  kind: "TASK" | "DESIGN";
  /** The task (or subtask) the obligation belongs to. */
  taskId: string;
  /** The parent of a subtask, or null for a top-level task. */
  parentTaskId: string | null;
  /** The design's id for a design approval, otherwise null. */
  deliverableId: string | null;
  /** The task or subtask title. For a design, the title of the task it belongs to. */
  taskTitle: string | null;
  /** The design's name for a design approval, otherwise null. */
  designName: string | null;
  projectId: string | null;
  projectName: string | null;
  /** The task's deadline (YYYY-MM-DD), or null. Approvals have no deadline of their own. */
  deadline: string | null;
  timing: "OVERDUE" | "DUE_TODAY" | "LATER" | "NONE";
}

export interface RecentActivityItem {
  id: string;
  user: { id: number; name: string; avatar: string | null } | null;
  action: string;
  details: string | null;
  taskId: string | null;
  taskTitle: string | null;
  projectId: string | null;
  projectName: string | null;
  href: string | null;
  createdAt: string;
}

export interface DashboardData {
  generatedAt: string;
  currentUser: DashboardUser | null;
  summary: DashboardSummary;
  operationalSummary: DashboardOperationalSummary;
  health: DashboardHealth;
  alerts: DashboardAlerts;
  projects: DashboardProject[];
  upcomingDeadlines: UpcomingDeadlineItem[];
  pendingApprovals: DashboardPendingApprovalItem[];
  recentActivity: RecentActivityItem[];
}