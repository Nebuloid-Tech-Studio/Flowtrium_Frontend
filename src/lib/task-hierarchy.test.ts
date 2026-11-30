import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { notificationTaskPath } from "./notification-link";
import { openableRowProps } from "./row-navigation";
import {
  allListedTasks,
  DEFAULT_TASK_TYPE,
  matchingTaskCount,
  subtaskCountLabel,
  TASK_TYPE_OPTIONS,
  taskTypeQuery,
  toggleExpanded,
  visibleRows,
} from "./task-hierarchy";

interface Row {
  id: string;
  parentTaskId: string | null;
  children?: Row[];
  isContext?: boolean;
}

const child = (id: string, parentTaskId: string): Row => ({ id, parentTaskId });
const tree: Row[] = [
  { id: "p1", parentTaskId: null, children: Array.from({ length: 30 }, (_, i) => child(`p1-s${i}`, "p1")) },
  { id: "p2", parentTaskId: null, isContext: true, children: [child("p2-s0", "p2")] },
  { id: "p3", parentTaskId: null, children: [] },
];
const ids = (rows: Array<{ task: Row }>) => rows.map((row) => row.task.id);

describe("the task type filter", () => {
  it("defaults to All, and keeps Tasks and Subtasks", () => {
    assert.equal(DEFAULT_TASK_TYPE, "ALL");
    assert.deepEqual(TASK_TYPE_OPTIONS.map((o) => o.name), ["All", "Tasks", "Subtasks"]);
  });

  it("asks for the hierarchy only for All", () => {
    assert.deepEqual(taskTypeQuery("ALL"), { type: "ALL", view: "hierarchy" });
    assert.deepEqual(taskTypeQuery("TASK"), { type: "TASK" });
    assert.deepEqual(taskTypeQuery("SUBTASK"), { type: "SUBTASK" });
  });
});

describe("expanding parents", () => {
  it("starts with every parent collapsed", () => {
    assert.deepEqual(ids(visibleRows(tree, new Set())), ["p1", "p2", "p3"]);
  });

  it("shows all of a parent's subtasks immediately below it, however many", () => {
    const rows = visibleRows(tree, new Set(["p1"]));
    assert.equal(rows.length, 33);
    assert.deepEqual(rows.slice(0, 3).map((r) => [r.task.id, r.depth]), [["p1", 0], ["p1-s0", 1], ["p1-s1", 1]]);
    assert.deepEqual(rows.slice(31).map((r) => r.task.id), ["p2", "p3"]);
    assert.equal(rows.filter((r) => r.isLastChild).map((r) => r.task.id).join(), "p1-s29");
    assert.equal(new Set(ids(rows)).size, rows.length);
  });

  it("opens and closes each parent on its own", () => {
    let expanded = toggleExpanded(new Set<string>(), "p1");
    expanded = toggleExpanded(expanded, "p2");
    assert.deepEqual([...expanded].sort(), ["p1", "p2"]);
    expanded = toggleExpanded(expanded, "p1");
    assert.deepEqual(ids(visibleRows(tree, expanded)), ["p1", "p2", "p2-s0", "p3"]);
  });

  it("offers nothing to expand without subtasks, and none for a flat list", () => {
    assert.equal(visibleRows(tree, new Set(["p3"]))[2].expanded, false);
    assert.equal(visibleRows(tree, new Set())[2].childCount, 0);
    assert.deepEqual(visibleRows([child("flat", "p9")], new Set(["flat"])).map((r) => r.depth), [0]);
  });
});

describe("counts on the page", () => {
  it("finds collapsed subtasks, and does not count a parent shown for context", () => {
    assert.equal(allListedTasks(tree).length, 34);
    assert.equal(matchingTaskCount(tree), 33);
  });

  it("says how many subtasks there are, and how many of them match", () => {
    assert.equal(subtaskCountLabel(3, 3), "3 subtasks");
    assert.equal(subtaskCountLabel(1, 1), "1 subtask");
    assert.equal(subtaskCountLabel(2, 3), "2 of 3 subtasks");
    assert.equal(subtaskCountLabel(0, 0), null);
  });
});

describe("navigation from hierarchy rows", () => {
  const pathOf = (task: Row) => notificationTaskPath({ taskId: task.id, parentTaskId: task.parentTaskId });
  const container = { contains: () => true };

  function press(task: Row, control: object | null) {
    const opened: Array<string | null> = [];
    const props = openableRowProps(() => opened.push(pathOf(task)), () => "");
    props.onClick({ target: { closest: () => control }, currentTarget: container });
    return opened;
  }

  it("opens a parent at its task and a subtask at its own page", () => {
    assert.deepEqual(press(tree[0], null), ["/tasks/p1"]);
    assert.deepEqual(press(tree[0].children![0], null), ["/tasks/p1/subtasks/p1-s0"]);
  });

  it("does not navigate from the expand button or an action button", () => {
    for (const control of [{ name: "chevron" }, { name: "edit" }, { name: "delete" }]) {
      assert.deepEqual(press(tree[0], control), []);
    }
  });

  it("leaves Enter and Space on a button inside the row to the button", () => {
    let opened = 0;
    let prevented = 0;
    const props = openableRowProps(() => opened++, () => "");
    for (const key of ["Enter", " "]) {
      props.onKeyDown({ key, target: { name: "chevron" }, currentTarget: container, preventDefault: () => prevented++ });
    }
    assert.deepEqual([opened, prevented], [0, 0]);
  });
});
