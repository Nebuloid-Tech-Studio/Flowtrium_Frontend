export interface ProjectMember {
  initials: string;
}

export interface ProjectManager {
  id?: number;
  name: string;
  initials: string;
}

export interface Project {
  id: string;
  name: string;
  type: string;
  manager: ProjectManager;
  team: ProjectMember[];
  status: "on-track" | "at-risk" | "delayed" | "on-hold" | "completed" | "draft" | "archived";
  progress: number;
  deadline: string;
  priority: "high" | "medium" | "low";
  files: number;
}
