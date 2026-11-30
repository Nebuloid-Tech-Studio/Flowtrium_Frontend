/**
 * The Tasks page's parent and subtask rows. The server groups the tasks and pages them by family; this decides which
 * rows are showing and what they say. Pure, so the rules are testable.
 */
import type { TaskType } from "@/types/task";

export type TaskTypeFilter = TaskType | "ALL";

export const DEFAULT_TASK_TYPE: TaskTypeFilter = "ALL";

export const TASK_TYPE_OPTIONS: Array<{ id: TaskTypeFilter; name: string }> = [
  { id: "ALL", name: "All" },
  { id: "TASK", name: "Tasks" },
  { id: "SUBTASK", name: "Subtasks" },
];

/** All is the hierarchy. Tasks is parents only, and Subtasks a flat list. */
export function taskTypeQuery(type: TaskTypeFilter): { type: TaskTypeFilter; view?: "hierarchy" } {
  return type === "ALL" ? { type, view: "hierarchy" } : { type };
}

interface Nested<T> {
  id: string;
  /** Present on a root of the hierarchy: its subtasks that match the filters. */
  children?: T[];
  /** The parent is listed only because a subtask of it matches. */
  isContext?: boolean;
  /** A completed subtask shown under its ongoing parent. It is counted in Completed, not here. */
  outsideTab?: boolean;
}

export interface TreeRow<T> {
  task: T;
  /** 0 for a parent (or a task standing alone), 1 for a subtask under its parent. */
  depth: 0 | 1;
  isLastChild: boolean;
  /** How many subtasks this row can show. Zero for a subtask. */
  childCount: number;
  expanded: boolean;
}

/** The rows on screen: every root, each followed by all its subtasks when it is expanded. */
export function visibleRows<T extends Nested<T>>(roots: T[], expanded: ReadonlySet<string>): TreeRow<T>[] {
  return roots.flatMap((root) => {
    const children = root.children ?? [];
    const open = children.length > 0 && expanded.has(root.id);
    const rows: TreeRow<T>[] = [
      { task: root, depth: 0, isLastChild: false, childCount: children.length, expanded: open },
    ];
    if (open) {
      children.forEach((task, index) => {
        rows.push({ task, depth: 1, isLastChild: index === children.length - 1, childCount: 0, expanded: false });
      });
    }
    return rows;
  });
}

/**
 * What narrows which subtasks are listed: search, priority, department, assignee and a status filter. Null when none is
 * set. The project filter and the task type are not among them: neither leaves out some subtasks of a listed parent.
 */
export function subtaskFilterKey(filters: {
  search?: string;
  priority?: string;
  departmentId?: string;
  assigneeId?: string;
  status?: string;
}): string | null {
  const values = [
    filters.search?.trim() ?? "",
    filters.priority ?? "",
    filters.departmentId ?? "",
    filters.assigneeId ?? "",
    filters.status && filters.status !== "All" ? filters.status : "",
  ];
  return values.some(Boolean) ? JSON.stringify(values) : null;
}

/** Which parents the person opened, and which they closed again among those a filter opened for them. */
export interface Expansion {
  opened: ReadonlySet<string>;
  filterKey: string | null;
  closedWhileFiltered: ReadonlySet<string>;
}

export const COLLAPSED: Expansion = { opened: new Set(), filterKey: null, closedWhileFiltered: new Set() };

/**
 * The parents to show open. Without filters, those the person opened: all start closed. With filters, every parent with
 * a match under it is open, so the match is in view, until the person closes it. New filters open them again, and
 * clearing the filters returns to what was open before.
 */
export function openParents<T extends Nested<T>>(
  roots: T[],
  expansion: Expansion,
  filterKey: string | null,
): ReadonlySet<string> {
  if (filterKey === null) return expansion.opened;
  const closed = expansion.filterKey === filterKey ? expansion.closedWhileFiltered : new Set<string>();
  return new Set(
    roots.filter((root) => (root.children?.length ?? 0) > 0 && !closed.has(root.id)).map((root) => root.id),
  );
}

/** The person opening or closing one parent, under the current filters. */
export function toggleParent(expansion: Expansion, id: string, filterKey: string | null): Expansion {
  if (filterKey === null) return { ...expansion, opened: toggleExpanded(expansion.opened, id) };
  const closed = expansion.filterKey === filterKey ? expansion.closedWhileFiltered : new Set<string>();
  return { ...expansion, filterKey, closedWhileFiltered: toggleExpanded(closed, id) };
}

/** Opens or closes one parent, leaving the others as they are. */
export function toggleExpanded(expanded: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(expanded);
  if (!next.delete(id)) next.add(id);
  return next;
}

/** Every task the list holds, including subtasks that are not expanded. */
export function allListedTasks<T extends Nested<T>>(roots: T[]): T[] {
  return roots.flatMap((root) => [root, ...(root.children ?? [])]);
}

/**
 * The tasks on this page that belong to the tab and match the filters. A parent shown for context is not one of them,
 * nor is a completed subtask shown under its ongoing parent.
 */
export function matchingTaskCount<T extends Nested<T>>(roots: T[]): number {
  return allListedTasks(roots).filter((task) => !task.isContext && !task.outsideTab).length;
}

/**
 * The badge beside a parent: how many subtasks of it this person may open (`total`). Only while filters narrow the list
 * does it also say how many of them match (`shown`). Null when there are none.
 */
export function subtaskCountLabel(shown: number, total: number, filtered = false): string | null {
  if (total <= 0) return null;
  const noun = total === 1 ? "subtask" : "subtasks";
  return !filtered || shown >= total ? `${total} ${noun}` : `${shown} of ${total} ${noun}`;
}
