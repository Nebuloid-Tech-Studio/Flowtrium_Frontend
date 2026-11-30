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

/** The tasks on this page that match the filters. A parent shown only for context is not one of them. */
export function matchingTaskCount<T extends Nested<T>>(roots: T[]): number {
  return allListedTasks(roots).filter((task) => !task.isContext).length;
}

/**
 * The badge beside a parent. `shown` match the current tab and filters; `total` are all of its subtasks this person may
 * open. Null when there are none.
 */
export function subtaskCountLabel(shown: number, total: number): string | null {
  if (total <= 0) return null;
  const noun = total === 1 ? "subtask" : "subtasks";
  return shown >= total ? `${total} ${noun}` : `${shown} of ${total} ${noun}`;
}
