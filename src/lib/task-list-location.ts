import type { TaskTab } from "./task-list";

export function taskListLocation(params: URLSearchParams) {
  const rawPage = Number(params.get("page"));
  return {
    tab: (params.get("tab") === "completed" ? "completed" : "ongoing") as TaskTab,
    page: Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1,
    search: params.get("search") ?? "",
    statusFilter: params.get("status") || "All",
    priorityFilter: params.get("priority") ?? "",
    projectFilter: params.get("project") ?? "",
    departmentFilter: params.get("department") ?? "",
    assigneeFilter: params.get("assignee") ?? "",
    needsMyReview: params.get("needsMyReview") === "true",
  };
}

export function taskListSearch(params: URLSearchParams, state: ReturnType<typeof taskListLocation>) {
  const next = new URLSearchParams(params);
  const values = {
    tab: state.tab === "ongoing" ? "" : state.tab,
    page: state.page === 1 ? "" : String(state.page),
    search: state.search,
    status: state.statusFilter === "All" ? "" : state.statusFilter,
    priority: state.priorityFilter, project: state.projectFilter,
    department: state.departmentFilter, assignee: state.assigneeFilter,
    needsMyReview: state.needsMyReview ? "true" : "",
  };
  for (const [key, value] of Object.entries(values)) {
    if (value) next.set(key, value); else next.delete(key);
  }
  return next.toString();
}
