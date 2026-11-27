/**
 * Which project controls to show. The server enforces the same rules (project service); this only keeps buttons a
 * person can't use out of their way. Owners create, edit and delete projects. Managers create projects and edit the
 * ones they run. Employees do none of these.
 */
export interface ProjectViewer {
  userId?: number;
  role?: string;
}

export function canCreateProject(viewer: ProjectViewer | null): boolean {
  return viewer?.role === "OWNER" || viewer?.role === "MANAGER";
}

export function canEditProject(viewer: ProjectViewer | null, managerId: number | null | undefined): boolean {
  if (viewer?.role === "OWNER") return true;
  return viewer?.role === "MANAGER" && !!viewer.userId && viewer.userId === managerId;
}

export function canDeleteProject(viewer: ProjectViewer | null): boolean {
  return viewer?.role === "OWNER";
}
